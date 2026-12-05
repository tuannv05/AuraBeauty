package com.cosmetics.inventory.adapter.in.web;

import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.common.web.ShopAccessClient;
import com.cosmetics.inventory.adapter.out.persistence.StockItemEntity;
import com.cosmetics.inventory.application.InventoryService;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import org.eclipse.microprofile.config.inject.ConfigProperty;

import java.util.Map;

import java.util.List;

@Path("/api/inventory")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class InventoryController {
    private final InventoryService inventoryService;
    private final ShopAccessClient shopAccess;

    public InventoryController(InventoryService inventoryService,
                               @ConfigProperty(name = "account.url", defaultValue = "http://localhost:8081") String accountUrl) {
        this.inventoryService = inventoryService;
        this.shopAccess = new ShopAccessClient(accountUrl);
    }

    @GET
    @Path("/alerts")
    public Uni<ApiResponse<List<StockItemEntity>>> getLowStockAlerts(
            @QueryParam("threshold") @DefaultValue("15") int threshold
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), inventoryService.getLowStockAlerts(threshold).collectList())
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{skuCode}")
    public Uni<ApiResponse<StockItemEntity>> getStock(@PathParam("skuCode") String skuCode) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), inventoryService.getStock(skuCode))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/availability/{skuCode}")
    public Uni<ApiResponse<Integer>> getAvailability(@PathParam("skuCode") String skuCode,
                                                     @QueryParam("productId") String productId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), inventoryService.getStock(skuCode))
                .map(stock -> ApiResponse.ok(stock.getProductId().equals(productId) ? stock.getOnHand() - stock.getReserved() : 0));
    }

    @PUT
    @Path("/{skuCode}/stock")
    public Uni<ApiResponse<StockItemEntity>> updateOnHand(
            @PathParam("skuCode") String skuCode,
            @QueryParam("onHand") Integer onHand,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                inventoryService.getStock(skuCode).flatMap(stock -> shopAccess.seller(stock.getShopId(), auth)
                        .then(inventoryService.updateOnHand(skuCode, stock.getShopId(), onHand))))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/maintenance/release-expired")
    public Uni<ApiResponse<Map<String, Object>>> releaseExpired() {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), inventoryService.releaseExpiredReservations())
                .map(count -> ApiResponse.ok(Map.of("releasedCount", count)));
    }
}
