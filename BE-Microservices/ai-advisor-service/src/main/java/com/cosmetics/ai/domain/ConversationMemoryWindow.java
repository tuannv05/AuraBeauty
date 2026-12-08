package com.cosmetics.ai.domain;

import java.util.Collections;
import java.util.List;

/**
 * Pure Java 21 Record capturing multi-turn conversation memory and ambient frontend context.
 * Enables AI to maintain human-like continuity (remembers past questions, current product viewed,
 * cart items, tried shades, and previously stated allergies).
 */
public record ConversationMemoryWindow(
        List<ChatMessage> recentMessages,
        String currentViewingProductId,
        String activeHexShade,
        List<String> cartSkus,
        List<String> statedAllergies,
        List<String> rejectedProductIds
) {

    public static ConversationMemoryWindow empty() {
        return new ConversationMemoryWindow(
                List.of(),
                null,
                null,
                List.of(),
                List.of(),
                List.of()
        );
    }

    public static ConversationMemoryWindow of(
            List<ChatMessage> recentMessages,
            String currentViewingProductId,
            String activeHexShade,
            List<String> cartSkus,
            List<String> statedAllergies
    ) {
        return new ConversationMemoryWindow(
                recentMessages != null ? List.copyOf(recentMessages) : List.of(),
                currentViewingProductId,
                activeHexShade,
                cartSkus != null ? List.copyOf(cartSkus) : List.of(),
                statedAllergies != null ? List.copyOf(statedAllergies) : List.of(),
                List.of()
        );
    }

    public String buildContextSummary() {
        StringBuilder sb = new StringBuilder();
        if (currentViewingProductId != null && !currentViewingProductId.isBlank()) {
            sb.append("[Đang xem SKU: ").append(currentViewingProductId).append("] ");
        }
        if (activeHexShade != null && !activeHexShade.isBlank()) {
            sb.append("[Thử màu AR: ").append(activeHexShade).append("] ");
        }
        if (cartSkus != null && !cartSkus.isEmpty()) {
            sb.append("[Giỏ hàng: ").append(String.join(", ", cartSkus)).append("] ");
        }
        if (statedAllergies != null && !statedAllergies.isEmpty()) {
            sb.append("[Dị ứng đã khai: ").append(String.join(", ", statedAllergies)).append("] ");
        }
        return sb.toString().trim();
    }
}
