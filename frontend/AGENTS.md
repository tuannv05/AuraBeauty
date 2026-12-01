# 🎨 FRONTEND AGENTS CONSTITUTION (AURA BEAUTY MALL)

> **Phạm vi:** `/frontend/` | React 18 + Vite 5 + Tailwind CSS | Port: 3000

## 1. RANH GIỚI BẤT KHẢ XÂM PHẠM
- **Chỉ phụ trách:** Giao diện người dùng (UI/UX), quản lý state hiển thị, gọi API qua Gateway `http://localhost:8080`.
- **CẤM TUYỆT ĐỐI:** Truy vấn trực tiếp cơ sở dữ liệu; xử lý nghiệp vụ tiền tệ, hạch toán, hoặc quyết định quyền hạn tại client; lưu trữ khóa bí mật (`SECRET_KEY`) trong source code hoặc `.env.client`.

## 2. TIÊU CHUẨN GIAO DIỆN (UI/UX EXCELLENCE)
- Mọi màn hình/component có dữ liệu phải đủ 4 trạng thái:
  1. `Loading`: Skeleton hoặc Spinner mềm mại, không layout shift.
  2. `Empty`: Biểu tượng, thông điệp rõ ràng, nút CTA lịch sự.
  3. `Error`: Báo lỗi tiếng Việt thân thiện, không in raw stack trace, có nút "Thử lại".
  4. `Data`: Căn chỉnh padding, gap thoáng đãng, hierarchy rõ nét.
- Nút bấm gọi API (Submit, Checkout, Mua ngay) tự động `disabled` + spinner chống double-submit.
- Thao tác phá hủy (Xóa, Hủy đơn, Khóa) bắt buộc có Confirm Modal giải thích hậu quả.
- Cam kết **Zero Blank-Screen**: Sub-menus luôn có dữ liệu fallback dự phòng từ `submenuCatalogMapper`.

## 3. CẤU TRÚC THƯ MỤC
- `src/components/`: UI Components nguyên tử dùng chung & Animate UI tokens (`ui/`).
- `src/features/`: Module tính năng độc lập (`vto/`, `auth/`, `catalog/`, `cart/`, `checkout/`, `ai-advisor/`, `skin-profile/`).
- `src/pages/`: Các màn hình trung tâm đa phân khu (`BuyerZone`, `SellerZone`, `AdminZone`).
- `src/lib/`: Tiện ích chung (`utils.js`, `submenuCatalogMapper.js`).

## 4. HỢP ĐỒNG THIẾT KẾ "AURA MAISON EDITORIAL" (CHỐNG AI SLOP — BẮT BUỘC)
Mọi AI Agent khi tạo hoặc sửa màn hình trong `/frontend/` **PHẢI** tuân thủ bộ Design System nội bộ dưới đây (cảm hứng từ nguyên tắc Cascade Token + Conventions của Astryx):

### 4.1. Bảng Token & Tỷ lệ màu (Rule 80 / 15 / 5)
- **80% Bề mặt (Surfaces):** `var(--canvas)` (`#F5EFE6`), `var(--canvas-surface)` (`#FCFAF6`), `var(--canvas-soft)` (`#EDE5D8`). Không dùng nền trắng chói `#FFFFFF` đại trà hoặc dark-mode tím neon.
- **15% Chữ & Viền trung tính:** `var(--ink)` (`#1C1815`), `var(--ink-soft)` (`#3D352F`), `var(--text-muted)` (`#6E645B`), đường kẻ `var(--hairline-soft)` / `var(--hairline)` (tông than chì ấm trung tính, **không** tô viền vàng lên mọi card/input).
- **≤ 5–10% Điểm nhấn (Accents):** Chỉ dùng `var(--accent-gold)` (`#C5A059`), `var(--hairline-gold)`, `var(--accent-burgundy)` (`#7C2235`) cho điểm nhấn đắt giá (nhãn đặc biệt, gạch nhấn editorial, CTA Flash Sale).
- **Nút chính (Primary CTA):** Luôn là **Obsidian Ink đơn sắc** (`.btn-pill-primary` `#1C1815` chữ `#FCFAF6`), không dùng nút gradient hồng/tím phát sáng.

### 4.2. Hình học, Chữ & Phân khu
- **Bo góc sắc nét (Editorial Geometry):** Dùng token `var(--radius-xs)` (`2px`), `var(--radius-sm)` (`4px`), `var(--radius-md)` (`8px`), `var(--radius-lg)` (`12px`). Chỉ dùng `9999px` cho chip lọc nhỏ, badge trạng thái hoặc chấm màu son (swatch).
- **Typography:** Tiêu đề editorial dùng `font-serif` (`Playfair Display` / `Cormorant Garamond`), giao diện/nội dung dùng `font-sans` (`Plus Jakarta Sans`), số tiền/giá/sổ cái bắt buộc gắn `.tabular-nums`. Nhãn mở đầu mục dùng `.aura-kicker`.
- **Phân tách 2 nhịp điệu giao diện:**
  - `BuyerZone` (Storefront): Nhịp điệu **Maison Editorial** — ảnh sản phẩm tỷ lệ `4:5` là nhân vật chính, khoảng trắng rộng, tối đa 1–2 badge tinh gọn mỗi card, hover đổi ảnh texture mượt mà.
  - `SellerZone` & `AdminZone`: Nhịp điệu **Operational Precision** — bảng/form gọn rõ, nền `--canvas-surface`, viền `--hairline`, ưu tiên tốc độ đọc dữ liệu và độ chính xác hơn hiệu ứng trang trí.

### 4.3. Danh sách CẤM (Anti-AI-Slop Guardrails)
1. **CẤM** dùng gradient tím/hồng/xanh neon trên nút, tiêu đề hoặc nền card.
2. **CẤM** lạm dụng glassmorphism mờ nặng (`backdrop-blur-xl/2xl`) hoặc bóng đổ phát sáng có màu (`colored glow shadow`).
3. **CẤM** dùng `BorderBeam`, `ShinyText`, hoặc hiệu ứng ánh kim quét chéo lên Card sản phẩm, Giỏ hàng, Thanh toán, Seller/Admin.
4. **CẤM** dựng các khối 3–4 card đồng phục "icon tròn + tiêu đề + 2 dòng mô tả sáo rỗng" lặp lại kiểu template AI.
5. **CẤM** tự định nghĩa mã màu hex rời rạc trong JSX nếu đã có CSS token tương ứng trong `src/index.css`.
