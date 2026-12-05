# `catalog-service` — Product Catalog, INCI & VTO Config Service (Port `8082`)

Quản lý danh mục mỹ phẩm & dược mỹ phẩm đa biến thể, bảng thành phần chuẩn **INCI**, kiểm duyệt sản phẩm Admin và cấu hình sắc độ AR Virtual Try-On (`VtoConfig`).

- **Database:** MongoDB 7 `catalog_db` (MongoDB Reactive Panache).
- **Kiến trúc:** Hexagonal Architecture (`domain` thuần Java 21).

## Thành phần chính
- **Controller:** `ProductController`
- **Service & Seeder:** `ProductService`, `CatalogDataSeeder`
- **Domain & Safety:** `Product`, `Variant`, `ProductStatus`, `Ingredient`, `InciIngredient`, `CosmeticSafetySpecification`, `VtoConfig`
- **Persistence & Events:** `ProductDocument`, `ProductRepository`, `ProductPersistenceMapper`, `CatalogEventPublisher`

## Kiểm thử & Khởi chạy
```powershell
mvn test -pl BE-Microservices/catalog-service -Dtest=HexagonalArchitectureTest
mvn -pl BE-Microservices/catalog-service quarkus:dev
```
