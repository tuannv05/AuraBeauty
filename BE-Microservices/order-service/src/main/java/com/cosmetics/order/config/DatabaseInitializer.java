package com.cosmetics.order.config;

import io.quarkus.runtime.StartupEvent;
import io.vertx.mutiny.pgclient.PgPool;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@ApplicationScoped
public class DatabaseInitializer {
    private static final Logger log = LoggerFactory.getLogger(DatabaseInitializer.class);

    void onStart(@Observes StartupEvent ev, PgPool pgPool) {
        log.info("Initializing order_db database schema with Quarkus Reactive PgPool...");
        pgPool.query("""
            CREATE TABLE IF NOT EXISTS orders (
                id UUID PRIMARY KEY,
                buyer_id UUID NOT NULL,
                status VARCHAR(50) NOT NULL,
                total_amount NUMERIC(15, 2) NOT NULL,
                recipient_name VARCHAR(255),
                recipient_phone VARCHAR(50),
                shipping_address TEXT,
                payment_method VARCHAR(50) DEFAULT 'COD',
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            ALTER TABLE orders ADD COLUMN IF NOT EXISTS payment_method VARCHAR(50) DEFAULT 'COD';
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS idempotency_key VARCHAR(128);
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS checkout_hash VARCHAR(64);
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_method VARCHAR(20);
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS shipping_fee NUMERIC(15, 2) NOT NULL DEFAULT 0;
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS voucher_code VARCHAR(50);
            ALTER TABLE orders ADD COLUMN IF NOT EXISTS discount_amount NUMERIC(15, 2) DEFAULT 0;
            CREATE UNIQUE INDEX IF NOT EXISTS idx_orders_idempotency_key ON orders(idempotency_key) WHERE idempotency_key IS NOT NULL;

            CREATE TABLE IF NOT EXISTS sub_orders (
                id UUID PRIMARY KEY,
                order_id UUID NOT NULL,
                shop_id UUID NOT NULL,
                status VARCHAR(50) NOT NULL,
                sub_total NUMERIC(15, 2) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS order_lines (
                id UUID PRIMARY KEY,
                sub_order_id UUID NOT NULL,
                sku_code VARCHAR(100) NOT NULL,
                product_name VARCHAR(255) NOT NULL,
                quantity INT NOT NULL,
                unit_price NUMERIC(15, 2) NOT NULL,
                line_total NUMERIC(15, 2) NOT NULL
            );

            CREATE TABLE IF NOT EXISTS cart_items (
                id UUID PRIMARY KEY,
                buyer_id UUID NOT NULL,
                shop_id UUID NOT NULL,
                sku_code VARCHAR(100) NOT NULL,
                product_name VARCHAR(255) NOT NULL,
                shop_name VARCHAR(255),
                quantity INT NOT NULL,
                unit_price NUMERIC(15, 2) NOT NULL
            );

            CREATE TABLE IF NOT EXISTS outbox_messages (
                id UUID PRIMARY KEY,
                aggregate_type VARCHAR(100) NOT NULL,
                aggregate_id VARCHAR(100) NOT NULL,
                event_type VARCHAR(100) NOT NULL,
                topic VARCHAR(100) NOT NULL,
                payload TEXT NOT NULL,
                status VARCHAR(50) NOT NULL,
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
                sent_at TIMESTAMP WITH TIME ZONE
            );

            CREATE TABLE IF NOT EXISTS processed_events (
                event_id UUID PRIMARY KEY,
                event_type VARCHAR(100) NOT NULL,
                processed_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            CREATE TABLE IF NOT EXISTS order_disputes (
                id UUID PRIMARY KEY,
                sub_order_id UUID UNIQUE NOT NULL REFERENCES sub_orders(id),
                order_id UUID NOT NULL REFERENCES orders(id),
                shop_id UUID NOT NULL,
                buyer_id UUID NOT NULL,
                status VARCHAR(30) NOT NULL,
                reason TEXT NOT NULL,
                evidence TEXT NOT NULL DEFAULT '',
                resolution TEXT NOT NULL DEFAULT '',
                amount NUMERIC(15, 2) NOT NULL CHECK (amount >= 0),
                created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
            );
        """).execute().subscribe().with(
            rows -> log.info("order_db schema initialized successfully via Quarkus!"),
            err -> log.error("Failed to initialize order_db schema: ", err)
        );
    }
}
