# QT-11: QUY TRÌNH TƯ VẤN ADAPTIVE COGNITIVE & AGENTIC HYBRID GRAPH-RAG COPILOT

> **Phiên bản**: 2.0.0 — Chuẩn Trí Tuệ Thích Ứng Đa Tầng (Adaptive Cognitive Persona)  
> **Phân hệ**: `backend/ai-advisor-service` (Port 8086), `/ai/graphify-engine/`, `/mcp/`, `/frontend`  
> **Kiến trúc**: Hexagonal Pure Java 21, 3-Way Hybrid RRF ($k=60$), Reactive SSE, Zero Template-Dumping

---

## 1. BẢNG TÁC NHÂN (ACTORS & ROLES)

| Tác nhân | Vai trò trong hệ thống | Quyền hạn & Mục tiêu |
| :--- | :--- | :--- |
| **BUYER** | Khách mua hàng, người cần tư vấn da liễu & mua sắm | Đặt câu hỏi tự nhiên (chào hỏi, tâm sự, hỏi thành phần, so sánh sản phẩm, hỏi màu son AR, yêu cầu lộ trình). Nhận phản hồi đúng trọng tâm, tương xứng, không bị ép mua hàng. |
| **SELLER** | Chủ gian hàng Official Mall | Tra cứu báo cáo tồn kho FEFO, phân tích độ cộng hưởng hoạt chất (`SellerProductSynergyGraph.jsx`), thiết lập Voucher pro-rata. |
| **ADMIN** | Quản trị viên sàn / Dược sĩ kiểm định | Khảo sát Đồ thị Tri thức (`AdminGraphifyExplorer.jsx`), kiểm tra số công bố `CBMP`, rà soát xung đột hoạt chất và kiểm toán Sổ cái kép Double-Entry. |
| **SYSTEM** | Cụm Microservices & AI Engine (Quarkus 8086 + Graphify + MCP) | Định tuyến ý định thích ứng 7 chế độ, truy xuất lai 3 chiều (Dense + BM25 + Graph), kiểm duyệt an toàn da liễu tự động và phát luồng SSE 7 kênh sự kiện. |

---

## 2. ĐỐI CHIẾU HÀNH VI: CŨ (TEMPLATE-DUMPING) VS MỚI (ADAPTIVE COGNITIVE COPILOT)

| Tiêu chí | Cơ chế cũ (Bot Xả Khuôn Mẫu) | Cơ chế mới (Adaptive Cognitive Graph-RAG) |
| :--- | :--- | :--- |
| **Phản xạ câu hỏi chào hỏi** (VD: *"Chào shop"*) | Xả tràng giang đại hải danh sách 5-6 sản phẩm + lộ trình 28 ngày máy móc. | Trả lời tự nhiên, ấm áp, thấu cảm, mở đầu bằng câu hỏi gợi mở; **`shouldShowProducts = false`**, **`shouldShowRoutine28d = false`**. |
| **Câu hỏi da mơ hồ** (VD: *"Da dạo này xấu quá"*) | Tự động chọn ngẫu nhiên sản phẩm trị mụn/phục hồi đính kèm lộ trình 28 ngày. | Phân tích bước đầu + đặt 1–2 câu hỏi phân loại ngắn gọn kèm `quickReplyOptions` để chẩn đoán chính xác trước khi tư vấn. |
| **Hỏi về thành phần INCI** (VD: *"Niacinamide và Vitamin C"* ) | Liệt kê sản phẩm chứa thành phần mà không phân tích cơ chế hóa học. | Phân tích cơ chế khoa học, kích hoạt Đồ thị tương tác Graphify (`shouldShowInciGraph = true`, cạnh xanh `SYNERGY_WITH` / đỏ `CONFLICTS_WITH`), chỉ đính kèm 1–2 sản phẩm minh họa. |
| **So sánh sản phẩm** (VD: *"So sánh serum A và B"*) | Mô tả lần lượt 2 sản phẩm theo mẫu text tĩnh. | Nhận định cốt lõi ngay Dòng 1 + hiển thị Ma trận so sánh trực quan (`shouldShowComparisonTable = true`: Hoạt chất, Loại da, Comedogenic, Giá). |
| **Hỏi màu son / AR** (VD: *"Son tone cam đất"*) | Báo giá dạng text, thiếu công cụ trực quan. | Phân tích sắc độ CIELAB theo undertone da + kích hoạt nút mở Gương Thử AR 60 FPS (`shouldShowArButton = true`). |
| **Lập lộ trình 28 ngày** | Luôn ép hiện trong mọi câu trả lời. | **CHỈ hiển thị khi khách thực sự yêu cầu** lập routine sáng/tối hoặc skin cycling 4 đêm (`shouldShowRoutine28d = true`). |

---

## 3. SƠ ĐỒ KIẾN TRÚC 5 TẦNG COGNITIVE AI (MERMAID FLOWCHART)

```mermaid
flowchart TD
    subgraph T1["Tầng 1: Thu Thập Ngữ Cảnh Tự Nhiên (Ambient Context)"]
        UserQuery["Câu hỏi người dùng"] --> CMW["ConversationMemoryWindow\n(Lịch sử chat + Dị ứng đã khai)"]
        PageCtx["Ngữ cảnh trang\n(Sản phẩm đang xem + Giỏ hàng + Màu AR)"] --> CMW
        SkinProf["SkinProfile (Loại da, Undertone, ITA°)"] --> CMW
    end

    subgraph T2["Tầng 2: Định Tuyến Ý Định Thích Ứng (Cognitive Intent Router)"]
        CMW --> CIR["CognitiveIntentRouter\n(Pattern Matching Switch Java 21)"]
        CIR --> Blueprint["ResponseBlueprint\n(shouldShowProducts, shouldShowRoutine28d,\nshouldShowInciGraph, shouldShowComparisonTable,\nshouldShowArButton, shouldAskClarifyingQuestions)"]
    end

    subgraph T3["Tầng 3: Truy Xuất Lai 3 Chiều (3-Way Hybrid Graph-RAG)"]
        Blueprint --> Dense["Nhánh 1: Dense Semantic Search\n(pgvector HNSW 384-dim Cosine)"]
        Blueprint --> Lexical["Nhánh 2: Sparse Lexical Search\n(BM25 INCI/SKU/CBMP Match)"]
        Blueprint --> Graph["Nhánh 3: Multi-Hop Knowledge Graph\n(Graphify Traversal SYNERGY/CONFLICT)"]
        Dense --> RRF["Reciprocal Rank Fusion (RRF k=60)\nRRF = w1/(60+r_v) + w2/(60+r_l) + w3/(60+r_g)"]
        Lexical --> RRF
        Graph --> RRF
    end

    subgraph T4["Tầng 4: Kiểm Định Da Liễu Độc Lập (Dermatology Guardrail)"]
        RRF --> Guardrail["DeterministicDermatologyGuardrail"]
        Guardrail --> ComedogenicCheck["Loại bỏ Comedogenic >= 4 nếu da Dầu/Mụn"]
        Guardrail --> CrossConflict["Quét xung đột chéo với Giỏ hàng/Routine"]
        Guardrail --> Scoring["Chấm CompatibilityScore & Tạo whyThisMatchesYou"]
    end

    subgraph T5["Tầng 5: Luồng Sự Kiện Đa Tầng (Adaptive Reactive SSE Stream)"]
        Scoring --> SSE_Meta["event: intent_meta (mode, blueprint, thinkingSteps)"]
        Scoring --> SSE_Token["event: token (Streaming Markdown mượt mà)"]
        Scoring --> SSE_Graph["event: graph_insight (Chỉ khi shouldShowInciGraph)"]
        Scoring --> SSE_Matrix["event: comparison_matrix (Chỉ khi shouldShowComparison)"]
        Scoring --> SSE_Routine["event: routine_28_days (Chỉ khi shouldShowRoutine28d)"]
        Scoring --> SSE_Products["event: product_recommendations (Tối đa 1-3 SKU tinh tuyển)"]
        Scoring --> SSE_Chips["event: follow_up_suggestions (3 gợi ý thông minh 1 chạm)"]
    end
```

---

## 4. SƠ ĐỒ MÁY TRẠNG THÁI HỘI THOẠI (STATE DIAGRAM)

```mermaid
stateDiagram-v2
    [*] --> ListeningState : Nhận Query + AmbientContext
    ListeningState --> IntentClassification : Phân tích Ngữ cảnh & Ý định
    
    IntentClassification --> ModeConversational : Chào hỏi / Tâm sự / Kiến thức chung
    IntentClassification --> ModeDiagnosticClarification : Vấn đề da mơ hồ
    IntentClassification --> ModeIngredientGraph : Hỏi hoạt chất INCI / Xung đột
    IntentClassification --> ModeComparison : So sánh các sản phẩm
    IntentClassification --> ModeVirtualTryOn : Hỏi màu son / Tone trang điểm AR
    IntentClassification --> ModePersonalizedRoutine : Khách yêu cầu Routine 28 ngày
    IntentClassification --> ModeOrderStoreCopilot : Vận đơn / Tồn kho FEFO / Voucher
    
    ModeConversational --> StreamEmpathyText : Phản hồi ấm áp + Câu hỏi mở
    ModeDiagnosticClarification --> StreamDiagnosisWithChips : Phân tích sơ bộ + 1-2 Quick-Reply Chips
    ModeIngredientGraph --> StreamInciAnalysis : Phân tích cơ chế + Bật Graphify Subgraph
    ModeComparison --> StreamComparisonTable : Phán đoán Dòng 1 + Ma trận so sánh
    ModeVirtualTryOn --> StreamColorTheory : Tư vấn sắc độ CIELAB + Nút mở AR 60 FPS
    ModePersonalizedRoutine --> StreamSkinCyclingRoutine : Phác đồ 4 đêm + Lịch 28 ngày
    ModeOrderStoreCopilot --> StreamEscrowFefoData : Tra cứu dữ liệu thực qua MCP Tools
    
    StreamEmpathyText --> CompleteState : Kết thúc lượt hội thoại
    StreamDiagnosisWithChips --> CompleteState
    StreamInciAnalysis --> CompleteState
    StreamComparisonTable --> CompleteState
    StreamColorTheory --> CompleteState
    StreamSkinCyclingRoutine --> CompleteState
    StreamEscrowFefoData --> CompleteState
    
    CompleteState --> [*]
```

---

## 5. CÁC LUỒNG LỖI & PHỤC HỒI TỰ ĐỘNG (ERROR HANDLING FLOWS)

### E1: Không Có Quyền Truy Cập (Unauthorized / Privacy Boundary)
- **Điều kiện**: Khách hàng hỏi thông tin nhạy cảm của khách khác, hoặc Seller xem doanh thu Shop đối thủ.
- **Hành vi**: Chặn ngay tại Tầng 2, trả về phản hồi từ chối lịch thiệp theo chuẩn phân quyền RBAC (`ROLE_BUYER`, `ROLE_SELLER`, `ROLE_ADMIN`). Không gọi LLM hay pgvector.

### E2: Không Tìm Thấy Dữ Liệu INCI / SKU (NotFound In Knowledge Graph)
- **Điều kiện**: Hoạt chất hoặc sản phẩm không nằm trong cơ sở dữ liệu 154 sản phẩm và 45 hoạt chất INCI.
- **Hành vi**: Phản hồi trung thực về giới hạn dữ liệu, hướng dẫn tra cứu trên nhãn phụ sản phẩm, cung cấp số Hotline Dược sĩ Aura 1900 6868. Tuyệt đối không bịa đặt hoạt chất.

### E3: Phát Hiện Xung Đột Hoạt Chất Nguy Hiểm (Clinical Active Conflict Detected)
- **Điều kiện**: Khách đang dùng Retinol/Tretinoin mà hỏi thêm BHA nồng độ cao trong cùng chu trình, hoặc Vitamin C L-AA kết hợp Copper Peptides.
- **Hành vi**: Kích hoạt còi báo động da liễu cấp 1: `DeterministicDermatologyGuardrail` phát cảnh báo màu đỏ `#EF4444`, giải thích hiện tượng bỏng hóa học/hủy màng lipid, đưa ra phác đồ xen kẽ ngày (Skin Cycling) và hiển thị thẻ hành động `[ACTION:RECOVERY_72H|Xem Phác Đồ Phục Hồi 72H]`.

### E4: Timeout LLM / Mạng (Fallback To Deterministic Engine)
- **Điều kiện**: Kết nối SSE Backend quá 3.5 giây hoặc LLM bên ngoài timeout.
- **Hành vi**: Frontend tự động chuyển sang `runLocalFiveStageGenerator` tại `frontend/src/api.js`, sử dụng trọn vẹn bộ phân loại 7 chế độ cục bộ và kho dữ liệu MOCK offline, bảo đảm người dùng luôn nhận được phản hồi mượt mà không bao giờ gặp màn hình trắng.

---

## 6. TIÊU CHÍ NGHIỆM THU (ACCEPTANCE CRITERIA — CHO / KHI / THÌ)

1. **Kịch bản 1: Khách chào hỏi hoặc cảm ơn:**
   - **Cho**: Khách gửi tin nhắn *"Xin chào shop"* hoặc *"Cảm ơn shop nhiều nhé"*.
   - **Khi**: Hệ thống phân tích qua `CognitiveIntentRouter`.
   - **Thì**: Trả về câu chào tự nhiên, thân thiện; `shouldShowProducts = false`, `shouldShowRoutine28d = false`; không có danh sách sản phẩm hay lịch 28 ngày nào xuất hiện.

2. **Kịch bản 2: Khách than phiền da mơ hồ:**
   - **Cho**: Khách hỏi *"Da dạo này xấu quá shop ơi"*.
   - **Khi**: Hệ thống phân loại thành `DiagnosticTriageClarification`.
   - **Thì**: Phản hồi thấu cảm, phân tích sơ bộ các nguyên nhân có thể gặp và đính kèm 2–3 chip chẩn đoán (VD: `[Da đổ dầu mụn]`, `[Da khô bong tróc]`, `[Da nhạy cảm mẩn đỏ]`); không tự ý gợi ý sản phẩm ngay.

3. **Kịch bản 3: Khách hỏi kết hợp thành phần:**
   - **Cho**: Khách hỏi *"Niacinamide có dùng chung với BHA được không?"*.
   - **Khi**: Hệ thống phân loại thành `DeepIngredientAndGraphAnalysis`.
   - **Thì**: Giải thích cơ chế độ pH và sự hiệp đồng giữa kiểm soát bã nhờn (BHA) và phục hồi hàng rào màng (Niacinamide); phát sự kiện `event: graph_insight` vẽ sơ đồ Graphify tương tác; chỉ gợi ý tối đa 1–2 sản phẩm liên quan.

4. **Kịch bản 4: Khách yêu cầu so sánh:**
   - **Cho**: Khách hỏi *"So sánh giúp mình serum Anua Diếp Cá và serum Cosrx Ốc Sên"*.
   - **Khi**: Hệ thống phân loại thành `ProductComparisonAndVerdict`.
   - **Thì**: Nêu rõ nhận định cốt lõi ngay Dòng 1 (Anua hợp hạ nhiệt mụn sưng, Cosrx hợp cấp ẩm phục hồi); phát sự kiện `event: comparison_matrix` với bảng so sánh thành phần chính, loại da khuyên dùng và giá bán.

---

## 7. CHỈ MỤC MÃ NGUỒN THỰC TẾ (REAL CODEBASE CITATIONS)

- **Domain Models & Triage Engine**: [FiveStageDiagnosticEngine.java](file:///d:/A_javaFW/WebBanMP/backend/ai-advisor-service/src/main/java/com/cosmetics/ai/domain/FiveStageDiagnosticEngine.java#L400-L460)
- **Graph Entities & Relationships**: [KnowledgeGraphEdge.java](file:///d:/A_javaFW/WebBanMP/backend/ai-advisor-service/src/main/java/com/cosmetics/ai/domain/model/graph/KnowledgeGraphEdge.java#L15-L25)
- **Knowledge Graph Traversal Data**: [cosmetics_knowledge_graph.json](file:///d:/A_javaFW/WebBanMP/ai/graphify-engine/output/cosmetics_knowledge_graph.json#L1-L100)
- **MCP Server Tools**: [index.js](file:///d:/A_javaFW/WebBanMP/mcp/aura-beauty-mcp-server/index.js#L13-L70)
- **Frontend Stream & Fallback Engine**: [api.js](file:///d:/A_javaFW/WebBanMP/frontend/src/api.js#L34524-L34608)
- **Support Chat UI**: [SupportChat.jsx](file:///d:/A_javaFW/WebBanMP/frontend/src/components/SupportChat.jsx#L580-L650)
