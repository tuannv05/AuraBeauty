package com.cosmetics.order.adapter.out.catalog;

import com.cosmetics.common.web.BusinessException;
import com.cosmetics.order.adapter.out.persistence.CartItemEntity;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.UUID;

@ApplicationScoped
public class CheckoutCatalog {
    private final String catalogUrl;
    private final String inventoryUrl;
    private final ObjectMapper json;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

    public CheckoutCatalog(@ConfigProperty(name = "services.catalog.url", defaultValue = "http://localhost:8082") String catalogUrl,
                           @ConfigProperty(name = "services.inventory.url", defaultValue = "http://localhost:8083") String inventoryUrl, ObjectMapper json) {
        this.catalogUrl = catalogUrl;
        this.inventoryUrl = inventoryUrl;
        this.json = json;
    }

    record Variant(String productId, UUID shopId, String productName, String skuCode, BigDecimal price) {}

    public Mono<CartItemEntity> resolve(UUID buyerId, String productId, String skuCode, int quantity) {
        String path = URLEncoder.encode(skuCode, StandardCharsets.UTF_8).replace("+", "%20");
        HttpRequest request = HttpRequest.newBuilder(URI.create(catalogUrl + "/api/products/sku/" + path + "/checkout"))
                .timeout(Duration.ofSeconds(5)).GET().build();
        return Mono.fromFuture(() -> http.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                .map(response -> {
                    if (response.statusCode() == 404 || response.statusCode() == 409) {
                        throw new BusinessException(409, "SKU_UNAVAILABLE", "Phân loại sản phẩm hiện không bán: " + skuCode);
                    }
                    if (response.statusCode() != 200) throw unavailable();
                    try {
                        Variant variant = json.treeToValue(json.readTree(response.body()).path("data"), Variant.class);
                        if (variant == null || variant.shopId() == null || variant.price() == null || variant.price().signum() <= 0
                                || variant.productName() == null || !skuCode.equals(variant.skuCode())) throw unavailable();
                        if (productId != null && !productId.equals(variant.productId())) {
                            throw new BusinessException(409, "SKU_MISMATCH", "Phân loại đã chọn không thuộc sản phẩm");
                        }
                        return variant;
                    } catch (JsonProcessingException e) {
                        throw unavailable();
                    }
                }).onErrorMap(e -> !(e instanceof BusinessException), e -> unavailable())
                .flatMap(variant -> checkStock(path, variant, quantity).thenReturn(new CartItemEntity(
                        null, buyerId, variant.shopId(), skuCode, variant.productName(), null, quantity, variant.price())));
    }

    private Mono<Void> checkStock(String path, Variant variant, int quantity) {
        HttpRequest request = HttpRequest.newBuilder(URI.create(inventoryUrl + "/api/inventory/" + path))
                .timeout(Duration.ofSeconds(5)).GET().build();
        return Mono.fromFuture(() -> http.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                .map(response -> {
                    try {
                        var body = json.readTree(response.body());
                        var stock = body.path("data");
                        if (response.statusCode() == 404 || "STOCK_NOT_FOUND".equals(body.path("errorCode").asText())
                                || (response.statusCode() == 200 && stock.path("onHand").isIntegralNumber() && stock.path("reserved").isIntegralNumber()
                                && stock.path("onHand").asLong() - stock.path("reserved").asLong() < quantity)) {
                            throw new BusinessException(409, "INSUFFICIENT_STOCK", "Số lượng còn bán không đủ cho phân loại đã chọn");
                        }
                        if (response.statusCode() != 200 || !stock.path("onHand").isIntegralNumber() || !stock.path("reserved").isIntegralNumber()) {
                            throw new IllegalStateException("Invalid inventory response");
                        }
                        if (!variant.productId().equals(stock.path("productId").asText())
                                || !variant.shopId().toString().equals(stock.path("shopId").asText())) {
                            throw new BusinessException(409, "SKU_STOCK_MISMATCH", "Tồn kho không khớp sản phẩm và gian hàng đã chọn");
                        }
                        return true;
                    } catch (JsonProcessingException e) {
                        throw new IllegalStateException(e);
                    }
                }).onErrorMap(e -> !(e instanceof BusinessException), e ->
                        new BusinessException(503, "INVENTORY_UNAVAILABLE", "Chưa xác nhận được tồn kho. Vui lòng thử lại.")).then();
    }

    private static BusinessException unavailable() {
        return new BusinessException(503, "CATALOG_UNAVAILABLE", "Chưa xác nhận được giá từ danh mục. Vui lòng thử lại.");
    }
}
