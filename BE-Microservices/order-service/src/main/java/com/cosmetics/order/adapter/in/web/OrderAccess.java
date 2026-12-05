package com.cosmetics.order.adapter.in.web;

import com.cosmetics.common.web.BusinessException;
import com.cosmetics.common.web.ShopAccessClient;
import com.cosmetics.order.adapter.out.persistence.OrderEntity;
import com.cosmetics.order.adapter.out.persistence.SubOrderEntity;
import com.cosmetics.order.application.OrderService;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class OrderAccess {
    public record Actor(UUID id, List<String> roles) {
        boolean admin() { return roles.contains("ROLE_ADMIN"); }
    }

    private final OrderService orders;
    private final ObjectMapper json;
    private final String accountUrl;
    private final ShopAccessClient shops;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

    public OrderAccess(OrderService orders, ObjectMapper json,
                       @ConfigProperty(name = "account.url", defaultValue = "http://localhost:8081") String accountUrl) {
        this.orders = orders;
        this.json = json;
        this.accountUrl = accountUrl;
        this.shops = new ShopAccessClient(accountUrl);
    }

    public Mono<Actor> identity(String auth) {
        if (auth == null || !auth.startsWith("Bearer ")) {
            return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Vui lòng đăng nhập"));
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(accountUrl + "/api/shops/identity"))
                .header("Authorization", auth).timeout(Duration.ofSeconds(5)).GET().build();
        return Mono.fromCompletionStage(() -> http.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                .flatMap(response -> {
                    if (response.statusCode() == 401) {
                        return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Phiên đăng nhập không hợp lệ"));
                    }
                    if (response.statusCode() == 403) return Mono.error(forbidden());
                    if (response.statusCode() != 200) return Mono.error(unavailable());
                    try {
                        var data = json.readTree(response.body()).path("data");
                        List<String> roles = json.convertValue(data.path("roles"),
                                new com.fasterxml.jackson.core.type.TypeReference<List<String>>() {});
                        return Mono.just(new Actor(UUID.fromString(data.path("id").asText()), roles));
                    } catch (Exception error) {
                        return Mono.error(unavailable());
                    }
                }).onErrorMap(error -> !(error instanceof BusinessException), error -> unavailable());
    }

    public Mono<Actor> buyer(String auth) {
        return identity(auth).flatMap(actor -> actor.roles().contains("ROLE_BUYER") || actor.admin()
                ? Mono.just(actor) : Mono.error(forbidden()));
    }

    public Mono<Void> admin(String auth) {
        return identity(auth).flatMap(actor -> actor.admin() ? Mono.empty() : Mono.error(forbidden()));
    }

    public Mono<OrderEntity> order(String auth, UUID orderId) {
        return identity(auth).flatMap(actor -> orders.getOrderById(orderId)
                .flatMap(order -> actor.admin() || actor.id().equals(order.getBuyerId())
                        ? Mono.just(order) : Mono.error(forbidden())));
    }

    public Mono<SubOrderEntity> lines(String auth, UUID subOrderId) {
        return identity(auth).flatMap(actor -> orders.getSubOrderById(subOrderId).flatMap(sub -> {
            if (actor.admin()) return Mono.just(sub);
            return orders.getOrderById(sub.getOrderId()).flatMap(order ->
                    actor.id().equals(order.getBuyerId()) ? Mono.just(sub)
                            : shops.seller(sub.getShopId(), auth).thenReturn(sub));
        }));
    }

    public Mono<Void> shop(String auth, UUID shopId) {
        return identity(auth).flatMap(actor -> actor.admin() ? Mono.empty() : shops.seller(shopId, auth));
    }

    public Mono<SubOrderEntity> manage(String auth, UUID subOrderId, boolean allowBuyer) {
        return identity(auth).flatMap(actor -> orders.getSubOrderById(subOrderId).flatMap(sub -> {
            if (actor.admin()) return Mono.just(sub);
            if (allowBuyer) {
                return orders.getOrderById(sub.getOrderId()).flatMap(order ->
                        actor.id().equals(order.getBuyerId()) ? Mono.just(sub)
                                : shops.seller(sub.getShopId(), auth).thenReturn(sub));
            }
            return shops.seller(sub.getShopId(), auth).thenReturn(sub);
        }));
    }

    private BusinessException forbidden() {
        return new BusinessException(403, "ORDER_FORBIDDEN", "Bạn chưa có quyền truy cập đơn hàng này");
    }

    private BusinessException unavailable() {
        return new BusinessException(503, "ACCOUNT_UNAVAILABLE", "Chưa xác minh được tài khoản. Vui lòng thử lại");
    }
}
