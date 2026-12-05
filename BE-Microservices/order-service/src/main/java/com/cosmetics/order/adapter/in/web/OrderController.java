package com.cosmetics.order.adapter.in.web;

import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.order.adapter.out.persistence.OrderEntity;
import com.cosmetics.order.adapter.out.persistence.OrderLineEntity;
import com.cosmetics.order.adapter.out.persistence.SubOrderEntity;
import com.cosmetics.order.application.OrderService;
import com.cosmetics.order.application.FulfillmentService;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Path("/api/orders")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@ApplicationScoped
public class OrderController {
    private final OrderService orderService;
    private final OrderAccess access;
    private final FulfillmentService fulfillment;

    public OrderController(OrderService orderService, OrderAccess access, FulfillmentService fulfillment) {
        this.orderService = orderService;
        this.access = access;
        this.fulfillment = fulfillment;
    }

    public record DisputeRequest(String reason, String evidence) {}
    public record ResolutionRequest(String decision, String reason) {}

    @GET
    @Path("/admin/sub-orders")
    public Uni<ApiResponse<List<SubOrderEntity>>> allSubOrders(@HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.admin(auth).then(fulfillment.allSubOrders().collectList())).map(ApiResponse::ok);
    }

    @GET
    @Path("/disputes")
    public Uni<ApiResponse<List<FulfillmentService.Dispute>>> disputes(@HeaderParam("Authorization") String auth,
                                                                    @QueryParam("shopId") UUID shopId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.identity(auth).flatMap(actor -> {
                    if (shopId != null) return access.shop(auth, shopId).then(fulfillment.list(null, shopId).collectList());
                    return fulfillment.list(actor.roles().contains("ROLE_ADMIN") ? null : actor.id(), null).collectList();
                })).map(ApiResponse::ok);
    }

    @POST
    @Path("/sub-orders/{id}/disputes")
    public Uni<ApiResponse<FulfillmentService.Dispute>> openDispute(@PathParam("id") UUID id,
            @HeaderParam("Authorization") String auth, DisputeRequest request) {
        if (request == null) throw new BadRequestException("Thiếu nội dung yêu cầu");
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.buyer(auth).flatMap(actor -> fulfillment.openDispute(id, actor.id(), request.reason(), request.evidence())))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/disputes/{id}/escalate")
    public Uni<ApiResponse<FulfillmentService.Dispute>> escalate(@PathParam("id") UUID id,
            @HeaderParam("Authorization") String auth, DisputeRequest request) {
        if (request == null) throw new BadRequestException("Thiếu lý do chuyển tranh chấp");
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                fulfillment.findDispute(id).flatMap(dispute -> access.manage(auth, dispute.subOrderId(), false)
                        .then(fulfillment.escalate(id, request.reason())))).map(ApiResponse::ok);
    }

    @PUT
    @Path("/sub-orders/{id}/refund")
    public Uni<ApiResponse<FulfillmentService.Dispute>> refund(@PathParam("id") UUID id,
            @HeaderParam("Authorization") String auth, DisputeRequest request) {
        if (request == null) throw new BadRequestException("Thiếu lý do hoàn tiền");
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.manage(auth, id, false).then(fulfillment.refund(id, request.reason()))).map(ApiResponse::ok);
    }

    @PUT
    @Path("/disputes/{id}/resolve")
    public Uni<ApiResponse<FulfillmentService.Dispute>> resolve(@PathParam("id") UUID id,
            @HeaderParam("Authorization") String auth, ResolutionRequest request) {
        if (request == null) throw new BadRequestException("Thiếu quyết định xử lý");
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.admin(auth).then(fulfillment.resolve(id, request.decision(), request.reason()))).map(ApiResponse::ok);
    }

    @POST
    public Uni<ApiResponse<OrderEntity>> placeOrder(
            OrderService.CheckoutRequest request,
            @HeaderParam("Authorization") String auth,
            @HeaderParam("Idempotency-Key") String idempotencyKey
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.buyer(auth).flatMap(actor -> orderService.placeOrder(actor.id(), request, idempotencyKey)))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{id}")
    public Uni<ApiResponse<OrderEntity>> getOrder(@PathParam("id") UUID id,
                                                 @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), access.order(auth, id))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/my")
    public Uni<ApiResponse<List<OrderEntity>>> getMyOrders(@HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.buyer(auth).flatMap(actor -> orderService.getMyOrders(actor.id()).collectList()))
                .map(ApiResponse::ok);
    }

    public record TrackingRequest(UUID orderId, String phone) {}
    public record TrackingSummary(UUID orderId, String status, java.time.Instant createdAt, List<OrderLineEntity> items) {}

    @POST
    @Path("/lookup")
    public Uni<ApiResponse<TrackingSummary>> lookup(TrackingRequest request) {
        if (request == null || request.orderId() == null || request.phone() == null
                || !request.phone().matches("[+]?[0-9]{8,15}")) {
            throw new BadRequestException("Vui lòng nhập mã đơn và số điện thoại nhận hàng.");
        }
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                orderService.getOrderById(request.orderId())
                        .filter(order -> request.phone().equals(order.getRecipientPhone()))
                        .switchIfEmpty(reactor.core.publisher.Mono.error(new NotFoundException()))
                        .flatMap(order -> orderService.getSubOrdersByOrder(order.getId())
                                .concatMap(part -> orderService.getOrderLines(part.getId()))
                                .collectList()
                                .map(lines -> new TrackingSummary(order.getId(), order.getStatus(), order.getCreatedAt(), lines))))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{orderId}/sub-orders")
    public Uni<ApiResponse<List<SubOrderEntity>>> getSubOrdersByOrder(@PathParam("orderId") UUID orderId,
                                                                   @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.order(auth, orderId).flatMap(order -> orderService.getSubOrdersByOrder(orderId).collectList()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/sub-orders/{subOrderId}/lines")
    public Uni<ApiResponse<List<OrderLineEntity>>> getOrderLines(@PathParam("subOrderId") UUID subOrderId,
                                                               @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.lines(auth, subOrderId).flatMap(sub -> orderService.getOrderLines(subOrderId).collectList()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/sub-orders/shop/{shopId}")
    public Uni<ApiResponse<List<SubOrderEntity>>> getSubOrdersByShop(@PathParam("shopId") UUID shopId,
                                                                  @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.shop(auth, shopId).then(orderService.getSubOrdersByShop(shopId).collectList()))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/sub-orders/{subOrderId}/confirm")
    public Uni<ApiResponse<SubOrderEntity>> confirmSubOrder(
            @PathParam("subOrderId") UUID subOrderId,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.manage(auth, subOrderId, false).flatMap(sub -> orderService.confirmSubOrder(subOrderId, sub.getShopId())))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/sub-orders/{subOrderId}/ship")
    public Uni<ApiResponse<SubOrderEntity>> shipSubOrder(
            @PathParam("subOrderId") UUID subOrderId,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.manage(auth, subOrderId, false).flatMap(sub -> orderService.shipSubOrder(subOrderId, sub.getShopId())))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/sub-orders/{subOrderId}/deliver")
    public Uni<ApiResponse<SubOrderEntity>> deliverSubOrder(
            @PathParam("subOrderId") UUID subOrderId,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.manage(auth, subOrderId, true).flatMap(sub -> orderService.deliverSubOrder(subOrderId, sub.getShopId())))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/sub-orders/{subOrderId}/reject")
    public Uni<ApiResponse<SubOrderEntity>> rejectSubOrder(
            @PathParam("subOrderId") UUID subOrderId,
            @QueryParam("reason") @DefaultValue("Out of stock or cannot fulfill") String reason,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.manage(auth, subOrderId, false).flatMap(sub -> orderService.rejectSubOrder(subOrderId, sub.getShopId(), reason)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/{id}/expire")
    public Uni<ApiResponse<OrderEntity>> expireOrder(@PathParam("id") UUID id,
                                                    @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.order(auth, id).flatMap(order -> orderService.expireOrder(id)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/{id}/cancel")
    public Uni<ApiResponse<OrderEntity>> cancelOrder(
            @PathParam("id") UUID id,
            @QueryParam("reason") @DefaultValue("Cancelled by user") String reason,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.order(auth, id).flatMap(order -> orderService.cancelOrder(id, reason)))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/analytics/platform")
    public Uni<ApiResponse<Map<String, Object>>> getPlatformAnalytics(
            @QueryParam("period") @DefaultValue("7d") String period
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), orderService.getPlatformAnalytics(period))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/analytics/shop/{shopId}")
    public Uni<ApiResponse<Map<String, Object>>> getShopAnalytics(
            @PathParam("shopId") UUID shopId,
            @QueryParam("period") @DefaultValue("30d") String period
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), orderService.getShopAnalytics(shopId, period))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/admin/all")
    public Uni<ApiResponse<List<SubOrderEntity>>> getAllSubOrders(
            @QueryParam("status") String status,
            @QueryParam("shopId") UUID shopId
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), orderService.getAllSubOrders(status, shopId).collectList())
                .map(ApiResponse::ok);
    }
}
