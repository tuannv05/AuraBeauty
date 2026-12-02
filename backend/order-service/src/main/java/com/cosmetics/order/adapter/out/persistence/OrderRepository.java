package com.cosmetics.order.adapter.out.persistence;

import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Row;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.Arrays;
import java.util.UUID;

@ApplicationScoped
public class OrderRepository {
    private static final String SELECT_COLS = "id, buyer_id, status, total_amount, recipient_name, recipient_phone, shipping_address, payment_method, idempotency_key, voucher_code, discount_amount, created_at, updated_at, shipping_method, shipping_fee";
    private final PgPool pgPool;

    public OrderRepository(PgPool pgPool) {
        this.pgPool = pgPool;
    }

    public Flux<OrderEntity> findByBuyerIdOrderByCreatedAtDesc(UUID buyerId) {
        String sql = "SELECT " + SELECT_COLS + " FROM orders WHERE buyer_id = $1 ORDER BY created_at DESC";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(buyerId))
                .onItem().transformToMulti(rows -> io.smallrye.mutiny.Multi.createFrom().iterable(rows))
                .map(this::toEntity)
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<OrderEntity> findById(UUID id) {
        return findById(pgPool, id, false);
    }

    public Mono<OrderEntity> findById(io.vertx.mutiny.sqlclient.SqlClient client, UUID id, boolean lock) {
        String sql = "SELECT " + SELECT_COLS + " FROM orders WHERE id = $1" + (lock ? " FOR UPDATE" : "");
        return client.preparedQuery(sql)
                .execute(Tuple.of(id))
                .map(rows -> {
                    var it = rows.iterator();
                    return it.hasNext() ? toEntity(it.next()) : null;
                })
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Void> confirmInventoryReservation(UUID orderId) {
        String sql = """
                UPDATE orders
                SET status = CASE WHEN payment_method = 'COD' THEN 'CONFIRMED' ELSE 'PENDING_PAYMENT' END,
                    updated_at = CURRENT_TIMESTAMP
                WHERE id = $1 AND status IN ('CREATED', 'PENDING_PAYMENT')
                """;
        return pgPool.preparedQuery(sql).execute(Tuple.of(orderId)).replaceWithVoid().convert().with(UniReactorConverters.toMono());
    }

    public Mono<OrderEntity> findCheckout(io.vertx.mutiny.sqlclient.SqlClient client, UUID buyerId, String scopedKey, String oldKey, String fingerprint) {
        String sql = "SELECT " + SELECT_COLS + ", checkout_hash FROM orders WHERE buyer_id = $1 AND (idempotency_key = $2 OR (checkout_hash IS NULL AND idempotency_key = $3))";
        return client.preparedQuery(sql)
                .execute(Tuple.of(buyerId, scopedKey, oldKey))
                .map(rows -> {
                    var it = rows.iterator();
                    if (!it.hasNext()) return null;
                    Row row = it.next();
                    String original = row.getString("checkout_hash");
                    if (original != null && !original.equals(fingerprint)) {
                        throw new com.cosmetics.common.web.BusinessException(409, "CHECKOUT_CHANGED", "Yêu cầu đặt hàng đã thay đổi");
                    }
                    return toEntity(row);
                })
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<OrderEntity> save(OrderEntity order) {
        return save(pgPool, order);
    }

    public Mono<OrderEntity> save(io.vertx.mutiny.sqlclient.SqlClient client, OrderEntity order) {
        if (order.getId() == null) {
            order.setId(UUID.randomUUID());
        }
        String sql = """
            INSERT INTO orders (id, buyer_id, status, total_amount, recipient_name, recipient_phone, shipping_address, payment_method, idempotency_key, voucher_code, discount_amount, created_at, updated_at, shipping_method, shipping_fee)
            VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
            ON CONFLICT (id) DO UPDATE SET
                buyer_id = EXCLUDED.buyer_id,
                status = EXCLUDED.status,
                total_amount = EXCLUDED.total_amount,
                recipient_name = EXCLUDED.recipient_name,
                recipient_phone = EXCLUDED.recipient_phone,
                shipping_address = EXCLUDED.shipping_address,
                payment_method = EXCLUDED.payment_method,
                idempotency_key = EXCLUDED.idempotency_key,
                voucher_code = EXCLUDED.voucher_code,
                discount_amount = EXCLUDED.discount_amount,
                updated_at = EXCLUDED.updated_at
        """;
        OffsetDateTime created = order.getCreatedAt() != null ? order.getCreatedAt().atOffset(ZoneOffset.UTC) : OffsetDateTime.now(ZoneOffset.UTC);
        OffsetDateTime updated = order.getUpdatedAt() != null ? order.getUpdatedAt().atOffset(ZoneOffset.UTC) : OffsetDateTime.now(ZoneOffset.UTC);

        return client.preparedQuery(sql)
                .execute(Tuple.wrap(Arrays.asList(
                        order.getId(),
                        order.getBuyerId(),
                        order.getStatus(),
                        order.getTotalAmount(),
                        order.getRecipientName(),
                        order.getRecipientPhone(),
                        order.getShippingAddress(),
                        order.getPaymentMethod(),
                        order.getIdempotencyKey(),
                        order.getVoucherCode(),
                        order.getDiscountAmount() != null ? order.getDiscountAmount() : BigDecimal.ZERO,
                        created,
                        updated,
                        order.getShippingMethod(),
                        order.getShippingFee()
                )))
                .map(rows -> order)
                .convert().with(UniReactorConverters.toMono());
    }

    private OrderEntity toEntity(Row row) {
        OrderEntity o = new OrderEntity();
        o.setId(row.getUUID("id"));
        o.setBuyerId(row.getUUID("buyer_id"));
        o.setStatus(row.getString("status"));
        o.setTotalAmount(row.getBigDecimal("total_amount"));
        o.setRecipientName(row.getString("recipient_name"));
        o.setRecipientPhone(row.getString("recipient_phone"));
        o.setShippingAddress(row.getString("shipping_address"));
        o.setPaymentMethod(row.getString("payment_method"));
        o.setShippingMethod(row.getString("shipping_method"));
        o.setShippingFee(row.getBigDecimal("shipping_fee"));
        o.setIdempotencyKey(row.getString("idempotency_key"));
        o.setVoucherCode(row.getString("voucher_code"));
        BigDecimal discount = row.getBigDecimal("discount_amount");
        o.setDiscountAmount(discount != null ? discount : BigDecimal.ZERO);
        var created = row.getOffsetDateTime("created_at");
        if (created != null) o.setCreatedAt(created.toInstant());
        var updated = row.getOffsetDateTime("updated_at");
        if (updated != null) o.setUpdatedAt(updated.toInstant());
        return o;
    }
}
