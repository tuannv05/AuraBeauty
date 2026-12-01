package com.cosmetics.catalog.application;

import com.cosmetics.catalog.adapter.out.messaging.CatalogEventPublisher;
import com.cosmetics.catalog.adapter.out.persistence.ProductDocument;
import com.cosmetics.catalog.adapter.out.persistence.ProductFeedbackRepository;
import com.cosmetics.catalog.adapter.out.persistence.ProductQuestionDocument;
import com.cosmetics.catalog.adapter.out.persistence.ProductRepository;
import com.cosmetics.catalog.adapter.out.persistence.ProductReviewDocument;
import com.cosmetics.catalog.domain.model.VtoConfig;
import com.cosmetics.common.events.payloads.ProductPublishedPayload;
import com.cosmetics.common.web.BusinessException;
import jakarta.enterprise.context.ApplicationScoped;
import reactor.core.publisher.Flux;
import reactor.core.publisher.Mono;

import java.time.Instant;
import java.util.*;
import java.util.regex.Pattern;

@ApplicationScoped
public class ProductService {
    private final ProductRepository productRepository;
    private final ProductFeedbackRepository feedbackRepository;
    private final CatalogEventPublisher eventPublisher;

    public ProductService(
            ProductRepository productRepository,
            ProductFeedbackRepository feedbackRepository,
            CatalogEventPublisher eventPublisher
    ) {
        this.productRepository = productRepository;
        this.feedbackRepository = feedbackRepository;
        this.eventPublisher = eventPublisher;
    }

    public Flux<ProductReviewDocument> getReviews(String productId) {
        return feedbackRepository.findReviewsByProductId(productId);
    }

    public Mono<ProductReviewDocument> addReview(String productId, UUID userId, String authorName, String skinType, int rating, String comment, String variantName) {
        if (rating < 1 || rating > 5) {
            return Mono.error(new BusinessException(400, "INVALID_RATING", "Điểm đánh giá phải từ 1 đến 5 sao"));
        }
        if (comment == null || comment.isBlank()) {
            return Mono.error(new BusinessException(400, "INVALID_COMMENT", "Nội dung đánh giá không được để trống"));
        }
        ProductReviewDocument doc = new ProductReviewDocument();
        doc.setId(UUID.randomUUID().toString());
        doc.setProductId(productId);
        doc.setUserId(userId);
        doc.setAuthorName(authorName != null && !authorName.isBlank() ? authorName.trim() : "Khách hàng Aura");
        doc.setSkinType(skinType != null && !skinType.isBlank() ? skinType.trim() : "COMBINATION");
        doc.setRating(rating);
        doc.setComment(comment.trim());
        doc.setVariantName(variantName != null ? variantName : "Bản Tiêu Chuẩn");
        doc.setVerifiedPurchase(true);
        doc.setCreatedAt(Instant.now());
        return feedbackRepository.saveReview(doc);
    }

    public Flux<ProductQuestionDocument> getQuestions(String productId) {
        return feedbackRepository.findQuestionsByProductId(productId);
    }

    public Mono<ProductQuestionDocument> addQuestion(String productId, UUID userId, String authorName, String question) {
        if (question == null || question.trim().length() < 6) {
            return Mono.error(new BusinessException(400, "INVALID_QUESTION", "Câu hỏi phải có tối thiểu 6 ký tự"));
        }
        ProductQuestionDocument doc = new ProductQuestionDocument();
        doc.setId(UUID.randomUUID().toString());
        doc.setProductId(productId);
        doc.setUserId(userId);
        doc.setAuthorName(authorName != null && !authorName.isBlank() ? authorName.trim() : "Khách hàng Aura");
        doc.setQuestion(question.trim());
        doc.setCreatedAt(Instant.now());
        return feedbackRepository.saveQuestion(doc);
    }

    public Mono<ProductQuestionDocument> answerQuestion(String questionId, String answer, String answeredBy) {
        if (answer == null || answer.isBlank()) {
            return Mono.error(new BusinessException(400, "INVALID_ANSWER", "Nội dung trả lời không được để trống"));
        }
        return feedbackRepository.findQuestionById(questionId)
                .switchIfEmpty(Mono.error(new BusinessException(404, "QUESTION_NOT_FOUND", "Không tìm thấy câu hỏi")))
                .flatMap(doc -> {
                    doc.setAnswer(answer.trim());
                    doc.setAnsweredBy(answeredBy != null && !answeredBy.isBlank() ? answeredBy.trim() : "Dược Sĩ Aura Mall");
                    doc.setAnsweredAt(Instant.now());
                    return feedbackRepository.saveQuestion(doc);
                });
    }

    public Mono<ProductDocument> createDraft(ProductDocument doc, UUID requestId) {
        if (doc.getName() == null || doc.getName().isBlank())
            return Mono.error(new BusinessException(400, "INVALID_NAME", "Vui lòng nhập tên sản phẩm"));
        if (doc.getVariants() == null || doc.getVariants().isEmpty() || doc.getVariants().stream().anyMatch(v ->
                v == null || v.getPrice() == null || v.getPrice().signum() <= 0 || v.getPrice().stripTrailingZeros().scale() > 0))
            return Mono.error(new BusinessException(400, "INVALID_VARIANTS", "Giá SKU phải là số nguyên VND lớn hơn 0"));
        if (doc.getIngredients() != null && doc.getIngredients().stream().anyMatch(i -> i == null || i.getInciName() == null || i.getInciName().isBlank()))
            return Mono.error(new BusinessException(400, "INVALID_INCI", "Mỗi thành phần cần có tên INCI"));
        String id = UUID.nameUUIDFromBytes((doc.getShopId() + ":" + (requestId == null ? UUID.randomUUID() : requestId))
                .getBytes(java.nio.charset.StandardCharsets.UTF_8)).toString();
        doc.setId(id);
        doc.setName(doc.getName().trim());
        doc.setStatus("DRAFT");
        doc.setRejectionReason(null);
        doc.setCreatedAt(Instant.now());
        doc.setUpdatedAt(doc.getCreatedAt());
        for (int i = 0; i < doc.getVariants().size(); i++) {
            String sku = "SKU-" + id + "-" + (i + 1);
            doc.getVariants().get(i).setSkuCode(sku);
        }
        if (doc.getVtoConfig() != null && Boolean.TRUE.equals(doc.getVtoConfig().supported())) {
            var config = doc.getVtoConfig();
            if (config.shades() == null || config.shades().size() != doc.getVariants().size() || config.shades().stream().anyMatch(Objects::isNull))
                return Mono.error(new BusinessException(400, "INVALID_SHADES", "Số màu thử phải khớp với số SKU"));
            var shades = new ArrayList<VtoConfig.VtoShade>();
            for (int i = 0; i < config.shades().size(); i++) {
                var shade = config.shades().get(i);
                shades.add(new VtoConfig.VtoShade(doc.getVariants().get(i).getSkuCode(),
                        shade.shadeName(), shade.hexColor(), shade.finishType(), shade.opacity(), shade.glossiness(), shade.shimmerIntensity(), shade.bestUndertone()));
            }
            doc.setVtoConfig(new VtoConfig(true, config.category(), shades));
        }
        return productRepository.insertDraft(doc);
    }

    public Mono<ProductDocument> submitForReview(String id, UUID shopId) {
        return productRepository.findById(id).switchIfEmpty(Mono.error(missing())).flatMap(doc -> {
            if (!Objects.equals(shopId, doc.getShopId())) return Mono.error(new BusinessException(403, "FORBIDDEN", "Sản phẩm thuộc gian hàng khác"));
            if ("SUBMITTED".equals(doc.getStatus())) return Mono.just(doc);
            if (doc.getRegistrationNo() == null || doc.getRegistrationNo().isBlank() || doc.getVariants() == null || doc.getVariants().isEmpty())
                return Mono.error(new BusinessException(400, "INVALID_APPLICATION", "Hồ sơ cần số CBMP và ít nhất một SKU"));
            return transition(id, "DRAFT", "SUBMITTED", null);
        });
    }

    public Mono<ProductDocument> approveProduct(String id) {
        return transition(id, "SUBMITTED", "PUBLISHED", null);
    }

    public Mono<ProductDocument> rejectProduct(String id, String reason) {
        if (reason == null || reason.isBlank() || reason.length() > 500)
            return Mono.error(new BusinessException(400, "INVALID_REASON", "Vui lòng nhập lý do từ chối từ 1 đến 500 ký tự"));
        return transition(id, "SUBMITTED", "REJECTED", reason.trim());
    }

    private BusinessException missing() {
        return new BusinessException(404, "PRODUCT_001", "Không tìm thấy sản phẩm");
    }

    private Mono<ProductDocument> transition(String id, String from, String to, String reason) {
        return productRepository.transition(id, from, to, reason).switchIfEmpty(Mono.defer(() ->
                productRepository.findById(id).switchIfEmpty(Mono.error(missing())).flatMap(current ->
                        to.equals(current.getStatus()) ? Mono.just(current) : Mono.error(new BusinessException(409, "STATUS_CHANGED", "Trạng thái sản phẩm đã thay đổi")))));
    }

    public Flux<ProductDocument> sellerProducts(UUID shopId) {
        return productRepository.findByShopId(shopId);
    }

    public Flux<ProductDocument> moderation(String status) {
        if (!Set.of("SUBMITTED", "PUBLISHED", "REJECTED").contains(status))
            return Flux.error(new BusinessException(400, "INVALID_STATUS", "Trạng thái kiểm duyệt không hợp lệ"));
        return productRepository.findByStatus(status);
    }

    public Mono<Void> relayPublications() {
        return productRepository.pendingPublications().concatMap(saved -> publish(saved)
                .then(productRepository.publicationSent(saved.getId()))).then();
    }

    private Mono<Void> publish(ProductDocument saved) {
        ProductPublishedPayload payload = new ProductPublishedPayload();
        payload.setProductId(saved.getId());
        payload.setShopId(saved.getShopId());
        payload.setName(saved.getName());
        payload.setBrand(saved.getBrand());
        payload.setDescription(saved.getDescription());
        payload.setCategory(saved.getCategory());
        payload.setRegistrationNo(saved.getRegistrationNo());
        payload.setSuitableSkinTypes(saved.getSuitableSkinTypes());
        if (saved.getIngredients() != null) {
            payload.setIngredientInciNames(saved.getIngredients().stream().map(ProductDocument.IngredientSubDoc::getInciName).toList());
        }
        if (saved.getVariants() != null) {
            payload.setVariants(saved.getVariants().stream()
                    .map(v -> new ProductPublishedPayload.VariantDto(v.getSkuCode(), v.getName(), v.getPrice()))
                    .toList());
        }
        return eventPublisher.publishProductPublished(payload);
    }

    public Flux<ProductDocument> search(String query, String category, String skinType) {
        return search(query, category, skinType, null, null, null, null, null, null);
    }

    public Flux<ProductDocument> search(String query, String category, String skinType,
                                        String concern, String activeGroup, String badge,
                                        String texture, String origin, String priceBucket) {
        Flux<ProductDocument> flux;
        if (query != null && !query.isBlank()) {
            String safeQuery = Pattern.quote(query.trim());
            flux = productRepository.searchPublished(safeQuery);
        } else if (category != null && !category.isBlank()) {
            String safeCategory = Pattern.quote(category.trim());
            flux = productRepository.findByCategoryHierarchyAndStatus(safeCategory, "PUBLISHED");
        } else {
            flux = productRepository.findByStatus("PUBLISHED");
        }

        return flux
                .filter(p -> category == null || category.isBlank() || matchesCategory(p, category))
                .filter(p -> skinType == null || skinType.isBlank() || (p.getSuitableSkinTypes() != null && p.getSuitableSkinTypes().contains(skinType.toUpperCase())))
                .filter(p -> concern == null || concern.isBlank() || (p.getSkinConcerns() != null && p.getSkinConcerns().contains(concern.toUpperCase())))
                .filter(p -> activeGroup == null || activeGroup.isBlank() || (p.getKeyActiveGroups() != null && p.getKeyActiveGroups().contains(activeGroup.toUpperCase())))
                .filter(p -> badge == null || badge.isBlank() || (p.getSafetyEthicsBadges() != null && p.getSafetyEthicsBadges().contains(badge.toUpperCase())))
                .filter(p -> texture == null || texture.isBlank() || texture.equalsIgnoreCase(p.getFormulationTexture()))
                .filter(p -> origin == null || origin.isBlank() || origin.equalsIgnoreCase(p.getOriginCountry()))
                .filter(p -> priceBucket == null || priceBucket.isBlank() || priceBucket.equalsIgnoreCase(p.getPriceRangeBucket()));
    }

    public Mono<ProductDocument> getById(String id) {
        return productRepository.findById(id).filter(p -> "PUBLISHED".equals(p.getStatus()))
                .switchIfEmpty(Mono.error(new BusinessException(404, "PRODUCT_001", "Product not found")));
    }

    public Flux<ProductDocument> getByShopId(UUID shopId) {
        return productRepository.findByShopId(shopId).filter(p -> "PUBLISHED".equals(p.getStatus()));
    }

    public Mono<ProductDocument.VariantSubDoc> getVariantBySku(String skuCode) {
        return productRepository.findByVariantSkuCode(skuCode).filter(p -> "PUBLISHED".equals(p.getStatus()))
                .flatMap(p -> {
                    if (p.getVariants() != null) {
                        for (ProductDocument.VariantSubDoc v : p.getVariants()) {
                            if (skuCode.equals(v.getSkuCode())) {
                                return Mono.just(v);
                            }
                        }
                    }
                    return Mono.empty();
                })
                .switchIfEmpty(Mono.error(new BusinessException(404, "SKU_NOT_FOUND", "SKU variant not found: " + skuCode)));
    }

    public record CheckoutVariant(String productId, UUID shopId, String productName, String skuCode, java.math.BigDecimal price) {}

    public Mono<CheckoutVariant> getCheckoutVariant(String skuCode) {
        return productRepository.findByVariantSkuCode(skuCode)
                .filter(p -> "PUBLISHED".equals(p.getStatus()) && p.getShopId() != null && p.getVariants() != null)
                .flatMapMany(p -> Flux.fromIterable(p.getVariants())
                        .filter(v -> skuCode.equals(v.getSkuCode()) && v.getPrice() != null && v.getPrice().signum() > 0)
                        .map(v -> new CheckoutVariant(p.getId(), p.getShopId(), p.getName(), skuCode, v.getPrice())))
                .next()
                .switchIfEmpty(Mono.error(new BusinessException(404, "SKU_UNAVAILABLE", "Phân loại sản phẩm hiện không bán")));
    }

    private boolean matchesCategory(ProductDocument p, String category) {
        if (category == null || category.isBlank()) return true;
        String clean = category.trim().toLowerCase();
        if (p.getCategory() != null) {
            String cat = p.getCategory().toLowerCase();
            if (cat.equals(clean) || cat.contains(clean) || clean.contains(cat)) return true;
        }
        if (p.getSubCategory() != null) {
            String sub = p.getSubCategory().toLowerCase();
            if (sub.equals(clean) || sub.contains(clean) || clean.contains(sub)) return true;
        }
        if (p.getCategoryPath() != null) {
            for (String path : p.getCategoryPath()) {
                if (path != null) {
                    String normPath = path.toLowerCase().replace('_', '-');
                    String cleanNorm = clean.replace('_', '-');
                    if (normPath.equals(cleanNorm) || normPath.contains(cleanNorm) || cleanNorm.contains(normPath)) {
                        return true;
                    }
                }
            }
        }
        return false;
    }
}
