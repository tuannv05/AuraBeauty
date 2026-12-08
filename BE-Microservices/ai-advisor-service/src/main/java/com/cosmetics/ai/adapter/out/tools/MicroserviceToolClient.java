package com.cosmetics.ai.adapter.out.tools;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.*;

/**
 * Non-blocking internal REST tool client enabling AI Advisor to query live catalog,
 * atomic inventory stock, and buyer recent orders without blocking Vert.x EventLoop.
 */
@ApplicationScoped
public class MicroserviceToolClient {
    private static final Logger log = LoggerFactory.getLogger(MicroserviceToolClient.class);

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String catalogUrl;
    private final String inventoryUrl;
    private final String orderUrl;

    @Inject
    public MicroserviceToolClient(
            ObjectMapper objectMapper,
            @ConfigProperty(name = "services.catalog.url", defaultValue = "http://localhost:8082") String catalogUrl,
            @ConfigProperty(name = "services.inventory.url", defaultValue = "http://localhost:8083") String inventoryUrl,
            @ConfigProperty(name = "services.order.url", defaultValue = "http://localhost:8084") String orderUrl
    ) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(2))
                .build();
        this.catalogUrl = catalogUrl.replaceAll("/+$", "");
        this.inventoryUrl = inventoryUrl.replaceAll("/+$", "");
        this.orderUrl = orderUrl.replaceAll("/+$", "");
    }

    public Mono<Map<String, Object>> fetchCatalogProduct(String productId) {
        if (productId == null || productId.isBlank()) {
            return Mono.empty();
        }
        return getJsonData(catalogUrl + "/api/products/" + productId, Map.of())
                .flatMap(node -> {
                    if (!node.isObject()) return Mono.empty();
                    Map<String, Object> map = objectMapper.convertValue(node, new TypeReference<>() {});
                    return Mono.just(map);
                });
    }

    public Mono<List<Map<String, Object>>> fetchCatalogProductsBatch(List<String> productIds) {
        if (productIds == null || productIds.isEmpty()) {
            return Mono.just(List.of());
        }
        return Flux.fromIterable(productIds)
                .take(6)
                .flatMapSequential(id -> fetchCatalogProduct(id).onErrorResume(e -> Mono.empty()))
                .collectList();
    }

    public Mono<Map<String, Object>> fetchLiveStock(String skuOrProductId) {
        if (skuOrProductId == null || skuOrProductId.isBlank()) {
            return Mono.empty();
        }
        return getJsonData(inventoryUrl + "/api/inventory/" + skuOrProductId, Map.of())
                .flatMap(node -> {
                    if (!node.isObject()) return Mono.empty();
                    Map<String, Object> map = objectMapper.convertValue(node, new TypeReference<>() {});
                    return Mono.just(map);
                });
    }

    public Mono<List<Map<String, Object>>> fetchBuyerRecentOrders(UUID userId) {
        if (userId == null) {
            return Mono.just(List.of());
        }
        return getJsonData(orderUrl + "/api/orders/my", Map.of("X-User-Id", userId.toString()))
                .map(node -> {
                    if (!node.isArray()) return List.<Map<String, Object>>of();
                    List<Map<String, Object>> list = new ArrayList<>();
                    int limit = Math.min(5, node.size());
                    for (int i = 0; i < limit; i++) {
                        list.add(objectMapper.convertValue(node.get(i), new TypeReference<>() {}));
                    }
                    return list;
                })
                .defaultIfEmpty(List.of());
    }

    private Mono<JsonNode> getJsonData(String url, Map<String, String> headers) {
        try {
            HttpRequest.Builder builder = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofMillis(2500))
                    .GET();
            if (headers != null) {
                headers.forEach(builder::header);
            }
            return Mono.fromFuture(httpClient.sendAsync(builder.build(), HttpResponse.BodyHandlers.ofString()))
                    .flatMap(resp -> {
                        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                            return Mono.empty();
                        }
                        try {
                            JsonNode root = objectMapper.readTree(resp.body());
                            JsonNode data = root.path("data");
                            return data.isMissingNode() || data.isNull() ? Mono.empty() : Mono.just(data);
                        } catch (Exception e) {
                            log.debug("Tool parse error for {}: {}", url, e.getMessage());
                            return Mono.empty();
                        }
                    })
                    .onErrorResume(err -> {
                        log.debug("Tool call fallback for {}: {}", url, err.getMessage());
                        return Mono.empty();
                    });
        } catch (Exception e) {
            return Mono.empty();
        }
    }
}
