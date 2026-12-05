# `common-outbox` — Shared Transactional Outbox & Idempotent Inbox

Đảm bảo tính nhất quán phân tán cuối cùng (Eventual Consistency) và chống xử lý lặp sự kiện Kafka trên toàn hệ thống.

## Thành phần chính
- **Outbox:** `OutboxHelper`, `OutboxMessage`, `OutboxRepository` — Lưu sự kiện cùng transaction DB nghiệp vụ trước khi relay sang Kafka.
- **Inbox (Idempotency):** `ProcessedEvent`, `ProcessedEventRepository`, `TransactionalInbox` — Ghi nhận event ID đã xử lý để consumer không trừ kho hoặc hạch toán trùng.
