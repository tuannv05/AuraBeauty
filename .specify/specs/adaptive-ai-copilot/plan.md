# PLAN: ADAPTIVE COGNITIVE & AGENTIC HYBRID GRAPH-RAG COPILOT

## 1. Danh sách file can thiệp phẫu thuật (Surgical Changes)

### Backend (`backend/ai-advisor-service`)
- `domain/ResponseBlueprint.java` (Record Java 21)
- `domain/ConversationIntent.java` (Sealed Interface Java 21 với 7 Record implementations)
- `domain/ConversationMemoryWindow.java` (Record Java 21 lưu multi-turn context + ambient context)
- `domain/CognitiveIntentRouter.java` (Bộ định tuyến ý định thuần Java 21)
- `domain/DeterministicDermatologyGuardrail.java` (Kiểm định an toàn da liễu & xung đột chéo)
- `domain/ReciprocalRankFusion.java` (Nâng cấp 3-Way RRF: Dense + Lexical + Graphify)
- `application/AiAdvisorService.java` (Tích hợp Cognitive Intent Router & Guardrail)
- `adapter/in/web/AiAdvisorController.java` (Phát SSE 7 kênh sự kiện)

### AI & MCP (`/mcp/`)
- `mcp/aura-beauty-mcp-server/index.js` (Thêm tool `query_inci_graph`, `check_fefo_inventory`, `evaluate_vto_shade_match`)

### Frontend (`/frontend`)
- `frontend/src/api.js` (Nâng cấp `streamAdvisorChat` nhận 7 kênh sự kiện SSE, cập nhật `runLocalFiveStageGenerator` tương thích 7 chế độ)
- `frontend/src/components/SupportChat.jsx` (Giao diện tinh gọn, AI Thinking Indicator, AI Mode Selector Pills, Ambient Context Sync, Collapsible Accordion cho Routine/Graphify/Comparison)

## 2. Kiểm thử tự động
- `CognitiveIntentRouterTest.java` (Kiểm thử 7 chế độ định tuyến và cờ hiển thị)
- `mvn test -pl backend/ai-advisor-service` (Đảm bảo 100% pass)
- `npm --prefix frontend run build` (0 lỗi build)
