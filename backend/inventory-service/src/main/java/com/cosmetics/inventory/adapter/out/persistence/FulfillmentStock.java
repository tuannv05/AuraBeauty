package com.cosmetics.inventory.adapter.out.persistence;

import com.cosmetics.common.web.BusinessException;
import com.fasterxml.jackson.databind.JsonNode;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;
import java.util.UUID;

@ApplicationScoped
public class FulfillmentStock {
    private final PgPool pool;
    public FulfillmentStock(PgPool pool) { this.pool = pool; }

    public Mono<Void> process(UUID eventId, String type, JsonNode payload) {
        UUID orderId = UUID.fromString(payload.path("orderId").asText());
        return pool.withTransaction(connection -> connection.preparedQuery("SELECT pg_advisory_xact_lock($1)")
                .execute(Tuple.of(orderId.getMostSignificantBits() ^ orderId.getLeastSignificantBits()))
                .chain(() -> connection.preparedQuery("SELECT 1 FROM processed_events WHERE event_id=$1").execute(Tuple.of(eventId)))
                .chain(done -> {
                    if (done.size() > 0) return io.smallrye.mutiny.Uni.createFrom().voidItem();
                    Mono<Void> work;
                    if ("ReleaseStock".equals(type) || "PaymentFailed".equals(type)) {
                        work = connection.preparedQuery("SELECT id,sku_code,quantity FROM reservations WHERE order_id=$1 AND status IN ('ACTIVE','LOCKED') FOR UPDATE")
                                .execute(Tuple.of(orderId)).convert().with(UniReactorConverters.toMono())
                                .flatMapMany(rows -> Flux.fromIterable(rows))
                                .concatMap(row -> connection.preparedQuery(
                                                "UPDATE stock_items SET reserved=reserved-$1 WHERE sku_code=$2 AND reserved >= $1")
                                        .execute(Tuple.of(row.getInteger("quantity"), row.getString("sku_code")))
                                        .convert().with(UniReactorConverters.toMono()).flatMap(changed -> {
                                            if (changed.rowCount() != 1) return Mono.error(new BusinessException(409, "STOCK_CONFLICT", "Giữ kho không khớp"));
                                            return connection.preparedQuery("UPDATE reservations SET status='RELEASED' WHERE id=$1")
                                                    .execute(Tuple.of(row.getUUID("id"))).convert().with(UniReactorConverters.toMono()).then();
                                        })).then();
                    } else if ("PaymentSucceeded".equals(type)) {
                        work = connection.preparedQuery("UPDATE reservations SET status='LOCKED' WHERE order_id=$1 AND status='ACTIVE'")
                                .execute(Tuple.of(orderId)).convert().with(UniReactorConverters.toMono()).then();
                    } else {
                        work = Flux.fromIterable(payload.path("items")).concatMap(item -> {
                            String sku = item.path("skuCode").asText();
                            int quantity = item.path("quantity").asInt();
                            if (sku.isBlank() || quantity <= 0) return Mono.error(new IllegalArgumentException("Invalid shipment item"));
                            return connection.preparedQuery("SELECT id,quantity,status FROM reservations WHERE order_id=$1 AND sku_code=$2 FOR UPDATE")
                                    .execute(Tuple.of(orderId, sku)).convert().with(UniReactorConverters.toMono())
                                    .flatMap(rows -> {
                                        if (rows.size() != 1) return Mono.error(new BusinessException(409,"RESERVATION_MISSING","Không tìm thấy giữ kho của kiện"));
                                        var row = rows.iterator().next();
                                        String status = row.getString("status");
                                        if ("SHIPPED".equals(status) || "RELEASED".equals(status)) return Mono.empty();
                                        if (!("ACTIVE".equals(status) || "LOCKED".equals(status)) ||
                                                row.getInteger("quantity") != quantity) return Mono.error(new BusinessException(409,"RESERVATION_CONFLICT","Giữ kho đã thay đổi"));
                                        if ("SubOrderConfirmed".equals(type)) {
                                            return connection.preparedQuery("UPDATE reservations SET status='LOCKED' WHERE id=$1")
                                                    .execute(Tuple.of(row.getUUID("id"))).convert().with(UniReactorConverters.toMono()).then();
                                        }
                                        boolean ship = "SubOrderShipped".equals(type);
                                        String update = ship
                                                ? "UPDATE stock_items SET on_hand=on_hand-$1,reserved=reserved-$1 WHERE sku_code=$2 AND on_hand >= $1 AND reserved >= $1"
                                                : "UPDATE stock_items SET reserved=reserved-$1 WHERE sku_code=$2 AND reserved >= $1";
                                        return connection.preparedQuery(update).execute(Tuple.of(quantity,sku))
                                                .convert().with(UniReactorConverters.toMono()).flatMap(changed -> {
                                                    if (changed.rowCount()!=1) return Mono.error(new BusinessException(409,"STOCK_CONFLICT","Tồn kho không khớp giữ kho"));
                                                    return connection.preparedQuery("UPDATE reservations SET status=$1 WHERE id=$2")
                                                            .execute(Tuple.of(ship?"SHIPPED":"RELEASED",row.getUUID("id")))
                                                            .convert().with(UniReactorConverters.toMono()).then();
                                                });
                                    });
                        }).then();
                    }
                    return io.smallrye.mutiny.Uni.createFrom().converter(UniReactorConverters.fromMono(),
                            work.then(connection.preparedQuery("INSERT INTO processed_events(event_id,event_type) VALUES ($1,$2)")
                                    .execute(Tuple.of(eventId,type)).convert().with(UniReactorConverters.toMono())).then());
                })).convert().with(UniReactorConverters.toMono());
    }
}
