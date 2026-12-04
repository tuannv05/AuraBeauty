package com.cosmetics.ai.adapter.out.llm;

import com.cosmetics.ai.domain.port.out.LlmChatPort;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import org.eclipse.microprofile.config.inject.ConfigProperty;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.function.Consumer;

/**
 * Non-blocking Multi-Provider LLM Streaming Adapter using Java 21 HttpClient.sendAsync().
 * Supports Gemini (SSE), OpenAI-compatible (SSE), and Ollama local (NDJSON).
 */
@ApplicationScoped
public class MultiProviderLlmAdapter implements LlmChatPort {

    private static final Logger log = LoggerFactory.getLogger(MultiProviderLlmAdapter.class);

    private final String configuredProvider;
    private final String geminiApiKey;
    private final String geminiModel;
    private final String openaiApiKey;
    private final String openaiBaseUrl;
    private final String openaiModel;
    private final boolean ollamaEnabled;
    private final String ollamaBaseUrl;
    private final String ollamaModel;
    private final int timeoutSeconds;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;

    @Inject
    public MultiProviderLlmAdapter(
            @ConfigProperty(name = "ai.llm.provider", defaultValue = "auto") String configuredProvider,
            @ConfigProperty(name = "ai.llm.gemini.api-key", defaultValue = "") String geminiApiKey,
            @ConfigProperty(name = "ai.llm.gemini.model", defaultValue = "gemini-2.5-flash") String geminiModel,
            @ConfigProperty(name = "ai.llm.openai.api-key", defaultValue = "") String openaiApiKey,
            @ConfigProperty(name = "ai.llm.openai.base-url", defaultValue = "https://api.openai.com/v1") String openaiBaseUrl,
            @ConfigProperty(name = "ai.llm.openai.model", defaultValue = "gpt-4o-mini") String openaiModel,
            @ConfigProperty(name = "ai.llm.ollama.enabled", defaultValue = "false") boolean ollamaEnabled,
            @ConfigProperty(name = "ai.llm.ollama.base-url", defaultValue = "http://localhost:11434") String ollamaBaseUrl,
            @ConfigProperty(name = "ai.llm.ollama.model", defaultValue = "qwen2.5:7b") String ollamaModel,
            @ConfigProperty(name = "ai.llm.timeout-seconds", defaultValue = "25") int timeoutSeconds,
            ObjectMapper objectMapper
    ) {
        this.configuredProvider = configuredProvider != null ? configuredProvider.trim().toLowerCase(Locale.ROOT) : "auto";
        this.geminiApiKey = geminiApiKey != null ? geminiApiKey.trim() : "";
        this.geminiModel = (geminiModel != null && !geminiModel.isBlank()) ? geminiModel.trim() : "gemini-2.5-flash";
        this.openaiApiKey = openaiApiKey != null ? openaiApiKey.trim() : "";
        this.openaiBaseUrl = (openaiBaseUrl != null && !openaiBaseUrl.isBlank()) ? openaiBaseUrl.trim().replaceAll("/+$", "") : "https://api.openai.com/v1";
        this.openaiModel = (openaiModel != null && !openaiModel.isBlank()) ? openaiModel.trim() : "gpt-4o-mini";
        this.ollamaEnabled = ollamaEnabled;
        this.ollamaBaseUrl = (ollamaBaseUrl != null && !ollamaBaseUrl.isBlank()) ? ollamaBaseUrl.trim().replaceAll("/+$", "") : "http://localhost:11434";
        this.ollamaModel = (ollamaModel != null && !ollamaModel.isBlank()) ? ollamaModel.trim() : "qwen2.5:7b";
        this.timeoutSeconds = Math.max(5, timeoutSeconds);
        this.objectMapper = objectMapper;
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
    }

    public static String resolveProvider(String mode, String geminiKey, String openaiKey, boolean ollamaEnabled) {
        String normalized = mode != null ? mode.trim().toLowerCase(Locale.ROOT) : "auto";
        boolean hasGemini = geminiKey != null && !geminiKey.isBlank();
        boolean hasOpenAi = openaiKey != null && !openaiKey.isBlank();

        if ("none".equals(normalized) || "off".equals(normalized)) {
            return "none";
        }
        if ("gemini".equals(normalized)) {
            return hasGemini ? "gemini" : "none";
        }
        if ("openai".equals(normalized)) {
            return hasOpenAi ? "openai" : "none";
        }
        if ("ollama".equals(normalized)) {
            return ollamaEnabled ? "ollama" : "none";
        }
        if (hasGemini) return "gemini";
        if (hasOpenAi) return "openai";
        if (ollamaEnabled) return "ollama";
        return "none";
    }

    @Override
    public boolean isConfigured() {
        return !"none".equals(providerName());
    }

    @Override
    public String providerName() {
        return resolveProvider(configuredProvider, geminiApiKey, openaiApiKey, ollamaEnabled);
    }

    @Override
    public CompletableFuture<String> streamChat(LlmChatRequest request, Consumer<String> onToken) {
        String provider = providerName();
        return switch (provider) {
            case "gemini" -> streamGemini(request, onToken);
            case "openai" -> streamOpenAi(request, onToken);
            case "ollama" -> streamOllama(request, onToken);
            default -> CompletableFuture.failedFuture(new IllegalStateException("No external LLM provider configured"));
        };
    }

    private CompletableFuture<String> streamGemini(LlmChatRequest request, Consumer<String> onToken) {
        try {
            String encodedModel = URLEncoder.encode(geminiModel, StandardCharsets.UTF_8);
            String encodedKey = URLEncoder.encode(geminiApiKey, StandardCharsets.UTF_8);
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + encodedModel + ":streamGenerateContent?alt=sse&key=" + encodedKey;

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("systemInstruction", Map.of("parts", List.of(Map.of("text", request.systemPrompt()))));

            List<Map<String, Object>> contents = new ArrayList<>();
            if (request.history() != null) {
                for (LlmTurn turn : request.history()) {
                    if (turn == null || turn.content() == null || turn.content().isBlank()) continue;
                    String gRole = "user".equalsIgnoreCase(turn.role()) ? "user" : "model";
                    contents.add(Map.of("role", gRole, "parts", List.of(Map.of("text", turn.content()))));
                }
            }

            List<Map<String, Object>> userParts = new ArrayList<>();
            String queryText = (request.userQuery() != null && !request.userQuery().isBlank())
                    ? request.userQuery()
                    : "Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.";
            userParts.add(Map.of("text", queryText));
            if (request.imageBase64() != null && !request.imageBase64().isBlank()) {
                String mime = (request.imageMimeType() != null && !request.imageMimeType().isBlank())
                        ? request.imageMimeType()
                        : "image/jpeg";
                userParts.add(Map.of("inline_data", Map.of("mime_type", mime, "data", request.imageBase64())));
            }
            contents.add(Map.of("role", "user", "parts", userParts));

            body.put("contents", contents);
            body.put("generationConfig", Map.of(
                    "temperature", 0.35,
                    "maxOutputTokens", 1400
            ));

            String payload = objectMapper.writeValueAsString(body);
            HttpRequest httpReq = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            return executeLineStream(httpReq, line -> extractGeminiTextFromSseLine(line, objectMapper), onToken);
        } catch (Exception e) {
            return CompletableFuture.failedFuture(e);
        }
    }

    private CompletableFuture<String> streamOpenAi(LlmChatRequest request, Consumer<String> onToken) {
        try {
            String url = openaiBaseUrl + "/chat/completions";
            List<Map<String, Object>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", request.systemPrompt()));

            if (request.history() != null) {
                for (LlmTurn turn : request.history()) {
                    if (turn == null || turn.content() == null || turn.content().isBlank()) continue;
                    String role = "user".equalsIgnoreCase(turn.role()) ? "user" : "assistant";
                    messages.add(Map.of("role", role, "content", turn.content()));
                }
            }

            String queryText = (request.userQuery() != null && !request.userQuery().isBlank())
                    ? request.userQuery()
                    : "Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.";
            if (request.imageBase64() != null && !request.imageBase64().isBlank()) {
                String mime = (request.imageMimeType() != null && !request.imageMimeType().isBlank())
                        ? request.imageMimeType()
                        : "image/jpeg";
                messages.add(Map.of("role", "user", "content", List.of(
                        Map.of("type", "text", "text", queryText),
                        Map.of("type", "image_url", "image_url", Map.of("url", "data:" + mime + ";base64," + request.imageBase64()))
                )));
            } else {
                messages.add(Map.of("role", "user", "content", queryText));
            }

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", openaiModel);
            body.put("stream", true);
            body.put("temperature", 0.35);
            body.put("max_tokens", 1400);
            body.put("messages", messages);

            String payload = objectMapper.writeValueAsString(body);
            HttpRequest httpReq = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .header("Content-Type", "application/json")
                    .header("Authorization", "Bearer " + openaiApiKey)
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            return executeLineStream(httpReq, line -> extractOpenAiTextFromSseLine(line, objectMapper), onToken);
        } catch (Exception e) {
            return CompletableFuture.failedFuture(e);
        }
    }

    private CompletableFuture<String> streamOllama(LlmChatRequest request, Consumer<String> onToken) {
        try {
            String url = ollamaBaseUrl + "/api/chat";
            List<Map<String, Object>> messages = new ArrayList<>();
            messages.add(Map.of("role", "system", "content", request.systemPrompt()));

            if (request.history() != null) {
                for (LlmTurn turn : request.history()) {
                    if (turn == null || turn.content() == null || turn.content().isBlank()) continue;
                    String role = "user".equalsIgnoreCase(turn.role()) ? "user" : "assistant";
                    messages.add(Map.of("role", role, "content", turn.content()));
                }
            }

            String queryText = (request.userQuery() != null && !request.userQuery().isBlank())
                    ? request.userQuery()
                    : "Hãy phân tích hình ảnh sản phẩm / bảng thành phần này giúp mình.";
            Map<String, Object> userMsg = new LinkedHashMap<>();
            userMsg.put("role", "user");
            userMsg.put("content", queryText);
            if (request.imageBase64() != null && !request.imageBase64().isBlank()) {
                userMsg.put("images", List.of(request.imageBase64()));
            }
            messages.add(userMsg);

            Map<String, Object> body = new LinkedHashMap<>();
            body.put("model", ollamaModel);
            body.put("stream", true);
            body.put("messages", messages);

            String payload = objectMapper.writeValueAsString(body);
            HttpRequest httpReq = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(timeoutSeconds))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(payload, StandardCharsets.UTF_8))
                    .build();

            return executeLineStream(httpReq, line -> extractOllamaTextFromJsonLine(line, objectMapper), onToken);
        } catch (Exception e) {
            return CompletableFuture.failedFuture(e);
        }
    }

    private CompletableFuture<String> executeLineStream(
            HttpRequest request,
            java.util.function.Function<String, String> lineParser,
            Consumer<String> onToken
    ) {
        return httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofLines())
                .thenApply(response -> {
                    if (response.statusCode() < 200 || response.statusCode() >= 300) {
                        log.warn("LLM provider returned HTTP {}", response.statusCode());
                        throw new IllegalStateException("LLM upstream HTTP " + response.statusCode());
                    }
                    StringBuilder fullText = new StringBuilder();
                    try (var lines = response.body()) {
                        lines.forEach(line -> {
                            String chunk = lineParser.apply(line);
                            if (chunk != null && !chunk.isEmpty()) {
                                fullText.append(chunk);
                                if (onToken != null) {
                                    onToken.accept(chunk);
                                }
                            }
                        });
                    }
                    return fullText.toString();
                });
    }

    public static String extractGeminiTextFromSseLine(String line, ObjectMapper mapper) {
        if (line == null) return "";
        String trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return "";
        String jsonStr = trimmed.substring(5).trim();
        if (jsonStr.isEmpty() || "[DONE]".equals(jsonStr)) return "";
        try {
            JsonNode root = mapper.readTree(jsonStr);
            JsonNode parts = root.path("candidates").path(0).path("content").path("parts");
            if (!parts.isArray()) return "";
            StringBuilder out = new StringBuilder();
            for (JsonNode part : parts) {
                String t = part.path("text").asText("");
                if (!t.isEmpty()) out.append(t);
            }
            return out.toString();
        } catch (Exception e) {
            return "";
        }
    }

    public static String extractOpenAiTextFromSseLine(String line, ObjectMapper mapper) {
        if (line == null) return "";
        String trimmed = line.trim();
        if (!trimmed.startsWith("data:")) return "";
        String jsonStr = trimmed.substring(5).trim();
        if (jsonStr.isEmpty() || "[DONE]".equals(jsonStr)) return "";
        try {
            JsonNode root = mapper.readTree(jsonStr);
            return root.path("choices").path(0).path("delta").path("content").asText("");
        } catch (Exception e) {
            return "";
        }
    }

    public static String extractOllamaTextFromJsonLine(String line, ObjectMapper mapper) {
        if (line == null) return "";
        String trimmed = line.trim();
        if (trimmed.isEmpty()) return "";
        try {
            JsonNode root = mapper.readTree(trimmed);
            return root.path("message").path("content").asText("");
        } catch (Exception e) {
            return "";
        }
    }
}
