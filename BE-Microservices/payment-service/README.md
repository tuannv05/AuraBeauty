# `payment-service` — Escrow Payment & Double-Entry Ledger Service (Port `8085`)

Quản lý thanh toán ký quỹ (Escrow), chống xử lý trùng webhook (`QuarkusProcessedEventRepository`) và hạch toán **Sổ cái kép (Double-Entry Ledger)**: mọi giao dịch thành công bảo toàn bất biến `SUM(Debit) == SUM(Credit)` với tỷ lệ **10% hoa hồng sàn / 90% công nợ Seller**.

- **Database:** PostgreSQL `payment_db`.
- **Kiến trúc:** Hexagonal Architecture + Double-Entry Accounting + Outbox Relay.

## Thành phần chính
- **Controllers & Messaging:** `PaymentController`, `LedgerController`, `PaymentKafkaConsumer`, `OutboxRelayService`
- **Application:** `PaymentService`
- **Domain:** `DoubleEntryLedger`, `LedgerJournalEntry`, `AccountType`, `EntryType`
- **Persistence:** `PaymentRepository`, `LedgerEntryRepository`, `QuarkusOutboxHelper`, `QuarkusOutboxRepository`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/payment-service -Dtest=DoubleEntryLedgerTest,HexagonalArchitectureTest
mvn -pl BE-Microservices/payment-service quarkus:dev
```
