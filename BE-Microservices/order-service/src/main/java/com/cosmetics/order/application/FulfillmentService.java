package com.cosmetics.order.application;

import com.cosmetics.common.events.KafkaTopics;
import com.cosmetics.common.web.BusinessException;
import com.cosmetics.order.adapter.out.persistence.*;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Row;
import io.vertx.mutiny.sqlclient.SqlConnection;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.*;
import java.util.function.Function;

@ApplicationScoped
public class FulfillmentService {
    public record Dispute(UUID id, UUID subOrderId, UUID orderId, UUID shopId, UUID buyerId,
                          String status, String reason, String evidence, String resolution,
                          BigDecimal amount, Instant createdAt, Instant updatedAt) {}
    private final PgPool pool;
    private final SubOrderRepository subs;
    private final QuarkusOutboxHelper outbox;
    private final OrderRepository orders;

    public FulfillmentService(PgPool pool, SubOrderRepository subs, QuarkusOutboxHelper outbox, OrderRepository orders) {
        this.pool = pool;
        this.subs = subs;
        this.outbox = outbox;
        this.orders = orders;
    }

    private <T> Mono<T> transaction(Function<SqlConnection, Mono<T>> work) {
        return pool.withTransaction(connection -> Uni.createFrom().converter(UniReactorConverters.fromMono(), work.apply(connection)))
                .convert().with(UniReactorConverters.toMono());
    }

    private Mono<SubOrderEntity> locked(SqlConnection connection, UUID id) {
        return subs.findById(connection, id, true).switchIfEmpty(Mono.error(
                new BusinessException(404, "SUB_ORDER_NOT_FOUND", "Không tìm thấy kiện hàng")));
    }

    private BusinessException conflict() {
        return new BusinessException(409, "ORDER_STATUS_CHANGED", "Trạng thái kiện hàng chưa cho phép thao tác này");
    }

    public Flux<SubOrderEntity> allSubOrders() { return subs.findAll(); }

    public Mono<OrderEntity> finishOrder(UUID id, String target, String reason) {
        return transaction(connection -> orders.findById(connection, id, true)
                .switchIfEmpty(Mono.error(new BusinessException(404, "ORDER_NOT_FOUND", "Không tìm thấy đơn")))
                .flatMap(order -> {
                    if (target.equals(order.getStatus())) return Mono.just(order);
                    if (!Set.of("CREATED", "CONFIRMED", "PENDING_PAYMENT").contains(order.getStatus())) return Mono.error(conflict());
                    return connection.preparedQuery("SELECT status FROM sub_orders WHERE order_id=$1 ORDER BY id FOR UPDATE")
                            .execute(Tuple.of(id)).convert().with(UniReactorConverters.toMono()).flatMap(rows -> {
                                for (Row row : rows) {
                                    if (!Set.of("PENDING", "PENDING_PAYMENT", "READY_FOR_PROCESSING", "CONFIRMED", "REJECTED", "CANCELLED").contains(row.getString("status")))
                                        return Mono.error(conflict());
                                }
                                order.setStatus(target); order.setUpdatedAt(Instant.now());
                                return orders.save(connection, order)
                                        .then(connection.preparedQuery("UPDATE sub_orders SET status='CANCELLED',updated_at=CURRENT_TIMESTAMP WHERE order_id=$1")
                                                .execute(Tuple.of(id)).convert().with(UniReactorConverters.toMono()))
                                        .then(outbox.recordEvent(connection, KafkaTopics.ORDER_EVENTS, "Order", id.toString(), "ReleaseStock",
                                                new com.cosmetics.common.events.payloads.ReleaseStockPayload(id, reason == null ? target : reason)))
                                        .thenReturn(order);
                            });
                }));
    }

    public Mono<SubOrderEntity> transition(UUID id, UUID shopId, String target, String reason) {
        return transaction(connection -> locked(connection, id).flatMap(sub -> {
            if (!sub.getShopId().equals(shopId)) return Mono.error(new BusinessException(403, "FORBIDDEN", "Kiện hàng thuộc shop khác"));
            if (target.equals(sub.getStatus())) return Mono.just(sub);
            Set<String> allowed = switch (target) {
                case "CONFIRMED" -> Set.of("PENDING", "READY_FOR_PROCESSING");
                case "SHIPPED" -> Set.of("CONFIRMED");
                case "DELIVERED" -> Set.of("SHIPPED");
                case "REJECTED" -> Set.of("PENDING", "READY_FOR_PROCESSING", "CONFIRMED");
                default -> Set.of();
            };
            if (!allowed.contains(sub.getStatus())) return Mono.error(conflict());
            return connection.preparedQuery("SELECT status, payment_method FROM orders WHERE id = $1")
                    .execute(Tuple.of(sub.getOrderId())).convert().with(UniReactorConverters.toMono())
                    .flatMap(rows -> {
                        Row parent = rows.iterator().next();
                        String status = parent.getString("status");
                        if (!Set.of("CONFIRMED", "PAID", "COMPLETED").contains(status)) return Mono.error(conflict());
                        sub.setStatus(target);
                        sub.setUpdatedAt(Instant.now());
                        String event = switch (target) {
                            case "CONFIRMED" -> "SubOrderConfirmed";
                            case "SHIPPED" -> "SubOrderShipped";
                            case "DELIVERED" -> "SubOrderDelivered";
                            default -> "SubOrderRejected";
                        };
                        return subs.save(connection, sub)
                                .flatMap(saved -> event(connection, saved, event, null, reason).thenReturn(saved));
                    });
        }));
    }

    private Mono<Void> event(SqlConnection connection, SubOrderEntity sub, String type, UUID refundId, String reason) {
        return connection.preparedQuery("SELECT sku_code, quantity FROM order_lines WHERE sub_order_id = $1")
                .execute(Tuple.of(sub.getId())).convert().with(UniReactorConverters.toMono())
                .flatMap(lines -> {
                    List<Map<String, Object>> items = new ArrayList<>();
                    for (Row row : lines) items.add(Map.of("skuCode", row.getString("sku_code"), "quantity", row.getInteger("quantity")));
                    Map<String, Object> payload = new LinkedHashMap<>();
                    payload.put("subOrderId", sub.getId()); payload.put("orderId", sub.getOrderId());
                    payload.put("shopId", sub.getShopId()); payload.put("subTotal", sub.getSubTotal());
                    payload.put("refundAmount", sub.getSubTotal()); payload.put("items", items);
                    payload.put("reason", reason == null ? "" : reason);
                    if (refundId != null) payload.put("refundId", refundId);
                    return outbox.recordEvent(connection, KafkaTopics.ORDER_EVENTS, "SubOrder", sub.getId().toString(), type, payload);
                });
    }

    private String required(String value) {
        if (value == null || value.isBlank() || value.length() > 2000)
            throw new BusinessException(400, "REASON_REQUIRED", "Vui lòng nhập lý do từ 1 đến 2000 ký tự");
        return value.trim();
    }

    public Mono<Dispute> openDispute(UUID subOrderId, UUID buyerId, String reason, String evidence) {
        String cleanReason = required(reason);
        if (evidence != null && evidence.length() > 4000)
            return Mono.error(new BusinessException(400, "EVIDENCE_TOO_LONG", "Minh chứng quá dài"));
        return transaction(connection -> locked(connection, subOrderId).flatMap(sub ->
                connection.preparedQuery("SELECT buyer_id FROM orders WHERE id = $1").execute(Tuple.of(sub.getOrderId()))
                        .convert().with(UniReactorConverters.toMono()).flatMap(rows -> {
                            if (!buyerId.equals(rows.iterator().next().getUUID("buyer_id")))
                                return Mono.error(new BusinessException(403, "FORBIDDEN", "Đơn hàng thuộc người mua khác"));
                            return dispute(connection, subOrderId).flatMap(existing -> {
                                if (Set.of("OPEN", "ESCALATED", "REFUND_PENDING", "REFUNDED").contains(existing.status())) return Mono.just(existing);
                                return Mono.error(conflict());
                            }).switchIfEmpty(Mono.defer(() -> {
                                if (!"DELIVERED".equals(sub.getStatus())) return Mono.error(conflict());
                                UUID id = UUID.randomUUID();
                                return connection.preparedQuery("""
                                        INSERT INTO order_disputes (id,sub_order_id,order_id,shop_id,buyer_id,status,reason,evidence,amount)
                                        VALUES ($1,$2,$3,$4,$5,'OPEN',$6,$7,$8) RETURNING *
                                        """).execute(Tuple.wrap(Arrays.asList(id, sub.getId(), sub.getOrderId(), sub.getShopId(), buyerId, cleanReason,
                                                evidence == null ? "" : evidence, sub.getSubTotal())))
                                        .convert().with(UniReactorConverters.toMono())
                                        .flatMap(result -> {
                                            sub.setStatus("RETURN_REQUESTED"); sub.setUpdatedAt(Instant.now());
                                            Dispute created = map(result.iterator().next());
                                            return subs.save(connection, sub).thenReturn(created);
                                        });
                            }));
                        })));
    }

    public Mono<Dispute> findDispute(UUID id) {
        return pool.preparedQuery("SELECT * FROM order_disputes WHERE id = $1").execute(Tuple.of(id))
                .convert().with(UniReactorConverters.toMono())
                .flatMap(rows -> rows.size() == 0 ? Mono.error(new BusinessException(404, "DISPUTE_NOT_FOUND", "Không tìm thấy tranh chấp"))
                        : Mono.just(map(rows.iterator().next())));
    }

    private Mono<Dispute> dispute(SqlConnection connection, UUID subOrderId) {
        return connection.preparedQuery("SELECT * FROM order_disputes WHERE sub_order_id = $1")
                .execute(Tuple.of(subOrderId)).convert().with(UniReactorConverters.toMono())
                .flatMap(rows -> rows.size() == 0 ? Mono.empty() : Mono.just(map(rows.iterator().next())));
    }

    public Flux<Dispute> list(UUID buyerId, UUID shopId) {
        String clause = shopId != null ? " WHERE shop_id = $1" : buyerId != null ? " WHERE buyer_id = $1" : "";
        UUID filter = shopId != null ? shopId : buyerId;
        String query = "SELECT * FROM order_disputes" + clause + " ORDER BY created_at DESC";
        return pool.preparedQuery(query).execute(filter == null ? Tuple.tuple() : Tuple.of(filter))
                .onItem().transformToMulti(rows -> io.smallrye.mutiny.Multi.createFrom().iterable(rows))
                .map(this::map).convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<Dispute> escalate(UUID id, String reason) {
        String cleanReason = required(reason);
        return findDispute(id).flatMap(initial -> transaction(connection -> locked(connection, initial.subOrderId())
                .flatMap(sub -> dispute(connection, sub.getId())).flatMap(current -> {
                    if ("ESCALATED".equals(current.status())) return Mono.just(current);
                    if (!"OPEN".equals(current.status())) return Mono.error(conflict());
                    return updateDispute(connection, current.id(), "ESCALATED", cleanReason);
                })));
    }

    public Mono<Dispute> refund(UUID subOrderId, String reason) {
        return resolveSubOrder(subOrderId, "REFUND", required(reason));
    }

    public Mono<Dispute> resolve(UUID id, String decision, String reason) {
        if (!Set.of("REFUND", "REJECT").contains(decision == null ? "" : decision))
            return Mono.error(new BusinessException(400, "INVALID_DECISION", "Chọn REFUND hoặc REJECT"));
        return findDispute(id).flatMap(d -> resolveSubOrder(d.subOrderId(), decision, required(reason)));
    }

    private Mono<Dispute> resolveSubOrder(UUID subOrderId, String decision, String reason) {
        return transaction(connection -> locked(connection, subOrderId).flatMap(sub -> dispute(connection, sub.getId())
                .switchIfEmpty(Mono.error(new BusinessException(409, "DISPUTE_REQUIRED", "Cần yêu cầu hoàn tiền đã được ghi nhận")))
                .flatMap(current -> {
                    if ("REFUND".equals(decision) && Set.of("REFUND_PENDING", "REFUNDED").contains(current.status())) return Mono.just(current);
                    if ("REJECT".equals(decision) && "REJECTED".equals(current.status())) return Mono.just(current);
                    if (!Set.of("OPEN", "ESCALATED", "REFUND_FAILED").contains(current.status())) return Mono.error(conflict());
                    if ("REJECT".equals(decision)) {
                        sub.setStatus("DELIVERED"); sub.setUpdatedAt(Instant.now());
                        return subs.save(connection, sub).then(updateDispute(connection, current.id(), "REJECTED", reason));
                    }
                    return connection.preparedQuery("SELECT payment_method, status FROM orders WHERE id = $1")
                            .execute(Tuple.of(sub.getOrderId())).convert().with(UniReactorConverters.toMono())
                            .flatMap(rows -> {
                                Row order = rows.iterator().next();
                                if (!Set.of("MOMO", "QR", "VIETQR", "VNPAY", "WALLET", "CARD").contains(order.getString("payment_method"))
                                        || !Set.of("PAID", "COMPLETED").contains(order.getString("status")))
                                    return Mono.error(new BusinessException(409, "PAYMENT_NOT_PAID", "Chưa có khoản thanh toán trực tuyến được ghi nhận"));
                                sub.setStatus("REFUND_PENDING"); sub.setUpdatedAt(Instant.now());
                                return subs.save(connection, sub)
                                        .then(updateDispute(connection, current.id(), "REFUND_PENDING", reason))
                                        .flatMap(saved -> event(connection, sub, "SubOrderRefundRequested", current.id(), reason).thenReturn(saved));
                            });
                })));
    }

    private Mono<Dispute> updateDispute(SqlConnection connection, UUID id, String status, String resolution) {
        return connection.preparedQuery("UPDATE order_disputes SET status=$2,resolution=$3,updated_at=CURRENT_TIMESTAMP WHERE id=$1 RETURNING *")
                .execute(Tuple.of(id, status, resolution)).convert().with(UniReactorConverters.toMono())
                .map(rows -> map(rows.iterator().next()));
    }

    public Mono<Void> refundResult(UUID eventId, UUID refundId, UUID subOrderId, boolean success, String reason) {
        return transaction(connection -> locked(connection, subOrderId).flatMap(sub -> dispute(connection, subOrderId).flatMap(current -> {
            if (!current.id().equals(refundId) || !"REFUND_PENDING".equals(current.status())) return Mono.empty();
            sub.setStatus(success ? "REFUNDED" : "REFUND_FAILED"); sub.setUpdatedAt(Instant.now());
            return subs.save(connection, sub)
                    .then(updateDispute(connection, current.id(), sub.getStatus(), reason == null ? "" : reason)).then();
        })));
    }

    private Dispute map(Row row) {
        return new Dispute(row.getUUID("id"), row.getUUID("sub_order_id"), row.getUUID("order_id"),
                row.getUUID("shop_id"), row.getUUID("buyer_id"), row.getString("status"), row.getString("reason"),
                row.getString("evidence"), row.getString("resolution"), row.getBigDecimal("amount"),
                row.getOffsetDateTime("created_at").toInstant(), row.getOffsetDateTime("updated_at").toInstant());
    }
}
