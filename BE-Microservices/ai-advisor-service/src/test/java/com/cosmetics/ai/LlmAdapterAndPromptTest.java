package com.cosmetics.ai;

import com.cosmetics.ai.adapter.out.llm.MultiProviderLlmAdapter;
import com.cosmetics.ai.domain.PharmacistPromptBuilder;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@DisplayName("LLM Adapter & Answer-First Pharmacist Prompt Tests")
class LlmAdapterAndPromptTest {

    private final ObjectMapper mapper = new ObjectMapper();

    @Test
    @DisplayName("1. PharmacistPromptBuilder enforces Answer-First, allergies, active product, and zero jargon")
    void testPromptBuilderIncludesSafetyAndNoJargon() {
        String prompt = PharmacistPromptBuilder.buildSystemPrompt(
                "OILY",
                List.of("Cồn", "Hương liệu"),
                "YSL Libre EDP 50ml (3.200.000 đ)",
                "[{\"id\":\"PROD-CRW-076\",\"name\":\"CeraVe Foaming Cleanser\"}]",
                "Không chồng BHA và Retinol cùng buổi tối"
        );

        assertTrue(prompt.contains("TRẢ LỜI TRỰC DIỆN NGAY CÂU ĐẦU"));
        assertTrue(prompt.contains("Cồn, Hương liệu"));
        assertTrue(prompt.contains("YSL Libre EDP 50ml"));
        assertTrue(prompt.contains("CeraVe Foaming Cleanser"));
        assertTrue(prompt.contains("Không chồng BHA và Retinol"));
    }

    @Test
    @DisplayName("2. MultiProviderLlmAdapter resolves priority auto (gemini > openai > ollama > none)")
    void testResolveProviderPriority() {
        assertEquals("gemini", MultiProviderLlmAdapter.resolveProvider("auto", "g-key", "o-key", true));
        assertEquals("openai", MultiProviderLlmAdapter.resolveProvider("auto", "", "o-key", true));
        assertEquals("ollama", MultiProviderLlmAdapter.resolveProvider("auto", "", "", true));
        assertEquals("none", MultiProviderLlmAdapter.resolveProvider("auto", "", "", false));
        assertEquals("openai", MultiProviderLlmAdapter.resolveProvider("openai", "g-key", "o-key", true));
        assertEquals("none", MultiProviderLlmAdapter.resolveProvider("gemini", "", "o-key", true));
        assertEquals("none", MultiProviderLlmAdapter.resolveProvider("none", "g-key", "o-key", true));
    }

    @Test
    @DisplayName("3. SSE & NDJSON extractors parse Gemini, OpenAI, and Ollama streaming chunks accurately")
    void testStreamingChunkExtractors() {
        String geminiLine = "data: {\"candidates\":[{\"content\":{\"parts\":[{\"text\":\"Chào bạn, \"},{\"text\":\"da dầu vẫn cần dưỡng ẩm.\"}]}}]}";
        assertEquals("Chào bạn, da dầu vẫn cần dưỡng ẩm.", MultiProviderLlmAdapter.extractGeminiTextFromSseLine(geminiLine, mapper));
        assertEquals("", MultiProviderLlmAdapter.extractGeminiTextFromSseLine("data: [DONE]", mapper));

        String openaiLine = "data: {\"choices\":[{\"delta\":{\"content\":\"Niacinamide giúp kiềm dầu.\"}}]}";
        assertEquals("Niacinamide giúp kiềm dầu.", MultiProviderLlmAdapter.extractOpenAiTextFromSseLine(openaiLine, mapper));
        assertEquals("", MultiProviderLlmAdapter.extractOpenAiTextFromSseLine("data: [DONE]", mapper));

        String ollamaLine = "{\"model\":\"qwen2.5:7b\",\"message\":{\"role\":\"assistant\",\"content\":\"Dùng BHA 2 tối/tuần.\"},\"done\":false}";
        assertEquals("Dùng BHA 2 tối/tuần.", MultiProviderLlmAdapter.extractOllamaTextFromJsonLine(ollamaLine, mapper));
        assertEquals("", MultiProviderLlmAdapter.extractOllamaTextFromJsonLine("   ", mapper));
    }
}
