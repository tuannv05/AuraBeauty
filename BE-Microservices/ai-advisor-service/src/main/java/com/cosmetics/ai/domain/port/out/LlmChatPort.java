package com.cosmetics.ai.domain.port.out;

import java.util.List;
import java.util.concurrent.CompletableFuture;
import java.util.function.Consumer;

/**
 * Pure Java 21 Outbound Port for non-blocking Multi-Provider LLM Streaming.
 * Zero framework or adapter dependencies (enforced by HexagonalArchitectureTest).
 */
public interface LlmChatPort {

    record LlmTurn(String role, String content) {}

    record LlmChatRequest(
            String systemPrompt,
            List<LlmTurn> history,
            String userQuery,
            String imageBase64,
            String imageMimeType
    ) {}

    boolean isConfigured();

    String providerName();

    CompletableFuture<String> streamChat(LlmChatRequest request, Consumer<String> onToken);

    static LlmChatPort disabled() {
        return new LlmChatPort() {
            @Override
            public boolean isConfigured() {
                return false;
            }

            @Override
            public String providerName() {
                return "none";
            }

            @Override
            public CompletableFuture<String> streamChat(LlmChatRequest request, Consumer<String> onToken) {
                return CompletableFuture.completedFuture("");
            }
        };
    }
}
