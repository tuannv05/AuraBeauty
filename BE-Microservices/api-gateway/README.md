# `api-gateway` — API Gateway & JWT Security Proxy (Port `8080`)

Cổng vào duy nhất của toàn bộ hệ thống **Aura Beauty Mall**, điều phối request REST/SSE từ Frontend sang 6 Domain Microservices bằng **Quarkus Vert.x Reactive Proxy** (không chặn EventLoop).

## Thành phần chính
- `com.cosmetics.gateway.ApiGatewayApplication` — Điểm khởi chạy Quarkus.
- `com.cosmetics.gateway.GatewayRouter` — Định tuyến `/api/auth`, `/api/users`, `/api/shops`, `/api/products`, `/api/inventory`, `/api/cart`, `/api/orders`, `/api/payments`, `/api/ledger`, `/api/advisor` và xử lý CORS.
- `com.cosmetics.gateway.filter.JwtValidator` — Xác thực chữ ký JWT HS256 và tiêm header `X-User-Id`, `X-User-Email`, `X-User-Roles`, `X-Correlation-Id`.

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/api-gateway -Dtest=GatewayArchitectureTest,GatewayRoutingAndJwtTest
mvn -pl BE-Microservices/api-gateway quarkus:dev
```
