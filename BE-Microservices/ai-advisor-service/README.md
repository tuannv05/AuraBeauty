# `ai-advisor-service` — Clinical AI Pharmacist, GraphRAG & SSE Service (Port `8086`)

Cung cấp trợ lý **Dược Sĩ AI tư vấn đa lượt**, kiểm tra xung đột hoạt chất INCI, cảnh báo thai kỳ/dị ứng/bệnh lý nặng và streaming phản hồi thời gian thực (SSE) qua **LLM đa nhà cung cấp (Gemini / OpenAI / Ollama)** hoặc bộ não xác định nội bộ khi offline.

- **Database:** PostgreSQL `ai_db` + extension `pgvector`.
- **Kiến trúc:** Hexagonal Architecture (`domain` thuần Java 21, `LlmChatPort` Port & `MultiProviderLlmAdapter` Non-blocking Adapter).

## Thành phần chính
- **Web & Messaging:** `AiAdvisorController`, `AiKafkaConsumer`
- **Application & Adapters:** `AiAdvisorService`, `EmbeddingModelService`, `MultiProviderLlmAdapter`, `VectorStoreRepository`, `ChatMessageRepository`
- **Domain:** `LlmChatPort`, `PharmacistPromptBuilder`, `CognitiveIntentRouter`, `FiveStageDiagnosticEngine`, `DeterministicDermatologyGuardrail`, `DeterministicInciConflictEngine`, `SkinCyclingRoutineEngine`, `ReciprocalRankFusion`, `ConversationMemoryWindow`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/ai-advisor-service
mvn -pl BE-Microservices/ai-advisor-service quarkus:dev
```
