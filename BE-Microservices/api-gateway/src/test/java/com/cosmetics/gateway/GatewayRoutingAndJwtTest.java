package com.cosmetics.gateway;

import com.cosmetics.gateway.filter.JwtValidator;
import io.jsonwebtoken.Claims;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("API Gateway Routing & JWT Validation Unit Tests")
class GatewayRoutingAndJwtTest {

    private static final String TEST_SECRET = "defaultSecretKeyForCosmeticsPlatformProjectMustBeLongEnough123456789";

    @Test
    @DisplayName("1. Resolves target microservice ports accurately for all platform API prefixes")
    void testResolveTargetPortForAllRoutes() {
        JwtValidator validator = new JwtValidator(TEST_SECRET);
        GatewayRouter router = new GatewayRouter(validator, "localhost", "http://localhost:3000");

        assertEquals(8081, router.resolveTargetPort("/api/auth/login"));
        assertEquals(8081, router.resolveTargetPort("/api/users/me"));
        assertEquals(8081, router.resolveTargetPort("/api/v1/accounts"));
        assertEquals(8081, router.resolveTargetPort("/api/shops/my"));
        assertEquals(8081, router.resolveTargetPort("/api/admin/shops"));

        assertEquals(8082, router.resolveTargetPort("/api/products"));
        assertEquals(8082, router.resolveTargetPort("/api/products/123"));

        assertEquals(8083, router.resolveTargetPort("/api/inventory/alerts"));

        assertEquals(8084, router.resolveTargetPort("/api/cart"));
        assertEquals(8084, router.resolveTargetPort("/api/orders/my"));

        assertEquals(8085, router.resolveTargetPort("/api/payments/123"));
        assertEquals(8085, router.resolveTargetPort("/api/ledger/summary"));

        assertEquals(8086, router.resolveTargetPort("/api/advisor/chat"));

        assertEquals(-1, router.resolveTargetPort("/api/unknown"));
        assertEquals(-1, router.resolveTargetPort(null));
    }

    @Test
    @DisplayName("2. Parses valid HS256 JWT token with subject, email, and roles")
    void testJwtValidatorAcceptsValidToken() {
        JwtValidator validator = new JwtValidator(TEST_SECRET);
        SecretKey key = Keys.hmacShaKeyFor(TEST_SECRET.getBytes(StandardCharsets.UTF_8));

        String token = Jwts.builder()
                .subject("00000000-0000-0000-0000-000000000003")
                .claim("email", "buyer@cosmetics.com")
                .claim("roles", List.of("ROLE_BUYER"))
                .issuedAt(Date.from(Instant.now()))
                .expiration(Date.from(Instant.now().plusSeconds(3600)))
                .signWith(key)
                .compact();

        Claims claims = validator.parseClaims(token);
        assertNotNull(claims);
        assertEquals("00000000-0000-0000-0000-000000000003", claims.getSubject());
        assertEquals("buyer@cosmetics.com", claims.get("email", String.class));
        assertEquals(List.of("ROLE_BUYER"), claims.get("roles", List.class));
    }

    @Test
    @DisplayName("3. Rejects tokens signed with wrong secret or malformed JWT strings")
    void testJwtValidatorRejectsInvalidTokens() {
        JwtValidator validator = new JwtValidator(TEST_SECRET);
        SecretKey wrongKey = Keys.hmacShaKeyFor(
                "anotherCompletelyDifferentSecretKeyThatMustFailVerification123456".getBytes(StandardCharsets.UTF_8)
        );

        String wrongSecretToken = Jwts.builder()
                .subject("00000000-0000-0000-0000-000000000001")
                .signWith(wrongKey)
                .compact();

        assertNull(validator.parseClaims(wrongSecretToken));
        assertNull(validator.parseClaims("not.a.valid.jwt"));
        assertNull(validator.parseClaims(""));
    }
}
