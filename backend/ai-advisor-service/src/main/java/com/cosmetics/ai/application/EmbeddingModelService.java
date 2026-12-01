package com.cosmetics.ai.application;

import com.cosmetics.ai.adapter.out.llm.GeminiApiClient;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import reactor.core.publisher.Mono;

import java.text.Normalizer;
import java.util.*;
import java.util.regex.Pattern;

/**
 * Dual-mode 384-dim Embedding Service:
 * 1. Online: Google Gemini text-embedding-004 (outputDimensionality=384) when GEMINI_API_KEY is configured.
 * 2. Offline Fallback: Bilingual (VI/EN) Semantic Feature Hashing + INCI Synonym Projection Vectorizer.
 */
@ApplicationScoped
public class EmbeddingModelService {
    public static final int VECTOR_DIM = 384;
    private static final Pattern DIACRITICS = Pattern.compile("\\p{InCombiningDiacriticalMarks}+");
    private static final Pattern NON_ALNUM = Pattern.compile("[^a-z0-9]+");

    private static final Map<String, List<String>> DOMAIN_SYNONYMS = Map.ofEntries(
            Map.entry("bha", List.of("salicylic", "exfoliant", "mun", "acne")),
            Map.entry("salicylic", List.of("bha", "exfoliant", "acne")),
            Map.entry("aha", List.of("glycolic", "lactic", "exfoliant")),
            Map.entry("b5", List.of("panthenol", "repair", "phuc", "soothing")),
            Map.entry("panthenol", List.of("b5", "repair", "soothing")),
            Map.entry("b3", List.of("niacinamide", "brightening", "pore")),
            Map.entry("niacinamide", List.of("b3", "brightening", "sebum")),
            Map.entry("ha", List.of("hyaluronic", "hyaluronate", "hydration", "cap")),
            Map.entry("hyaluronic", List.of("ha", "hydration", "hyaluronate")),
            Map.entry("mun", List.of("acne", "blemish", "salicylic", "bha")),
            Map.entry("acne", List.of("mun", "salicylic", "bha")),
            Map.entry("dau", List.of("oily", "sebum", "kiem")),
            Map.entry("oily", List.of("dau", "sebum")),
            Map.entry("kho", List.of("dry", "hydrating", "ceramide")),
            Map.entry("dry", List.of("kho", "hydrating", "ceramide")),
            Map.entry("nhay", List.of("sensitive", "soothing", "centella")),
            Map.entry("sensitive", List.of("nhay", "soothing", "centella")),
            Map.entry("son", List.of("lipstick", "tint", "lip", "matte")),
            Map.entry("lipstick", List.of("son", "tint", "lip")),
            Map.entry("chong", List.of("sunscreen", "spf", "uv")),
            Map.entry("sunscreen", List.of("chong", "spf", "uv"))
    );

    private final GeminiApiClient geminiApiClient;

    public EmbeddingModelService() {
        this(null);
    }

    @Inject
    public EmbeddingModelService(GeminiApiClient geminiApiClient) {
        this.geminiApiClient = geminiApiClient;
    }

    public Mono<float[]> generateEmbeddingReactive(String text) {
        if (geminiApiClient != null && geminiApiClient.isConfigured()) {
            return geminiApiClient.embedText(text)
                    .switchIfEmpty(Mono.fromSupplier(() -> generateEmbedding(text)));
        }
        return Mono.fromSupplier(() -> generateEmbedding(text));
    }

    public float[] generateEmbedding(String text) {
        float[] vector = new float[VECTOR_DIM];
        String normalized = normalizeAscii(text);
        if (normalized.isBlank()) {
            vector[0] = 1.0f;
            return vector;
        }

        String[] tokens = NON_ALNUM.split(normalized);
        List<String> validTokens = new ArrayList<>();
        for (String t : tokens) {
            if (t.length() >= 2) {
                validTokens.add(t);
            }
        }

        if (validTokens.isEmpty()) {
            addFeature(vector, normalized, 1.0f);
        } else {
            // 1. Word unigrams + bilingual INCI semantic aliases
            for (String token : validTokens) {
                addFeature(vector, "w:" + token, 2.0f);
                List<String> synonyms = DOMAIN_SYNONYMS.get(token);
                if (synonyms != null) {
                    for (String syn : synonyms) {
                        addFeature(vector, "w:" + syn, 1.4f);
                    }
                }
            }
            // 2. Word bigrams
            for (int i = 0; i < validTokens.size() - 1; i++) {
                addFeature(vector, "bg:" + validTokens.get(i) + "_" + validTokens.get(i + 1), 1.5f);
            }
            // 3. Character trigrams for morphological tolerance
            for (String token : validTokens) {
                if (token.length() >= 3) {
                    for (int i = 0; i <= token.length() - 3; i++) {
                        addFeature(vector, "tg:" + token.substring(i, i + 3), 0.7f);
                    }
                }
            }
        }

        l2Normalize(vector);
        return vector;
    }

    private static String normalizeAscii(String input) {
        if (input == null) return "";
        String lower = input.toLowerCase(Locale.ROOT)
                .replace('đ', 'd');
        String decomposed = Normalizer.normalize(lower, Normalizer.Form.NFD);
        return DIACRITICS.matcher(decomposed).replaceAll("").trim();
    }

    private static void addFeature(float[] vector, String feature, float weight) {
        int h = fnv1a32(feature);
        int bucket = Math.floorMod(h, VECTOR_DIM);
        float sign = ((h >>> 31) == 0) ? 1.0f : -1.0f;
        vector[bucket] += sign * weight;
    }

    private static int fnv1a32(String s) {
        int hash = 0x811c9dc5;
        for (int i = 0; i < s.length(); i++) {
            hash ^= s.charAt(i);
            hash *= 0x01000193;
        }
        return hash;
    }

    private static void l2Normalize(float[] vector) {
        float sumSquares = 0.0f;
        for (float v : vector) {
            sumSquares += v * v;
        }
        float norm = (float) Math.sqrt(sumSquares);
        if (norm > 1e-6f) {
            for (int i = 0; i < vector.length; i++) {
                vector[i] /= norm;
            }
        } else {
            vector[0] = 1.0f;
        }
    }
}
