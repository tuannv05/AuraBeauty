# `common-events` — Shared Kafka Topics & Domain Event Payloads

Định nghĩa hợp đồng sự kiện bất đồng bộ (Event Contracts) trao đổi qua **Apache Kafka** giữa các Domain Services.

## Thành phần chính
- `KafkaTopics` — Khai báo chuẩn tên các topic (`shop-events`, `product-events`, `order-events`, `inventory-events`, `payment-events`).
- `EventEnvelope` — Khung gói sự kiện kèm metadata truy vết.
- **Payloads (`payloads/`):** `OrderPlacedPayload`, `InventoryReservedPayload`, `InventoryRejectedPayload`, `ReleaseStockPayload`, `PaymentSucceededPayload`, `PaymentFailedPayload`, `ProductPublishedPayload`.
