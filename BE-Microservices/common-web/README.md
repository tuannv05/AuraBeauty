# `common-web` — Shared REST Contracts, Error Handling & Security Headers

Thư viện dùng chung cho toàn bộ Microservices tầng HTTP/REST trong `BE-Microservices/`.

## Thành phần chính
- `ApiResponse<T>` — Bao gói chuẩn hóa JSON response.
- `ErrorCode` & `BusinessException` — Mã lỗi nghiệp vụ thống nhất giữa các services.
- `GlobalExceptionHandler` — Ánh xạ ngoại lệ tập trung trên Quarkus REST.
- `ReactiveCorrelationFilter` & `SecurityHeaderUtils` — Truyền vết `X-Correlation-Id` và đọc header định danh `X-User-Id` / `X-User-Roles` từ API Gateway.
