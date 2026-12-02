package com.cosmetics.account.adapter.in.web;

import com.cosmetics.account.application.UserService;
import com.cosmetics.account.application.dto.AddressDto;
import com.cosmetics.account.application.dto.ChangePasswordRequest;
import com.cosmetics.account.application.dto.SkinProfileDto;
import com.cosmetics.account.application.dto.UpdateProfileRequest;
import com.cosmetics.account.application.dto.UserProfileDto;
import com.cosmetics.common.web.ApiResponse;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.validation.Valid;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;
import java.util.UUID;

@Path("/api/users")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class UserController {
    private final UserService userService;
    private final AccountIdentity identity;

    public UserController(UserService userService, AccountIdentity identity) {
        this.userService = userService;
        this.identity = identity;
    }

    @GET
    @Path("/me")
    public Uni<ApiResponse<UserProfileDto>> getMyProfile(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/profile")
    public Uni<ApiResponse<UserProfileDto>> updateProfile(
            @Valid UpdateProfileRequest request,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.updateProfile(profile.getId(), request)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/change-password")
    public Uni<ApiResponse<String>> changePassword(
            @Valid ChangePasswordRequest request,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.changePassword(profile.getId(), request)))
                .map(v -> ApiResponse.ok("Đổi mật khẩu thành công"));
    }

    @GET
    @Path("/skin-profile")
    public Uni<ApiResponse<SkinProfileDto>> getSkinProfile(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.getSkinProfile(profile.getId())))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/skin-profile")
    public Uni<ApiResponse<SkinProfileDto>> updateSkinProfile(
            SkinProfileDto dto,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.updateSkinProfile(profile.getId(), dto)))
                .map(ApiResponse::ok);
    }

    // Address Book Endpoints
    @GET
    @Path("/addresses")
    public Uni<ApiResponse<List<AddressDto>>> getAddresses(
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.getAddresses(profile.getId()).collectList()))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/addresses")
    public Uni<Response> addAddress(
            AddressDto dto,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.addAddress(profile.getId(), dto)))
                .map(addr -> Response.status(Response.Status.CREATED).entity(ApiResponse.ok(addr)).build());
    }

    @DELETE
    @Path("/addresses/{id}")
    public Uni<ApiResponse<String>> deleteAddress(
            @PathParam("id") UUID id,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.deleteAddress(profile.getId(), id)))
                .map(v -> ApiResponse.ok("Đã xóa địa chỉ thành công"));
    }

    @PUT
    @Path("/addresses/{id}/default")
    public Uni<ApiResponse<AddressDto>> setDefaultAddress(
            @PathParam("id") UUID id,
            @HeaderParam("Authorization") String authHeader
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), identity.profile(authHeader).flatMap(profile -> userService.setDefaultAddress(profile.getId(), id)))
                .map(ApiResponse::ok);
    }
}
