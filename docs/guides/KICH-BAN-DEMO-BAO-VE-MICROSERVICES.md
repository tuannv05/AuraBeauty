# 🎓 KỊCH BẢN THỰC CHIẾN BẢO VỆ ĐỒ ÁN MICROSERVICES
> **Dự án**: Sàn TMĐT Mỹ Phẩm Đa Người Bán & AR 3D — Aura Beauty Mall  
> **Kiến trúc cốt lõi**: 7 Microservices Quarkus 3.15 LTS (Mutiny Reactive) • Apache Kafka Clustered • PostgreSQL & MongoDB

---

## 🏛️ BẢNG TỔNG HỢP KIẾN TRÚC 7 MICROSERVICES

| STT | Tên Microservice | Cổng | Cơ Sở Dữ Liệu | Nhiệm Vụ Nghiệp Vụ (Bounded Context) & Công Nghệ Cốt Lõi |
|:---:|:---|:---:|:---|:---|
| **0** | **`api-gateway`** | `8080` | *Stateless* | Điểm đón request duy nhất (Single Entry Point), định tuyến không chặn (Vert.x Reactive), xác thực JWT. |
| **1** | **`account-service`** | `8081` | PostgreSQL (`account_db`) | Quản lý người dùng, phân quyền RBAC (Buyer, Seller, Admin, Staff), hồ sơ loại da. |
| **2** | **`catalog-service`** | `8082` | MongoDB 7.0 (`catalog_db`) | Danh mục đa cấp, chuẩn hóa INCI hoạt chất, cấu hình màu son 3D/VTO. Reactive Panache. |
| **3** | **`inventory-service`** | `8083` | PostgreSQL (`inventory_db`) | Giữ kho nguyên tử CAS (`(on_hand - res) >= N`), quản lý số lô hạn dùng FEFO, chống bán âm. |
| **4** | **`order-service`** | `8084` | PostgreSQL (`order_db`) | Giỏ hàng đa Shop, bộ tách đơn **Split Order**, lưu sự kiện Transactional Outbox Relay. |
| **5** | **`payment-service`** | `8085` | PostgreSQL (`payment_db`) | Xử lý ký quỹ Escrow, **Sổ cái kép Double-Entry Ledger** (Debit = Credit, trích 10% sàn / 90% Seller). |
| **6** | **`ai-advisor-service`** | `8086` | PostgreSQL (`ai_db` + pgvector) | RAG Da liễu 5 giai đoạn, truy vấn vector hoạt chất INCI, truyền dữ liệu Server-Sent Events (SSE). |
| **—** | **`Apache Kafka`** | `9092` | *Message Log* | Broker điều phối phân tán **Saga Choreography** & Transactional Outbox Bus. |
| **—** | **`Kafka UI`** | `8090` | *Web Console* | Trực quan hóa Topics, Consumers và Messages JSON theo thời gian thực. |

---

## 🎯 5 KỊCH BẢN TRÌNH DIỄN SỐNG DÀNH CHO GIẢNG VIÊN (LIVE DEMO PROTOCOL)

---

### KỊCH BẢN 1: PHÂN TÁCH ĐƠN HÀNG ĐA GIAN HÀNG (SPLIT ORDER ENGINE)

* **Bối cảnh**: Khách mua thêm sản phẩm của $\ge 2$ nhà bán hàng khác nhau vào cùng một giỏ hàng (ví dụ: Son Dior và Serum Innisfree).
* **Thao tác Demo**:
  1. Vào trang mua sắm `http://localhost:3000`, thêm 1 món của Dior và 1 món của Innisfree vào giỏ hàng.
  2. Mở Giỏ hàng $\rightarrow$ Bấm **Thanh toán**.
  3. Tại màn hình Checkout, chỉ cho Thầy thấy mục: **"Phân Tách Kiện Hàng Đa Gian Hàng (2 kiện hàng)"**.
  4. Bấm **Đặt Hàng**.
  5. Màn hình kết quả hiển thị:
     - 1 **Master Order**: `ORD-xxxxxx`
     - 2 **Sub-Orders**: `SUB-xxxxxx-1` (Kiện Dior) và `SUB-xxxxxx-2` (Kiện Innisfree).
  6. Mở **Kênh Người Bán (Seller Zone)** của Innisfree: Chỉ hiển thị đúng kiện hàng `SUB-xxxxxx-2`, hoàn toàn không thấy kiện của Dior.
* **Câu trả lời ghi điểm**:
  > *"Thưa Thầy, trong sàn TMĐT đa người bán, nếu lưu chung 1 đơn hàng thì Seller A sẽ nhìn thấy thông tin hàng hóa và doanh thu của Seller B, vi phạm bảo mật dữ liệu. Vì vậy, hệ thống sử dụng thuật toán Split Order phân rã thành các Sub-order độc lập, mỗi Shop chỉ có quyền truy cập và xử lý đơn hàng con thuộc phạm vi của mình."*

---

### KỊCH BẢN 2: TRỰC QUAN HÓA KAFKA UI (PORT 8090) & TRANSACTIONAL OUTBOX RELAY

* **Bối cảnh**: Chứng minh việc giao tiếp giữa các Microservice là hoàn toàn bất đồng bộ và chống mất dữ liệu khi sập mạng.
* **Thao tác Demo**:
  1. Mở trình duyệt truy cập: **`http://localhost:8090`** (Kafka UI).
  2. Bấm vào mục **Topics**, cho Thầy xem danh sách các Topic:
     - `order.created`: Bắn ra khi đơn hàng được tạo.
     - `inventory.reserved`: Inventory Service xác nhận giữ kho thành công.
     - `payment.completed`: Payment Service xác nhận tiền ký quỹ đã vào Escrow.
  3. Bấm vào một Topic $\rightarrow$ Tab **Messages** $\rightarrow$ Cho Thầy xem cấu trúc JSON của một message thật chạy qua hệ thống.
* **Câu trả lời ghi điểm**:
  > *"Thưa Thầy, để giải quyết bài toán Dual-Write (vừa ghi DB vừa gửi Kafka nếu server sập giữa chừng sẽ làm mất dữ liệu), hệ thống áp dụng Transactional Outbox Pattern. Khi tạo đơn, `order-service` lưu đơn hàng và sự kiện Outbox trong cùng 1 local ACID transaction trên PostgreSQL. Một Outbox Relay Worker sẽ quét bảng này để đẩy tin nhắn lên Kafka với cơ chế Idempotent Consumer ở phía nhận."*

---

### KỊCH BẢN 3: KIỂM THỬ GIỮ KHO NGUYÊN TỬ CAS CHỐNG BÁN ÂM (100 THREADS CONCURRENCY)

* **Bối cảnh**: Chứng minh hệ thống không bao giờ bị overselling (bán âm kho) khi có hàng trăm người cùng ấn mua sản phẩm flash sale vào cùng 1 thời điểm.
* **Thao tác Demo**:
  1. Mở Terminal tại thư mục dự án.
  2. Chạy lệnh:
     ```bash
     mvn test -pl backend/inventory-service -Dtest=AtomicStockConcurrencyTest
     ```
  3. Kết quả hiển thị: `Tests run: 1, Failures: 0, Errors: 0, BUILD SUCCESS`.
* **Câu trả lời ghi điểm**:
  > *"Thưa Thầy, thay vì lock toàn bộ bảng gây nghẽn hiệu năng, `inventory-service` dùng câu lệnh nguyên tử CAS (Compare-And-Swap) ở tầng DB: `UPDATE inventory SET reserved = reserved + :qty WHERE sku = :sku AND (on_hand - reserved) >= :qty`. Bài test giả lập 100 luồng đồng thời tranh chấp 10 món hàng cuối cùng, kết quả chính xác chỉ có 10 lệnh thành công, 90 lệnh bị từ chối và số tồn kho còn lại là 0, triệt tiêu race condition."*

---

### KỊCH BẢN 4: SỔ CÁI KÉP KẾ TOÁN (DOUBLE-ENTRY LEDGER: DEBIT = CREDIT)

* **Bối cảnh**: Chứng minh tính minh bạch tài chính và khấu trừ hoa hồng sàn tự động.
* **Thao tác Demo**:
  1. Đăng nhập tài khoản Admin (`admin1` / `password`).
  2. Chọn tab **"5. Tài Chính & Sổ Cái Kép"** (hoặc bấm `Ctrl + Shift + M` $\rightarrow$ bấm vào `payment-service`).
  3. Cho Thầy xem 3 thẻ tổng quan:
     - **Tài Khoản Ký Quỹ Escrow**: Tổng số tiền người mua đã thanh toán nhưng chưa hoàn tất giao hàng.
     - **Doanh Thu Hoa Hồng Sàn (10%)**: Tự động trích vĩnh viễn vào tài khoản nền tảng.
     - **Công Nợ Phải Trả Seller (90%)**: Số dư kết chuyển vào ví người bán khi giao hàng thành công.
  4. Chỉ vào dòng bất biến kế toán: `Tổng Nợ (Debit) = Tổng Có (Credit), Sai lệch Δ = 0 ₫`.
* **Câu trả lời ghi điểm**:
  > *"Thưa Thầy, hệ thống không dùng phép cộng trừ số dư thông thường (rất dễ sai lệch khi giao dịch thất bại). Thay vào đó, `payment-service` cài đặt Sổ cái kép (Double-Entry Bookkeeping). Mỗi biến động tiền tệ đều sinh ra một cặp bút toán Nợ/Có bất biến, đảm bảo tính toàn vẹn và có thể kiểm toán tài chính bất kỳ lúc nào."*

---

### KỊCH BẢN 5: KIỂM THỬ KIẾN TRÚC HEXAGONAL BẰNG ARCHUNIT

* **Bối cảnh**: Chứng minh mã nguồn tuân thủ nghiêm ngặt nguyên lý kiến trúc hướng đối tượng và không bị phụ thuộc vào framework.
* **Thao tác Demo**:
  1. Chạy lệnh:
     ```bash
     mvn test -pl backend/account-service,backend/catalog-service -Dtest=HexagonalArchitectureTest
     ```
  2. Kết quả: `Tests run: 1, Failures: 0, Errors: 0, BUILD SUCCESS`.
* **Câu trả lời ghi điểm**:
  > *"Thưa Thầy, dự án tuân thủ kiến trúc Lục giác (Hexagonal / Ports & Adapters). Toàn bộ package `domain` là mã Java thuần túy, không chứa bất kỳ annotation hay import nào của Quarkus, Spring hay Hibernate. Bộ kiểm thử tự động ArchUnit này đóng vai trò như một người lính gác cổng, nếu lập trình viên vi phạm quy tắc tầng phụ thuộc thì bản build sẽ lập tức thất bại."*

---

### KỊCH BẢN 6: BẬT BẢNG TRẠNG THÁI MICROSERVICES HUD (CTRL + SHIFT + M)

* **Thao tác Demo**:
  1. Tại bất kỳ trang nào trên giao diện web, nhấn tổ hợp phím **`Ctrl + Shift + M`** (hoặc bấm nút tròn màu xanh ở góc dưới bên trái).
  2. Drawer HUD trượt lên hiển thị:
     - Danh sách 7 Microservices (Port 8080 - 8086) kèm cờ `100% Non-blocking`.
     - Cơ sở dữ liệu tương ứng của từng service (Postgres, Mongo, pgvector).
     - Đường dẫn mở nhanh Kafka UI.
     - Nút **"Ping Gateway"** để kiểm tra độ trễ mạng thời gian thực.
* **Ý nghĩa**: Giúp Thầy thấy ngay lập tức hệ sinh thái Microservices đang chạy ngầm phía sau, không phải là một website tĩnh thông thường.
