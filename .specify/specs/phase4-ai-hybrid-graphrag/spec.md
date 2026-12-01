# Spec: Phase 4 — AI / Hybrid GraphRAG (`ai-advisor-service` + Frontend SSE)

- **Actor:** Buyer, Guest, Cosmetic Pharmacist Advisor (`ai-advisor-service`, port `8086`)
- **Trigger:** Gửi câu hỏi tư vấn da liễu, kiểm tra xung đột hoạt chất INCI, hỏi sản phẩm hoặc tra cứu đơn hàng/tồn kho qua SSE (`/api/advisor/chat`, `/api/advisor/multi-stage-stream`).
- **Outcome:**
  1. **3-Way Hybrid GraphRAG:** Hợp nhất Dense Semantic Vector (`pgvector` HNSW 384-dim) + PostgreSQL Lexical FTS (`plainto_tsquery` + keyword boost) + Graph Traversal 2-hop (`cosmetics_knowledge_graph.json`) bằng `ReciprocalRankFusion.fuse3Way`.
  2. **Google Gemini Engine + Smart Fallback:** Dùng `gemini-2.5-flash` và `text-embedding-004` (`outputDimensionality: 384`) không chặn Vert.x EventLoop khi có `GEMINI_API_KEY`; tự fallback sang Offline Semantic Hashing + Deterministic Clinical Dermatologist Engine khi chưa có key hoặc lỗi mạng.
  3. **Live Tool Calling:** Gọi non-blocking `catalog-service:8082`, `inventory-service:8083`, `order-service:8084` để lấy sản phẩm thật, tồn kho khả dụng và đơn hàng gần nhất của Buyer.
  4. **Clinical Guardrails:** 100% lọc dị ứng (`allergies`), 100% bắt xung đột INCI (`Retinol + BHA/AHA`, `Vitamin C + Copper Peptide`, `Retinol + Benzoyl Peroxide`), 0% bịa đặt sản phẩm ngoài danh mục xác thực.
