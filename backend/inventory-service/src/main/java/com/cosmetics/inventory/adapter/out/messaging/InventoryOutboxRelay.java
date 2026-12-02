package com.cosmetics.inventory.adapter.out.messaging;

import io.quarkus.runtime.StartupEvent;
import io.smallrye.common.vertx.VertxContext;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.core.Vertx;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.annotation.PreDestroy;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import org.apache.kafka.clients.producer.ProducerConfig;
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.serialization.StringSerializer;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import reactor.kafka.sender.KafkaSender;
import reactor.kafka.sender.SenderOptions;
import reactor.kafka.sender.SenderRecord;

import java.util.Map;
import java.util.concurrent.atomic.AtomicBoolean;

@ApplicationScoped
public class InventoryOutboxRelay {
    private static final Logger log = LoggerFactory.getLogger(InventoryOutboxRelay.class);
    private final PgPool pool;
    private final KafkaSender<String, String> sender;
    private final AtomicBoolean running = new AtomicBoolean();
    private Vertx vertx;
    private long timer;

    public InventoryOutboxRelay(PgPool pool,
            @ConfigProperty(name = "kafka.bootstrap.servers", defaultValue = "localhost:9092") String bootstrap) {
        this.pool = pool;
        this.sender = KafkaSender.create(SenderOptions.create(Map.of(
                ProducerConfig.BOOTSTRAP_SERVERS_CONFIG, bootstrap,
                ProducerConfig.KEY_SERIALIZER_CLASS_CONFIG, StringSerializer.class,
                ProducerConfig.VALUE_SERIALIZER_CLASS_CONFIG, StringSerializer.class,
                ProducerConfig.ACKS_CONFIG, "all")));
    }

    void start(@Observes StartupEvent event, Vertx vertx) {
        this.vertx = vertx;
        timer = vertx.setPeriodic(2000, ignored -> {
            if (!running.compareAndSet(false, true)) return;
            VertxContext.getOrCreateDuplicatedContext(vertx).runOnContext(context ->
                    poll().doFinally(signal -> running.set(false))
                            .subscribe(value -> {}, error -> log.warn("Inventory outbox will retry", error)));
        });
    }

    private Mono<Void> poll() {
        return pool.query("SELECT id,topic,aggregate_id,payload FROM outbox_messages WHERE status IN ('PENDING','FAILED') ORDER BY created_at LIMIT 50")
                .execute().convert().with(UniReactorConverters.toMono())
                .flatMapMany(Flux::fromIterable)
                .concatMap(row -> {
                    var record = new ProducerRecord<String, String>(row.getString("topic"),
                            row.getString("aggregate_id"), row.getString("payload"));
                    return sender.send(Mono.just(SenderRecord.create(record, row.getUUID("id")))).next()
                            .flatMap(sent -> {
                                if (sent.exception() != null) return Mono.error(sent.exception());
                                return pool.preparedQuery("UPDATE outbox_messages SET status='SENT',sent_at=CURRENT_TIMESTAMP WHERE id=$1")
                                        .execute(Tuple.of(row.getUUID("id"))).convert().with(UniReactorConverters.toMono());
                            });
                }).then();
    }

    @PreDestroy
    void stop() {
        if (vertx != null) vertx.cancelTimer(timer);
        sender.close();
    }
}
