# QT-18 — Nâng Cấp Dược Sĩ AI Aura Beauty Mall (Giao Diện Phóng To & Tư Vấn Phản Biện Đa Lượt)

> **Trạng thái:** Đang triển khai (`Plan Approved`)
> **Mục tiêu:** Thêm chế độ Phóng to khung chat ra giữa màn hình (và Thu nhỏ về góc phải), gỡ bỏ toàn bộ biểu đồ/thuật ngữ kỹ thuật khỏi UI khách hàng, đồng thời nâng cấp bộ não Dược Sĩ AI có trí nhớ phiên hội thoại, phản biện sai lầm chăm sóc da và gợi ý sản phẩm chính hãng theo INCI xác thực.

---

## 1. Bảng Luồng Chính & Luồng Thay Thế

| Bước | Tác nhân (Actor) | Hành động / Trigger | Phản hồi hệ thống (Outcome) |
| :--- | :--- | :--- | :--- |
| **B1** | Khách hàng (đã đăng nhập) | Bấm biểu tượng Dược Sĩ AI ở góc phải dưới | Mở khung chat chuẩn góc phải (`490px × 640px`), khởi tạo `conversationId` phiên và lời chào cùng sản phẩm tiêu biểu có ảnh thật. |
| **B2** | Khách hàng | Bấm nút **Phóng to** trên header chat | Khung chat mở rộng ra chính giữa màn hình (`min(1040px, 94vw) × min(86vh, 840px)`) kèm nền mờ nhẹ, chữ lớn `14.5px`, thẻ sản phẩm lưới 2 cột (ảnh `108×108px`) và cột **Hồ Sơ Phiên Tư Vấn**. Bấm **Thu nhỏ** hoặc `ESC` để thu về góc phải, giữ nguyên lịch sử chat. |
| **B3** | Khách hàng | Kể tình trạng da (VD: *"da tôi rất dầu"*) | Bộ não Dược Sĩ phân tích gốc rễ (dầu thừa vs dầu thiếu nước), phản biện sai lầm hay gặp và hỏi tối đa 2 câu khai thác có chip gợi ý nhanh. |
| **B4** | Khách hàng | Mô tả thêm routine/triệu chứng (VD: *"rửa mặt 3 lần/ngày, bỏ kem dưỡng"*) | Cập nhật `ConsultationMemory`, phản biện trực tiếp thói quen sai (Rebound Sebum), chốt phác đồ Sáng/Tối và đề xuất 2–3 sản phẩm thật chuẩn INCI (không trùng lượt trước). |
| **B5** | Khách hàng | Hỏi xung đột hoạt chất (BHA + Retinol) hoặc theo ngân sách | Đánh giá an toàn từ bảng quy tắc INCI nội bộ, hiển thị **Lưu ý an toàn từ Dược sĩ** bằng tiếng Việt tự nhiên (không vẽ sơ đồ kỹ thuật) và lọc sản phẩm đúng tầm giá. |

---

## 2. Luồng Lỗi & Xử Lý An Toàn (Minimum 3 Error Flows)

| Mã lỗi | Tình huống kích hoạt | Xử lý & Kết quả mong đợi |
| :--- | :--- | :--- |
| **E1 — Chưa đăng nhập** | Khách vãng lai bấm mở chat | Chặn mở khung chat, mở Modal Đăng nhập kèm thông báo hướng dẫn thân thiện (Zero Blank-Screen). |
| **E2 — Backend AI Offline / Timeout (> 4s)** | Kết nối `/api/advisor/chat` lỗi hoặc quá hạn | Tự động chuyển mượt sang `aiDermatologistEngine.js` trên trình duyệt cùng toàn bộ `conversationHistory`, không treo UI và không mất trí nhớ phiên. |
| **E3 — Thiếu dữ liệu sản phẩm khớp ngân sách** | Ngân sách quá thấp hoặc tên sản phẩm không tồn tại trong kho | Báo trung thực với khách về phạm vi hiện có, không bịa sản phẩm hay ID chết, gợi ý phương án gần nhất trong kho 355 sản phẩm thật. |

---

## 3. Sơ Đồ Luồng Nghiệp Vụ (Mermaid `flowchart TD`)

```mermaid
flowchart TD
    A[Khách mở Dược Sĩ AI] --> B{Chế độ hiển thị?}
    B -->|Mặc định| C[Cửa sổ góc phải 490x640]
    B -->|Bấm Phóng to| D[Modal giữa màn hình 2 cột + Ảnh 108px]
    D -->|Bấm Thu nhỏ / ESC| C
    A --> E[Khách gửi câu hỏi]
    E --> F[Trích xuất ConsultationMemory từ lịch sử]
    F --> G[Thử SSE /api/advisor/chat kèm conversationHistory]
    G -->|OK| H[Stream phản hồi + Sản phẩm chuẩn INCI]
    G -->|Offline / Timeout 4s| I[aiDermatologistEngine phản biện đa lượt]
    I --> J{Phát hiện thói quen sai / xung đột?}
    J -->|Có| K[Hiển thị Lưu ý an toàn tiếng Việt]
    J -->|Không| L[Hiển thị phác đồ + sản phẩm lọc ngân sách]
```

---

## 4. Tiêu Chí Nghiệm Thu (Cho / Khi / Thì)

- **Cho** khung chat Dược Sĩ AI đang mở ở góc phải, **Khi** khách bấm nút Phóng to, **Thì** khung chat mở rộng ra giữa màn hình với chữ rõ và lưới sản phẩm lớn; bấm Thu nhỏ hoặc `ESC` thì thu về góc phải giữ nguyên toàn bộ tin nhắn.
- **Cho** 100% giao diện khách hàng của Dược Sĩ AI, **Khi** mở bất kỳ câu trả lời nào, **Thì** không xuất hiện biểu đồ kỹ thuật (`Graphify`), thẻ `RAG Verified`, hay mã `CONFLICTS_WITH`/`SYNERGY_WITH`.
- **Cho** chuỗi hội thoại 4 lượt liên tiếp về da dầu, thói quen rửa mặt 3 lần/ngày + bỏ dưỡng ẩm, ngân sách dưới 500k, và dùng BHA + Retinol, **Khi** gửi lần lượt qua `streamAdvisorChat`, **Thì** 4 câu trả lời có nội dung khác biệt nhau hoàn toàn, chỉ ra đúng lỗi chăm sóc da, gợi ý đúng sản phẩm thật có ảnh hợp lệ và cảnh báo an toàn dễ hiểu.

---

## 5. Tham Chiếu Mã Nguồn Thực Tế

- UI Chat & Modal Phóng to/Thu nhỏ: `frontend/src/components/SupportChat.jsx`
- Thẻ sản phẩm trong Chat: `frontend/src/components/ProductChatCard.jsx`
- Bộ não Dược Sĩ AI đa lượt: `frontend/src/lib/aiDermatologistEngine.js`
- Điều phối SSE & Fallback: `frontend/src/api.js`
- DTO Backend tiếp nhận lịch sử phiên: `backend/ai-advisor-service/src/main/java/com/cosmetics/ai/adapter/in/web/AiAdvisorController.java`
