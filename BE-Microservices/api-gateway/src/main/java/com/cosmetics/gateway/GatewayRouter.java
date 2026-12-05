package com.cosmetics.gateway;

import com.cosmetics.gateway.filter.JwtValidator;
import com.cosmetics.gateway.filter.RateLimiter;
import io.jsonwebtoken.Claims;
import io.quarkus.runtime.StartupEvent;
import io.vertx.core.Vertx;
import io.vertx.core.http.*;
import io.vertx.ext.web.Router;
import io.vertx.ext.web.RoutingContext;
import io.vertx.ext.web.handler.BodyHandler;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.stream.Collectors;

@ApplicationScoped
public class GatewayRouter {
    private static final Logger log = LoggerFactory.getLogger(GatewayRouter.class);

    private final JwtValidator jwtValidator;
    private final RateLimiter rateLimiter;
    private final String serviceHost;
    private final Set<String> allowedOrigins;
    private HttpClient httpClient;

    GatewayRouter(JwtValidator jwtValidator, String serviceHost, String allowedOriginsConfig) {
        this(jwtValidator, new RateLimiter(), serviceHost, allowedOriginsConfig);
    }

    @Inject
    public GatewayRouter(
            JwtValidator jwtValidator,
            RateLimiter rateLimiter,
            @ConfigProperty(name = "gateway.service.host", defaultValue = "localhost") String serviceHost,
            @ConfigProperty(name = "gateway.cors.allowed-origins", defaultValue = "http://localhost:3000,http://127.0.0.1:3000") String allowedOriginsConfig
    ) {
        this.jwtValidator = jwtValidator;
        this.rateLimiter = rateLimiter != null ? rateLimiter : new RateLimiter();
        this.serviceHost = (serviceHost == null || serviceHost.isBlank()) ? "localhost" : serviceHost.trim();
        this.allowedOrigins = parseAllowedOrigins(allowedOriginsConfig);
    }

    private static Set<String> parseAllowedOrigins(String config) {
        if (config == null || config.isBlank()) {
            return Set.of("http://localhost:3000", "http://127.0.0.1:3000");
        }
        return Arrays.stream(config.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .collect(Collectors.toUnmodifiableSet());
    }

    void init(@Observes StartupEvent ev, Router router, Vertx vertx) {
        this.httpClient = vertx.createHttpClient(new HttpClientOptions()
                .setKeepAlive(true)
                .setMaxPoolSize(100)
                .setConnectTimeout(10000)
                .setIdleTimeout(60));

        router.route("/api/*").handler(BodyHandler.create());
        router.route("/api/*").handler(this::handleApiRequest);
        log.info("API Gateway routes initialized on Vert.x router successfully!");
    }

    private void handleApiRequest(RoutingContext rc) {
        HttpServerRequest serverReq = rc.request();
        HttpServerResponse serverResp = rc.response();
        String path = serverReq.path();

        // 1. CORS Preflight
        if (serverReq.method() == HttpMethod.OPTIONS) {
            addCorsHeaders(serverReq, serverResp);
            serverResp.setStatusCode(204).end();
            return;
        }

        addCorsHeaders(serverReq, serverResp);

        // 2. Reactive Rate Limiting
        String forwardedFor = serverReq.getHeader("X-Forwarded-For");
        String clientIp = (forwardedFor != null && !forwardedFor.isBlank())
                ? forwardedFor.split(",")[0].trim()
                : (serverReq.remoteAddress() != null ? serverReq.remoteAddress().host() : "unknown");
        RateLimiter.RateLimitResult rateLimit = rateLimiter.check(clientIp, path);
        serverResp.putHeader("X-RateLimit-Limit", String.valueOf(rateLimit.limit()));
        serverResp.putHeader("X-RateLimit-Remaining", String.valueOf(rateLimit.remaining()));
        if (!rateLimit.allowed()) {
            serverResp.setStatusCode(429)
                    .putHeader("Retry-After", String.valueOf(rateLimit.retryAfterSeconds()))
                    .putHeader("Content-Type", "application/json")
                    .end("{\"status\":429,\"error\":\"TOO_MANY_REQUESTS\",\"message\":\"Quá nhiều yêu cầu. Vui lòng thử lại sau.\"}");
            return;
        }

        // 2.5 Correlation ID
        String correlationId = serverReq.getHeader("X-Correlation-Id");
        if (correlationId == null || correlationId.isBlank()) {
            correlationId = UUID.randomUUID().toString();
        }
        serverResp.putHeader("X-Correlation-Id", correlationId);

        // 3. Authentication & Authorization
        String userId = null;
        String email = null;
        String roles = "";

        boolean isPublicPrefix = (path.equals("/api/orders/lookup") && serverReq.method() == HttpMethod.POST)
                || path.startsWith("/api/auth/")
                || path.startsWith("/api/advisor/")
                || (path.startsWith("/api/payments/webhook/") && !path.equals("/api/payments/webhook/sandbox-sign"));
        boolean isPublicGet = serverReq.method() == HttpMethod.GET &&
                (path.startsWith("/api/products") || path.startsWith("/api/shops") || path.startsWith("/api/advisor")
                        || path.startsWith("/api/inventory/availability/"));

        String authHeader = serverReq.getHeader("Authorization");
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.substring(7);
            Claims claims = jwtValidator.parseClaims(token);
            if (claims != null) {
                userId = claims.getSubject();
                email = claims.get("email", String.class);
                Object rolesObj = claims.get("roles");
                if (rolesObj instanceof List<?> list) {
                    roles = String.join(",", list.stream().map(Object::toString).toList());
                }
            } else if (!isPublicPrefix && !isPublicGet) {
                serverResp.setStatusCode(401)
                        .putHeader("Content-Type", "application/json")
                        .end("{\"status\":401,\"error\":\"UNAUTHORIZED\",\"message\":\"Invalid JWT token\"}");
                return;
            }
        } else if (!isPublicPrefix && !isPublicGet) {
            serverResp.setStatusCode(401)
                    .putHeader("Content-Type", "application/json")
                    .end("{\"status\":401,\"error\":\"UNAUTHORIZED\",\"message\":\"Missing or invalid Authorization header\"}");
            return;
        }

        // 3.5 RBAC Guard for Admin routes
        boolean requiresAdmin = path.startsWith("/api/admin/")
                || path.startsWith("/api/products/admin/")
                || path.startsWith("/api/ledger/")
                || path.equals("/api/payments/webhook/sandbox-sign");
        if (requiresAdmin) {
            boolean hasAdminRole = java.util.Arrays.stream(roles.split(","))
                    .map(String::trim)
                    .anyMatch("ROLE_ADMIN"::equals);
            if (!hasAdminRole) {
                serverResp.setStatusCode(403)
                        .putHeader("Content-Type", "application/json")
                        .end("{\"status\":403,\"error\":\"FORBIDDEN\",\"message\":\"Admin role required\"}");
                return;
            }
        }

        // 4. Resolve Target Port
        int targetPort = resolveTargetPort(path);
        if (targetPort <= 0) {
            serverResp.setStatusCode(404)
                    .putHeader("Content-Type", "application/json")
                    .end("{\"status\":404,\"error\":\"NOT_FOUND\",\"message\":\"No service found for path " + path + "\"}");
            return;
        }

        // 5. Proxy forwarding
        final String finalCorrId = correlationId;
        final String finalUserId = userId;
        final String finalEmail = email;
        final String finalRoles = roles;

        httpClient.request(serverReq.method(), targetPort, serviceHost, serverReq.uri())
                .onSuccess(clientReq -> {
                    // Copy safe request headers (strip client-spoofed identity headers)
                    for (Map.Entry<String, String> header : serverReq.headers()) {
                        String key = header.getKey();
                        if (!"host".equalsIgnoreCase(key)
                                && !"content-length".equalsIgnoreCase(key)
                                && !"x-user-id".equalsIgnoreCase(key)
                                && !"x-user-email".equalsIgnoreCase(key)
                                && !"x-user-roles".equalsIgnoreCase(key)
                                && !"x-user-role".equalsIgnoreCase(key)) {
                            clientReq.headers().add(key, header.getValue());
                        }
                    }
                    clientReq.headers().set("Host", serviceHost + ":" + targetPort);
                    clientReq.headers().set("X-Correlation-Id", finalCorrId);
                    if (finalUserId != null) clientReq.headers().set("X-User-Id", finalUserId);
                    if (finalEmail != null) clientReq.headers().set("X-User-Email", finalEmail);
                    if (!finalRoles.isEmpty()) clientReq.headers().set("X-User-Roles", finalRoles);

                    // Hook response handler
                    clientReq.response().onSuccess(clientResp -> {
                        serverResp.setStatusCode(clientResp.statusCode());
                        serverResp.setChunked(true);
                        for (Map.Entry<String, String> header : clientResp.headers()) {
                            String key = header.getKey();
                            if (!"transfer-encoding".equalsIgnoreCase(key) && !"content-length".equalsIgnoreCase(key)) {
                                serverResp.headers().add(key, header.getValue());
                            }
                        }
                        serverResp.headers().set("X-Correlation-Id", finalCorrId);
                        addCorsHeaders(serverReq, serverResp);

                        clientResp.pipeTo(serverResp).onFailure(err -> {
                            log.warn("Response pipe broken for {}: {}", path, err.getMessage());
                        });
                    }).onFailure(err -> {
                        log.error("Failed to receive response from target {}: {}", path, err.getMessage());
                        if (!serverResp.ended()) {
                            serverResp.setStatusCode(502).end("Bad Gateway: " + err.getMessage());
                        }
                    });

                    // Forward body
                    if (serverReq.method() == HttpMethod.GET || serverReq.method() == HttpMethod.HEAD) {
                        clientReq.end();
                    } else {
                        io.vertx.core.buffer.Buffer body = rc.body().buffer();
                        if (body != null && body.length() > 0) {
                            clientReq.end(body);
                        } else {
                            clientReq.end();
                        }
                    }
                })
                .onFailure(err -> {
                    log.error("Connection failed to {}:{} - {}", serviceHost, targetPort, err.getMessage());
                    if (!serverResp.ended()) {
                        serverResp.setStatusCode(503).end("Service Unavailable on port " + targetPort);
                    }
                });
    }

    int resolveTargetPort(String path) {
        if (path == null) {
            return -1;
        }
        if (path.startsWith("/api/auth") || path.startsWith("/api/users") || path.startsWith("/api/v1/accounts") || path.startsWith("/api/shops") || path.startsWith("/api/admin/shops")) {
            return 8081; // account-service
        } else if (path.startsWith("/api/products")) {
            return 8082; // catalog-service
        } else if (path.startsWith("/api/inventory")) {
            return 8083; // inventory-service
        } else if (path.startsWith("/api/cart") || path.startsWith("/api/orders")) {
            return 8084; // order-service
        } else if (path.startsWith("/api/payments") || path.startsWith("/api/ledger")) {
            return 8085; // payment-service
        } else if (path.startsWith("/api/advisor")) {
            return 8086; // ai-advisor-service
        }
        return -1;
    }

    private void addCorsHeaders(HttpServerRequest req, HttpServerResponse resp) {
        String origin = req.getHeader("Origin");
        if (origin != null && !origin.isBlank()) {
            boolean isLocalhost = origin.startsWith("http://localhost:") || origin.startsWith("http://127.0.0.1:");
            if (allowedOrigins.contains("*") || allowedOrigins.contains(origin) || isLocalhost) {
                resp.putHeader("Access-Control-Allow-Origin", origin);
                resp.putHeader("Access-Control-Allow-Credentials", "true");
                resp.putHeader("Vary", "Origin");
            }
        }
        resp.putHeader("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS, HEAD");
        resp.putHeader("Access-Control-Allow-Headers", "Authorization, Content-Type, Accept, X-Requested-With, X-Correlation-Id, X-User-Id, X-User-Roles, X-User-Email, X-Buyer-Id, Idempotency-Key");
        resp.putHeader("Access-Control-Max-Age", "3600");
    }
}
