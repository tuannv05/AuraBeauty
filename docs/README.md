# Chỉ Mục Tài Liệu Dự Án — Aura Beauty Mall (WebBanMP)

> Tài liệu chính thức hiển thị trên trang chủ GitHub đã được đưa ra thư mục gốc để nhà tuyển dụng và lập trình viên tiếp cận nhanh nhất:
> - **[`README.md`](../README.md)** — Tổng quan dự án, tính năng nổi bật, kiến trúc, hướng dẫn chạy nhanh & hướng dẫn chạy chi tiết trên **IntelliJ IDEA / VS Code / Eclipse**.
> - **[`BACKEND_GUIDE.md`](../BACKEND_GUIDE.md)** — Tài liệu hợp nhất toàn bộ **7 Quarkus Microservices + 3 Shared Libraries** trong [`BE-Microservices/`](../BE-Microservices/), sơ đồ Saga/CAS/Double-Entry, REST API Catalog & kiểm thử.
> - **Kiểm thử CI & hồi quy ba vai trò:** [`docs/modules/ci/README.md`](modules/ci/README.md).

---

## Cấu Trúc Thư Mục `docs/`

| Thư mục | Nội dung |
| :--- | :--- |
| [`docs/architecture/`](./architecture/) | Sơ đồ kiến trúc hệ thống, thiết kế CSDL & các quyết định kiến trúc (`ADR-001` → `ADR-005`) |
| [`docs/flows/`](./flows/) | Đặc tả quy trình nghiệp vụ chuẩn (`QT-xx`) và bộ tài liệu Spec-Driven Development |
| [`docs/guides/`](./guides/) | Kịch bản demo, hướng dẫn sử dụng Spec Kit & vận hành chi tiết |
| [`docs/blueprints/`](./blueprints/) | Tài liệu phân tích & thiết kế tham chiếu mã nguồn mở |
| [`docs/modules/`](./modules/) | Hồ sơ phân tích lỗi phẫu thuật & đánh giá tính năng |
| [`docs/evidence/`](./evidence/) | Minh chứng triển khai theo từng giai đoạn phát triển |

---

## Thông Tin Nhanh Đã Xác Minh

- **Docker Compose chuẩn:** [`infra/docker-compose.yml`](../infra/docker-compose.yml) (PostgreSQL 16 + `pgvector` cổng `5432` user `app` / pass `app_secret`, MongoDB 7 cổng `27017` không auth local, Kafka KRaft `9092`, Kafka UI `8090`).
- **Tài khoản demo đồng bộ DB Seed & Frontend:**
  - **Admin:** `admin@cosmetics.com` / `admin123456`
  - **Seller:** `seller@cosmetics.com` / `seller123456`
  - **Buyer:** `buyer@cosmetics.com` / `buyer123456`
