package com.cosmetics.payment.adapter.in.web;

import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.payment.adapter.out.persistence.PaymentEntity;
import com.cosmetics.payment.application.PaymentService;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.Map;
import java.util.UUID;

@Path("/api/payments")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class PaymentController {
    private final PaymentService paymentService;
    private final PaymentAccess access;

    public PaymentController(PaymentService paymentService, PaymentAccess access) {
        this.paymentService = paymentService;
        this.access = access;
    }

    @GET
    @Path("/{orderId}")
    public Uni<ApiResponse<PaymentEntity>> getPayment(@PathParam("orderId") UUID orderId,
                                                     @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.order(auth, orderId).flatMap(order -> paymentService.getPaymentByOrderId(orderId)))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/{orderId}/mock-pay")
    public Uni<ApiResponse<PaymentEntity>> mockPay(
            @PathParam("orderId") UUID orderId,
            @QueryParam("success") @DefaultValue("true") boolean success,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.sandboxAdmin(auth).then(access.order(auth, orderId)).flatMap(order -> {
                            access.pending(order);
                            return paymentService.mockPay(orderId, success);
                        }))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/webhook/sandbox-sign")
    public Uni<ApiResponse<Map<String, Object>>> sandboxSignWebhook(Map<String, Object> payload,
                                                                   @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.sandboxAdmin(auth).then(reactor.core.publisher.Mono.fromSupplier(() -> paymentService.signSandboxWebhook(payload))))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/webhook/{gateway}")
    public Uni<ApiResponse<Map<String, Object>>> handleWebhook(
            @PathParam("gateway") String gateway,
            @jakarta.ws.rs.HeaderParam("X-Aura-Signature") String signature,
            @jakarta.ws.rs.HeaderParam("X-Webhook-Event-Id") String webhookEventId,
            Map<String, Object> payload
    ) {
        return Uni.createFrom().converter(
                        UniReactorConverters.fromMono(),
                        paymentService.processWebhook(gateway, payload, signature, webhookEventId)
                )
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{orderId}/escrow-qr")
    public Uni<ApiResponse<Map<String, Object>>> getEscrowQr(
            @PathParam("orderId") UUID orderId,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.order(auth, orderId).flatMap(order -> {
                            access.pending(order);
                            return paymentService.generateEscrowQr(orderId, access.gateway(order), order.totalAmount());
                        }))
                .map(ApiResponse::ok);
    }
}
