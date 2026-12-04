# `order-service` — Cart, Split-Order & Checkout Saga Service (Port `8084`)

Quản lý giỏ hàng đa gian hàng, tự động **tách đơn hàng (`orders` → `sub_orders` → `order_lines`)** theo từng Shop khi thanh toán, phân bổ giảm giá theo tỷ lệ (`ProRataDiscountCalculator`) và điều phối Saga qua Kafka Outbox.

- **Database:** PostgreSQL `order_db`.
- **Kiến trúc:** Hexagonal Architecture + Transactional Outbox (`OutboxRelayService`) + Idempotent Inbox (`OrderKafkaConsumer`).

## Thành phần chính
- **Controllers:** `CartController`, `OrderController`
- **Services:** `CartService`, `OrderService`
- **Domain:** `Order`, `SubOrder`, `OrderLine`, `OrderLineSnapshot`, `CartItem`, `OrderStatus`, `ProRataDiscountCalculator`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/order-service -Dtest=HexagonalArchitectureTest
mvn -pl BE-Microservices/order-service quarkus:dev
```
