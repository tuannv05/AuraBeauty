package com.cosmetics.ai.adapter.in.web;

import com.cosmetics.ai.adapter.out.persistence.ChatMessageEntity;
import com.cosmetics.ai.application.AiAdvisorService;
import com.cosmetics.ai.application.AiAdvisorService.VtoChatContext;
import com.cosmetics.ai.domain.DeterministicInciConflictEngine;
import com.cosmetics.ai.domain.SkinCyclingRoutineEngine;
import com.cosmetics.ai.domain.model.graph.KnowledgeGraphDto;
import com.cosmetics.ai.domain.model.graph.SkinRoutineGraphAnalysis;
import com.cosmetics.common.web.ApiResponse;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.smallrye.mutiny.Multi;
import io.smallrye.mutiny.Uni;
import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.ws.rs.*;
import jakarta.ws.rs.core.Context;
import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.sse.OutboundSseEvent;
import jakarta.ws.rs.sse.Sse;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Path("/api/advisor")
@ApplicationScoped
public class AiAdvisorController {
    private final AiAdvisorService advisorService;
    private final ObjectMapper objectMapper;

    @Context
    Sse sse;

    public AiAdvisorController(AiAdvisorService advisorService, ObjectMapper objectMapper) {
        this.advisorService = advisorService;
        this.objectMapper = objectMapper;
    }

    public static class ChatRequest {
        private UUID conversationId;
        private String query;
        private String skinType;
        private List<String> allergies;
        private String vtoShadeName;
        private String vtoHexColor;
        private String vtoFinishType;
        private String detectedUndertone;
        private String productId;
        private String productName;
        private List<Map<String, String>> conversationHistory;
        private Map<String, Object> activeProduct;
        private List<Map<String, Object>> catalogContext;
        private String safetyNotes;
        private Boolean shouldShowProducts;
        private String imageBase64;
        private String imageMimeType;

        public ChatRequest() {}

        public UUID getConversationId() { return conversationId; }
        public void setConversationId(UUID conversationId) { this.conversationId = conversationId; }
        public String getQuery() { return query; }
        public void setQuery(String query) { this.query = query; }
        public String getSkinType() { return skinType; }
        public void setSkinType(String skinType) { this.skinType = skinType; }
        public List<String> getAllergies() { return allergies; }
        public void setAllergies(List<String> allergies) { this.allergies = allergies; }
        public String getVtoShadeName() { return vtoShadeName; }
        public void setVtoShadeName(String vtoShadeName) { this.vtoShadeName = vtoShadeName; }
        public String getVtoHexColor() { return vtoHexColor; }
        public void setVtoHexColor(String vtoHexColor) { this.vtoHexColor = vtoHexColor; }
        public String getVtoFinishType() { return vtoFinishType; }
        public void setVtoFinishType(String vtoFinishType) { this.vtoFinishType = vtoFinishType; }
        public String getDetectedUndertone() { return detectedUndertone; }
        public void setDetectedUndertone(String detectedUndertone) { this.detectedUndertone = detectedUndertone; }
        public String getProductId() { return productId; }
        public void setProductId(String productId) { this.productId = productId; }
        public String getProductName() { return productName; }
        public void setProductName(String productName) { this.productName = productName; }
        public List<Map<String, String>> getConversationHistory() { return conversationHistory; }
        public void setConversationHistory(List<Map<String, String>> conversationHistory) { this.conversationHistory = conversationHistory; }
        public Map<String, Object> getActiveProduct() { return activeProduct; }
        public void setActiveProduct(Map<String, Object> activeProduct) { this.activeProduct = activeProduct; }
        public List<Map<String, Object>> getCatalogContext() { return catalogContext; }
        public void setCatalogContext(List<Map<String, Object>> catalogContext) { this.catalogContext = catalogContext; }
        public String getSafetyNotes() { return safetyNotes; }
        public void setSafetyNotes(String safetyNotes) { this.safetyNotes = safetyNotes; }
        public Boolean getShouldShowProducts() { return shouldShowProducts; }
        public void setShouldShowProducts(Boolean shouldShowProducts) { this.shouldShowProducts = shouldShowProducts; }
        public String getImageBase64() { return imageBase64; }
        public void setImageBase64(String imageBase64) { this.imageBase64 = imageBase64; }
        public String getImageMimeType() { return imageMimeType; }
        public void setImageMimeType(String imageMimeType) { this.imageMimeType = imageMimeType; }
    }

    @GET
    @Path("/status")
    @Produces(MediaType.APPLICATION_JSON)
    public Uni<ApiResponse<java.util.Map<String, Object>>> getAdvisorStatus() {
        return Uni.createFrom().item(() -> ApiResponse.ok(advisorService.getServiceStatus()));
    }

    @GET
    @Path("/chat")
    @Produces(MediaType.SERVER_SENT_EVENTS)
    public Multi<OutboundSseEvent> streamChatGet(
            @QueryParam("conversationId") UUID conversationId,
            @QueryParam("q") String q,
            @QueryParam("skinType") String skinType,
            @QueryParam("allergies") String allergies,
            @QueryParam("vtoShadeName") String vtoShadeName,
            @QueryParam("vtoHexColor") String vtoHexColor,
            @QueryParam("vtoFinishType") String vtoFinishType,
            @QueryParam("detectedUndertone") String detectedUndertone,
            @QueryParam("productId") String productId,
            @QueryParam("productName") String productName,
            @HeaderParam("X-User-Id") String headerUserId
    ) {
        UUID convId = conversationId != null ? conversationId : UUID.randomUUID();
        UUID userId = com.cosmetics.common.web.SecurityHeaderUtils.parseUserId(headerUserId);
        List<String> allergyList = (allergies != null && !allergies.isBlank())
                ? Arrays.stream(allergies.split(",")).map(String::trim).toList()
                : List.of();

        VtoChatContext vtoContext = null;
        if (vtoHexColor != null || vtoShadeName != null) {
            vtoContext = new VtoChatContext(vtoShadeName, vtoHexColor, vtoFinishType, detectedUndertone, productId, productName);
        }

        return Multi.createFrom().converter(
                MultiReactorConverters.fromFlux(),
                advisorService.streamAdvisorChatEvents(convId, q, skinType, allergyList, vtoContext, userId)
        ).map(event -> sse.newEventBuilder().name(event.eventName()).data(event.data()).build());
    }

    @POST
    @Path("/chat")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.SERVER_SENT_EVENTS)
    public Multi<OutboundSseEvent> streamChatPost(
            ChatRequest request,
            @HeaderParam("X-User-Id") String headerUserId
    ) {
        UUID convId = request.getConversationId() != null ? request.getConversationId() : UUID.randomUUID();
        UUID userId = com.cosmetics.common.web.SecurityHeaderUtils.parseUserId(headerUserId);
        VtoChatContext vtoContext = null;
        if (request.getVtoHexColor() != null || request.getVtoShadeName() != null) {
            vtoContext = new VtoChatContext(
                    request.getVtoShadeName(),
                    request.getVtoHexColor(),
                    request.getVtoFinishType(),
                    request.getDetectedUndertone(),
                    request.getProductId(),
                    request.getProductName()
            );
        }

        return Multi.createFrom().converter(
                MultiReactorConverters.fromFlux(),
                advisorService.streamAdvisorChatEvents(
                        convId,
                        request.getQuery(),
                        request.getSkinType(),
                        request.getAllergies(),
                        vtoContext,
                        userId,
                        request.getConversationHistory(),
                        request.getActiveProduct(),
                        request.getCatalogContext(),
                        request.getSafetyNotes(),
                        request.getShouldShowProducts(),
                        request.getImageBase64(),
                        request.getImageMimeType()
                )
        ).map(event -> sse.newEventBuilder().name(event.eventName()).data(event.data()).build());
    }

    @POST
    @Path("/multi-stage-stream")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.SERVER_SENT_EVENTS)
    public Multi<OutboundSseEvent> streamMultiStageChat(
            ChatRequest request,
            @HeaderParam("X-User-Id") String headerUserId
    ) {
        UUID convId = request.getConversationId() != null ? request.getConversationId() : UUID.randomUUID();
        UUID userId = com.cosmetics.common.web.SecurityHeaderUtils.parseUserId(headerUserId);
        VtoChatContext vtoContext = null;
        if (request.getVtoHexColor() != null || request.getVtoShadeName() != null) {
            vtoContext = new VtoChatContext(
                request.getVtoShadeName(),
                request.getVtoHexColor(),
                request.getVtoFinishType(),
                request.getDetectedUndertone(),
                request.getProductId(),
                request.getProductName()
            );
        }

        return Multi.createFrom().converter(
                MultiReactorConverters.fromFlux(),
                advisorService.streamAdvisorChatEvents(
                        convId,
                        request.getQuery(),
                        request.getSkinType(),
                        request.getAllergies(),
                        vtoContext,
                        userId,
                        request.getConversationHistory(),
                        request.getActiveProduct(),
                        request.getCatalogContext(),
                        request.getSafetyNotes(),
                        request.getShouldShowProducts(),
                        request.getImageBase64(),
                        request.getImageMimeType()
                )
        ).map(event -> sse.newEventBuilder().name(event.eventName()).data(event.data()).build());
    }

    public static class RoutineCheckRequest {
        private List<String> productIds;
        private String skinType;

        public RoutineCheckRequest() {}
        public RoutineCheckRequest(List<String> productIds, String skinType) {
            this.productIds = productIds;
            this.skinType = skinType;
        }

        public List<String> getProductIds() { return productIds; }
        public void setProductIds(List<String> productIds) { this.productIds = productIds; }
        public String getSkinType() { return skinType; }
        public void setSkinType(String skinType) { this.skinType = skinType; }
    }

    @GET
    @Path("/graph/product/{productId}")
    @Produces(MediaType.APPLICATION_JSON)
    public Uni<ApiResponse<KnowledgeGraphDto>> getProductEgoGraph(@PathParam("productId") String productId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), advisorService.getProductEgoGraph(productId))
                .map(ApiResponse::ok);
    }

    @POST
    @Path("/graph/routine-check")
    @Consumes(MediaType.APPLICATION_JSON)
    @Produces(MediaType.APPLICATION_JSON)
    public Uni<ApiResponse<SkinRoutineGraphAnalysis>> checkRoutineCompatibility(RoutineCheckRequest request) {
        List<String> pids = request.getProductIds() != null ? request.getProductIds() : List.of();
        String st = request.getSkinType() != null ? request.getSkinType() : "NORMAL";
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), advisorService.checkRoutineCompatibility(pids, st))
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/graph/full-cosmetics")
    @Produces(MediaType.APPLICATION_JSON)
    public Uni<ApiResponse<KnowledgeGraphDto>> getFullCosmeticsGraph() {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), advisorService.getFullCosmeticsGraph())
                .map(ApiResponse::ok);
    }

    @GET
    @Path("/history/{conversationId}")
    @Produces(MediaType.APPLICATION_JSON)
    public Uni<ApiResponse<List<ChatMessageEntity>>> getHistory(@PathParam("conversationId") UUID conversationId) {
        return Uni.createFrom().converter(UniReactorConverters.fromMono(), advisorService.getConversationHistory(conversationId).collectList())
                .map(ApiResponse::ok);
    }
}
