# SPECIFICATION: ADAPTIVE COGNITIVE & AGENTIC HYBRID GRAPH-RAG COPILOT

> **Slug**: `adaptive-ai-copilot`  
> **Reference Flow**: `docs/flows/QT-11-adaptive-cognitive-hybrid-graphrag-copilot.md`  
> **Status**: APPROVED  
> **Target Services**: `backend/ai-advisor-service`, `ai/graphify-engine`, `mcp`, `frontend`

## 1. Mục tiêu
Nâng cấp toàn diện Trợ lý AI Dược Sĩ Aura từ trạng thái "xả khuôn mẫu (Template-Dumping)" lên một AI Copilot thích ứng sâu (Adaptive Cognitive Persona):
- Tương xứng với câu hỏi: Trò chuyện -> chỉ văn bản; Mơ hồ -> hỏi chẩn đoán; Thành phần -> phân tích + Graphify; So sánh -> Bảng so sánh; AR -> CIELAB + nút AR; Routine -> Lịch 28 ngày.
- Bộ định tuyến 7 chế độ với Java 21 `sealed interface ConversationIntent` & `ResponseBlueprint`.
- Bộ nhớ hội thoại đa tầng `ConversationMemoryWindow` (lịch sử, sản phẩm đang xem, giỏ hàng, màu AR).
- Kiểm định da liễu độc lập `DeterministicDermatologyGuardrail` (loại bỏ comedogenic >= 4 khi da dầu mụn, quét xung đột chéo, tính `CompatibilityScore`).
- Truy xuất lai 3 chiều (Dense HNSW + Sparse BM25 + Graphify Traversal) qua RRF ($k=60$).
- Luồng SSE có cấu trúc 7 kênh sự kiện (`intent_meta`, `token`, `graph_insight`, `comparison_matrix`, `routine_28_days`, `product_recommendations`, `follow_up_suggestions`).
