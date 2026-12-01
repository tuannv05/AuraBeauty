package com.cosmetics.order.application;

import com.cosmetics.common.events.KafkaTopics;
import com.cosmetics.common.events.payloads.OrderPlacedPayload;
import com.cosmetics.common.events.payloads.ReleaseStockPayload;
import com.cosmetics.common.outbox.ProcessedEvent;
import com.cosmetics.common.web.BusinessException;
import com.cosmetics.order.adapter.out.catalog.CheckoutCatalog;
import com.cosmetics.order.adapter.out.persistence.*;
import com.cosmetics.order.domain.ProRataDiscountCalculator;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import io.vertx.mutiny.pgclient.PgPool;
import io.vertx.mutiny.sqlclient.SqlConnection;
import io.vertx.mutiny.sqlclient.Tuple;
import jakarta.enterprise.context.ApplicationScoped;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.time.Instant;
import java.util.*;

@ApplicationScoped
public class OrderService {
    private static final Logger log = LoggerFactory.getLogger(OrderService.class);

    private final OrderRepository orderRepository;
    private final SubOrderRepository subOrderRepository;
    private final OrderLineRepository orderLineRepository;
    private final CartItemRepository cartItemRepository;
    private final QuarkusProcessedEventRepository processedEventRepository;
    private final QuarkusOutboxHelper outboxHelper;
    private final PgPool pool;
    private final CheckoutCatalog catalog;
    private final ObjectMapper json;

    public OrderService(
            OrderRepository orderRepository,
            SubOrderRepository subOrderRepository,
            OrderLineRepository orderLineRepository,
            CartItemRepository cartItemRepository,
            QuarkusProcessedEventRepository processedEventRepository,
            QuarkusOutboxHelper outboxHelper, PgPool pool, CheckoutCatalog catalog, ObjectMapper json
    ) {
        this.orderRepository = orderRepository;
        this.subOrderRepository = subOrderRepository;
        this.orderLineRepository = orderLineRepository;
        this.cartItemRepository = cartItemRepository;
        this.processedEventRepository = processedEventRepository;
        this.outboxHelper = outboxHelper;
        this.pool = pool;
        this.catalog = catalog;
        this.json = json;
    }

    public static class CheckoutRequest {
        private String recipientName;
        private String recipientPhone;
        private String shippingAddress;
        private String paymentMethod; // COD, MOMO, VIETQR, VNPAY, WALLET, CARD
        private String voucherCode;
        private String shippingMethod;
        private BigDecimal expectedTotal;
        public String getShippingMethod() { return shippingMethod; }
        public void setShippingMethod(String shippingMethod) { this.shippingMethod = shippingMethod; }
        public BigDecimal getExpectedTotal() { return expectedTotal; }
        public void setExpectedTotal(BigDecimal expectedTotal) { this.expectedTotal = expectedTotal; }
        private List<SelectedItem> items;
        private boolean fromCart;
        public boolean isFromCart() { return fromCart; }
        public void setFromCart(boolean fromCart) { this.fromCart = fromCart; }

        public List<SelectedItem> getItems() { return items; }
        public void setItems(List<SelectedItem> items) { this.items = items; }

        public CheckoutRequest() {}
        public CheckoutRequest(String recipientName, String recipientPhone, String shippingAddress) {
            this(recipientName, recipientPhone, shippingAddress, "COD");
        }
        public CheckoutRequest(String recipientName, String recipientPhone, String shippingAddress, String paymentMethod) {
            this.recipientName = recipientName;
            this.recipientPhone = recipientPhone;
            this.shippingAddress = shippingAddress;
            this.paymentMethod = paymentMethod;
        }

        public String getRecipientName() { return recipientName; }
        public void setRecipientName(String recipientName) { this.recipientName = recipientName; }
        public String getRecipientPhone() { return recipientPhone; }
        public void setRecipientPhone(String recipientPhone) { this.recipientPhone = recipientPhone; }
        public String getShippingAddress() { return shippingAddress; }
        public void setShippingAddress(String shippingAddress) { this.shippingAddress = shippingAddress; }
        public String getPaymentMethod() { return paymentMethod; }
        public void setPaymentMethod(String paymentMethod) { this.paymentMethod = paymentMethod; }
        public String getVoucherCode() { return voucherCode; }
        public void setVoucherCode(String voucherCode) { this.voucherCode = voucherCode; }
    }

    public record SelectedItem(String productId, @com.fasterxml.jackson.annotation.JsonAlias("variantSku") String skuCode, int quantity) {}

    public Mono<OrderEntity> placeOrder(UUID buyerId, CheckoutRequest request) {
        return placeOrder(buyerId, request, null);
    }

    public Mono<OrderEntity> placeOrder(UUID buyerId, CheckoutRequest request, String idempotencyKey) {
        if (request == null || request.getShippingAddress() == null || request.getShippingAddress().isBlank()) {
            return Mono.error(new BusinessException(400, "SHIPPING_ADDRESS_REQUIRED", "Vui lòng nhập địa chỉ giao hàng"));
        }
        String key = idempotencyKey == null || idempotencyKey.isBlank() ? null : idempotencyKey.trim();
        if (key != null && key.length() > 128) return Mono.error(new BusinessException(400, "INVALID_KEY", "Mã yêu cầu quá dài"));
        String scoped = key == null ? null : digest((buyerId + ":" + key).getBytes(StandardCharsets.UTF_8));
        String fingerprint;
        try {
            fingerprint = digest(json.writeValueAsBytes(request));
        } catch (JsonProcessingException e) {
            return Mono.error(new BusinessException(400, "INVALID_CHECKOUT", "Yêu cầu đặt hàng không hợp lệ"));
        }
        return pool.withTransaction(connection -> connection.preparedQuery("SELECT pg_advisory_xact_lock($1)")
                .execute(Tuple.of(buyerId.getMostSignificantBits() ^ buyerId.getLeastSignificantBits()))
                .chain(() -> {
                    Mono<OrderEntity> previous = key == null ? Mono.empty() : orderRepository.findCheckout(connection, buyerId, scoped, key, fingerprint);
                    return Uni.createFrom().converter(UniReactorConverters.fromMono(), previous.switchIfEmpty(Mono.defer(() ->
                            createAndPersistOrder(connection, buyerId, request, scoped, fingerprint))));
                })).convert().with(UniReactorConverters.toMono());
    }

    private static String digest(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    private BigDecimal computeVoucherDiscount(BigDecimal subtotal, String voucherCode) {
        if (voucherCode == null || voucherCode.isBlank()) {
            return BigDecimal.ZERO;
        }
        String code = voucherCode.trim().toUpperCase();
        return switch (code) {
            case "NEW10" -> {
                if (subtotal.compareTo(BigDecimal.valueOf(200_000)) < 0) {
                    throw new BusinessException(400, "VOUCHER_MIN_AMOUNT", "Mã NEW10 yêu cầu đơn tối thiểu 200.000đ");
                }
                BigDecimal raw = subtotal.multiply(BigDecimal.valueOf(0.10)).setScale(0, java.math.RoundingMode.HALF_UP);
                yield raw.min(BigDecimal.valueOf(100_000));
            }
            case "AURA50K" -> {
                if (subtotal.compareTo(BigDecimal.valueOf(400_000)) < 0) {
                    throw new BusinessException(400, "VOUCHER_MIN_AMOUNT", "Mã AURA50K yêu cầu đơn tối thiểu 400.000đ");
                }
                yield BigDecimal.valueOf(50_000);
            }
            case "FREESHIP" -> {
                if (subtotal.compareTo(BigDecimal.valueOf(299_000)) < 0) {
                    throw new BusinessException(400, "VOUCHER_MIN_AMOUNT", "Mã FREESHIP yêu cầu đơn tối thiểu 299.000đ");
                }
                yield BigDecimal.valueOf(30_000);
            }
            default -> throw new BusinessException(400, "INVALID_VOUCHER", "Mã voucher không hợp lệ hoặc đã hết hạn: " + code);
        };
    }

    private BigDecimal shippingFee(BigDecimal subtotal, String method) {
        if (method == null) return BigDecimal.ZERO;
        int surcharge = switch (method) {
            case "STANDARD" -> 0;
            case "EXPRESS" -> 15_000;
            case "NOW2H" -> 35_000;
            default -> throw new BusinessException(400, "INVALID_SHIPPING", "Phương thức vận chuyển không hợp lệ");
        };
        return BigDecimal.valueOf(surcharge + (subtotal.compareTo(BigDecimal.valueOf(299_000)) < 0 ? 30_000 : 0));
    }

    private Mono<OrderEntity> createAndPersistOrder(SqlConnection connection, UUID buyerId, CheckoutRequest request, String idempotencyKey, String fingerprint) {
        boolean savedCart = request.getItems() == null;
        Mono<List<SelectedItem>> selection = savedCart
                ? cartItemRepository.findByBuyerId(connection, buyerId, true)
                        .map(it -> new SelectedItem(null, it.getSkuCode(), it.getQuantity())).collectList()
                : Mono.just(request.getItems());
        return selection.flatMap(selected -> {
                    if (selected.isEmpty() || selected.size() > 100) {
                        throw new BusinessException(400, "INVALID_CART", "Vui lòng chọn từ 1 đến 100 phân loại");
                    }
                    Set<String> skus = new HashSet<>();
                    for (SelectedItem item : selected) {
                        if (item == null || item.skuCode() == null || item.skuCode().isBlank() || item.skuCode().length() > 100
                                || item.quantity() < 1 || !skus.add(item.skuCode())) {
                            throw new BusinessException(400, "INVALID_ITEM", "Mã phân loại hoặc số lượng không hợp lệ");
                        }
                    }
                    return Flux.fromIterable(selected)
                            .flatMapSequential(it -> catalog.resolve(buyerId, it.productId(), it.skuCode(), it.quantity()), 8)
                            .collectList();
                })
                .flatMap(cartItems -> {
                    // Calculate subtotal and voucher discount
                    BigDecimal subtotal = cartItems.stream()
                            .map(item -> item.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity())))
                            .reduce(BigDecimal.ZERO, BigDecimal::add);

                    String cleanVoucher = (request.getVoucherCode() != null && !request.getVoucherCode().isBlank())
                            ? request.getVoucherCode().trim().toUpperCase()
                            : null;
                    BigDecimal discountAmount = computeVoucherDiscount(subtotal, cleanVoucher);
                    BigDecimal shipping = shippingFee(subtotal, request.getShippingMethod());
                    BigDecimal totalAmount = subtotal.subtract(discountAmount).max(BigDecimal.ZERO).add(shipping);
                    if (request.getExpectedTotal() != null && totalAmount.compareTo(request.getExpectedTotal()) != 0) {
                        throw new BusinessException(409, "PRICE_CHANGED", "Giá hoặc ưu đãi đã thay đổi. Vui lòng kiểm tra lại giỏ hàng.");
                    }

                    UUID orderId = UUID.randomUUID();
                    String paymentMethod = request.getPaymentMethod() != null ? request.getPaymentMethod().toUpperCase() : "COD";
                    if (!Set.of("COD", "MOMO", "VIETQR", "QR", "VNPAY", "WALLET", "CARD").contains(paymentMethod)) {
                        throw new BusinessException(400, "PAYMENT_METHOD_UNAVAILABLE", "Phương thức thanh toán chưa được hỗ trợ");
                    }
                    boolean isOnline = !"COD".equals(paymentMethod);
                    String initialStatus = isOnline ? "PENDING_PAYMENT" : "CREATED";
                    String subInitialStatus = isOnline ? "PENDING_PAYMENT" : "PENDING";

                    OrderEntity order = new OrderEntity(
                            orderId,
                            buyerId,
                            initialStatus,
                            totalAmount,
                            request.getRecipientName(),
                            request.getRecipientPhone(),
                            request.getShippingAddress(),
                            paymentMethod
                    );
                    order.setIdempotencyKey(idempotencyKey);
                    order.setVoucherCode(cleanVoucher);
                    order.setDiscountAmount(discountAmount);
                    order.setShippingMethod(request.getShippingMethod());
                    order.setShippingFee(shipping);

                    // Group by ShopId to split into Sub-orders
                    Map<UUID, List<CartItemEntity>> shopGroups = new LinkedHashMap<>();
                    for (CartItemEntity item : cartItems) {
                        shopGroups.computeIfAbsent(item.getShopId(), k -> new ArrayList<>()).add(item);
                    }

                    List<SubOrderEntity> subOrders = new ArrayList<>();
                    List<OrderLineEntity> orderLines = new ArrayList<>();
                    List<OrderPlacedPayload.SubOrderDto> subOrderDtos = new ArrayList<>();
                    List<OrderPlacedPayload.ItemDto> itemDtos = new ArrayList<>();

                    Map<UUID, BigDecimal> shopTotals = new LinkedHashMap<>();
                    shopGroups.forEach((shop, items) -> shopTotals.put(shop, items.stream()
                            .map(i -> i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity())))
                            .reduce(BigDecimal.ZERO, BigDecimal::add)));
                    for (var allocation : ProRataDiscountCalculator.allocate(shopTotals, discountAmount)) {
                        UUID shopId = allocation.shopId();
                        List<CartItemEntity> items = shopGroups.get(shopId);
                        BigDecimal subTotal = allocation.payableAmount();

                        UUID subOrderId = UUID.randomUUID();
                        SubOrderEntity subOrder = new SubOrderEntity(subOrderId, orderId, shopId, subInitialStatus, subTotal);
                        subOrders.add(subOrder);
                        subOrderDtos.add(new OrderPlacedPayload.SubOrderDto(subOrderId, shopId, subTotal));

                        for (CartItemEntity i : items) {
                            UUID lineId = UUID.randomUUID();
                            BigDecimal lineTotal = i.getUnitPrice().multiply(BigDecimal.valueOf(i.getQuantity()));
                            orderLines.add(new OrderLineEntity(lineId, subOrderId, i.getSkuCode(), i.getProductName(), i.getQuantity(), i.getUnitPrice(), lineTotal));
                            itemDtos.add(new OrderPlacedPayload.ItemDto(subOrderId, i.getSkuCode(), i.getProductName(), i.getQuantity(), i.getUnitPrice()));
                        }
                    }

                    OrderPlacedPayload payload = new OrderPlacedPayload();
                    payload.setOrderId(orderId);
                    payload.setBuyerId(buyerId);
                    payload.setTotalAmount(totalAmount);
                    payload.setSubOrders(subOrderDtos);
                    payload.setItems(itemDtos);

                    return orderRepository.save(connection, order)
                            .thenMany(Flux.fromIterable(subOrders).concatMap(sub -> subOrderRepository.save(connection, sub)))
                            .thenMany(Flux.fromIterable(orderLines).concatMap(line -> orderLineRepository.save(connection, line)))
                            .then(outboxHelper.recordEvent(
                                    connection,
                                    KafkaTopics.ORDER_EVENTS,
                                    "Order",
                                    orderId.toString(),
                                    "OrderPlaced",
                                    payload
                            ))
                            .then(connection.preparedQuery("UPDATE orders SET checkout_hash = $2 WHERE id = $1")
                                    .execute(Tuple.of(orderId, fingerprint)).convert().with(UniReactorConverters.toMono()))
                            .then(savedCart || request.isFromCart() ? consumeCartItems(connection, buyerId, cartItems) : Mono.empty())
                            .thenReturn(order);
                });
    }

    private Mono<Void> consumeCartItems(SqlConnection connection, UUID buyerId, List<CartItemEntity> purchased) {
        Map<String, Integer> remaining = new HashMap<>();
        purchased.forEach(item -> remaining.put(item.getSkuCode(), item.getQuantity()));
        return cartItemRepository.findByBuyerId(connection, buyerId, true).concatMap(item -> {
            int consumed = Math.min(item.getQuantity(), remaining.getOrDefault(item.getSkuCode(), 0));
            if (consumed <= 0) return Mono.empty();
            remaining.computeIfPresent(item.getSkuCode(), (sku, count) -> count - consumed);
            var change = consumed == item.getQuantity()
                    ? connection.preparedQuery("DELETE FROM cart_items WHERE id = $1").execute(Tuple.of(item.getId()))
                    : connection.preparedQuery("UPDATE cart_items SET quantity = quantity - $2 WHERE id = $1").execute(Tuple.of(item.getId(), consumed));
            return change.convert().with(UniReactorConverters.toMono());
        }).then();
    }

    public Mono<OrderEntity> getOrderById(UUID orderId) {
        return orderRepository.findById(orderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "ORDER_NOT_FOUND", "Order not found")));
    }

    public Flux<OrderEntity> getMyOrders(UUID buyerId) {
        return orderRepository.findByBuyerIdOrderByCreatedAtDesc(buyerId);
    }

    public Flux<SubOrderEntity> getSubOrdersByShop(UUID shopId) {
        return subOrderRepository.findByShopIdOrderByCreatedAtDesc(shopId);
    }

    public Flux<SubOrderEntity> getSubOrdersByOrder(UUID orderId) {
        return subOrderRepository.findByOrderId(orderId);
    }

    public Flux<OrderLineEntity> getOrderLines(UUID subOrderId) {
        return orderLineRepository.findBySubOrderId(subOrderId);
    }

    public Mono<SubOrderEntity> confirmSubOrder(UUID subOrderId, UUID shopId) {
        return subOrderRepository.findById(subOrderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "SUB_ORDER_NOT_FOUND", "Sub-order not found")))
                .flatMap(sub -> {
                    sub.setStatus("CONFIRMED");
                    sub.setUpdatedAt(Instant.now());
                    return subOrderRepository.save(sub);
                });
    }

    public Mono<SubOrderEntity> shipSubOrder(UUID subOrderId, UUID shopId) {
        return subOrderRepository.findById(subOrderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "SUB_ORDER_NOT_FOUND", "Sub-order not found")))
                .flatMap(sub -> {
                    sub.setStatus("SHIPPED");
                    sub.setUpdatedAt(Instant.now());
                    return subOrderRepository.save(sub);
                });
    }

    public Mono<SubOrderEntity> deliverSubOrder(UUID subOrderId, UUID shopId) {
        return subOrderRepository.findById(subOrderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "SUB_ORDER_NOT_FOUND", "Sub-order not found")))
                .flatMap(sub -> {
                    sub.setStatus("DELIVERED");
                    sub.setUpdatedAt(Instant.now());
                    return subOrderRepository.save(sub)
                            .flatMap(saved -> outboxHelper.recordEvent(
                                    KafkaTopics.ORDER_EVENTS,
                                    "SubOrder",
                                    saved.getId().toString(),
                                    "SubOrderDelivered",
                                    Map.of("subOrderId", saved.getId(), "orderId", saved.getOrderId(), "shopId", saved.getShopId(), "subTotal", saved.getSubTotal())
                            ).thenReturn(saved));
                });
    }

    public Mono<SubOrderEntity> rejectSubOrder(UUID subOrderId, UUID shopId, String reason) {
        return subOrderRepository.findById(subOrderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "SUB_ORDER_NOT_FOUND", "Sub-order not found")))
                .flatMap(sub -> {
                    sub.setStatus("REJECTED");
                    sub.setUpdatedAt(Instant.now());
                    return subOrderRepository.save(sub)
                            .flatMap(saved -> outboxHelper.recordEvent(
                                    KafkaTopics.ORDER_EVENTS,
                                    "SubOrder",
                                    saved.getId().toString(),
                                    "SubOrderRejected",
                                    Map.of("subOrderId", saved.getId(), "orderId", saved.getOrderId(), "shopId", saved.getShopId(), "subTotal", saved.getSubTotal(), "reason", reason)
                            ).thenReturn(saved));
                });
    }

    // Saga event listeners
    public Mono<Void> handleInventoryReserved(UUID eventId, UUID orderId) {
        return processedEventRepository.existsById(eventId)
                .flatMap(exists -> {
                    if (Boolean.TRUE.equals(exists)) return Mono.empty();
                    return orderRepository.confirmInventoryReservation(orderId)
                            .then(processedEventRepository.save(new ProcessedEvent(eventId, "InventoryReserved")))
                            .then();
                });
    }

    public Mono<Void> handleInventoryRejected(UUID eventId, UUID orderId, String reason) {
        return processedEventRepository.existsById(eventId)
                .flatMap(exists -> {
                    if (Boolean.TRUE.equals(exists)) return Mono.empty();
                    return orderRepository.findById(orderId)
                            .flatMap(order -> {
                                order.setStatus("CANCELLED");
                                order.setUpdatedAt(Instant.now());
                                return orderRepository.save(order);
                            })
                            .then(subOrderRepository.findByOrderId(orderId)
                                    .flatMap(sub -> {
                                        sub.setStatus("REJECTED");
                                        return subOrderRepository.save(sub);
                                    }).then())
                            .then(processedEventRepository.save(new ProcessedEvent(eventId, "InventoryRejected")))
                            .then();
                });
    }

    public Mono<Void> handlePaymentSucceeded(UUID eventId, UUID orderId) {
        return processedEventRepository.existsById(eventId)
                .flatMap(exists -> {
                    if (Boolean.TRUE.equals(exists)) return Mono.empty();
                    return orderRepository.findById(orderId)
                            .flatMap(order -> {
                                order.setStatus("PAID");
                                order.setUpdatedAt(Instant.now());
                                return orderRepository.save(order);
                            })
                            .then(subOrderRepository.findByOrderId(orderId)
                                    .flatMap(sub -> {
                                        sub.setStatus("READY_FOR_PROCESSING");
                                        return subOrderRepository.save(sub);
                                    }).then())
                            .then(processedEventRepository.save(new ProcessedEvent(eventId, "PaymentSucceeded")))
                            .then();
                });
    }

    public Mono<Void> handlePaymentFailed(UUID eventId, UUID orderId, String reason) {
        return processedEventRepository.existsById(eventId)
                .flatMap(exists -> {
                    if (Boolean.TRUE.equals(exists)) return Mono.empty();
                    return orderRepository.findById(orderId)
                            .flatMap(order -> {
                                order.setStatus("CANCELLED");
                                order.setUpdatedAt(Instant.now());
                                return orderRepository.save(order);
                            })
                            .then(subOrderRepository.findByOrderId(orderId)
                                    .flatMap(sub -> {
                                        sub.setStatus("REJECTED");
                                        return subOrderRepository.save(sub);
                                    }).then())
                            .then(outboxHelper.recordEvent(
                                    KafkaTopics.ORDER_EVENTS,
                                    "Order",
                                    orderId.toString(),
                                    "ReleaseStock",
                                    new ReleaseStockPayload(orderId, reason)
                            ))
                            .then(processedEventRepository.save(new ProcessedEvent(eventId, "PaymentFailed")))
                            .then();
                });
    }

    public Mono<OrderEntity> expireOrder(UUID orderId) {
        return orderRepository.findById(orderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "ORDER_NOT_FOUND", "Order not found: " + orderId)))
                .flatMap(order -> {
                    if ("PAID".equals(order.getStatus()) || "COMPLETED".equals(order.getStatus())) {
                        return Mono.error(new BusinessException(400, "ORDER_ALREADY_PAID", "Order already paid"));
                    }
                    order.setStatus("EXPIRED");
                    order.setUpdatedAt(Instant.now());
                    return orderRepository.save(order)
                            .then(subOrderRepository.findByOrderId(orderId)
                                    .flatMap(sub -> {
                                        sub.setStatus("CANCELLED");
                                        sub.setUpdatedAt(Instant.now());
                                        return subOrderRepository.save(sub);
                                    }).then())
                            .then(outboxHelper.recordEvent(
                                    KafkaTopics.ORDER_EVENTS,
                                    "Order",
                                    orderId.toString(),
                                    "ReleaseStock",
                                    new ReleaseStockPayload(orderId, "Payment expired (15-minute timeout)")
                            ))
                            .thenReturn(order);
                });
    }

    public Mono<OrderEntity> cancelOrder(UUID orderId, String reason) {
        return orderRepository.findById(orderId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "ORDER_NOT_FOUND", "Order not found: " + orderId)))
                .flatMap(order -> {
                    if ("COMPLETED".equals(order.getStatus())) {
                        return Mono.error(new BusinessException(400, "ORDER_COMPLETED", "Cannot cancel completed order"));
                    }
                    order.setStatus("CANCELLED");
                    order.setUpdatedAt(Instant.now());
                    return orderRepository.save(order)
                            .then(subOrderRepository.findByOrderId(orderId)
                                    .flatMap(sub -> {
                                        sub.setStatus("REJECTED");
                                        return subOrderRepository.save(sub);
                                    }).then())
                            .then(outboxHelper.recordEvent(
                                    KafkaTopics.ORDER_EVENTS,
                                    "Order",
                                    orderId.toString(),
                                    "ReleaseStock",
                                    new ReleaseStockPayload(orderId, reason != null ? reason : "Order cancelled by buyer/system")
                            ))
                            .thenReturn(order);
                });
    }
}
