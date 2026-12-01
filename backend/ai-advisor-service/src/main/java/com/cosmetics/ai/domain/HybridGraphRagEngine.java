package com.cosmetics.ai.domain;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Pure Java 21 Hybrid GraphRAG Domain Coordinator.
 * Combines 3-Way Reciprocal Rank Fusion (Dense + Lexical + Graph), active INCI extraction,
 * verified catalog grounding (0% hallucination), and Recall@K evaluation.
 */
public final class HybridGraphRagEngine {
    private static final Pattern DIACRITICS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");

    private static final List<Map.Entry<List<String>, String>> ACTIVE_KEYWORDS = List.of(
            Map.entry(List.of("retinol", "retinal", "tretinoin", "adapalene", "retinoid"), "RETINOL"),
            Map.entry(List.of("salicylic", "bha"), "SALICYLIC ACID"),
            Map.entry(List.of("glycolic", "aha"), "GLYCOLIC ACID"),
            Map.entry(List.of("lactic"), "LACTIC ACID"),
            Map.entry(List.of("ascorbic", "vitamin c", "l-aa"), "ASCORBIC ACID"),
            Map.entry(List.of("niacinamide", "vitamin b3"), "NIACINAMIDE"),
            Map.entry(List.of("panthenol", "vitamin b5", "b5"), "PANTHENOL"),
            Map.entry(List.of("ceramide"), "CERAMIDE NP"),
            Map.entry(List.of("hyaluronic", "hyaluronate"), "HYALURONIC ACID"),
            Map.entry(List.of("centella", "rau ma", "madecassoside"), "CENTELLA ASIATICA"),
            Map.entry(List.of("benzoyl peroxide"), "BENZOYL PEROXIDE"),
            Map.entry(List.of("copper peptide", "copper tripeptide"), "COPPER TRIPEPTIDE-1"),
            Map.entry(List.of("zinc oxide"), "ZINC OXIDE"),
            Map.entry(List.of("snail"), "SNAIL SECRETION FILTRATE")
    );

    private HybridGraphRagEngine() {}

    public static List<String> extractMentionedActives(String text) {
        if (text == null || text.isBlank()) {
            return List.of();
        }
        String norm = normalizeAscii(text);
        List<String> detected = new ArrayList<>();
        for (var entry : ACTIVE_KEYWORDS) {
            for (String kw : entry.getKey()) {
                if (norm.contains(kw)) {
                    if (!detected.contains(entry.getValue())) {
                        detected.add(entry.getValue());
                    }
                    break;
                }
            }
        }
        return List.copyOf(detected);
    }

    public static List<ReciprocalRankFusion.RankedItem<String>> fuseCandidates(
            List<String> denseProductIds,
            List<String> lexicalProductIds,
            List<String> graphProductIds
    ) {
        return ReciprocalRankFusion.fuse3Way(
                dedupeProductIds(denseProductIds),
                dedupeProductIds(lexicalProductIds),
                dedupeProductIds(graphProductIds),
                0.45,
                0.35,
                0.20,
                ReciprocalRankFusion.DEFAULT_K
        );
    }

    public static List<String> filterVerifiedProductIds(List<String> candidateIds, Set<String> verifiedCatalogIds) {
        if (candidateIds == null || candidateIds.isEmpty() || verifiedCatalogIds == null || verifiedCatalogIds.isEmpty()) {
            return List.of();
        }
        List<String> verified = new ArrayList<>();
        for (String id : candidateIds) {
            if (id != null && verifiedCatalogIds.contains(id) && !verified.contains(id)) {
                verified.add(id);
            }
        }
        return List.copyOf(verified);
    }

    public static double computeRecallAtK(List<String> retrievedIds, Set<String> expectedIds, int k) {
        if (expectedIds == null || expectedIds.isEmpty()) {
            return 1.0;
        }
        if (retrievedIds == null || retrievedIds.isEmpty() || k <= 0) {
            return 0.0;
        }
        int limit = Math.min(k, retrievedIds.size());
        Set<String> topK = new HashSet<>(retrievedIds.subList(0, limit));
        int hits = 0;
        for (String exp : expectedIds) {
            if (topK.contains(exp)) {
                hits++;
            }
        }
        return (double) hits / expectedIds.size();
    }

    private static List<String> dedupeProductIds(List<String> raw) {
        if (raw == null || raw.isEmpty()) {
            return List.of();
        }
        List<String> out = new ArrayList<>();
        for (String id : raw) {
            if (id == null || id.isBlank() || id.startsWith("POLICY:") || id.startsWith("POLICY_")) {
                continue;
            }
            String clean = id.startsWith("PRODUCT:") ? id.substring("PRODUCT:".length()) : id;
            if (!out.contains(clean)) {
                out.add(clean);
            }
        }
        return out;
    }

    private static String normalizeAscii(String input) {
        String lower = input.toLowerCase(Locale.ROOT).replace('đ', 'd');
        String decomposed = Normalizer.normalize(lower, Normalizer.Form.NFD);
        return DIACRITICS.matcher(decomposed).replaceAll("");
    }
}
