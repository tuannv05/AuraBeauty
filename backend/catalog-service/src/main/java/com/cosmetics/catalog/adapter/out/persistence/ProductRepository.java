package com.cosmetics.catalog.adapter.out.persistence;

import com.cosmetics.common.web.BusinessException;
import com.mongodb.client.model.Filters;
import com.mongodb.client.model.FindOneAndUpdateOptions;
import com.mongodb.client.model.ReturnDocument;
import com.mongodb.client.model.Updates;
import io.quarkus.mongodb.FindOptions;
import io.quarkus.mongodb.panache.reactive.ReactivePanacheMongoRepositoryBase;
import org.bson.BsonBinary;
import org.bson.UuidRepresentation;
import org.bson.conversions.Bson;
import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@ApplicationScoped
public class ProductRepository {

    @ApplicationScoped
    public static class PanacheRepo implements ReactivePanacheMongoRepositoryBase<ProductDocument, String> {
    }

    private final PanacheRepo panacheRepo;

    @Inject
    public ProductRepository(PanacheRepo panacheRepo) {
        this.panacheRepo = panacheRepo;
    }

    public Flux<ProductDocument> findByStatus(String status) {
        return panacheRepo.find("status", status).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Flux<ProductDocument> findByShopId(UUID shopId) {
        var ids = List.of(shopId.toString(),
                new BsonBinary(shopId, UuidRepresentation.STANDARD),
                new BsonBinary(shopId, UuidRepresentation.JAVA_LEGACY));
        return panacheRepo.mongoCollection().find(Filters.in("shopId", ids))
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Flux<ProductDocument> findByCategoryAndStatus(String category, String status) {
        return panacheRepo.find("category = ?1 and status = ?2", category, status).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Flux<ProductDocument> findByCategoryHierarchyAndStatus(String category, String status) {
        String query = "{ 'status': ?2, $or: [ { 'categoryPath': { $regex: ?1, $options: 'i' } }, { 'category': { $regex: ?1, $options: 'i' } }, { 'subCategory': { $regex: ?1, $options: 'i' } } ] }";
        return panacheRepo.find(query, category, status).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<ProductDocument> findByVariantSkuCode(String skuCode) {
        var query = Filters.and(Filters.eq("status", "PUBLISHED"),
                Filters.or(Filters.eq("variants.skuCode", skuCode),
                        Filters.eq("variants.sku", skuCode)));
        return panacheRepo.mongoCollection().find(query, new FindOptions().limit(2)).collect().asList().convert().with(UniReactorConverters.toMono())
                .flatMap(matches -> {
                    if (matches.size() > 1) return Mono.error(new BusinessException(409,
                            "SKU_AMBIGUOUS", "SKU đang trùng giữa nhiều sản phẩm"));
                    return Mono.justOrEmpty(matches.stream().findFirst());
                });
    }

    public Flux<ProductDocument> searchPublished(String query) {
        String mongoQuery = "{ 'status': 'PUBLISHED', $or: [ " +
           "{ 'name': { $regex: ?1, $options: 'i' } }, " +
           "{ 'brand': { $regex: ?1, $options: 'i' } }, " +
           "{ 'category': { $regex: ?1, $options: 'i' } }, " +
           "{ 'subCategory': { $regex: ?1, $options: 'i' } }, " +
           "{ 'categoryPath': { $regex: ?1, $options: 'i' } }, " +
           "{ 'description': { $regex: ?1, $options: 'i' } }, " +
           "{ 'keyActiveGroups': { $regex: ?1, $options: 'i' } }, " +
           "{ 'ingredients.inciName': { $regex: ?1, $options: 'i' } }, " +
           "{ 'inciIngredients.inciName': { $regex: ?1, $options: 'i' } }, " +
           "{ 'variants.name': { $regex: ?1, $options: 'i' } } " +
           "] }";
        return panacheRepo.find(mongoQuery, query).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<ProductDocument> insertDraft(ProductDocument doc) {
        return panacheRepo.persist(doc).convert().with(UniReactorConverters.toMono())
                .onErrorResume(com.mongodb.MongoWriteException.class, e -> {
                    if (e.getError().getCode() == 11000) return findById(doc.getId());
                    return Mono.error(e);
                });
    }

    public Mono<ProductDocument> transition(String id, String expected, String next, String reason) {
        var updates = new ArrayList<Bson>();
        updates.add(Updates.set("status", next));
        updates.add(Updates.currentDate("updatedAt"));
        if (reason != null) updates.add(Updates.set("rejectionReason", reason));
        if ("PUBLISHED".equals(next)) updates.add(Updates.set("publicationPending", true));
        var filter = Filters.and(Filters.eq("_id", id),
                Filters.eq("status", expected));
        var options = new FindOneAndUpdateOptions().returnDocument(ReturnDocument.AFTER);
        return panacheRepo.mongoCollection().findOneAndUpdate(filter, Updates.combine(updates), options)
                .convert().with(UniReactorConverters.toMono());
    }

    public Flux<ProductDocument> pendingPublications() {
        return panacheRepo.find("publicationPending", true).page(0, 50).stream().convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<Void> publicationSent(String id) {
        return panacheRepo.mongoCollection().updateOne(Filters.eq("_id", id),
                Updates.unset("publicationPending")).convert().with(UniReactorConverters.toMono()).then();
    }

    public Mono<ProductDocument> save(ProductDocument doc) {
        if (doc.getId() == null) {
            doc.setId(UUID.randomUUID().toString());
            return panacheRepo.persist(doc)
                    .convert().with(UniReactorConverters.toMono());
        } else {
            return panacheRepo.persistOrUpdate(doc)
                    .convert().with(UniReactorConverters.toMono());
        }
    }

    public Flux<ProductDocument> saveAll(Iterable<ProductDocument> docs) {
        for (ProductDocument doc : docs) {
            if (doc.getId() == null) {
                doc.setId(UUID.randomUUID().toString());
            }
        }
        return panacheRepo.persist(docs)
                .convert().with(UniReactorConverters.toMono())
                .thenMany(Flux.fromIterable(docs));
    }

    public Mono<ProductDocument> findById(String id) {
        return panacheRepo.findById(id)
                .convert().with(UniReactorConverters.toMono());
    }

    public Mono<Long> count() {
        return panacheRepo.count()
                .convert().with(UniReactorConverters.toMono());
    }

    public Flux<ProductDocument> findAll() {
        return panacheRepo.findAll().stream()
                .convert().with(MultiReactorConverters.toFlux());
    }
}
