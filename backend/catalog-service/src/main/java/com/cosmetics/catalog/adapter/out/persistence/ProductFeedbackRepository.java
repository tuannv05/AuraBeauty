package com.cosmetics.catalog.adapter.out.persistence;

import io.quarkus.mongodb.panache.reactive.ReactivePanacheMongoRepositoryBase;
import io.quarkus.panache.common.Sort;
import io.smallrye.mutiny.converters.multi.MultiReactorConverters;
import io.smallrye.mutiny.converters.uni.UniReactorConverters;
import jakarta.enterprise.context.ApplicationScoped;
import jakarta.inject.Inject;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

@ApplicationScoped
public class ProductFeedbackRepository {

    @ApplicationScoped
    public static class ReviewPanacheRepo implements ReactivePanacheMongoRepositoryBase<ProductReviewDocument, String> {}

    @ApplicationScoped
    public static class QuestionPanacheRepo implements ReactivePanacheMongoRepositoryBase<ProductQuestionDocument, String> {}

    private final ReviewPanacheRepo reviewRepo;
    private final QuestionPanacheRepo questionRepo;

    @Inject
    public ProductFeedbackRepository(ReviewPanacheRepo reviewRepo, QuestionPanacheRepo questionRepo) {
        this.reviewRepo = reviewRepo;
        this.questionRepo = questionRepo;
    }

    public Flux<ProductReviewDocument> findReviewsByProductId(String productId) {
        return reviewRepo.find("productId", Sort.descending("createdAt"), productId).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<ProductReviewDocument> saveReview(ProductReviewDocument doc) {
        return reviewRepo.persistOrUpdate(doc).convert().with(UniReactorConverters.toMono());
    }

    public Flux<ProductQuestionDocument> findQuestionsByProductId(String productId) {
        return questionRepo.find("productId", Sort.descending("createdAt"), productId).stream()
                .convert().with(MultiReactorConverters.toFlux());
    }

    public Mono<ProductQuestionDocument> findQuestionById(String questionId) {
        return questionRepo.findById(questionId).convert().with(UniReactorConverters.toMono());
    }

    public Mono<ProductQuestionDocument> saveQuestion(ProductQuestionDocument doc) {
        return questionRepo.persistOrUpdate(doc).convert().with(UniReactorConverters.toMono());
    }
}
