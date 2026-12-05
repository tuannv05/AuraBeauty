package com.cosmetics.payment.adapter.in.web;

import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.payment.adapter.out.persistence.LedgerEntryEntity;
import com.cosmetics.payment.application.PaymentService;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Path("/api/ledger")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class LedgerController {
    private final PaymentService paymentService;
    private final PaymentAccess access;

    public LedgerController(PaymentService paymentService, PaymentAccess access) {
        this.paymentService = paymentService;
        this.access = access;
    }

    @GET
    @Path("/entries")
    public Uni<ApiResponse<List<LedgerEntryEntity>>> getAllEntries(@HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.admin(auth).then(paymentService.getAllLedgerEntries().collectList()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/summary")
    public Uni<ApiResponse<Map<String, Object>>> getSummary(@HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.admin(auth).then(paymentService.getAccountingSummary()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/analytics")
    public Uni<ApiResponse<Map<String, Object>>> getLedgerAnalytics(
            @QueryParam("period") @DefaultValue("7d") String period,
            @QueryParam("shopId") UUID shopId
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), paymentService.getLedgerAnalytics(period, shopId))
                .map(ApiResponse::ok);
    }
}
