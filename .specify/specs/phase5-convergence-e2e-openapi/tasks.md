# Tasks: Phase 5 — `/speckit-converge` & OpenAPI 3.0.3

- [x] **T5.1:** Tạo Spec Kit Phase 5 (`spec.md`, `tasks.md`) -> `Verify: file tồn tại và chuẩn Spec Kit`.
- [x] **T5.2:** Cập nhật [docs/api/openapi.yaml](file:///d:/A_javaFW/WebBanMP/docs/api/openapi.yaml) lên OpenAPI 3.0.3 v2.0.0 đầy đủ 7 Quarkus Microservices + Security Schemes (`bearerAuth`, `hmacSignature`) -> `Verify: YAML syntax hợp lệ`.
- [x] **T5.3:** Chạy kịch bản **E2E Multi-Role Saga** thực tế qua Gateway `:8080` (2-Shop Split Order + `Idempotency-Key` + `AURA50K` → HMAC `VIETQR` Webhook → Seller Deliver → Kafka Sổ cái kép 10/90 → Admin Ledger Summary → AI Order Tool & INCI Conflict) -> `Verify: toàn bộ assertion HTTP 200/201/403 & ledger delta khớp tuyệt đối`.
- [x] **T5.4:** Chạy cổng hội tụ hợp nhất 7 module Maven (`mvn -T 1 test`) + Frontend build (`vite build`) + kiểm tra Zero-Breakage (`pom.xml`, `infra/docker-compose.yml`) & Clean Root -> `Verify: 100% test xanh, 0 failures/skipped`.
- [x] **T5.5:** Ghi báo cáo hội tụ chính thức tại [docs/flows/convergence-report.md](file:///d:/A_javaFW/WebBanMP/docs/flows/convergence-report.md) với kết luận **`Converged`** -> `Verify: đầy đủ số liệu kiểm chứng thực tế`.
