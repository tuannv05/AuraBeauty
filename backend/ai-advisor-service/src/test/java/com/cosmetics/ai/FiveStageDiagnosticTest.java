package com.cosmetics.ai;

import com.cosmetics.ai.application.EmbeddingModelService;
import com.cosmetics.ai.domain.*;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("5-Stage Diagnostic & Resolution Framework Test Suite")
class FiveStageDiagnosticTest {

    private EmbeddingModelService embeddingService;
    private ObjectMapper objectMapper;

    @BeforeEach
    void setUp() {
        embeddingService = new EmbeddingModelService();
        objectMapper = new ObjectMapper();
    }

    // =========================================================================
    // 1. AURA POLICY KNOWLEDGE TESTS
    // =========================================================================

    @Test
    @DisplayName("AuraPolicyKnowledge must contain all 5 required policy chunks with deterministic IDs and rich content")
    void testPolicyKnowledgeChunksIntegrity() {
        List<AuraPolicyKnowledge.PolicyChunk> chunks = AuraPolicyKnowledge.getAllChunks();
        assertEquals(5, chunks.size(), "Must contain exactly 5 policy knowledge chunks");

        // 1. Escrow 10%/90% double-entry rules & buyer protection
        Optional<AuraPolicyKnowledge.PolicyChunk> escrowChunk = AuraPolicyKnowledge.findByKey(AuraPolicyKnowledge.KEY_ESCROW_DOUBLE_ENTRY);
        assertTrue(escrowChunk.isPresent(), "Escrow double-entry policy must be present");
        assertEquals("FINANCE_ESCROW", escrowChunk.get().category());
        assertTrue(escrowChunk.get().content().contains("ESCROW_HOLDING"));
        assertTrue(escrowChunk.get().content().contains("10%"));
        assertTrue(escrowChunk.get().content().contains("90%"));
        assertTrue(escrowChunk.get().content().contains("SELLER_PAYABLE"));
        assertTrue(escrowChunk.get().content().contains("PLATFORM_REVENUE"));

        // 2. 7-day return/refund policy (unopened or dermatological irritation with proof)
        Optional<AuraPolicyKnowledge.PolicyChunk> returnChunk = AuraPolicyKnowledge.findByKey(AuraPolicyKnowledge.KEY_RETURN_REFUND_7DAYS);
        assertTrue(returnChunk.isPresent(), "7-day return policy must be present");
        assertEquals("RETURN_REFUND", returnChunk.get().category());
        assertTrue(returnChunk.get().content().contains("7 ngày"));
        assertTrue(returnChunk.get().content().contains("Kích ứng da liễu"));
        assertTrue(returnChunk.get().content().contains("Miễn phí thu hồi 100%"));

        // 3. CBMP cosmetics notification verification & ASEAN banned ingredients
        Optional<AuraPolicyKnowledge.PolicyChunk> cbmpChunk = AuraPolicyKnowledge.findByKey(AuraPolicyKnowledge.KEY_CBMP_AUTHENTIC_ASEAN_SAFETY);
        assertTrue(cbmpChunk.isPresent(), "CBMP authentic safety policy must be present");
        assertEquals("COSMETIC_SAFETY", cbmpChunk.get().category());
        assertTrue(cbmpChunk.get().content().contains("CBMP"));
        assertTrue(cbmpChunk.get().content().contains("200%"));
        assertTrue(cbmpChunk.get().content().contains("Corticoid"));
        assertTrue(cbmpChunk.get().content().contains("Thủy ngân"));

        // 4. Shipping SLAs (Hỏa tốc 2h, nội vùng 12-24h, liên tỉnh 1-3d) and package impact handling
        Optional<AuraPolicyKnowledge.PolicyChunk> shippingChunk = AuraPolicyKnowledge.findByKey(AuraPolicyKnowledge.KEY_SHIPPING_SLA_IMPACT);
        assertTrue(shippingChunk.isPresent(), "Shipping SLA & impact policy must be present");
        assertEquals("LOGISTICS_SHIPPING", shippingChunk.get().category());
        assertTrue(shippingChunk.get().content().contains("2 giờ"));
        assertTrue(shippingChunk.get().content().contains("12 - 24 giờ"));
        assertTrue(shippingChunk.get().content().contains("1 - 3 ngày"));
        assertTrue(shippingChunk.get().content().contains("Package Impact"));

        // 5. 72H Barrier Soothing & Recovery Protocol (0-24h B5/Centella, 24-48h Ceramide, 48-72h Squalane)
        Optional<AuraPolicyKnowledge.PolicyChunk> recoveryChunk = AuraPolicyKnowledge.findByKey(AuraPolicyKnowledge.KEY_SKIN_RECOVERY_72H);
        assertTrue(recoveryChunk.isPresent(), "72H skin barrier recovery protocol must be present");
        assertEquals("DERMATOLOGY_PROTOCOL", recoveryChunk.get().category());
        assertTrue(recoveryChunk.get().content().contains("0h - 24h"));
        assertTrue(recoveryChunk.get().content().contains("Panthenol (Vitamin B5 ≥ 5%)"));
        assertTrue(recoveryChunk.get().content().contains("Centella Asiatica"));
        assertTrue(recoveryChunk.get().content().contains("24h - 48h"));
        assertTrue(recoveryChunk.get().content().contains("Ceramide"));
        assertTrue(recoveryChunk.get().content().contains("Squalane"));
        assertTrue(recoveryChunk.get().content().contains("48h - 72h"));
    }

    @Test
    @DisplayName("Local embedding generator must produce 384-dim normalized vector with 0đ external API cost")
    void testZeroApiCostLocalEmbeddingGeneration() {
        for (AuraPolicyKnowledge.PolicyChunk chunk : AuraPolicyKnowledge.getAllChunks()) {
            float[] vector = embeddingService.generateEmbedding(chunk.content());
            assertNotNull(vector);
            assertEquals(384, vector.length, "Embedding vector must have exactly 384 dimensions");

            // Verify unit vector normalization (L2 norm = 1.0) for cosine distance
            float sumSquares = 0.0f;
            for (float v : vector) {
                sumSquares += v * v;
            }
            float norm = (float) Math.sqrt(sumSquares);
            assertEquals(1.0f, norm, 0.01f, "Vector must be L2-normalized to unit length");
        }
    }

    // =========================================================================
    // 2. MULTI-INTENT TRIAGE CLASSIFICATION TESTS
    // =========================================================================

    @Test
    @DisplayName("Triage should accurately classify skin irritation & active conflicts")
    void testClassifySkinIrritationIntent() {
        String query = "Em dùng Retinol 1.0% kết hợp với AHA bị đỏ rát và châm chích da mặt quá bot ơi!";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, intent);
    }

    @Test
    @DisplayName("Triage should accurately classify order tracking & shipping delays")
    void testClassifyOrderTrackingIntent() {
        String query = "Kiểm tra mã vận đơn SPX đơn hàng ord-12345 bao lâu giao tới nơi?";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.ORDER_TRACKING_SLA, intent);
    }

    @Test
    @DisplayName("Triage should accurately classify returns, package impact, and Escrow 10%/90%")
    void testClassifyReturnRefundEscrowIntent() {
        String query = "Kiện hàng serum thủy tinh bị nứt vỡ móp méo chảy hết ra ngoài, tôi muốn yêu cầu đổi trả hoàn tiền ký quỹ escrow";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, intent);
    }

    @Test
    @DisplayName("Triage should accurately classify cosmetics notification (CBMP) verification")
    void testClassifyCbmpVerificationIntent() {
        String query = "Sản phẩm này có số công bố mỹ phẩm CBMP chuẩn Cục Quản Lý Dược không, có chứa chất cấm corticoid hay thủy ngân không?";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.CBMP_VERIFICATION, intent);
    }

    @Test
    @DisplayName("Triage should accurately classify AR Virtual Try-on & makeup advice")
    void testClassifyVtoMakeupAdviceIntent() {
        String query = "Tôi muốn thử màu son môi Romand tông warm undertone";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.VTO_MAKEUP_ADVICE, intent);

        // Also if hasVtoContext is true
        DiagnosticIntent vtoWithContext = FiveStageDiagnosticEngine.classifyIntent("Bất kỳ câu hỏi nào", true);
        assertEquals(DiagnosticIntent.VTO_MAKEUP_ADVICE, vtoWithContext);
    }

    @Test
    @DisplayName("Triage should fallback to general skin consultation for generic inquiries")
    void testClassifyGeneralConsultationIntent() {
        String query = "Tư vấn giúp mình các bước chăm sóc da buổi sáng";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        assertEquals(DiagnosticIntent.GENERAL_CONSULTATION, intent);
    }

    // =========================================================================
    // 3. 5-STAGE DIAGNOSTIC REASONING SEQUENCE TESTS
    // =========================================================================

    @Test
    @DisplayName("5-Stage Diagnostic Engine must produce all 5 stages for Skin Irritation")
    void testFiveStageDiagnosticForSkinIrritation() {
        String query = "Da tôi bị đỏ rát châm chích sau khi thoa Retinol và Salicylic Acid";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        FiveStageDiagnosticEngine.FiveStageResult result = FiveStageDiagnosticEngine.diagnose(
                intent, query, "SENSITIVE", List.of("Alcohol Denat"), List.of(), null
        );

        assertNotNull(result);
        assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, result.intent());
        assertEquals("URGENT_ACUTE_REACTION", result.urgencyLevel());

        // Stage 1: Empathy & Triage
        assertNotNull(result.stage1EmpathyTriage());
        assertTrue(result.stage1EmpathyTriage().contains("lo lắng") || result.stage1EmpathyTriage().contains("thấu cảm"));
        assertTrue(result.stage1EmpathyTriage().contains("Ngưng ngay"));

        // Stage 2: Root-Cause Diagnosis
        assertNotNull(result.stage2RootCause());
        assertTrue(result.stage2RootCause().contains("Hàng rào Ẩm") || result.stage2RootCause().contains("TEWL"));
        assertTrue(result.stage2RootCause().contains("Xung đột Hoạt chất INCI"));

        // Stage 3: Comparative Pareto Options
        assertNotNull(result.stage3ParetoOptions());
        assertTrue(result.stage3ParetoOptions().contains("Phương án 1"));
        assertTrue(result.stage3ParetoOptions().contains("Phương án 2"));
        assertTrue(result.stage3ParetoOptions().contains("Phương án 3"));
        assertTrue(result.stage3ParetoOptions().contains("Phục hồi tại nhà 72H"));

        // Stage 4: Step-by-Step Action Plan (24h, 48h, 7 days)
        assertNotNull(result.stage4ActionPlan());
        assertTrue(result.stage4ActionPlan().contains("24 giờ"));
        assertTrue(result.stage4ActionPlan().contains("48 giờ"));
        assertTrue(result.stage4ActionPlan().contains("7 ngày"));
        assertTrue(result.stage4ActionPlan().contains("B5") || result.stage4ActionPlan().contains("Panthenol"));
        assertTrue(result.stage4ActionPlan().contains("Ceramide"));

        // Stage 5: Failsafe & Guarantee
        assertNotNull(result.stage5FailsafeGuarantee());
        assertTrue(result.stage5FailsafeGuarantee().contains("Escrow"));
        assertTrue(result.stage5FailsafeGuarantee().contains("1900 6868"));

        // Action cards
        assertFalse(result.actionCards().isEmpty());
        assertTrue(result.actionCards().stream().anyMatch(c -> "RECOVERY_72H".equals(c.id())));
        assertTrue(result.actionCards().stream().anyMatch(c -> "REFUND_REQUEST".equals(c.id())));

        // Full formatted response and tokens
        assertTrue(result.fullFormattedResponse().contains("[ACTION:RECOVERY_72H|Xem Phác Đồ Phục Hồi 72H]"));
        assertTrue(result.fullFormattedResponse().contains("[ACTION:REFUND_REQUEST|Yêu Cầu Hoàn Tiền]"));
        assertFalse(result.streamTokens().isEmpty());
    }

    @Test
    @DisplayName("5-Stage Diagnostic Engine must produce all 5 stages for Order Tracking & Shipping Delay")
    void testFiveStageDiagnosticForOrderTracking() {
        String query = "Đơn hàng của tôi bị trễ 2 ngày rồi bưu cục vẫn chưa giao hàng";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        FiveStageDiagnosticEngine.FiveStageResult result = FiveStageDiagnosticEngine.diagnose(
                intent, query, "NORMAL", List.of(), List.of(), null
        );

        assertNotNull(result);
        assertEquals(DiagnosticIntent.ORDER_TRACKING_SLA, result.intent());
        assertEquals("SHIPPING_DELAY", result.urgencyLevel());

        // Verify 5 stages
        assertTrue(result.stage1EmpathyTriage().contains("chậm trễ"));
        assertTrue(result.stage2RootCause().contains("Kho vận") || result.stage2RootCause().contains("SLA"));
        assertTrue(result.stage3ParetoOptions().contains("Phương án 1"));
        assertTrue(result.stage3ParetoOptions().contains("Phương án 2"));
        assertTrue(result.stage3ParetoOptions().contains("Phương án 3"));
        assertTrue(result.stage4ActionPlan().contains("24 giờ"));
        assertTrue(result.stage4ActionPlan().contains("48 giờ"));
        assertTrue(result.stage4ActionPlan().contains("7 ngày"));
        assertTrue(result.stage5FailsafeGuarantee().contains("Escrow"));

        // Verify action cards
        assertTrue(result.actionCards().stream().anyMatch(c -> "ORDER_TRACKING".equals(c.id())));
        assertTrue(result.fullFormattedResponse().contains("[ACTION:ORDER_TRACKING|Xem Lộ Trình Vận Đơn]"));
    }

    @Test
    @DisplayName("5-Stage Diagnostic Engine must produce all 5 stages for Damaged Package & Escrow Refund")
    void testFiveStageDiagnosticForReturnRefundEscrow() {
        String query = "Chai serum thủy tinh bị nứt vỡ rò rỉ dung dịch, tôi yêu cầu hoàn tiền 100% qua escrow";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        FiveStageDiagnosticEngine.FiveStageResult result = FiveStageDiagnosticEngine.diagnose(
                intent, query, "COMBINATION", List.of(), List.of(), null
        );

        assertNotNull(result);
        assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, intent);
        assertEquals("FINANCIAL_DISPUTE", result.urgencyLevel());

        // Verify 5 stages
        assertTrue(result.stage1EmpathyTriage().contains("bảo vệ tuyệt đối 100%"));
        assertTrue(result.stage2RootCause().contains("Package Impact") || result.stage2RootCause().contains("Xung chấn"));
        assertTrue(result.stage2RootCause().contains("10%/90%"));
        assertTrue(result.stage3ParetoOptions().contains("Hoàn tiền 100% qua Escrow"));
        assertTrue(result.stage4ActionPlan().contains("24 giờ"));
        assertTrue(result.stage4ActionPlan().contains("48 giờ"));
        assertTrue(result.stage4ActionPlan().contains("7 ngày"));
        assertTrue(result.stage5FailsafeGuarantee().contains("ESCROW_HOLDING"));

        // Verify action cards
        assertTrue(result.actionCards().stream().anyMatch(c -> "REFUND_REQUEST".equals(c.id())));
        assertTrue(result.fullFormattedResponse().contains("[ACTION:REFUND_REQUEST|Yêu Cầu Hoàn Tiền]"));
    }

    @Test
    @DisplayName("5-Stage Diagnostic Engine must produce all 5 stages for CBMP Verification")
    void testFiveStageDiagnosticForCbmpVerification() {
        String query = "Kiểm tra số công bố mỹ phẩm CBMP 19820/24/CBMP-QLD cam kết chính hãng đền 200%";
        DiagnosticIntent intent = FiveStageDiagnosticEngine.classifyIntent(query, false);
        FiveStageDiagnosticEngine.FiveStageResult result = FiveStageDiagnosticEngine.diagnose(
                intent, query, "OILY", List.of(), List.of(), null
        );

        assertNotNull(result);
        assertEquals(DiagnosticIntent.CBMP_VERIFICATION, intent);

        // Verify 5 stages
        assertTrue(result.stage1EmpathyTriage().contains("cẩn trọng về nguồn gốc"));
        assertTrue(result.stage2RootCause().contains("CBMP"));
        assertTrue(result.stage2RootCause().contains("ASEAN"));
        assertTrue(result.stage3ParetoOptions().contains("200%"));
        assertTrue(result.stage4ActionPlan().contains("24 giờ"));
        assertTrue(result.stage4ActionPlan().contains("48 giờ"));
        assertTrue(result.stage4ActionPlan().contains("7 ngày"));
        assertTrue(result.stage5FailsafeGuarantee().contains("100% sản phẩm Official Mall"));

        // Verify action cards
        assertTrue(result.actionCards().stream().anyMatch(c -> "VERIFY_CBMP".equals(c.id())));
        assertTrue(result.fullFormattedResponse().contains("[ACTION:VERIFY_CBMP|Kiểm Tra Số CBMP]"));
    }

    // =========================================================================
    // 4. ACTION CARD SERIALIZATION & METADATA TESTS
    // =========================================================================

    @Test
    @DisplayName("ActionCard must serialize to valid JSON containing both id/actionId and title/label properties")
    void testActionCardJsonSerialization() throws JsonProcessingException {
        ActionCard card = ActionCard.of(
                "REFUND_REQUEST",
                "[Yêu Cầu Hoàn Tiền]",
                "OPEN_MODAL",
                "REFUND_MODAL",
                "danger",
                "RotateCcw",
                Map.of("reason", "SKIN_IRRITATION")
        );

        assertEquals("[ACTION:REFUND_REQUEST|Yêu Cầu Hoàn Tiền]", card.toInlineToken());

        String json = objectMapper.writeValueAsString(card);
        assertNotNull(json);
        assertTrue(json.contains("\"id\":\"REFUND_REQUEST\""));
        assertTrue(json.contains("\"actionId\":\"REFUND_REQUEST\""));
        assertTrue(json.contains("\"title\":\"[Yêu Cầu Hoàn Tiền]\""));
        assertTrue(json.contains("\"label\":\"[Yêu Cầu Hoàn Tiền]\""));
        assertTrue(json.contains("\"type\":\"OPEN_MODAL\""));
        assertTrue(json.contains("\"target\":\"REFUND_MODAL\""));
        assertTrue(json.contains("\"variant\":\"danger\""));
        assertTrue(json.contains("\"icon\":\"RotateCcw\""));
    }

    @Test
    @DisplayName("DiagnosticStage enum should provide all 5 standard stage numbers and descriptions")
    void testDiagnosticStageEnum() {
        DiagnosticStage[] stages = DiagnosticStage.values();
        assertEquals(5, stages.length);
        assertEquals(1, DiagnosticStage.STAGE_1_EMPATHY_TRIAGE.getStageNumber());
        assertEquals(2, DiagnosticStage.STAGE_2_ROOT_CAUSE.getStageNumber());
        assertEquals(3, DiagnosticStage.STAGE_3_PARETO_OPTIONS.getStageNumber());
        assertEquals(4, DiagnosticStage.STAGE_4_ACTION_PLAN.getStageNumber());
        assertEquals(5, DiagnosticStage.STAGE_5_FAILSAFE_GUARANTEE.getStageNumber());
    }
}
