package com.cosmetics.catalog.adapter.out.messaging;

import com.cosmetics.catalog.application.ProductService;
import io.quarkus.runtime.StartupEvent;
import io.vertx.core.Vertx;
import io.smallrye.common.vertx.VertxContext;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import org.slf4j.LoggerFactory;

import java.util.concurrent.atomic.AtomicBoolean;

@ApplicationScoped
public class ProductPublicationRelay {
    private final AtomicBoolean running = new AtomicBoolean();

    void start(@Observes StartupEvent event, Vertx vertx, ProductService products) {
        vertx.setPeriodic(2000, timer -> {
            if (!running.compareAndSet(false, true)) return;
            VertxContext.getOrCreateDuplicatedContext(vertx).runOnContext(ignored ->
                    products.relayPublications().doFinally(signal -> running.set(false)).subscribe(
                            value -> {}, error -> LoggerFactory.getLogger(ProductPublicationRelay.class)
                                    .warn("Product publication will be retried", error)));
        });
    }
}
