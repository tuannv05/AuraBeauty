package com.cosmetics.catalog.adapter.in.web;

import com.cosmetics.catalog.adapter.out.persistence.ProductDocument;
import com.cosmetics.catalog.adapter.out.persistence.ProductQuestionDocument;
import com.cosmetics.catalog.adapter.out.persistence.ProductReviewDocument;
import com.cosmetics.catalog.application.ProductService;
import com.cosmetics.catalog.adapter.out.account.ShopOwnership;
import com.cosmetics.common.web.BusinessException;
import com.cosmetics.common.web.ApiResponse;
import com.cosmetics.common.web.SecurityHeaderUtils;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@Path("/api/products")
@Produces(MediaType.APPLICATION_JSON)
@Consumes(MediaType.APPLICATION_JSON)
public class ProductController {
    private final ProductService productService;
    private final ShopOwnership ownership;

    public ProductController(ProductService productService, ShopOwnership ownership) {
        this.productService = productService;
        this.ownership = ownership;
    }

    @POST
    public Uni<Response> createDraft(
            ProductDocument product,
            @HeaderParam("Authorization") String auth,
            @HeaderParam("Idempotency-Key") UUID requestId
    ) {
        if (product == null) throw new BusinessException(400, "INVALID_PRODUCT", "Thiếu thông tin sản phẩm");
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.seller(product.getShopId(), auth)
                .then(reactor.core.publisher.Mono.defer(() -> productService.createDraft(product, requestId))))
                .map(doc -> Response.status(Response.Status.CREATED).entity(ApiResponse.ok(doc)).build());
    }

    @PUT
    @Path("/{id}/submit")
    public Uni<ApiResponse<ProductDocument>> submitForReview(
            @PathParam("id") String id,
            @HeaderParam("Authorization") String auth,
            @HeaderParam("X-Shop-Id") UUID shopId
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.seller(shopId, auth)
                        .then(productService.submitForReview(id, shopId)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/admin/{id}/approve")
    public Uni<ApiResponse<ProductDocument>> approveProduct(@PathParam("id") String id,
            @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.admin(auth).then(productService.approveProduct(id)))
                .map(ApiResponse::ok);
    }

    @PUT
    @Path("/admin/{id}/reject")
    public Uni<ApiResponse<ProductDocument>> rejectProduct(
            @PathParam("id") String id,
            @QueryParam("reason") String reason,
            @HeaderParam("Authorization") String auth
    ) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.admin(auth).then(productService.rejectProduct(id, reason)))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/seller/{shopId}")
    public Uni<ApiResponse<List<ProductDocument>>> sellerProducts(@PathParam("shopId") UUID shopId,
            @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.seller(shopId, auth)
                .then(productService.sellerProducts(shopId).collectList())).map(ApiResponse::ok);
    }

    @GET
    @Path("/admin/moderation")
    public Uni<ApiResponse<List<ProductDocument>>> moderation(@QueryParam("status") @DefaultValue("SUBMITTED") String status,
            @HeaderParam("Authorization") String auth) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), ownership.admin(auth).then(productService.moderation(status).collectList())).map(ApiResponse::ok);
    }

    @GET
    public Uni<ApiResponse<List<ProductDocument>>> search(
            @QueryParam("q") String q,
            @QueryParam("keyword") String keyword,
            @QueryParam("search") String search,
            @QueryParam("category") String category,
            @QueryParam("skinType") String skinType,
            @QueryParam("concern") String concern,
            @QueryParam("activeGroup") String activeGroup,
            @QueryParam("badge") String badge,
            @QueryParam("texture") String texture,
            @QueryParam("origin") String origin,
            @QueryParam("priceBucket") String priceBucket
    ) {
        String effectiveQuery = (q != null && !q.isBlank()) ? q : ((keyword != null && !keyword.isBlank()) ? keyword : search);
        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                productService.search(effectiveQuery, category, skinType, concern, activeGroup, badge, texture, origin, priceBucket).collectList())
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{id}")
    public Uni<ApiResponse<ProductDocument>> getById(@PathParam("id") String id) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getById(id))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/shop/{shopId}")
    public Uni<ApiResponse<List<ProductDocument>>> getByShopId(@PathParam("shopId") UUID shopId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getByShopId(shopId).collectList())
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/sku/{skuCode}")
    public Uni<ApiResponse<ProductDocument.VariantSubDoc>> getBySku(@PathParam("skuCode") String skuCode) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getVariantBySku(skuCode))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/sku/{skuCode}/checkout")
    public Uni<ApiResponse<ProductService.CheckoutVariant>> getCheckoutVariant(@PathParam("skuCode") String skuCode) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getCheckoutVariant(skuCode))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/{id}/reviews")
    public Uni<ApiResponse<List<ProductReviewDocument>>> getReviews(@PathParam("id") String id) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getReviews(id).collectList())
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/{id}/reviews")
    public Uni<Response> addReview(
            @PathParam("id") String id,
            @HeaderParam("X-User-Id") String userIdHeader,
            @HeaderParam("X-User-Email") String userEmail,
            Map<String, Object> body
    ) {
        UUID userId = SecurityHeaderUtils.parseUserId(userIdHeader);
        int rating = body != null && body.get("rating") instanceof Number n ? n.intValue() : 5;
        String comment = body != null && body.get("comment") != null ? String.valueOf(body.get("comment")) : "";
        String authorName = body != null && body.get("authorName") != null ? String.valueOf(body.get("authorName")) : userEmail;
        String skinType = body != null && body.get("skinType") != null ? String.valueOf(body.get("skinType")) : "COMBINATION";
        String variantName = body != null && body.get("variantName") != null ? String.valueOf(body.get("variantName")) : "Bản Tiêu Chuẩn";

        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        productService.addReview(id, userId, authorName, skinType, rating, comment, variantName))
                .map(doc -> Response.status(Response.Status.CREATED).entity(ApiResponse.ok(doc)).build());
    }

    @GET
    @Path("/{id}/questions")
    public Uni<ApiResponse<List<ProductQuestionDocument>>> getQuestions(@PathParam("id") String id) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), productService.getQuestions(id).collectList())
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/{id}/questions")
    public Uni<Response> addQuestion(
            @PathParam("id") String id,
            @HeaderParam("X-User-Id") String userIdHeader,
            @HeaderParam("X-User-Email") String userEmail,
            Map<String, Object> body
    ) {
        UUID userId = SecurityHeaderUtils.parseUserId(userIdHeader);
        String question = body != null && body.get("question") != null ? String.valueOf(body.get("question")) : "";
        String authorName = body != null && body.get("authorName") != null ? String.valueOf(body.get("authorName")) : userEmail;

        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        productService.addQuestion(id, userId, authorName, question))
                .map(doc -> Response.status(Response.Status.CREATED).entity(ApiResponse.ok(doc)).build());
    }

    @PUT
    @Path("/{id}/questions/{qId}/answer")
    public Uni<ApiResponse<ProductQuestionDocument>> answerQuestion(
            @PathParam("id") String id,
            @PathParam("qId") String qId,
            Map<String, Object> body
    ) {
        String answer = body != null && body.get("answer") != null ? String.valueOf(body.get("answer")) : "";
        String answeredBy = body != null && body.get("answeredBy") != null ? String.valueOf(body.get("answeredBy")) : "Dược Sĩ Aura Mall";

        return Uni.createFrom().converter(UniReactorConverters.fromMono(),
                        productService.answerQuestion(qId, answer, answeredBy))
                .map(ApiResponse::ok);
    }
}
