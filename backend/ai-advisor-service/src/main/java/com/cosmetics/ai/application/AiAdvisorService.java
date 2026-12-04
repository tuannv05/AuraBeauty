package com.cosmetics.ai.application;

import com.cosmetics.ai.adapter.out.persistence.ChatMessageEntity;
import com.cosmetics.ai.adapter.out.persistence.ChatMessageRepository;
import com.cosmetics.ai.adapter.out.persistence.VectorStoreRepository;
import com.cosmetics.ai.domain.*;
import com.cosmetics.ai.domain.model.graph.KnowledgeGraphDto;
import com.cosmetics.ai.domain.model.graph.KnowledgeGraphEdge;
import com.cosmetics.ai.domain.model.graph.KnowledgeGraphNode;
import com.cosmetics.ai.domain.model.graph.SkinRoutineGraphAnalysis;
import com.cosmetics.ai.domain.port.out.LlmChatPort;
import com.cosmetics.common.events.payloads.ProductPublishedPayload;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import io.quarkus.runtime.StartupEvent;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.enterprise.event.Observes;
import jakarta.inject.Inject;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.io.InputStream;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArrayList;

@ApplicationScoped
public class AiAdvisorService {
    private static final Logger log = LoggerFactory.getLogger(AiAdvisorService.class);

    private final VectorStoreRepository vectorStoreRepository;
    private final ChatMessageRepository chatMessageRepository;
    private final EmbeddingModelService embeddingModelService;
    private final ObjectMapper objectMapper;
    private final LlmChatPort llmChatPort;

    private final Map<String, KnowledgeGraphNode> graphNodes = new ConcurrentHashMap<>();
    private final List<KnowledgeGraphEdge> graphEdges = new CopyOnWriteArrayList<>();
    private Map<String, Object> graphMetadata = Map.of();

    public record AdvisorStreamEvent(String eventName, String data) {}

    public record VtoChatContext(
            String shadeName,
            String hexColor,
            String finishType,
            String detectedUndertone,
            String productId,
            String productName
    ) {}

    public AiAdvisorService(
            VectorStoreRepository vectorStoreRepository,
            ChatMessageRepository chatMessageRepository,
            EmbeddingModelService embeddingModelService,
            ObjectMapper objectMapper
    ) {
        this(vectorStoreRepository, chatMessageRepository, embeddingModelService, objectMapper, LlmChatPort.disabled());
    }

    @Inject
    public AiAdvisorService(
            VectorStoreRepository vectorStoreRepository,
            ChatMessageRepository chatMessageRepository,
            EmbeddingModelService embeddingModelService,
            ObjectMapper objectMapper,
            LlmChatPort llmChatPort
    ) {
        this.vectorStoreRepository = vectorStoreRepository;
        this.chatMessageRepository = chatMessageRepository;
        this.embeddingModelService = embeddingModelService;
        this.objectMapper = objectMapper;
        this.llmChatPort = llmChatPort != null ? llmChatPort : LlmChatPort.disabled();
    }

    void onStart(@Observes StartupEvent ev) {
        initKnowledgeGraph();
    }

    public void initKnowledgeGraph() {
        try (InputStream is = Thread.currentThread().getContextClassLoader().getResourceAsStream("cosmetics_knowledge_graph.json")) {
            if (is != null) {
                var tree = objectMapper.readTree(is);
                if (tree.has("metadata")) {
                    this.graphMetadata = objectMapper.convertValue(tree.get("metadata"), Map.class);
                }
                if (tree.has("nodes")) {
                    for (var nNode : tree.get("nodes")) {
                        KnowledgeGraphNode node = objectMapper.treeToValue(nNode, KnowledgeGraphNode.class);
                        graphNodes.put(node.id(), node);
                    }
                }
                if (tree.has("edges")) {
                    for (var eNode : tree.get("edges")) {
                        KnowledgeGraphEdge edge = objectMapper.treeToValue(eNode, KnowledgeGraphEdge.class);
                        graphEdges.add(edge);
                    }
                }
                log.info("Graphify Engine: Loaded {} nodes, {} edges into reactive memory", graphNodes.size(), graphEdges.size());
            } else {
                log.warn("cosmetics_knowledge_graph.json not found in classpath");
            }
        } catch (Exception e) {
            log.warn("Failed to load cosmetics_knowledge_graph.json: {}", e.getMessage());
        }
    }

    public Mono<KnowledgeGraphDto> getFullCosmeticsGraph() {
        return Mono.just(new KnowledgeGraphDto(
                graphMetadata,
                List.copyOf(graphNodes.values()),
                List.copyOf(graphEdges)
        ));
    }

    public Mono<KnowledgeGraphDto> getProductEgoGraph(String productId) {
        String pNodeId = productId.startsWith("PRODUCT:") ? productId : "PRODUCT:" + productId;
        KnowledgeGraphNode centerNode = graphNodes.get(pNodeId);
        if (centerNode == null) {
            for (KnowledgeGraphNode n : graphNodes.values()) {
                if (productId.equalsIgnoreCase(n.id())) {
                    centerNode = n;
                    pNodeId = n.id();
                    break;
                }
            }
        }

        if (centerNode == null) {
            return Mono.just(new KnowledgeGraphDto(Map.of("status", "NOT_FOUND"), List.of(), List.of()));
        }

        Set<String> hop1NodeIds = new HashSet<>();
        hop1NodeIds.add(pNodeId);
        List<KnowledgeGraphEdge> relevantEdges = new ArrayList<>();

        for (KnowledgeGraphEdge edge : graphEdges) {
            if (edge.source().equals(pNodeId)) {
                hop1NodeIds.add(edge.target());
                relevantEdges.add(edge);
            } else if (edge.target().equals(pNodeId)) {
                hop1NodeIds.add(edge.source());
                relevantEdges.add(edge);
            }
        }

        // 2-hop edges for active ingredients (synergies and conflicts)
        Set<String> allNodeIds = new HashSet<>(hop1NodeIds);
        for (KnowledgeGraphEdge edge : graphEdges) {
            if ("SYNERGY_WITH".equals(edge.relationship()) || "CONFLICTS_WITH".equals(edge.relationship())) {
                if (hop1NodeIds.contains(edge.source()) || hop1NodeIds.contains(edge.target())) {
                    allNodeIds.add(edge.source());
                    allNodeIds.add(edge.target());
                    if (!relevantEdges.contains(edge)) {
                        relevantEdges.add(edge);
                    }
                }
            }
        }

        List<KnowledgeGraphNode> subNodes = allNodeIds.stream()
                .map(graphNodes::get)
                .filter(Objects::nonNull)
                .toList();

        return Mono.just(new KnowledgeGraphDto(
                Map.of("centerProductId", productId, "nodeCount", subNodes.size(), "edgeCount", relevantEdges.size()),
                subNodes,
                relevantEdges
        ));
    }

    public Mono<SkinRoutineGraphAnalysis> checkRoutineCompatibility(List<String> productIds, String skinType) {
        List<String> allIngredients = new ArrayList<>();
        Set<String> relevantNodeIds = new HashSet<>();
        List<KnowledgeGraphEdge> routineEdges = new ArrayList<>();

        if (productIds != null) {
            for (String pid : productIds) {
                String pNodeId = pid.startsWith("PRODUCT:") ? pid : "PRODUCT:" + pid;
                if (graphNodes.containsKey(pNodeId)) {
                    relevantNodeIds.add(pNodeId);
                    for (KnowledgeGraphEdge e : graphEdges) {
                        if (e.source().equals(pNodeId) && "CONTAINS_ACTIVE".equals(e.relationship())) {
                            relevantNodeIds.add(e.target());
                            routineEdges.add(e);
                            KnowledgeGraphNode ingNode = graphNodes.get(e.target());
                            if (ingNode != null) {
                                allIngredients.add(ingNode.label());
                            }
                        }
                    }
                }
            }
        }

        List<String> synergyMessages = new ArrayList<>();
        for (KnowledgeGraphEdge e : graphEdges) {
            if ("SYNERGY_WITH".equals(e.relationship()) && relevantNodeIds.contains(e.source()) && relevantNodeIds.contains(e.target())) {
                routineEdges.add(e);
                synergyMessages.add(e.description());
            } else if ("CONFLICTS_WITH".equals(e.relationship()) && relevantNodeIds.contains(e.source()) && relevantNodeIds.contains(e.target())) {
                routineEdges.add(e);
            }
        }

        var conflicts = DeterministicInciConflictEngine.checkConflicts(allIngredients, skinType);
        boolean isSafe = conflicts.isEmpty();
        String summary = isSafe
                ? "Chu trình dưỡng da an toàn 100%, các hoạt chất kết hợp hài hòa hỗ trợ phục hồi và phát huy tối đa công năng."
                : "CẢNH BÁO: Phát hiện " + conflicts.size() + " cặp hoạt chất xung đột. Khuyến nghị tách cữ sáng/tối hoặc áp dụng Skin Cycling.";

        List<KnowledgeGraphNode> activeNodes = relevantNodeIds.stream()
                .map(graphNodes::get)
                .filter(Objects::nonNull)
                .toList();

        return Mono.just(new SkinRoutineGraphAnalysis(
                activeNodes,
                routineEdges,
                conflicts,
                synergyMessages,
                isSafe,
                summary
        ));
    }

    public Mono<Void> indexProduct(ProductPublishedPayload payload) {
        UUID chunkId = UUID.nameUUIDFromBytes(payload.getProductId().getBytes());
        String skinTypes = payload.getSuitableSkinTypes() != null ? String.join(", ", payload.getSuitableSkinTypes()) : "All";
        String ingredients = payload.getIngredientInciNames() != null ? String.join(", ", payload.getIngredientInciNames()) : "None listed";

        String content = String.format(
                "Sản phẩm: %s | Thương hiệu: %s | Danh mục: %s | Loại da phù hợp: %s | Số công bố: %s. Thành phần INCI: %s. Mô tả: %s",
                payload.getName(), payload.getBrand(), payload.getCategory(), skinTypes, payload.getRegistrationNo(), ingredients, payload.getDescription()
        );

        float[] embedding = embeddingModelService.generateEmbedding(content);

        Map<String, Object> metadata = Map.of(
                "brand", payload.getBrand() != null ? payload.getBrand() : "",
                "category", payload.getCategory() != null ? payload.getCategory() : "",
                "skinTypes", payload.getSuitableSkinTypes() != null ? payload.getSuitableSkinTypes() : List.of()
        );

        try {
            String metaJson = objectMapper.writeValueAsString(metadata);
            return vectorStoreRepository.saveChunk(
                    chunkId,
                    payload.getProductId(),
                    payload.getShopId(),
                    payload.getName(),
                    content,
                    metaJson,
                    embedding
            );
        } catch (Exception e) {
            return Mono.error(e);
        }
    }

    public Mono<FiveStageDiagnosticEngine.FiveStageResult> diagnoseWith5Stages(
            String query,
            String skinType,
            List<String> allergies,
            VtoChatContext vtoContext
    ) {
        String effectiveQuery = (query != null && !query.isBlank())
                ? query
                : (vtoContext != null ? "Tư vấn màu sắc " + vtoContext.shadeName() + " " + vtoContext.productName() : "Tư vấn mỹ phẩm");

        boolean hasVto = (vtoContext != null && (vtoContext.hexColor() != null || vtoContext.shadeName() != null));
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(effectiveQuery, hasVto);

        float[] queryEmbedding = embeddingModelService.generateEmbedding(effectiveQuery);

        String vtoDetail = null;
        if (hasVto) {
            vtoDetail = String.format("Sản phẩm: %s | Màu: %s (%s) | Chất son: %s | Undertone: %s",
                    vtoContext.productName(), vtoContext.shadeName(), vtoContext.hexColor(),
                    vtoContext.finishType(), vtoContext.detectedUndertone());
        }

        final String finalVtoDetail = vtoDetail;
        return vectorStoreRepository.findTopKSimilar(queryEmbedding, 4).collectList()
                .map(chunks -> FiveStageDiagnosticEngine.diagnose(intent, effectiveQuery, skinType, allergies, chunks, finalVtoDetail));
    }

    public Flux<String> streamAdvisorChat(UUID conversationId, String query, String skinType, List<String> allergies) {
        return streamAdvisorChat(conversationId, query, skinType, allergies, null);
    }

    public Flux<String> streamAdvisorChat(UUID conversationId, String query, String skinType, List<String> allergies, VtoChatContext vtoContext) {
        return streamAdvisorChatEvents(conversationId, query, skinType, allergies, vtoContext)
                .filter(event -> "message".equals(event.eventName()))
                .map(AdvisorStreamEvent::data);
    }

    public Flux<AdvisorStreamEvent> streamAdvisorChatEvents(
            UUID conversationId,
            String query,
            String skinType,
            List<String> allergies,
            VtoChatContext vtoContext
    ) {
        return streamAdvisorChatEvents(
                conversationId, query, skinType, allergies, vtoContext,
                List.of(), null, null, null, null, null, null
        );
    }

    public Flux<AdvisorStreamEvent> streamAdvisorChatEvents(
            UUID conversationId,
            String query,
            String skinType,
            List<String> allergies,
            VtoChatContext vtoContext,
            List<Map<String, String>> conversationHistory,
            Map<String, Object> activeProduct,
            List<Map<String, Object>> catalogContext,
            String safetyNotes,
            Boolean shouldShowProductsOverride,
            String imageBase64,
            String imageMimeType
    ) {
        String effectiveQuery = (query != null && !query.isBlank())
                ? query
                : (vtoContext != null ? "Tư vấn màu sắc " + vtoContext.shadeName() + " " + vtoContext.productName()
                : (imageBase64 != null && !imageBase64.isBlank() ? "Hãy phân tích bảng thành phần trong ảnh giúp mình." : "Tư vấn mỹ phẩm"));

        // 1. Save user query asynchronously
        UUID userMsgId = UUID.randomUUID();
        Mono<ChatMessageEntity> saveUserMsg = chatMessageRepository.save(
                new ChatMessageEntity(userMsgId, conversationId, "USER", effectiveQuery, "")
        );

        ConversationMemoryWindow memoryWindow = buildMemoryWindow(conversationId, conversationHistory, activeProduct, vtoContext, allergies);

        // 2. Adaptive Cognitive Intent Routing + Real LLM Streaming (with Deterministic Fallback)
        return saveUserMsg.thenMany(
                Mono.fromCallable(() -> generateAdaptiveResult(effectiveQuery, skinType, allergies, vtoContext, memoryWindow))
                        .flatMapMany(result -> {
                            boolean allowProducts = shouldShowProductsOverride != null
                                    ? shouldShowProductsOverride
                                    : result.blueprint().shouldShowProducts();

                            List<Map<String, Object>> groundedProducts = (catalogContext != null && !catalogContext.isEmpty())
                                    ? catalogContext
                                    : result.recommendedProducts();

                            if (!llmChatPort.isConfigured()) {
                                return streamDeterministicEvents(conversationId, result);
                            }

                            String activeProdSummary = summarizeActiveProduct(activeProduct);
                            String catalogJson = allowProducts && groundedProducts != null && !groundedProducts.isEmpty()
                                    ? toJson(groundedProducts)
                                    : "";
                            String systemPrompt = PharmacistPromptBuilder.buildSystemPrompt(
                                    skinType,
                                    allergies,
                                    activeProdSummary,
                                    catalogJson,
                                    safetyNotes
                            );
                            List<LlmChatPort.LlmTurn> turns = toLlmTurns(conversationHistory);
                            LlmChatPort.LlmChatRequest llmReq = new LlmChatPort.LlmChatRequest(
                                    systemPrompt,
                                    turns,
                                    effectiveQuery,
                                    imageBase64,
                                    imageMimeType
                            );

                            return Flux.<AdvisorStreamEvent>create(sink -> {
                                Map<String, Object> metaMap = new LinkedHashMap<>();
                                metaMap.put("intentMode", result.intent().modeName());
                                metaMap.put("blueprint", result.blueprint());
                                metaMap.put("quickReplies", result.blueprint().quickReplyOptions());
                                sink.next(new AdvisorStreamEvent("intent_meta", toJson(metaMap)));

                                if (result.actionCards() != null && !result.actionCards().isEmpty()) {
                                    sink.next(new AdvisorStreamEvent("actions", toJson(Map.of("actions", result.actionCards()))));
                                }

                                llmChatPort.streamChat(llmReq, token -> {
                                    sink.next(new AdvisorStreamEvent("token", token));
                                    sink.next(new AdvisorStreamEvent("message", token));
                                }).whenComplete((fullText, err) -> {
                                    if (err != null || fullText == null || fullText.isBlank()) {
                                        log.warn("LLM stream fallback triggered ({}): {}", llmChatPort.providerName(), err != null ? err.getMessage() : "empty");
                                        streamDeterministicEvents(conversationId, result).subscribe(
                                                sink::next,
                                                sink::error,
                                                sink::complete
                                        );
                                        return;
                                    }
                                    if (allowProducts && groundedProducts != null && !groundedProducts.isEmpty()) {
                                        sink.next(new AdvisorStreamEvent("product_recommendations", toJson(groundedProducts)));
                                    }
                                    if (result.blueprint().quickReplyOptions() != null && !result.blueprint().quickReplyOptions().isEmpty()) {
                                        sink.next(new AdvisorStreamEvent("follow_up_suggestions", toJson(result.blueprint().quickReplyOptions())));
                                    }
                                    sink.next(new AdvisorStreamEvent("done", "[DONE]"));
                                    sink.complete();

                                    ChatMessageEntity assistantMsg = new ChatMessageEntity(
                                            UUID.randomUUID(),
                                            conversationId,
                                            "ASSISTANT",
                                            fullText,
                                            result.intent().modeName()
                                    );
                                    chatMessageRepository.save(assistantMsg).subscribe();
                                });
                            });
                        })
        );
    }

    private Flux<AdvisorStreamEvent> streamDeterministicEvents(UUID conversationId, AdaptiveChatResult result) {
        List<AdvisorStreamEvent> events = new ArrayList<>();

        Map<String, Object> metaMap = new LinkedHashMap<>();
        metaMap.put("intentMode", result.intent().modeName());
        metaMap.put("blueprint", result.blueprint());
        metaMap.put("thinkingSteps", result.blueprint().thinkingSteps());
        metaMap.put("quickReplies", result.blueprint().quickReplyOptions());
        events.add(new AdvisorStreamEvent("intent_meta", toJson(metaMap)));

        if (result.actionCards() != null && !result.actionCards().isEmpty()) {
            events.add(new AdvisorStreamEvent("actions", toJson(Map.of("actions", result.actionCards()))));
        }
        if (result.blueprint().shouldShowComparisonTable() && result.comparisonMatrix() != null) {
            events.add(new AdvisorStreamEvent("comparison_matrix", toJson(result.comparisonMatrix())));
        }
        if (result.blueprint().shouldShowRoutine28d() && result.routine28Days() != null) {
            events.add(new AdvisorStreamEvent("routine_28_days", toJson(result.routine28Days())));
        }
        if (result.blueprint().shouldShowProducts() && result.recommendedProducts() != null && !result.recommendedProducts().isEmpty()) {
            events.add(new AdvisorStreamEvent("product_recommendations", toJson(result.recommendedProducts())));
        }
        for (String token : result.streamTokens()) {
            events.add(new AdvisorStreamEvent("token", token));
            events.add(new AdvisorStreamEvent("message", token));
        }
        if (result.blueprint().quickReplyOptions() != null && !result.blueprint().quickReplyOptions().isEmpty()) {
            events.add(new AdvisorStreamEvent("follow_up_suggestions", toJson(result.blueprint().quickReplyOptions())));
        }
        events.add(new AdvisorStreamEvent("done", "[DONE]"));

        ChatMessageEntity assistantMsg = new ChatMessageEntity(
                UUID.randomUUID(),
                conversationId,
                "ASSISTANT",
                result.fullFormattedResponse(),
                result.intent().modeName()
        );

        return Flux.fromIterable(events)
                .delayElements(Duration.ofMillis(14))
                .doOnComplete(() -> chatMessageRepository.save(assistantMsg).subscribe());
    }

    private ConversationMemoryWindow buildMemoryWindow(
            UUID conversationId,
            List<Map<String, String>> history,
            Map<String, Object> activeProduct,
            VtoChatContext vtoContext,
            List<String> allergies
    ) {
        List<ChatMessage> recent = new ArrayList<>();
        if (history != null) {
            int start = Math.max(0, history.size() - 12);
            for (int i = start; i < history.size(); i++) {
                Map<String, String> item = history.get(i);
                if (item == null) continue;
                String sender = item.getOrDefault("sender", item.getOrDefault("role", "user"));
                String role = "user".equalsIgnoreCase(sender) ? "USER" : "ASSISTANT";
                String content = item.getOrDefault("text", item.getOrDefault("content", ""));
                if (!content.isBlank()) {
                    recent.add(new ChatMessage(UUID.randomUUID(), conversationId, role, content, ""));
                }
            }
        }
        String viewingId = activeProduct != null && activeProduct.get("id") != null
                ? String.valueOf(activeProduct.get("id"))
                : (vtoContext != null ? vtoContext.productId() : null);
        String hex = vtoContext != null ? vtoContext.hexColor() : null;
        return ConversationMemoryWindow.of(recent, viewingId, hex, List.of(), allergies);
    }

    private List<LlmChatPort.LlmTurn> toLlmTurns(List<Map<String, String>> history) {
        if (history == null || history.isEmpty()) return List.of();
        List<LlmChatPort.LlmTurn> turns = new ArrayList<>();
        int start = Math.max(0, history.size() - 12);
        for (int i = start; i < history.size(); i++) {
            Map<String, String> item = history.get(i);
            if (item == null) continue;
            String sender = item.getOrDefault("sender", item.getOrDefault("role", "user"));
            String role = "user".equalsIgnoreCase(sender) ? "user" : "assistant";
            String content = item.getOrDefault("text", item.getOrDefault("content", ""));
            if (!content.isBlank()) {
                turns.add(new LlmChatPort.LlmTurn(role, content));
            }
        }
        return turns;
    }

    private String summarizeActiveProduct(Map<String, Object> activeProduct) {
        if (activeProduct == null || activeProduct.isEmpty()) return null;
        return toJson(activeProduct);
    }

    public record AdaptiveChatResult(
            ConversationIntent intent,
            ResponseBlueprint blueprint,
            String fullFormattedResponse,
            List<String> streamTokens,
            List<Map<String, Object>> recommendedProducts,
            Map<String, Object> comparisonMatrix,
            Map<String, Object> graphInsight,
            Object routine28Days,
            List<Map<String, Object>> actionCards
    ) {}

    public record CandidateProduct(
            String id,
            String name,
            String brand,
            String category,
            int price,
            int originalPrice,
            String registrationNumber,
            String image,
            List<String> ingredients,
            List<String> suitableSkinTypes,
            List<String> concerns,
            List<String> badges
    ) {}

    private static final List<CandidateProduct> VERIFIED_CATALOG = List.of(
            new CandidateProduct(
                    "PROD-CRW-078",
                    "Kem Dưỡng Phục Hồi La Roche-Posay Cicaplast Baume B5+",
                    "La Roche-Posay",
                    "Kem dưỡng",
                    385000, 450000,
                    "CBMP-100047/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1608248597359-598d1a1200c8?w=800&auto=format&fit=crop",
                    List.of("PANTHENOL 5%", "MADECASSOSIDE", "TRIBIOMA", "ZINC GLUCONATE"),
                    List.of("SENSITIVE", "DRY", "NORMAL"),
                    List.of("Phục hồi", "Mẩn đỏ", "Kích ứng"),
                    List.of("Phục hồi B5+", "Chính Hãng 100%")
            ),
            new CandidateProduct(
                    "PROD-CRW-150",
                    "Tinh Chất Ốc Sên Cosrx Advanced Snail 96 Mucin Power Essence",
                    "COSRX",
                    "Serum",
                    285000, 375000,
                    "CBMP-100048/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop",
                    List.of("SNAIL SECRETION FILTRATE 96%", "SODIUM HYALURONATE", "PANTHENOL", "ALLANTOIN"),
                    List.of("DRY", "COMBINATION", "NORMAL"),
                    List.of("Cấp ẩm", "Căng bóng", "Phục hồi"),
                    List.of("96% Dịch Ốc Sên", "Bán Chạy Nhất")
            ),
            new CandidateProduct(
                    "PROD-CRW-137",
                    "Sữa Chống Nắng Anessa Perfect UV Sunscreen Skincare Milk N SPF50+ PA++++",
                    "Anessa",
                    "Kem chống nắng",
                    515000, 625000,
                    "CBMP-100049/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop",
                    List.of("ZINC OXIDE", "TITANIUM DIOXIDE", "CAMELLIA SINENSIS EXTRACT", "HYALURONIC ACID"),
                    List.of("OILY", "COMBINATION", "NORMAL"),
                    List.of("Chống nắng", "Kiềm dầu", "Kháng nước"),
                    List.of("Chống Nắng Số 1 Nhật Bản", "Auto Booster")
            ),
            new CandidateProduct(
                    "PROD-CRW-095",
                    "Kem Dưỡng Làm Dịu Dear, Klairs Midnight Blue Calming Cream",
                    "Dear, Klairs",
                    "Kem dưỡng",
                    345000, 425000,
                    "CBMP-100050/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1608248597359-598d1a1200c8?w=800&auto=format&fit=crop",
                    List.of("GUAIAZULENE", "CENTELLA ASIATICA EXTRACT", "CERAMIDE NP", "SODIUM HYALURONATE"),
                    List.of("SENSITIVE", "OILY", "COMBINATION"),
                    List.of("Làm dịu", "Hạ nhiệt", "Mụn viêm"),
                    List.of("Guaiazulene Xanh Tự Nhiên", "Dịu Da Cấp Tốc")
            ),
            new CandidateProduct(
                    "PROD-CRW-076",
                    "Sữa Rửa Mặt CeraVe Foaming Facial Cleanser Cho Da Dầu Mụn",
                    "CeraVe",
                    "Sữa rửa mặt",
                    320000, 390000,
                    "CBMP-100051/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop",
                    List.of("CERAMIDE NP", "CERAMIDE AP", "CERAMIDE EOP", "NIACINAMIDE", "HYALURONIC ACID"),
                    List.of("OILY", "COMBINATION"),
                    List.of("Làm sạch sâu", "Kiềm dầu", "Bảo vệ màng ẩm"),
                    List.of("3 Ceramides Thiết Yếu", "Bác Sĩ Khuyên Dùng")
            ),
            new CandidateProduct(
                    "PROD-CRW-094",
                    "Tẩy Tế Bào Chết Paula's Choice Skin Perfecting 2% BHA Liquid Exfoliant",
                    "Paula's Choice",
                    "Tẩy tế bào chết",
                    849000, 990000,
                    "CBMP-100052/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop",
                    List.of("SALICYLIC ACID 2%", "CAMELLIA OLEIFERA", "METHYLPROPANEDIOL"),
                    List.of("OILY", "COMBINATION"),
                    List.of("Mụn ẩn", "Lỗ chân lông to", "Đầu đen"),
                    List.of("2% BHA Huyền Thoại", "Top 1 Tẩy Da Chết")
            ),
            new CandidateProduct(
                    "PROD-CRW-082",
                    "Nước Hoa Hồng Làm Dịu Anua Heartleaf 77% Soothing Toner",
                    "Anua",
                    "Toner",
                    380000, 460000,
                    "CBMP-100053/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop",
                    List.of("HOUTTUYNIA CORDATA EXTRACT 77%", "CENTELLA ASIATICA", "PANTHENOL", "CHAMOMILE"),
                    List.of("SENSITIVE", "OILY", "NORMAL"),
                    List.of("Làm dịu", "Cân bằng pH", "Giảm ửng đỏ"),
                    List.of("77% Diếp Cá", "Olive Young No.1")
            ),
            new CandidateProduct(
                    "PROD-CRW-125",
                    "Serum Phục Hồi Sáng Da Beauty of Joseon Glow Serum Propolis + Niacinamide",
                    "Beauty of Joseon",
                    "Serum",
                    290000, 360000,
                    "CBMP-100054/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=800&auto=format&fit=crop",
                    List.of("PROPOLIS EXTRACT 60%", "NIACINAMIDE 2%", "TAMANU OIL", "BETAINE SALICYLATE"),
                    List.of("COMBINATION", "OILY", "DRY"),
                    List.of("Thu nhỏ chân lông", "Sáng da", "Mờ thâm"),
                    List.of("Keo Ong 60%", "Niacinamide 2%")
            ),
            new CandidateProduct(
                    "PROD-CRW-001",
                    "Son Kem Lì Romand Blur Fudge Tint Siêu Mịn",
                    "Romand",
                    "Son môi",
                    195000, 245000,
                    "CBMP-100055/24/CBMP-QLD",
                    "https://images.unsplash.com/photo-1586495777744-4413f21062fa?w=800&auto=format&fit=crop",
                    List.of("DIMETHICONE", "DIMETHICONE CROSSPOLYMER", "TITANIUM DIOXIDE", "RED 7 LAKE"),
                    List.of("ALL"),
                    List.of("Trang điểm", "Màu son", "Lì mềm môi"),
                    List.of("Chất Son Fudge Xốp Mịn", "Hỗ Trợ AR 60 FPS")
            )
    );

    public AdaptiveChatResult generateAdaptiveResult(
            String query,
            String skinType,
            List<String> allergies,
            VtoChatContext vtoContext
    ) {
        return generateAdaptiveResult(query, skinType, allergies, vtoContext, ConversationMemoryWindow.empty());
    }

    public AdaptiveChatResult generateAdaptiveResult(
            String query,
            String skinType,
            List<String> allergies,
            VtoChatContext vtoContext,
            ConversationMemoryWindow memoryWindow
    ) {
        boolean isVto = (vtoContext != null && (vtoContext.hexColor() != null || vtoContext.shadeName() != null));
        String effectiveSkinType = skinType != null ? skinType : "NORMAL";
        ConversationMemoryWindow effectiveMemory = memoryWindow != null ? memoryWindow : ConversationMemoryWindow.empty();

        // Route intent
        ConversationIntent intent = CognitiveIntentRouter.route(
                query,
                effectiveMemory,
                effectiveSkinType,
                isVto
        );
        ResponseBlueprint bp = intent.blueprint();

        StringBuilder textBuilder = new StringBuilder();
        List<Map<String, Object>> recProducts = new ArrayList<>();
        Map<String, Object> comparisonMatrix = null;
        Map<String, Object> graphInsight = null;
        Object routine28Days = null;
        List<Map<String, Object>> actions = new ArrayList<>();

        switch (intent) {
            case ConversationIntent.ConversationalAndEmpathy ce -> {
                textBuilder.append("✨ **Dược Sĩ Da Liễu AI Aura Beauty Mall** xin chào bạn!\n\n")
                        .append("Rất vui được đồng hành cùng bạn trên hành trình chăm sóc sắc đẹp và nâng niu làn da khỏe mạnh. ")
                        .append("Tại Aura Mall, mọi lời khuyên đều dựa trên cơ sở khoa học da liễu và 100% sản phẩm chính hãng có số tiếp nhận CBMP từ Bộ Y Tế.\n\n")
                        .append("👉 **Hôm nay bạn muốn chia sẻ điều gì về làn da của mình?**\n")
                        .append("• Bạn có thể chia sẻ tình trạng da hiện tại (dầu nhờn, khô ráp, nhạy cảm hay đang nổi mụn).\n")
                        .append("• Hoặc bạn muốn tìm hiểu về một hoạt chất cụ thể (Niacinamide, Retinol, B5, Vitamin C)?\n\n")
                        .append("Dược sĩ luôn sẵn sàng lắng nghe và giải đáp chuẩn xác nhất cho bạn nhé!");

                actions.add(Map.of("id", "HOTLINE_SUPPORT", "type", "HOTLINE_SUPPORT", "title", "[Hotline CSKH 1900 6868]", "variant", "info", "icon", "PhoneCall"));
            }

            case ConversationIntent.DiagnosticTriageClarification dt -> {
                textBuilder.append("✨ **Chẩn Đoán Phân Tầng & Phân Tích Biểu Hiện Da Sơ Bộ**:\n\n")
                        .append("Dược sĩ rất thấu cảm với cảm giác lo lắng của bạn khi làn da có dấu hiệu mệt mỏi, kém mịn màng hoặc nổi mụn bất thường. ")
                        .append("Trong da liễu, việc vội vàng dùng sản phẩm khi chưa xác định đúng nguyên nhân gốc rễ có thể làm hàng rào lipid bị tổn thương thêm.\n\n")
                        .append("📋 **Để hỗ trợ bạn thiết lập phác đồ chuẩn xác và an toàn nhất, bạn chia sẻ thêm giúp mình 2 chi tiết nhé**:\n")
                        .append("1. **Cảm giác nền da**: Sau khi rửa mặt 30 phút, da bạn có cảm giác bóng nhờn nhiều ở vùng chữ T, hay căng rát, bong tróc ở hai bên má?\n")
                        .append("2. **Hiện trạng mụn/khuyết điểm**: Da đang xuất hiện mụn ẩn li ti, mụn đầu đen hay có nốt mụn sưng viêm đỏ, nóng rát?\n\n")
                        .append("👉 Bạn có thể bấm chọn nhanh các gợi ý bên dưới hoặc mô tả chi tiết để Dược sĩ đánh giá ngay nhé!");

                actions.add(Map.of("id", "RECOVERY_72H", "type", "RECOVERY_72H", "title", "[Xem Phác Đồ Phục Hồi 72H]", "variant", "warning", "icon", "ShieldCheck"));
            }

            case ConversationIntent.DeepIngredientAndGraphAnalysis di -> {
                textBuilder.append("🧪 **Phân Tích Chuyên Sâu Hoạt Chất INCI & Đồ Thị Graphify**:\n\n");
                String qLower = query.toLowerCase();

                if (qLower.contains("retinol") && (qLower.contains("bha") || qLower.contains("aha") || qLower.contains("salicylic"))) {
                    textBuilder.append("🚨 **Cảnh Báo Lâm Sàng Về Cặp Đôi Retinoid + Direct Acid (AHA/BHA)**:\n")
                            .append("• **Cơ chế xung đột**: Cả Retinol và BHA đều kích thích tốc độ sừng hóa tế bào. Thoa cùng lúc trong một buổi tối sẽ làm sụt giảm pH đột ngột, gây quá tải màng sừng và bùng phát viêm kích ứng.\n")
                            .append("• **Giải pháp chuẩn Y khoa**: Áp dụng chu trình **Skin Cycling 4 đêm**:\n")
                            .append("  - *Đêm 1*: Tẩy da chết hóa học với BHA 2% để giải phóng cổ nang lông.\n")
                            .append("  - *Đêm 2*: Retinol nồng độ khởi điểm (0.5% - 1%) để kích thích tăng sinh collagen.\n")
                            .append("  - *Đêm 3 & Đêm 4*: Phục hồi chuyên sâu với Panthenol B5 và Ceramide NP.\n\n")
                            .append("👉 Đồ thị tri thức INCI bên dưới biểu thị rõ liên kết xung đột đỏ giữa Retinol và Salicylic Acid.");
                } else if (qLower.contains("niacinamide") && qLower.contains("vitamin c")) {
                    textBuilder.append("🌿 **Kết Hợp Niacinamide (Vitamin B3) + Vitamin C (L-AA / Dẫn Xuất)**:\n")
                            .append("• **Cơ chế hiệp đồng (Synergy)**: Nghiên cứu hiện đại khẳng định Niacinamide và Vitamin C hoàn toàn có thể kết hợp an toàn ở nhiệt độ sinh lý phòng.\n")
                            .append("• **Hiệu năng vượt trội**: Phức hợp này vừa ức chế vận chuyển melanosome (Niacinamide) vừa chống oxy hóa trung hòa gốc tự do (Vitamin C), làm sáng đều màu da và mờ thâm mụn nhanh gấp 2 lần.\n")
                            .append("• **Cách dùng tối ưu**: Thoa Vitamin C trước (do pH acid nhẹ ~3.0 - 3.5), chờ thẩm thấu 10 phút rồi thoa tiếp Serum Niacinamide.\n\n")
                            .append("👉 Đồ thị INCI bên dưới hiển thị quan hệ cộng hưởng xanh (SYNERGY_WITH) của cặp hoạt chất này.");
                } else {
                    textBuilder.append("🔬 **Đánh Giá Dược Lý & Độ Lành Tính Của Bảng Thành Phần**:\n")
                            .append("• **Hàng rào bảo vệ màng sinh học**: Các sản phẩm chuẩn CBMP trên sàn đều được kiểm định nồng độ hoạt chất trong ngưỡng an toàn cho da ").append(effectiveSkinType).append(".\n")
                            .append("• **Nguyên tắc vàng**: Luôn đệm một lớp dưỡng ẩm giàu Ceramide hoặc Vitamin B5 trước khi sử dụng bất kỳ hoạt chất đặc trị nào.\n")
                            .append("• **Cam kết an toàn**: 100% không chứa Corticoid, thủy ngân hay dẫn xuất Paraben độc hại theo Hiệp định Mỹ phẩm ASEAN.\n\n")
                            .append("👉 Dược sĩ gợi ý sản phẩm phục hồi màng ẩm tối ưu hiển thị ngay bên dưới:");
                }

                graphInsight = Map.of(
                        "centerActive", "INCI_ANALYSIS",
                        "nodes", List.of(
                                Map.of("id", "ING:NIACINAMIDE", "label", "Niacinamide (Vitamin B3)", "type", "ACTIVE_INGREDIENT"),
                                Map.of("id", "ING:PANTHENOL_B5", "label", "Panthenol (Vitamin B5)", "type", "ACTIVE_INGREDIENT"),
                                Map.of("id", "ING:CERAMIDE_NP", "label", "Ceramide NP", "type", "ACTIVE_INGREDIENT"),
                                Map.of("id", "ING:SALICYLIC_ACID", "label", "Salicylic Acid (BHA)", "type", "ACTIVE_INGREDIENT")
                        ),
                        "edges", List.of(
                                Map.of("source", "ING:NIACINAMIDE", "target", "ING:PANTHENOL_B5", "relationship", "SYNERGY_WITH", "description", "Cộng hưởng phục hồi màng ẩm và giảm tiết bã nhờn"),
                                Map.of("source", "ING:CERAMIDE_NP", "target", "ING:PANTHENOL_B5", "relationship", "SYNERGY_WITH", "description", "Tái tạo lớp lipid sinh lý bảo vệ da")
                        ),
                        "isSafe", true
                );

                actions.add(Map.of("id", "RECOVERY_72H", "type", "RECOVERY_72H", "title", "[Xem Phác Đồ Phục Hồi 72H]", "variant", "warning", "icon", "ShieldCheck"));
            }

            case ConversationIntent.ProductComparisonAndVerdict pc -> {
                textBuilder.append("⚖️ **Nhận Định Chuyên Gia & Thẩm Định So Sánh Trực Diện**:\n\n")
                        .append("💡 **KẾT LUẬN NGAY TỪ DƯỢC SĨ**: ")
                        .append("Nếu mục tiêu chính của bạn là **làm dịu mẩn đỏ, phục hồi hàng rào màng ẩm sau mụn**, **Kem Dưỡng La Roche-Posay B5+** là lựa chọn số 1. ")
                        .append("Còn nếu bạn cần **làm dịu khẩn cấp nốt mụn viêm sưng, hạ nhiệt da dầu nhạy cảm**, **Klairs Midnight Blue Calming Cream** sẽ nhẹ mặt và thoáng da hơn.\n\n")
                        .append("📋 **Bảng Đối Chiếu Chi Tiết Đã Được Thẩm Định Chuẩn CBMP**:");

                comparisonMatrix = Map.of(
                        "columns", List.of("Tiêu chí đối chiếu", "La Roche-Posay B5+ (PROD-CRW-078)", "Klairs Midnight Blue (PROD-CRW-095)"),
                        "rows", List.of(
                                List.of("Hoạt chất mũi nhọn", "Panthenol 5% + Madecassoside + Tribioma", "Guaiazulene (chiết xuất cúc la mã) + Rau má Centella"),
                                List.of("Kết cấu (Texture)", "Chất kem balm đậm đặc, tạo màng khóa ẩm vững chắc", "Kem màu xanh nhạt xốp nhẹ, thấm nhanh, không nhờn rít"),
                                List.of("Loại da phù hợp nhất", "Da khô, da tổn thương, sau peel/treatment", "Da dầu, da hỗn hợp, da dễ kích ứng và nổi mụn viêm"),
                                List.of("Chứng nhận Bộ Y Tế", "CBMP-100047/24/CBMP-QLD", "CBMP-100050/24/CBMP-QLD"),
                                List.of("Độ tương thích nền da", "95% (Đạt chứng chỉ lâm sàng)", "92% (Lành tính dịu nhẹ)")
                        )
                );

                actions.add(Map.of("id", "ORDER_TRACKING", "type", "ORDER_TRACKING", "title", "[Xem Lộ Trình Vận Đơn]", "variant", "success", "icon", "Truck"));
            }

            case ConversationIntent.VirtualTryOnAndColorStyling vt -> {
                String shade = (vtoContext != null && vtoContext.shadeName() != null) ? vtoContext.shadeName() : "Cam Đất / Đỏ Gạch";
                String hex = (vtoContext != null && vtoContext.hexColor() != null) ? vtoContext.hexColor() : "#BA3C3C";

                textBuilder.append("💄 **Tư Vấn Sắc Độ Màu Sắc & Trải Nghiệm Gương AR 60 FPS**:\n\n")
                        .append("Dựa trên phân tích sắc tố da hệ CIELAB và góc sắc thái ITA, sắc son **").append(shade).append("** (mã HEX `").append(hex).append("`) ")
                        .append("thuộc dải màu rất tôn da, hỗ trợ nâng tông tự nhiên mà không làm xỉn men răng.\n\n")
                        .append("• 💋 **Độ tương hợp Undertone**:\n")
                        .append("  - *Warm Undertone (Da ấm/vàng)*: Sắc cam gạch và đỏ đất giúp gương mặt bừng sáng, ấm áp và có chiều sâu.\n")
                        .append("  - *Cool Undertone (Da lạnh/hồng)*: Tạo điểm nhấn tương phản thời thượng, nổi bật phong cách sang trọng.\n")
                        .append("• 🎨 **Chất son Fudge Tint**: Dòng son Romand Blur Fudge có kết cấu mousse mịn lì, lấp đầy rãnh môi hoàn hảo mà không làm khô tróc màng biểu bì môi.\n\n")
                        .append("👉 **Bạn bấm nút [Thử Màu AR 60 FPS] bên dưới để mở ngay camera thử màu thời gian thực trên khuôn mặt nhé!**");

                actions.add(Map.of("id", "AR_TRYON", "type", "AR_TRYON", "title", "[Thử Màu AR 60 FPS]", "variant", "accent", "icon", "Sparkles"));
                actions.add(Map.of("id", "ORDER_TRACKING", "type", "ORDER_TRACKING", "title", "[Xem Lộ Trình Vận Đơn]", "variant", "success", "icon", "Truck"));
            }

            case ConversationIntent.PersonalizedRoutine28Days pr -> {
                textBuilder.append("📅 **Phác Đồ Tái Tạo Biểu Bì 28 Ngày & Chu Trình Skin Cycling 4 Đêm**:\n\n")
                        .append("Chu kỳ tái tạo biểu bì sinh lý của làn da khỏe mạnh kéo dài 28 ngày. ")
                        .append("Áp dụng phương pháp Skin Cycling 4 đêm luân phiên giúp da hấp thu trọn vẹn dưỡng chất điều trị mà không bao giờ bị quá tải hay kích ứng màng ẩm:\n\n")
                        .append("• 🌙 **Lịch Trình 4 Đêm Luân Phiên (Lặp lại suốt 28 ngày)**:\n")
                        .append("  - **Đêm 1 - Tẩy Da Chết (Exfoliation)**: Dùng BHA 2% làm sạch sâu lỗ chân lông và loại bỏ tế bào sừng già cỗi.\n")
                        .append("  - **Đêm 2 - Kích Hoạt Tái Tạo (Retinoid)**: Thoa Retinol/Retinal giúp tăng sinh collagen và tái cấu trúc bề mặt da.\n")
                        .append("  - **Đêm 3 & Đêm 4 - Phục Hồi Chuyên Sâu (Recovery)**: Đệm dồi dào Panthenol B5, Ceramide NP và Dịch ốc sên để phục hồi màng lipid sinh học.\n\n")
                        .append("• ☀️ **Buổi Sáng Hàng Ngày**: Sữa rửa mặt dịu nhẹ pH 5.5 → Serum cấp nước Hyaluronic Acid / B5 → Kem chống nắng quang phổ rộng SPF50+ PA++++.\n\n")
                        .append("👉 Lịch trình chi tiết 28 ngày và các sản phẩm đã được kiểm định an toàn da liễu hiển thị ngay bên dưới:");

                routine28Days = SkinCyclingRoutineEngine.generate28DaySchedule(effectiveSkinType);
                actions.add(Map.of("id", "RECOVERY_72H", "type", "RECOVERY_72H", "title", "[Xem Phác Đồ Phục Hồi 72H]", "variant", "warning", "icon", "ShieldCheck"));
                actions.add(Map.of("id", "ORDER_TRACKING", "type", "ORDER_TRACKING", "title", "[Xem Lộ Trình Vận Đơn]", "variant", "success", "icon", "Truck"));
            }

            case ConversationIntent.OrderAndStoreCopilot os -> {
                textBuilder.append("📦 **Thông Tin Vận Hành Kho Vận, Escrow Sổ Cái Kép & Chính Sách Sàn**:\n\n")
                        .append("Aura Beauty Mall vận hành trên chuẩn mực minh bạch và an toàn tuyệt đối cho người mua hàng:\n\n")
                        .append("• 🚚 **Thời Gian Giao Hàng Toàn Quốc**:\n")
                        .append("  - *Nội thành Hà Nội & TP.HCM*: Giao Hỏa Tốc 2 giờ hoặc trong ngày (12 - 24 giờ).\n")
                        .append("  - *Các tỉnh thành miền Bắc & Nam (Hưng Yên, Hải Phòng, Cần Thơ, Bình Dương...)*: 1 đến 2 ngày làm việc qua GHN/SPX.\n")
                        .append("  - *Khu vực miền Trung & vùng xa*: 2 đến 3 ngày làm việc.\n")
                        .append("  - *Chính sách Freeship*: Miễn phí vận chuyển toàn quốc cho đơn hàng từ 299.000 ₫.\n\n")
                        .append("• 🛡️ **Quản Lý Lô Hạn Dùng FEFO Chuẩn Y Khoa**:\n")
                        .append("  - Toàn bộ sản phẩm được kiểm soát theo thuật toán First-Expired, First-Out.\n")
                        .append("  - Hệ thống tự động **khóa xuất kho mọi lô hàng cận hạn dưới 180 ngày (< 6 tháng)**, cam kết đến tay bạn luôn là date mới tinh.\n\n")
                        .append("• ⚖️ **Cơ Chế Ký Quỹ Escrow (Sổ Cái Kép 10% / 90%)**:\n")
                        .append("  - Tiền thanh toán của bạn được giữ an toàn tại tài khoản trung gian của sàn Aura Mall.\n")
                        .append("  - Chỉ khi bạn nhận hàng nguyên vẹn và xác nhận hài lòng, hệ thống mới giải ngân 90% cho Shop và 10% hoa hồng sàn.\n\n")
                        .append("• 💯 **Cam Kết Đổi Trả 7 Ngày & Đền Bù 200%**: Hoàn tiền 100% và đền bù thêm 100% giá trị đơn hàng nếu phát hiện hàng giả, hàng nhái.");

                actions.add(Map.of("id", "ORDER_TRACKING", "type", "ORDER_TRACKING", "title", "[Xem Lộ Trình Vận Đơn]", "variant", "success", "icon", "Truck"));
                actions.add(Map.of("id", "REFUND_REQUEST", "type", "REFUND_REQUEST", "title", "[Yêu Cầu Hoàn Tiền]", "variant", "danger", "icon", "RotateCcw"));
                actions.add(Map.of("id", "HOTLINE_SUPPORT", "type", "HOTLINE_SUPPORT", "title", "[Hotline CSKH 1900 6868]", "variant", "info", "icon", "PhoneCall"));
            }
        }

        // Audit products ONLY if blueprint permits
        if (bp.shouldShowProducts()) {
            int maxProds = Math.max(1, bp.maxProductCount());
            for (CandidateProduct cp : VERIFIED_CATALOG) {
                if (recProducts.size() >= maxProds) break;

                // Clinical safety audit
                var audit = DeterministicDermatologyGuardrail.auditProduct(
                        cp.name(),
                        cp.category(),
                        cp.ingredients(),
                        effectiveSkinType,
                        cp.concerns(),
                        allergies,
                        List.of()
                );

                if (audit.isSafe() && audit.compatibilityScore() >= 60) {
                    Map<String, Object> prodMap = new LinkedHashMap<>();
                    prodMap.put("id", cp.id());
                    prodMap.put("name", cp.name());
                    prodMap.put("brand", cp.brand());
                    prodMap.put("category", cp.category());
                    prodMap.put("price", cp.price());
                    prodMap.put("originalPrice", cp.originalPrice());
                    prodMap.put("registrationNumber", cp.registrationNumber());
                    prodMap.put("image", cp.image());
                    prodMap.put("badges", cp.badges());
                    prodMap.put("compatibilityScore", audit.compatibilityScore());
                    prodMap.put("whyThisMatchesYou", audit.whyThisMatchesYou());
                    prodMap.put("cautionNote", audit.cautionNote());
                    recProducts.add(prodMap);
                }
            }
        }

        String fullText = textBuilder.toString();
        List<String> tokens = Arrays.stream(fullText.split("(?<=\\s+)|(?<=\\n)"))
                .filter(s -> !s.isEmpty())
                .toList();

        return new AdaptiveChatResult(
                intent,
                bp,
                fullText,
                tokens,
                recProducts,
                comparisonMatrix,
                graphInsight,
                routine28Days,
                actions
        );
    }

    private String toJson(Object obj) {
        try {
            return objectMapper.writeValueAsString(obj);
        } catch (Exception e) {
            return "{}";
        }
    }

    public Flux<ChatMessageEntity> getConversationHistory(UUID conversationId) {
        return chatMessageRepository.findByConversationIdOrderByCreatedAtAsc(conversationId);
    }
}
