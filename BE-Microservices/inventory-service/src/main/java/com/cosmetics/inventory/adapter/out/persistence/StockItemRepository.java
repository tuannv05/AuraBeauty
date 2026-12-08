package com.cosmetics.inventory.adapter.out.persistence;

import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.smallrye.mutiny.Uni;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Row;
import io.vertx.mutiny.sqlclient.RowSet;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.HashSet;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class StockItemRepository {

    private final PgPool pgPool;

    public StockItemRepository(PgPool pgPool) {
        this.pgPool = pgPool;
    }

    public Mono<Long> atomicReserve(String skuCode, int qty) {
        String sql = "UPDATE stock_items SET reserved = reserved + $1 WHERE sku_code = $2 AND (on_hand - reserved) >= $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(qty, skuCode))
                .map(rows -> (long) rows.rowCount())
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Long> atomicRelease(String skuCode, int qty) {
        String sql = "UPDATE stock_items SET reserved = reserved - $1 WHERE sku_code = $2 AND reserved >= $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(qty, skuCode))
                .map(rows -> (long) rows.rowCount())
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Long> atomicDeduct(String skuCode, int qty) {
        String sql = "UPDATE stock_items SET on_hand = on_hand - $1, reserved = reserved - $1 WHERE sku_code = $2 AND reserved >= $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(qty, skuCode))
                .map(rows -> (long) rows.rowCount())
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<StockItemEntity> findById(String skuCode) {
        String sql = "SELECT sku_code, product_id, shop_id, on_hand, reserved FROM stock_items WHERE sku_code = $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(skuCode))
                .map(this::firstStockItem)
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<StockItemEntity> updateOnHand(String skuCode, UUID shopId, int onHand) {
        String sql = "UPDATE stock_items SET on_hand = $3 WHERE sku_code = $1 AND shop_id = $2 AND reserved <= $3 " +
                "RETURNING sku_code, product_id, shop_id, on_hand, reserved";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(skuCode, shopId, onHand))
                .map(this::firstStockItem)
                .convert().with(UniReactorConverters.toMono());
    }

    private StockItemEntity firstStockItem(RowSet<Row> rows) {
        var iterator = rows.iterator();
        if (!iterator.hasNext()) return null;
        Row row = iterator.next();
        return new StockItemEntity(row.getString("sku_code"), row.getString("product_id"),
                row.getUUID("shop_id"), row.getInteger("on_hand"), row.getInteger("reserved"));
    }

    public Mono<Void> registerPublishedSkus(String productId, UUID shopId, List<String> skus) {
        if (productId == null || productId.isBlank() || shopId == null || skus.isEmpty()
                || skus.stream().anyMatch(sku -> sku == null || sku.isBlank() || sku.length() > 100)
                || new HashSet<>(skus).size() != skus.size()) {
            return Mono.error(new IllegalArgumentException("ProductPublished has missing or duplicate SKU identities for " + productId));
        }
        String insert = "INSERT INTO stock_items (sku_code, product_id, shop_id, on_hand, reserved) " +
                "VALUES ($1, $2, $3, 0, 0) ON CONFLICT (sku_code) DO NOTHING";
        String match = "SELECT 1 FROM stock_items WHERE sku_code = $1 AND product_id = $2 AND shop_id = $3";
        return pgPool.withTransaction(connection -> {
            Uni<Void> work = Uni.createFrom().voidItem();
            for (String sku : skus.stream().sorted().toList()) {
                Tuple identity = Tuple.of(sku, productId, shopId);
                work = work.chain(() -> connection.preparedQuery(insert).execute(identity).chain(rows -> {
                    if (rows.rowCount() == 1) return Uni.createFrom().voidItem();
                    return connection.preparedQuery(match).execute(identity).invoke(existing -> {
                        if (existing.size() == 0) {
                            throw new IllegalStateException("SKU already belongs to another product or shop: " + sku);
                        }
                    }).replaceWithVoid();
                }));
            }
            return work;
        }).convert().with(UniReactorConverters.toMono());
    }

    public Flux<StockItemEntity> findLowStock(int threshold) {
        String sql = "SELECT sku_code, product_id, shop_id, on_hand, reserved FROM stock_items WHERE (on_hand - reserved) < $1 ORDER BY (on_hand - reserved) ASC";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(threshold))
                .onItem().transformToMulti(rows -> io.smallrye.mutiny.Multi.createFrom().iterable(rows))
                .map(row -> new StockItemEntity(
                        row.getString("sku_code"),
                        row.getString("product_id"),
                        row.getUUID("shop_id"),
                        row.getInteger("on_hand"),
                        row.getInteger("reserved")
                ))
                .convert().with(MultiReactorConverters.toFlux());
    }
}
