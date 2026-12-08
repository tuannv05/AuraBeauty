# Spec-Kit QT-18 — Dược Sĩ AI Aura Beauty Mall (Phóng To / Thu Nhỏ & Tư Vấn Phản Biện Đa Lượt)

Xem bản đầy đủ tại [QT-18-ai-pharmacist-consultative-studio.md](../../../docs/flows/QT-18-ai-pharmacist-consultative-studio.md).

## Tóm Tắt Yêu Cầu Nghiệm Thu
1. Nút **Phóng to** đưa khung chat ra giữa màn hình (`min(1040px, 94vw) × min(86vh, 840px)`), cỡ chữ `14.5px`, thẻ sản phẩm lưới 2 cột ảnh `108×108px`, kèm cột **Hồ Sơ Phiên Tư Vấn**; nút **Thu nhỏ** hoặc `ESC` / click nền mờ thu gọn về góc phải (`490px × 640px`), giữ nguyên lịch sử hội thoại.
2. Gỡ bỏ hoàn toàn hộp đồ thị kỹ thuật (`Graphify INCI Engine`) và thuật ngữ kỹ thuật (`RAG SSE`, `CONFLICTS_WITH`, `SYNERGY_WITH`) khỏi UI khách hàng; thay bằng thẻ **Lưu ý an toàn từ Dược sĩ** bằng tiếng Việt tự nhiên.
3. Bộ não Dược Sĩ AI đa lượt (`aiDermatologistEngine.js`) ghi nhớ loại da, triệu chứng, thói quen, hoạt chất, ngân sách qua từng lượt; phản biện sai lầm chăm sóc da; không lặp lại câu trả lời; đề xuất sản phẩm thật từ kho 355 sản phẩm chuẩn INCI.
