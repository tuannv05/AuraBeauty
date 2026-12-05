package com.cosmetics.ai.adapter.out.llm;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import reactor.core.publisher.Mono;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * Non-blocking Google Gemini REST client (gemini-2.5-flash + text-embedding-004 at 384 dims).
 * Uses async Java HttpClient wrapped in Project Reactor Mono so Vert.x EventLoop is never blocked.
 */
@ApplicationScoped
public class GeminiApiClient {
    private static final Logger log = LoggerFactory.getLogger(GeminiApiClient.class);
    private static final int EMBEDDING_DIM = 384;

    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final String apiKey;
    private final String baseUrl;
    private final String chatModel;
    private final String embeddingModel;

    @Inject
    public GeminiApiClient(
            ObjectMapper objectMapper,
            @ConfigProperty(name = "gemini.api.key") Optional<String> apiKey,
            @ConfigProperty(name = "gemini.api.base-url", defaultValue = "https://generativelanguage.googleapis.com/v1beta") String baseUrl,
            @ConfigProperty(name = "gemini.model.chat", defaultValue = "gemini-2.5-flash") String chatModel,
            @ConfigProperty(name = "gemini.model.embedding", defaultValue = "text-embedding-004") String embeddingModel
    ) {
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(4))
                .build();
        this.apiKey = apiKey.map(String::trim).orElse("");
        this.baseUrl = baseUrl != null && !baseUrl.isBlank()
                ? baseUrl.replaceAll("/+$", "")
                : "https://generativelanguage.googleapis.com/v1beta";
        this.chatModel = chatModel != null && !chatModel.isBlank() ? chatModel : "gemini-2.5-flash";
        this.embeddingModel = embeddingModel != null && !embeddingModel.isBlank() ? embeddingModel : "text-embedding-004";
    }

    public boolean isConfigured() {
        return apiKey != null && !apiKey.isBlank();
    }

    public String getChatModel() {
        return chatModel;
    }

    public String getEmbeddingModel() {
        return embeddingModel;
    }

    public Mono<float[]> embedText(String text) {
        if (!isConfigured() || text == null || text.isBlank()) {
            return Mono.empty();
        }
        String truncated = text.length() > 1800 ? text.substring(0, 1800) : text;
        Map<String, Object> body = Map.of(
                "model", "models/" + embeddingModel,
                "content", Map.of("parts", List.of(Map.of("text", truncated))),
                "outputDimensionality", EMBEDDING_DIM
        );
        try {
            String json = objectMapper.writeValueAsString(body);
            URI uri = URI.create(baseUrl + "/models/" + embeddingModel + ":embedContent?key=" + apiKey);
            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(4))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
                    .build();

            return Mono.fromFuture(httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                    .flatMap(resp -> {
                        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                            log.warn("Gemini embedContent HTTP {}: falling back to offline semantic hashing", resp.statusCode());
                            return Mono.empty();
                        }
                        try {
                            JsonNode root = objectMapper.readTree(resp.body());
                            JsonNode values = root.path("embedding").path("values");
                            if (!values.isArray() || values.size() == 0) {
                                return Mono.empty();
                            }
                            float[] vec = new float[EMBEDDING_DIM];
                            int limit = Math.min(EMBEDDING_DIM, values.size());
                            float sumSq = 0.0f;
                            for (int i = 0; i < limit; i++) {
                                float v = (float) values.get(i).asDouble(0.0);
                                vec[i] = v;
                                sumSq += v * v;
                            }
                            float norm = (float) Math.sqrt(sumSq);
                            if (norm > 1e-6f) {
                                for (int i = 0; i < EMBEDDING_DIM; i++) {
                                    vec[i] /= norm;
                                }
                            }
                            return Mono.just(vec);
                        } catch (Exception ex) {
                            log.warn("Failed to parse Gemini embedding response: {}", ex.getMessage());
                            return Mono.empty();
                        }
                    })
                    .onErrorResume(err -> {
                        log.warn("Gemini embedContent failed ({}), falling back to local vectorizer", err.getMessage());
                        return Mono.empty();
                    });
        } catch (Exception e) {
            log.warn("Gemini embed request build failed: {}", e.getMessage());
            return Mono.empty();
        }
    }

    public Mono<String> generateGroundedResponse(String systemInstruction, String userPrompt) {
        if (!isConfigured() || userPrompt == null || userPrompt.isBlank()) {
            return Mono.empty();
        }
        Map<String, Object> body = Map.of(
                "system_instruction", Map.of("parts", List.of(Map.of("text", systemInstruction != null ? systemInstruction : ""))),
                "contents", List.of(Map.of("role", "user", "parts", List.of(Map.of("text", userPrompt)))),
                "generationConfig", Map.of(
                        "temperature", 0.25,
                        "maxOutputTokens", 1024
                )
        );
        try {
            String json = objectMapper.writeValueAsString(body);
            URI uri = URI.create(baseUrl + "/models/" + chatModel + ":generateContent?key=" + apiKey);
            HttpRequest request = HttpRequest.newBuilder(uri)
                    .timeout(Duration.ofSeconds(10))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(json, StandardCharsets.UTF_8))
                    .build();

            return Mono.fromFuture(httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString()))
                    .flatMap(resp -> {
                        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                            log.warn("Gemini generateContent HTTP {}: falling back to deterministic clinical engine", resp.statusCode());
                            return Mono.empty();
                        }
                        try {
                            JsonNode root = objectMapper.readTree(resp.body());
                            JsonNode textNode = root.path("candidates").path(0).path("content").path("parts").path(0).path("text");
                            String generated = textNode.asText("");
                            if (generated.isBlank()) {
                                return Mono.empty();
                            }
                            return Mono.just(generated.trim());
                        } catch (Exception ex) {
                            log.warn("Failed to parse Gemini chat response: {}", ex.getMessage());
                            return Mono.empty();
                        }
                    })
                    .onErrorResume(err -> {
                        log.warn("Gemini generateContent error ({}), falling back to deterministic clinical engine", err.getMessage());
                        return Mono.empty();
                    });
        } catch (Exception e) {
            log.warn("Gemini chat request build failed: {}", e.getMessage());
            return Mono.empty();
        }
    }
}
