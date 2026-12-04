package com.cosmetics.ai;

import com.cosmetics.ai.domain.*;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Map;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("Cognitive Intent Router & Deterministic Guardrail Unit Tests")
class CognitiveIntentRouterTest {

    @Test
    @DisplayName("1. Greeting inquiry routes to ConversationalAndEmpathy without dumping products")
    void testGreetingReturnsConversationalEmpathy() {
        var intent = CognitiveIntentRouter.route(
                "Xin chào shop, chúc shop một ngày tốt lành",
                ConversationMemoryWindow.empty(),
                "NORMAL",
                false
        );

        assertInstanceOf(ConversationIntent.ConversationalAndEmpathy.class, intent);
        assertFalse(intent.blueprint().shouldShowProducts(), "Conversational greeting MUST NOT dump products");
        assertFalse(intent.blueprint().shouldShowRoutine28d(), "Conversational greeting MUST NOT dump 28d routine");
        assertFalse(intent.blueprint().shouldShowInciGraph());
        assertEquals(0, intent.blueprint().maxProductCount());
    }

    @Test
    @DisplayName("2. Vague concern triggers DiagnosticTriageClarification with 2 clarifying questions")
    void testVagueConcernAsksClarifyingQuestions() {
        var intent = CognitiveIntentRouter.route(
                "Da mình dạo này xấu quá shop ơi",
                ConversationMemoryWindow.empty(),
                "OILY",
                false
        );

        assertInstanceOf(ConversationIntent.DiagnosticTriageClarification.class, intent);
        assertTrue(intent.blueprint().shouldAskClarifyingQuestions());
        assertFalse(intent.blueprint().shouldShowProducts(), "Triage clarification MUST NOT dump products");
        assertFalse(intent.blueprint().shouldShowRoutine28d());
        assertFalse(intent.blueprint().quickReplyOptions().isEmpty());
    }

    @Test
    @DisplayName("3. Ingredient inquiry activates DeepIngredientAndGraphAnalysis with Graphify")
    void testIngredientConflictActivatesGraph() {
        var intent = CognitiveIntentRouter.route(
                "Niacinamide có dùng chung với Vitamin C được không?",
                ConversationMemoryWindow.empty(),
                "COMBINATION",
                false
        );

        assertInstanceOf(ConversationIntent.DeepIngredientAndGraphAnalysis.class, intent);
        assertTrue(intent.blueprint().shouldShowInciGraph(), "Active inquiry MUST activate Graphify knowledge graph");
        assertFalse(intent.blueprint().shouldShowRoutine28d(), "Active inquiry MUST NOT dump 28d routine");
        assertTrue(intent.blueprint().shouldShowProducts());
        assertTrue(intent.blueprint().maxProductCount() <= 2);
    }

    @Test
    @DisplayName("4. Comparison request activates ProductComparisonAndVerdict and comparison table")
    void testComparisonActivatesVerdictAndTable() {
        var intent = CognitiveIntentRouter.route(
                "So sánh giúp mình serum B5 La Roche-Posay và Klairs",
                ConversationMemoryWindow.empty(),
                "SENSITIVE",
                false
        );

        assertInstanceOf(ConversationIntent.ProductComparisonAndVerdict.class, intent);
        assertTrue(intent.blueprint().shouldShowComparisonTable(), "Comparison MUST show visual comparison matrix");
        assertFalse(intent.blueprint().shouldShowRoutine28d());
    }

    @Test
    @DisplayName("5. Color & makeup inquiry activates VirtualTryOnAndColorStyling with AR button")
    void testVtoActivatesArButton() {
        var intent = CognitiveIntentRouter.route(
                "Tư vấn màu son kem lì cho da ngăm",
                ConversationMemoryWindow.empty(),
                "WARM",
                false
        );

        assertInstanceOf(ConversationIntent.VirtualTryOnAndColorStyling.class, intent);
        assertTrue(intent.blueprint().shouldShowArButton(), "VTO inquiry MUST show 60 FPS AR button");
        assertFalse(intent.blueprint().shouldShowRoutine28d());
    }

    @Test
    @DisplayName("6. Explicit routine inquiry activates PersonalizedRoutine28Days")
    void testRoutineRequestActivates28DaySchedule() {
        var intent = CognitiveIntentRouter.route(
                "Cho mình xin lịch trình routine 28 ngày skin cycling",
                ConversationMemoryWindow.empty(),
                "OILY",
                false
        );

        assertInstanceOf(ConversationIntent.PersonalizedRoutine28Days.class, intent);
        assertTrue(intent.blueprint().shouldShowRoutine28d(), "Explicit routine inquiry MUST activate 28-day schedule");
        assertTrue(intent.blueprint().shouldShowProducts());
    }

    @Test
    @DisplayName("7. Order & logistics inquiry activates OrderAndStoreCopilot without products")
    void testOrderAndPolicyCopilot() {
        var intent = CognitiveIntentRouter.route(
                "Đơn hàng của mình mấy ngày tới Hưng Yên?",
                ConversationMemoryWindow.empty(),
                "NORMAL",
                false
        );

        assertInstanceOf(ConversationIntent.OrderAndStoreCopilot.class, intent);
        assertFalse(intent.blueprint().shouldShowProducts(), "Order tracking MUST NOT dump products");
        assertFalse(intent.blueprint().shouldShowRoutine28d());
    }

    @Test
    @DisplayName("8. Deterministic guardrail rejects allergen items (Score 0)")
    void testDeterministicDermatologyGuardrailRejectsAllergens() {
        var audit = DeterministicDermatologyGuardrail.auditProduct(
                "Toner Chứa Cồn",
                "Toner",
                List.of("AQUA", "ALCOHOL DENAT", "GLYCERIN"),
                "SENSITIVE",
                List.of("Dị ứng cồn"),
                List.of("ALCOHOL"),
                List.of()
        );

        assertFalse(audit.isSafe(), "Must reject products containing user stated allergens");
        assertEquals(0, audit.compatibilityScore());
        assertTrue(audit.conflictWarnings().stream().anyMatch(w -> w.contains("DỊ ỨNG")));
    }

    @Test
    @DisplayName("9. Comedogenic rating >= 4 flags oily/acne skin")
    void testComedogenicDetectionForOilyAcneSkin() {
        var audit = DeterministicDermatologyGuardrail.auditProduct(
                "Kem Dưỡng Dầu Dừa",
                "Kem dưỡng",
                List.of("AQUA", "COCONUT OIL", "GLYCERIN"),
                "OILY",
                List.of("Mụn viêm"),
                List.of(),
                List.of()
        );

        assertTrue(audit.hasComedogenicRisk(), "Must flag high comedogenic ingredient for oily skin");
        assertTrue(audit.compatibilityScore() < 80);
    }

    @Test
    @DisplayName("10. 3-Way Reciprocal Rank Fusion combines Dense, Lexical, and Graph scores")
    void testThreeWayReciprocalRankFusion() {
        List<String> denseRank = List.of("P1", "P2", "P3");
        List<String> lexicalRank = List.of("P2", "P1", "P4");
        List<String> graphRank = List.of("P2", "P5", "P1");

        List<ReciprocalRankFusion.RankedItem<String>> fused = ReciprocalRankFusion.fuse3Way(denseRank, lexicalRank, graphRank, 0.5, 0.3, 0.2, 60);

        assertNotNull(fused);
        assertFalse(fused.isEmpty());
        assertEquals("P2", fused.get(0).item(), "P2 is ranked #1 in 2 lists and #2 in 1 list, should be top");
    }

    @Test
    @DisplayName("11. Vietnamese accented refund & return policy inquiry routes to OrderAndStoreCopilot")
    void testVietnameseAccentedOrderReturnPolicy() {
        var intent = CognitiveIntentRouter.route(
                "Chính sách đổi trả và hoàn tiền đơn hàng như thế nào?",
                ConversationMemoryWindow.empty(),
                "NORMAL",
                false
        );

        assertInstanceOf(ConversationIntent.OrderAndStoreCopilot.class, intent);
        assertFalse(intent.blueprint().shouldShowProducts());
    }

    @Test
    @DisplayName("12. Vietnamese accented blush & red lipstick inquiry routes to VirtualTryOnAndColorStyling")
    void testVietnameseAccentedMakeupInquiry() {
        var intent = CognitiveIntentRouter.route(
                "Tư vấn phấn má và son tone đỏ hợp da ấm",
                ConversationMemoryWindow.empty(),
                "WARM",
                false
        );

        assertInstanceOf(ConversationIntent.VirtualTryOnAndColorStyling.class, intent);
        assertTrue(intent.blueprint().shouldShowArButton());
    }
}
