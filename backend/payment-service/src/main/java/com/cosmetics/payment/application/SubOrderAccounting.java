package com.cosmetics.payment.application;

import com.cosmetics.common.events.EventEnvelope;
import com.cosmetics.common.events.KafkaTopics;
import com.cosmetics.common.web.BusinessException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Row;
import io.vertx.mutiny.sqlclient.SqlConnection;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.Map;
import java.util.UUID;

/** Keeps settlement, reversal and publication in one PostgreSQL transaction. */
@ApplicationScoped
public class SubOrderAccounting {
    private final PgPool pool;
    private final ObjectMapper json;

    public SubOrderAccounting(PgPool pool, ObjectMapper json) {
        this.pool = pool;
        this.json = json;
    }

    public Mono<Void> delivered(UUID eventId, UUID subId, UUID orderId, UUID shopId, BigDecimal amount) {
        return apply(eventId, subId, orderId, shopId, amount, null, null);
    }

    public Mono<Void> refund(UUID eventId, UUID refundId, UUID subId, UUID orderId, UUID shopId,
                             BigDecimal amount, String reason) {
        return apply(eventId, subId, orderId, shopId, amount, refundId, reason);
    }

    private Mono<Void> apply(UUID eventId, UUID subId, UUID orderId, UUID shopId, BigDecimal amount,
                             UUID refundId, String reason) {
        if (amount == null || amount.signum() <= 0 || amount.scale() > 2) {
            return Mono.error(new BusinessException(400, "INVALID_AMOUNT", "Số tiền phải lớn hơn 0 và tối đa hai chữ số thập phân"));
        }
        return pool.withTransaction(connection -> connection.preparedQuery("SELECT pg_advisory_xact_lock($1)")
                .execute(Tuple.of(orderId.getMostSignificantBits() ^ orderId.getLeastSignificantBits()))
                .chain(() -> connection.preparedQuery("SELECT 1 FROM processed_events WHERE event_id=$1")
                        .execute(Tuple.of(eventId)))
                .chain(processed -> {
                    if (processed.size() > 0) return Uni.createFrom().voidItem();
                    return process(connection, subId, orderId, shopId, amount, refundId, reason)
                            .chain(() -> connection.preparedQuery(
                                    "INSERT INTO processed_events(event_id,event_type) VALUES($1,$2) ON CONFLICT DO NOTHING")
                                    .execute(Tuple.of(eventId, refundId == null ? "SubOrderDelivered" : "SubOrderRefundRequested")))
                            .replaceWithVoid();
                })).convert().with(UniReactorConverters.toMono());
    }

    private Uni<Void> process(SqlConnection connection, UUID subId, UUID orderId, UUID shopId,
                              BigDecimal amount, UUID refundId, String reason) {
        return connection.preparedQuery("SELECT amount,status FROM payments WHERE order_id=$1 FOR UPDATE")
                .execute(Tuple.of(orderId)).chain(payments -> {
                    Row payment = payments.iterator().hasNext() ? payments.iterator().next() : null;
                    if (payment == null || !java.util.Set.of("SUCCESS", "PARTIALLY_REFUNDED", "REFUNDED").contains(payment.getString("status"))) {
                        if (refundId == null) return Uni.createFrom().voidItem();
                        return publish(connection, "SubOrderRefundFailed", Map.of(
                                "refundId", refundId, "subOrderId", subId, "orderId", orderId, "shopId", shopId,
                                "reason", "PAYMENT_NOT_PAID"));
                    }
                    return connection.preparedQuery("""
                            INSERT INTO sub_order_financials(sub_order_id,order_id,shop_id,amount)
                            VALUES($1,$2,$3,$4) ON CONFLICT(sub_order_id) DO NOTHING
                            """).execute(Tuple.of(subId, orderId, shopId, amount))
                            .chain(() -> connection.preparedQuery("SELECT * FROM sub_order_financials WHERE sub_order_id=$1 FOR UPDATE")
                                    .execute(Tuple.of(subId)))
                            .chain(rows -> {
                                Row financial = rows.iterator().next();
                                if (!orderId.equals(financial.getUUID("order_id"))
                                        || !shopId.equals(financial.getUUID("shop_id"))
                                        || amount.compareTo(financial.getBigDecimal("amount")) != 0) {
                                    return Uni.createFrom().failure(new BusinessException(409,
                                            "FINANCIAL_CONFLICT", "Định danh hoặc giá trị kiện hàng đã thay đổi"));
                                }
                                if (refundId != null) {
                                    return refund(connection, financial, payment.getBigDecimal("amount"),
                                            refundId, subId, orderId, shopId, amount, reason);
                                }
                                if (financial.getBoolean("settled") || financial.getBoolean("refunded"))
                                    return Uni.createFrom().voidItem();
                                return settle(connection, subId, amount)
                                        .chain(() -> connection.preparedQuery("""
                                                UPDATE sub_order_financials SET settled=true,updated_at=CURRENT_TIMESTAMP
                                                WHERE sub_order_id=$1
                                                """).execute(Tuple.of(subId))).replaceWithVoid();
                            });
                });
    }

    private Uni<Void> settle(SqlConnection connection, UUID subId, BigDecimal amount) {
        BigDecimal commission = amount.multiply(new BigDecimal("0.10")).setScale(2, RoundingMode.HALF_UP);
        return connection.preparedQuery("""
                SELECT entry_type,amount FROM ledger_entries WHERE transaction_id=$1
                AND entry_type IN ('COMMISSION_FEE','SELLER_PAYOUT')
                """).execute(Tuple.of(subId)).chain(existing -> {
                    if (existing.size() > 0) {
                        BigDecimal total = BigDecimal.ZERO;
                        for (Row row : existing) total = total.add(row.getBigDecimal("amount"));
                        if (existing.size() != 2 || total.compareTo(amount) != 0) {
                            return Uni.createFrom().failure(new BusinessException(409,
                                    "LEGACY_SETTLEMENT_CONFLICT", "Cần đối soát bút toán cũ trước khi xử lý"));
                        }
                        return Uni.createFrom().voidItem();
                    }
                    return entry(connection, subId, "ESCROW_HOLDING", "PLATFORM_REVENUE", commission, "COMMISSION_FEE", "10% commission")
                            .chain(() -> entry(connection, subId, "ESCROW_HOLDING", "SELLER_PAYABLE",
                                    amount.subtract(commission), "SELLER_PAYOUT", "90% seller payable"));
                });
    }

    private Uni<Void> refund(SqlConnection connection, Row financial, BigDecimal paidAmount, UUID refundId,
                             UUID subId, UUID orderId, UUID shopId, BigDecimal amount, String reason) {
        Map<String, Object> result = Map.of("refundId", refundId, "subOrderId", subId,
                "orderId", orderId, "shopId", shopId, "amount", amount);
        if (financial.getBoolean("refunded")) return publish(connection, "SubOrderRefunded", result);
        return connection.preparedQuery("""
                SELECT COALESCE(SUM(amount),0) AS total FROM sub_order_financials
                WHERE order_id=$1 AND refunded=true
                """).execute(Tuple.of(orderId)).chain(totals -> {
                    if (totals.iterator().next().getBigDecimal("total").add(amount).compareTo(paidAmount) > 0) {
                        return publish(connection, "SubOrderRefundFailed", Map.of(
                                "refundId", refundId, "subOrderId", subId, "orderId", orderId, "shopId", shopId,
                                "reason", "REFUND_EXCEEDS_PAYMENT"));
                    }
                    return connection.preparedQuery("""
                            SELECT account_debit,account_credit,amount,entry_type FROM ledger_entries
                            WHERE transaction_id=$1 AND entry_type IN ('COMMISSION_FEE','SELLER_PAYOUT','REFUND')
                            """).execute(Tuple.of(subId)).chain(entries -> {
                                Uni<Void> reversal = Uni.createFrom().voidItem();
                                boolean legacyRefund = false;
                                BigDecimal settled = BigDecimal.ZERO;
                                int settlementRows = 0;
                                for (Row row : entries) {
                                    if ("REFUND".equals(row.getString("entry_type"))) {
                                        legacyRefund = true;
                                        continue;
                                    }
                                    settled = settled.add(row.getBigDecimal("amount"));
                                    settlementRows++;
                                }
                                if (legacyRefund) return Uni.createFrom().failure(new BusinessException(409,
                                        "LEGACY_REFUND_CONFLICT", "Cần đối soát hoàn tiền cũ trước khi xử lý"));
                                if (settlementRows > 0 && (settlementRows != 2 || settled.compareTo(amount) != 0)) {
                                    return Uni.createFrom().failure(new BusinessException(409,
                                            "LEGACY_SETTLEMENT_CONFLICT", "Cần đối soát bút toán cũ trước khi hoàn tiền"));
                                }
                                for (Row row : entries) {
                                    String debit = row.getString("account_credit");
                                    String credit = row.getString("account_debit");
                                    BigDecimal value = row.getBigDecimal("amount");
                                    reversal = reversal.chain(() -> entry(connection, refundId, debit, credit, value,
                                            "REFUND", "Reverse settlement for " + subId));
                                }
                                return reversal.chain(() -> entry(connection, refundId, "ESCROW_HOLDING", "BUYER_ACCOUNT",
                                                amount, "REFUND", "Refund " + subId + ": " + (reason == null ? "" : reason)))
                                        .chain(() -> connection.preparedQuery("""
                                                UPDATE sub_order_financials SET refunded=true,refund_id=$2,updated_at=CURRENT_TIMESTAMP
                                                WHERE sub_order_id=$1
                                                """).execute(Tuple.of(subId, refundId)))
                                        .chain(() -> connection.preparedQuery("""
                                                UPDATE payments SET status=CASE WHEN
                                                    (SELECT COALESCE(SUM(amount),0) FROM sub_order_financials
                                                     WHERE order_id=$1 AND refunded=true) >= amount
                                                    THEN 'REFUNDED' ELSE 'PARTIALLY_REFUNDED' END
                                                WHERE order_id=$1
                                                """).execute(Tuple.of(orderId)))
                                        .chain(() -> publish(connection, "SubOrderRefunded", result));
                            });
                });
    }

    private Uni<Void> entry(SqlConnection connection, UUID transactionId, String debit, String credit,
                            BigDecimal amount, String type, String note) {
        if (amount.signum() == 0) return Uni.createFrom().voidItem();
        return connection.preparedQuery("""
                INSERT INTO ledger_entries(id,transaction_id,account_debit,account_credit,amount,entry_type,note)
                VALUES($1,$2,$3,$4,$5,$6,$7)
                """).execute(Tuple.wrap(java.util.Arrays.asList(UUID.randomUUID(), transactionId, debit, credit, amount, type, note))).replaceWithVoid();
    }

    private Uni<Void> publish(SqlConnection connection, String eventType, Map<String, Object> payload) {
        EventEnvelope<Map<String, Object>> envelope = EventEnvelope.of(eventType, "SubOrder",
                payload.get("subOrderId").toString(), payload);
        try {
            String body = json.writeValueAsString(envelope);
            return connection.preparedQuery("""
                    INSERT INTO outbox_messages(id,aggregate_type,aggregate_id,event_type,topic,payload,status)
                    VALUES($1,'SubOrder',$2,$3,$4,$5,'PENDING')
                    """).execute(Tuple.of(envelope.getEventId(), payload.get("subOrderId").toString(),
                    eventType, KafkaTopics.PAYMENT_EVENTS, body)).replaceWithVoid();
        } catch (Exception error) {
            return Uni.createFrom().failure(error);
        }
    }
}
