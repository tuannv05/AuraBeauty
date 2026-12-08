package com.cosmetics.payment.adapter.in.web;

import com.cosmetics.common.web.BusinessException;
import com.cosmetics.common.web.ShopAccessClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

@ApplicationScoped
public class PaymentAccess {
    public record Order(BigDecimal totalAmount, String paymentMethod, String status) {}

    private final String orderUrl;
    private final ObjectMapper json;
    private final ShopAccessClient accounts;
    private final boolean sandboxEnabled;
    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(3)).build();

    public PaymentAccess(ObjectMapper json,
                         @ConfigProperty(name = "account.url", defaultValue = "http://localhost:8081") String accountUrl,
                         @ConfigProperty(name = "services.order.url", defaultValue = "http://localhost:8084") String orderUrl,
                         @ConfigProperty(name = "payment.sandbox.enabled", defaultValue = "false") boolean sandboxEnabled) {
        this.json = json;
        this.accounts = new ShopAccessClient(accountUrl);
        this.orderUrl = orderUrl;
        this.sandboxEnabled = sandboxEnabled;
    }

    public Mono<Void> admin(String auth) {
        return accounts.admin(auth);
    }

    public Mono<Void> sandboxAdmin(String auth) {
        return admin(auth).then(Mono.defer(() -> sandboxEnabled ? Mono.empty()
                : Mono.error(new BusinessException(404, "SANDBOX_DISABLED", "Chức năng mô phỏng thanh toán chưa được bật"))));
    }

    public Mono<Order> order(String auth, UUID orderId) {
        if (auth == null || !auth.startsWith("Bearer ")) {
            return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Vui lòng đăng nhập"));
        }
        HttpRequest request = HttpRequest.newBuilder(URI.create(orderUrl + "/api/orders/" + orderId))
                .header("Authorization", auth).timeout(Duration.ofSeconds(8)).GET().build();
        return Mono.fromCompletionStage(() -> http.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                .flatMap(response -> {
                    if (response.statusCode() == 401) return Mono.error(new BusinessException(401, "AUTH_REQUIRED", "Phiên đăng nhập không hợp lệ"));
                    if (response.statusCode() == 403) return Mono.error(new BusinessException(403, "PAYMENT_FORBIDDEN", "Bạn chưa có quyền truy cập thanh toán của đơn này"));
                    if (response.statusCode() == 404) return Mono.error(new BusinessException(404, "ORDER_NOT_FOUND", "Không tìm thấy đơn hàng"));
                    if (response.statusCode() != 200) return Mono.error(unavailable());
                    try {
                        JsonNode data = json.readTree(response.body()).path("data");
                        BigDecimal amount = new BigDecimal(data.path("totalAmount").asText());
                        return Mono.just(new Order(amount, data.path("paymentMethod").asText(), data.path("status").asText()));
                    } catch (Exception error) {
                        return Mono.error(unavailable());
                    }
                }).onErrorMap(error -> !(error instanceof BusinessException), error -> unavailable());
    }

    public String gateway(Order order) {
        return switch (order.paymentMethod()) {
            case "MOMO" -> "MOMO";
            case "QR", "VIETQR" -> "VIETQR";
            default -> throw new BusinessException(409, "QR_NOT_SUPPORTED", "Đơn hàng không sử dụng phương thức thanh toán bằng mã QR");
        };
    }

    public void pending(Order order) {
        if (!"PENDING_PAYMENT".equals(order.status())) {
            throw new BusinessException(409, "ORDER_NOT_PENDING_PAYMENT", "Đơn hàng không ở trạng thái chờ thanh toán");
        }
    }

    private BusinessException unavailable() {
        return new BusinessException(503, "ORDER_UNAVAILABLE", "Chưa xác minh được đơn hàng. Vui lòng thử lại");
    }
}
