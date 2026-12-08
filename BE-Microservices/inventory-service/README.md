# `inventory-service` — Atomic CAS Inventory & FEFO Service (Port `8083`)

Quản lý tồn kho thực tế theo từng SKU và lô hạn dùng, đảm bảo **chống bán âm kho** dưới tải đồng thời và tự động xuất hàng theo nguyên tắc **FEFO** (hạn gần xuất trước).

- **Database:** PostgreSQL `inventory_db`.
- **Cơ chế nổi bật:** Atomic **Compare-And-Swap (`(on_hand - reserved) >= quantity`)**, Transactional Outbox/Inbox trên Kafka.

## Thành phần chính
- **Web & Messaging:** `InventoryController`, `InventoryKafkaConsumer`
- **Application:** `InventoryService`
- **Domain:** `StockItem`, `InventoryLot`, `FefoAllocationPolicy`
- **Persistence:** `StockItemRepository`, `ReservationRepository`, `QuarkusOutboxHelper`, `QuarkusProcessedEventRepository`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/inventory-service -Dtest=AtomicStockConcurrencyTest,FefoAllocationPolicyTest
mvn -pl BE-Microservices/inventory-service quarkus:dev
```
