# `account-service` — Account, RBAC & Shop Registry Service (Port `8081`)

Quản lý định danh người dùng, phân quyền đa vai trò (**Buyer / Seller / Admin**), đăng ký & phê duyệt gian hàng, hồ sơ da liễu (skin profile) và sổ địa chỉ.

- **Database:** PostgreSQL `account_db` (Reactive PgPool + Panache).
- **Kiến trúc:** Hexagonal Architecture (`domain` thuần Java 21, `application`, `adapter/in/web`, `adapter/out/*`).

## Thành phần chính
- **Controllers:** `AuthController`, `UserController`, `ShopController`
- **Services:** `AuthService` (BCrypt + JWT qua `JwtTokenProvider`), `UserService`, `ShopService`
- **Domain:** `User`, `Role`, `Shop`, `SkinProfile`, `AuditLogRecord`
- **Outbox:** `QuarkusOutboxHelper`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/account-service -Dtest=HexagonalArchitectureTest
mvn -pl BE-Microservices/account-service quarkus:dev
```
