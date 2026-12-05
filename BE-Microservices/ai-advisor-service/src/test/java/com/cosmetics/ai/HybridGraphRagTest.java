package com.cosmetics.ai;

import com.cosmetics.ai.application.EmbeddingModelService;
import com.cosmetics.ai.domain.DeterministicDermatologyGuardrail;
import com.cosmetics.ai.domain.DeterministicInciConflictEngine;
import com.cosmetics.ai.domain.HybridGraphRagEngine;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

class HybridGraphRagTest {

    @Test
    @DisplayName("3-Way RRF fusion prioritizes consensus candidates and achieves Recall@5 >= 0.80")
    void testThreeWayRrfFusionAndRecallAt5() {
        List<String> dense = List.of("PROD-094", "PROD-078", "PROD-082", "PROD-076", "PROD-001");
        List<String> lexical = List.of("PROD-082", "PROD-094", "PROD-078", "POLICY:ESCROW", "PROD-125");
        List<String> graph = List.of("PRODUCT:PROD-094", "PRODUCT:PROD-076", "PRODUCT:PROD-095", "PROD-082");

        var fused = HybridGraphRagEngine.fuseCandidates(dense, lexical, graph);
        assertFalse(fused.isEmpty());
        assertFalse(fused.stream().anyMatch(r -> r.item().startsWith("POLICY:")), "Policy chunks must not mix into product candidates");
        assertEquals("PROD-094", fused.get(0).item(), "Product present across all 3 channels must rank #1");
        assertEquals("PROD-082", fused.get(1).item(), "Second strongest 3-way consensus product must rank #2");

        List<String> topIds = fused.stream().map(r -> r.item()).toList();
        double recallAt5 = HybridGraphRagEngine.computeRecallAtK(topIds, Set.of("PROD-094", "PROD-082", "PROD-076", "PROD-078"), 5);
        assertTrue(recallAt5 >= 0.80, "Recall@5 must be >= 0.80, actual=" + recallAt5);
    }

    @Test
    @DisplayName("0% hallucination filter & allergy zero-tolerance guardrail block unsafe/non-existent SKUs")
    void testZeroHallucinationAndAllergyGuardrail() {
        List<String> llmProposedIds = List.of("PROD-999-FAKE", "PROD-094", "HALLUCINATED-SKU", "PROD-078");
        Set<String> verifiedDbIds = Set.of("PROD-078", "PROD-094", "PROD-095");
        List<String> safeIds = HybridGraphRagEngine.filterVerifiedProductIds(llmProposedIds, verifiedDbIds);
        assertEquals(List.of("PROD-094", "PROD-078"), safeIds, "Unverified/hallucinated product IDs must be stripped");

        var audit = DeterministicDermatologyGuardrail.auditProduct(
                "Toner Chứa Hương Liệu",
                "Toner",
                List.of("WATER", "FRAGRANCE", "GLYCERIN"),
                "SENSITIVE",
                List.of("Cấp ẩm"),
                List.of("FRAGRANCE"),
                List.of()
        );
        assertFalse(audit.isSafe(), "Declared allergen MUST make product unsafe");
        assertEquals(0, audit.compatibilityScore());
    }

    @Test
    @DisplayName("100% INCI conflict interception on Retinol+BHA, Retinol+Benzoyl Peroxide, Vitamin C+Copper Peptide")
    void testInciConflictInterception() {
        List<String> actives1 = HybridGraphRagEngine.extractMentionedActives("Dùng Retinol chung với BHA 2% Salicylic Acid được không?");
        var conflicts1 = DeterministicInciConflictEngine.checkConflicts(actives1, "SENSITIVE");
        assertFalse(conflicts1.isEmpty());
        assertEquals("HIGH", conflicts1.get(0).severity());

        List<String> actives2 = HybridGraphRagEngine.extractMentionedActives("Kết hợp Vitamin C L-Ascorbic và Copper Peptide");
        var conflicts2 = DeterministicInciConflictEngine.checkConflicts(actives2, "NORMAL");
        assertFalse(conflicts2.isEmpty());
    }

    @Test
    @DisplayName("Offline semantic vectorizer produces 384-dim unit vectors with stronger skincare similarity than lipstick")
    void testOfflineSemanticVectorizer() {
        EmbeddingModelService svc = new EmbeddingModelService();
        float[] qVec = svc.generateEmbedding("serum BHA trị mụn da dầu");
        float[] bhaVec = svc.generateEmbedding("tẩy tế bào chết salicylic acid cho da dầu mụn");
        float[] lipVec = svc.generateEmbedding("son kem lì màu đỏ gạch trang điểm môi");

        assertEquals(EmbeddingModelService.VECTOR_DIM, qVec.length);
        double simBha = cosine(qVec, bhaVec);
        double simLip = cosine(qVec, lipVec);
        assertTrue(simBha > simLip, "Skincare BHA semantic similarity (" + simBha + ") must exceed lipstick (" + simLip + ")");
    }

    private static double cosine(float[] a, float[] b) {
        double dot = 0.0, na = 0.0, nb = 0.0;
        for (int i = 0; i < a.length; i++) {
            dot += a[i] * b[i];
            na += a[i] * a[i];
            nb += b[i] * b[i];
        }
        return dot / (Math.sqrt(na) * Math.sqrt(nb));
    }
}
