package com.cosmetics.ai.domain;

import java.util.Map;

public record ActionCard(
        String id,
        String actionId,
        String title,
        String label,
        String type,
        String actionType,
        String target,
        String variant,
        String icon,
        Map<String, Object> payload,
        Map<String, Object> params
) {
    public static ActionCard of(
            String id,
            String title,
            String type,
            String target,
            String variant,
            String icon,
            Map<String, Object> params
    ) {
        Map<String, Object> safeParams = params != null ? params : Map.of();
        return new ActionCard(
                id,
                id,
                title,
                title,
                type,
                type,
                target,
                variant,
                icon,
                safeParams,
                safeParams
        );
    }

    public String toInlineToken() {
        String cleanTitle = title != null ? title.replace("[", "").replace("]", "").trim() : id;
        return String.format("[ACTION:%s|%s]", id, cleanTitle);
    }
}
