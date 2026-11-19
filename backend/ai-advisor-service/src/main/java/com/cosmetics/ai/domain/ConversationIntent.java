package com.cosmetics.ai.domain;

import java.util.List;

/**
 * Pure Java 21 Sealed Interface representing the 7 adaptive conversation intents.
 * Strictly adheres to Hexagonal Architecture (Zero framework/adapter dependencies).
 */
public sealed interface ConversationIntent permits
        ConversationIntent.ConversationalAndEmpathy,
        ConversationIntent.DiagnosticTriageClarification,
        ConversationIntent.DeepIngredientAndGraphAnalysis,
        ConversationIntent.ProductComparisonAndVerdict,
        ConversationIntent.VirtualTryOnAndColorStyling,
        ConversationIntent.PersonalizedRoutine28Days,
        ConversationIntent.OrderAndStoreCopilot {

    ResponseBlueprint blueprint();
    String modeName();

    record ConversationalAndEmpathy(
            ResponseBlueprint blueprint,
            String topic
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "CONVERSATIONAL_EMPATHY";
        }
    }

    record DiagnosticTriageClarification(
            ResponseBlueprint blueprint,
            List<String> clarifyingQuestions
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "DIAGNOSTIC_TRIAGE";
        }
    }

    record DeepIngredientAndGraphAnalysis(
            ResponseBlueprint blueprint,
            List<String> targetActives,
            boolean hasConflict
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "DEEP_INGREDIENT_GRAPH";
        }
    }

    record ProductComparisonAndVerdict(
            ResponseBlueprint blueprint,
            List<String> comparedProductNames
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "PRODUCT_COMPARISON";
        }
    }

    record VirtualTryOnAndColorStyling(
            ResponseBlueprint blueprint,
            String category,
            String undertone
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "VIRTUAL_TRY_ON";
        }
    }

    record PersonalizedRoutine28Days(
            ResponseBlueprint blueprint,
            String primaryGoal
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "PERSONALIZED_ROUTINE_28D";
        }
    }

    record OrderAndStoreCopilot(
            ResponseBlueprint blueprint,
            String topic
    ) implements ConversationIntent {
        @Override
        public String modeName() {
            return "ORDER_STORE_COPILOT";
        }
    }
}
