package com.cosmetics.common.web;

import reactor.core.publisher.Mono;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

public class ShopAccessClient {
    private final HttpClient client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();
    private final String accountUrl;

    public ShopAccessClient(String accountUrl) {
        this.accountUrl = accountUrl;
    }

    public Mono<Void> seller(UUID shopId, String auth) {
        if (shopId == null) return Mono.error(new BusinessException(400, "SHOP_REQUIRED", "Vui lòng chọn gian hàng"));
        return authorize(auth, "ROLE_SELLER&shopId=" + shopId);
    }

    public Mono<Void> admin(String auth) {
        return authorize(auth, "ROLE_ADMIN");
    }

    private Mono<Void> authorize(String auth, String query) {
        if (auth == null || !auth.startsWith("Bearer ")) return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Vui lòng đăng nhập lại"));
        HttpRequest request = HttpRequest.newBuilder(URI.create(accountUrl + "/api/shops/access?role=" + query))
                .header("Authorization", auth).timeout(Duration.ofSeconds(5)).GET().build();
        return Mono.fromCompletionStage(() -> client.sendAsync(request, HttpResponse.BodyHandlers.discarding()))
                .flatMap(response -> switch (response.statusCode()) {
                    case 204 -> Mono.<Void>empty();
                    case 401 -> Mono.<Void>error(new BusinessException(401, "AUTH_REQUIRED", "Phiên đăng nhập đã hết hạn"));
                    case 403, 404 -> Mono.<Void>error(new BusinessException(403, "FORBIDDEN", "Tài khoản chưa có quyền thực hiện thao tác này"));
                    default -> Mono.<Void>error(unavailable());
                }).onErrorMap(e -> !(e instanceof BusinessException), e -> unavailable());
    }

    private BusinessException unavailable() {
        return new BusinessException(503, "ACCOUNT_UNAVAILABLE", "Chưa kiểm tra được gian hàng. Vui lòng thử lại.");
    }
}
