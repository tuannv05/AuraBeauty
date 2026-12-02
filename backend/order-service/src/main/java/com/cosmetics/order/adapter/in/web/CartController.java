package com.cosmetics.order.adapter.in.web;

import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.order.adapter.out.persistence.CartItemEntity;
import com.cosmetics.order.application.CartService;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Path("/api/cart")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
@ApplicationScoped
public class CartController {
    private final CartService cartService;
    private final OrderAccess access;

    public CartController(CartService cartService, OrderAccess access) {
        this.cartService = cartService;
        this.access = access;
    }

    public static class AddToCartRequest {
        private String skuCode;
        private String productName;
        private UUID shopId;
        private String shopName;
        private BigDecimal unitPrice;
        private int quantity;

        public AddToCartRequest() {}

        public String getSkuCode() { return skuCode; }
        public void setSkuCode(String skuCode) { this.skuCode = skuCode; }
        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public UUID getShopId() { return shopId; }
        public void setShopId(UUID shopId) { this.shopId = shopId; }
        public String getShopName() { return shopName; }
        public void setShopName(String shopName) { this.shopName = shopName; }
        public BigDecimal getUnitPrice() { return unitPrice; }
        public void setUnitPrice(BigDecimal unitPrice) { this.unitPrice = unitPrice; }
        public int getQuantity() { return quantity; }
        public void setQuantity(int quantity) { this.quantity = quantity; }
    }

    @GET
    public Uni<ApiResponse<List<CartItemEntity>>> getCart(
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        access.buyer(auth).flatMap(actor -> cartService.getCart(actor.id()).collectList()))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/items")
    public Uni<ApiResponse<CartItemEntity>> addToCart(
            AddToCartRequest req,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.buyer(auth).flatMap(actor -> cartService.addToCart(
                        actor.id(), req.getSkuCode(), req.getProductName(), req.getShopId(),
                        req.getShopName() != null ? req.getShopName() : "Official Store",
                        req.getUnitPrice(), req.getQuantity() > 0 ? req.getQuantity() : 1
                ))
        ).map(ApiResponse::ok);
    }

    @DELETE
    @Path("/items/{skuCode}")
    public Uni<ApiResponse<Void>> removeItem(
            @PathParam("skuCode") String skuCode,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.buyer(auth).flatMap(actor ->
                        cartService.removeItem(actor.id(), skuCode).thenReturn(ApiResponse.<Void>ok(null)))
        );
    }

    @DELETE
    public Uni<ApiResponse<Void>> clearCart(
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                access.buyer(auth).flatMap(actor ->
                        cartService.clearCart(actor.id()).thenReturn(ApiResponse.<Void>ok(null)))
        );
    }
}
