package com.cosmetics.ai.config;

import com.cosmetics.ai.adapter.out.persistence.VectorStoreRepository;
import com.cosmetics.ai.application.EmbeddingModelService;
import com.cosmetics.ai.domain.AuraPolicyKnowledge;
import io.quarkus.runtime.StartupEvent;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Arrays;
import java.util.UUID;

@ApplicationScoped
public class DatabaseInitializer {
    private static final Logger log = LoggerFactory.getLogger(DatabaseInitializer.class);

    private final PgPool pgPool;
    private final EmbeddingModelService embeddingModelService;

    public DatabaseInitializer(PgPool pgPool, EmbeddingModelService embeddingModelService) {
        this.pgPool = pgPool;
        this.embeddingModelService = embeddingModelService;
    }

    void onStart(@Observes StartupEvent ev) {
        log.info("Initializing ai_db pgvector schema with Quarkus Reactive PgPool...");
        pgPool.query("""
            CREATE EXTENSION IF NOT EXISTS vector;

            CREATE TABLE IF NOT EXISTS knowledge_chunks (
                id UUID PRIMARY KEY,
                product_id VARCHAR(100) NOT NULL,
                shop_id UUID NOT NULL,
                title VARCHAR(255) NOT NULL,
                content TEXT NOT NULL,
                metadata TEXT,
                embedding vector(384)
            );

            CREATE TABLE IF NOT EXISTS chat_messages (
                id UUID PRIMARY KEY,
                conversation_id UUID NOT NULL,
                role VARCHAR(50) NOT NULL,
                content TEXT NOT NULL,
                citations VARCHAR(255),
                created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
            );

            CREATE INDEX IF NOT EXISTS idx_chunks_hnsw ON knowledge_chunks USING hnsw (embedding vector_cosine_ops);
        """).execute().subscribe().with(
            rows -> {
                log.info("ai_db pgvector schema initialized successfully via Quarkus!");
                seedPolicyKnowledge();
            },
            err -> log.error("Failed to initialize ai_db schema: ", err)
        );
    }

    public void seedPolicyKnowledge() {
        log.info("Seeding AuraPolicyKnowledge chunks into knowledge_chunks table (384-dim, 0đ API cost)...");
        UUID platformShopId = UUID.fromString("00000000-0000-0000-0000-000000000001");
        String insertSql = """
            INSERT INTO knowledge_chunks (id, product_id, shop_id, title, content, metadata, embedding)
            VALUES ($1, $2, $3, $4, $5, $6, $7::vector)
            ON CONFLICT (id) DO UPDATE
            SET title = EXCLUDED.title,
                content = EXCLUDED.content,
                metadata = EXCLUDED.metadata,
                embedding = EXCLUDED.embedding
        """;

        for (AuraPolicyKnowledge.PolicyChunk chunk : AuraPolicyKnowledge.getAllChunks()) {
            float[] embedding = embeddingModelService.generateEmbedding(chunk.content());
            String vecStr = VectorStoreRepository.formatVector(embedding);
            pgPool.preparedQuery(insertSql)
                .execute(Tuple.wrap(Arrays.asList(
                    chunk.id(),
                    chunk.policyKey(),
                    platformShopId,
                    chunk.title(),
                    chunk.content(),
                    chunk.metadataJson(),
                    vecStr
                )))
                .subscribe().with(
                    r -> log.info("Successfully seeded policy chunk: {} ({})", chunk.title(), chunk.policyKey()),
                    err -> log.warn("Policy chunk seeding notice for {}: {}", chunk.policyKey(), err.getMessage())
                );
        }
    }
}
