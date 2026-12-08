package com.cosmetics.account.adapter.in.web;

import com.cosmetics.account.application.ShopService;
import com.cosmetics.account.application.dto.ShopRegisterRequest;
import com.cosmetics.account.application.dto.ShopResponseDto;
import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.common.web.BusinessException;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;
import java.util.UUID;

@Path("/api")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ShopController {
    private final ShopService shopService;
    private final AccountIdentity identity;

    public ShopController(ShopService shopService, AccountIdentity identity) {
        this.shopService = shopService;
        this.identity = identity;
    }

    @GET
    @Path("/shops/access")
    public Uni<Response> catalogAccess(@HeaderParam("Authorization") String auth, @QueryParam("role") String role,
            @QueryParam("shopId") UUID shopId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(auth).flatMap(profile -> {
            if (!("ROLE_SELLER".equals(role) || "ROLE_ADMIN".equals(role)) || !profile.getRoles().contains(role))
                return reactor.core.publisher.Mono.error(new BusinessException(403, "FORBIDDEN", "Tài khoản chưa có quyền thực hiện thao tác"));
            if ("ROLE_ADMIN".equals(role)) return reactor.core.publisher.Mono.just(Response.noContent().build());
            if (shopId == null) return reactor.core.publisher.Mono.error(new BusinessException(400, "SHOP_REQUIRED", "Vui lòng chọn gian hàng"));
            return shopService.getShopById(shopId).map(shop -> {
                if (!shop.getOwnerId().equals(profile.getId()) || !"APPROVED".equals(shop.getStatus()))
                    throw new BusinessException(403, "FORBIDDEN", "Gian hàng chưa duyệt hoặc thuộc tài khoản khác");
                return Response.noContent().build();
            });
        }));
    }

    @GET
    @Path("/shops/identity")
    public Uni<ApiResponse<java.util.Map<String, Object>>> identity(@HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(auth))
                .map(profile -> ApiResponse.ok(java.util.Map.of("id", profile.getId().toString(), "roles", profile.getRoles())));
    }

    @POST
    @Path("/shops/register")
    public Uni<Response> registerShop(
            @Valid ShopRegisterRequest request,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> shopService.registerShop(profile.getId(), request)))
                .map(shop -> Response.status(Response.Status.CREATED).entity(ApiResponse.ok(shop)).build());
    }

    @GET
    @Path("/shops/my")
    public Uni<ApiResponse<List<ShopResponseDto>>> getMyShops(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> shopService.getMyShops(profile.getId()).collectList()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/shops/{id}")
    public Uni<ApiResponse<ShopResponseDto>> getShopById(@PathParam("id") UUID id) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), shopService.getShopById(id))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/admin/shops")
    public Uni<ApiResponse<List<ShopResponseDto>>> getAllShops(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.admin(authHeader).flatMap(profile -> shopService.getAllShops().collectList()))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/admin/shops/pending")
    public Uni<ApiResponse<List<ShopResponseDto>>> getPendingShops(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.admin(authHeader).flatMap(profile -> shopService.getPendingShops().collectList()))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/admin/shops/{id}/approve")
    public Uni<ApiResponse<ShopResponseDto>> approveShop(
            @PathParam("id") UUID id,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.admin(authHeader).flatMap(profile -> shopService.approveShop(id)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/admin/shops/{id}/reject")
    public Uni<ApiResponse<ShopResponseDto>> rejectShop(
            @PathParam("id") UUID id,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.admin(authHeader).flatMap(profile -> shopService.rejectShop(id)))
                .map(ApiResponse::ok);
    }
}
