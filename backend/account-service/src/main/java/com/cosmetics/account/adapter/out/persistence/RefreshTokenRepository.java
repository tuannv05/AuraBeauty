package com.cosmetics.account.adapter.out.persistence;

import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.UUID;

@ApplicationScoped
public class RefreshTokenRepository {
    private final PgPool pgPool;

    public RefreshTokenRepository(PgPool pgPool) {
        this.pgPool = pgPool;
    }

    public Mono<Void> saveToken(String tokenHash, UUID userId, Instant expiresAt) {
        String sql = """
            INSERT INTO refresh_tokens (token_hash, user_id, revoked, expires_at)
            VALUES ($1, $2, FALSE, $3)
            ON CONFLICT (token_hash) DO UPDATE SET revoked = FALSE, expires_at = EXCLUDED.expires_at
        """;
        OffsetDateTime exp = OffsetDateTime.ofInstant(expiresAt, ZoneOffset.UTC);
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(tokenHash, userId, exp))
                .replaceWithVoid()
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Boolean> isActive(String tokenHash) {
        String sql = "SELECT 1 FROM refresh_tokens WHERE token_hash = $1 AND revoked = FALSE AND expires_at > CURRENT_TIMESTAMP";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(tokenHash))
                .map(rows -> rows.size() > 0)
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Void> revokeToken(String tokenHash) {
        String sql = "UPDATE refresh_tokens SET revoked = TRUE WHERE token_hash = $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(tokenHash))
                .replaceWithVoid()
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Void> revokeAllForUser(UUID userId) {
        String sql = "UPDATE refresh_tokens SET revoked = TRUE WHERE user_id = $1";
        return pgPool.preparedQuery(sql)
                .execute(Tuple.of(userId))
                .replaceWithVoid()
                .convert().with(UniReactorConverters.toMono());
    }
}
