package com.cosmetics.ai;

import com.cosmetics.ai.application.EmbeddingModelService;
import com.cosmetics.ai.domain.DeterministicInciConflictEngine;
import com.cosmetics.ai.domain.SkinCyclingRoutineEngine;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Diagnostic Test Harness for Aura Beauty Mall 5-Stage Chatbot, Policy Knowledge, and SSE Streaming.
 * Pure test fixture adhering strictly to ORIGINAL_REQUEST.md, PROJECT.md, and survey_specs.md.
 */
public final class DiagnosticHarness {

    private static final ObjectMapper OBJECT_MAPPER = new ObjectMapper();
    private static final EmbeddingModelService EMBEDDING_SERVICE = new EmbeddingModelService();

    // Regex chuẩn số công bố mỹ phẩm CBMP Bộ Y Tế: ^\d{4,6}/\d{2}/CBMP-[A-Z]{2,4}$
    public static final Pattern CBMP_PATTERN = Pattern.compile("^\\d{4,6}/\\d{2}/CBMP-[A-Z]{2,4}$");

    // Danh mục chất cấm ASEAN
    public static final List<String> BANNED_SUBSTANCES = List.of(
            "CORTICOID", "DEXAMETHASONE", "CLOBETASOL", "HYDROQUINONE",
            "MERCURY", "THỦY NGÂN", "ISOBUTYLPARABEN", "PHENYLPARABEN"
    );

    // Regex phát hiện inline action tokens
    public static final Pattern INLINE_ACTION_PATTERN = Pattern.compile("\\[ACTION:([A-Z0-9_]+)\\|([^\\]]+)\\]");

    public enum DiagnosticIntent {
        SKIN_IRRITATION_INCI,
        ORDER_TRACKING_SLA,
        RETURN_REFUND_ESCROW,
        CBMP_VERIFICATION,
        VTO_MAKEUP_ADVICE,
        GENERAL_INQUIRY
    }

    public enum UrgencyLevel {
        CRITICAL,
        HIGH,
        MEDIUM,
        STANDARD
    }

    public enum SlaStatus {
        ON_TIME,
        DELAY_TIER_1,
        DELAY_TIER_2,
        LOST_IN_TRANSIT
    }

    public record ActionCardDto(
            String actionId,
            String label,
            String icon,
            String variant,
            String actionType,
            String target,
            Map<String, Object> params
    ) {}

    public record DiagnosticResult(
            DiagnosticIntent intent,
            UrgencyLevel urgency,
            String stage1Empathy,
            String stage2RootCause,
            List<String> stage3ParetoOptions,
            Map<String, String> stage4ActionPlan,
            String stage5Failsafe,
            List<ActionCardDto> actionCards,
            List<String> fullTokens,
            String fullMarkdownContent
    ) {}

    public record DoubleEntryBatch(
            BigDecimal totalDebit,
            BigDecimal totalCredit,
            BigDecimal platformCommission,
            BigDecimal sellerPayable,
            BigDecimal buyerRefund,
            boolean isBalanced
    ) {}

    private DiagnosticHarness() {}

    /**
     * Phân loại ý định người dùng dựa trên từ khóa ngữ nghĩa tiếng Việt.
     */
    public static DiagnosticIntent classifyIntent(String query) {
        if (query == null || query.isBlank()) {
            return DiagnosticIntent.GENERAL_INQUIRY;
        }
        String q = query.toLowerCase(Locale.ROOT);

        // 1. Kích ứng da liễu / Xung đột INCI (ưu tiên số 1 khi có triệu chứng)
        if (q.contains("kích ứng") || q.contains("đỏ rát") || q.contains("bong tróc") ||
            q.contains("ngứa") || q.contains("châm chích") || q.contains("bỏng") ||
            q.contains("dị ứng") || q.contains("retinol") || q.contains("dexamethasone") ||
            q.contains("thủy ngân") || q.contains("tewl") || q.contains("hoạt chất")) {
            return DiagnosticIntent.SKIN_IRRITATION_INCI;
        }

        // 2. Tra cứu đơn hàng / Vận chuyển / SLA nếu có mã đơn ORD hoặc trạng thái luân chuyển
        if ((q.contains("ord-") || q.contains("luân chuyển") || q.contains("vận đơn") || q.contains("tra cứu")) &&
            !q.contains("hoàn tiền") && !q.contains("trả hàng") && !q.contains("đổi trả") && !q.contains("vỡ")) {
            return DiagnosticIntent.ORDER_TRACKING_SLA;
        }

        // 3. Đổi trả / Hoàn tiền / Kiện hàng vỡ / Ký quỹ Escrow (ưu tiên cao hơn tra cứu đơn thông thường)
        if (q.contains("hoàn tiền") || q.contains("đổi trả") || q.contains("trả hàng") ||
            q.contains("trả lại tiền") || q.contains("bị vỡ") || q.contains("nứt toác") ||
            q.contains("vỡ nát") || q.contains("móp méo") || q.contains("rò rỉ") ||
            q.contains("từ chối nhận") || q.contains("escrow") || q.contains("ký quỹ") ||
            q.contains("lừa đảo") || q.contains("tranh chấp") || q.contains("bồi thường")) {
            return DiagnosticIntent.RETURN_REFUND_ESCROW;
        }

        // 3. Số công bố mỹ phẩm CBMP / Hàng giả / Cục QLD
        if (q.contains("cbmp") || q.contains("công bố") || q.contains("fake") ||
            q.contains("hàng giả") || q.contains("bộ y tế") || q.contains("quản lý dược") ||
            q.contains("200%")) {
            return DiagnosticIntent.CBMP_VERIFICATION;
        }

        // 4. Tra cứu đơn hàng / Vận chuyển / SLA
        if (q.contains("tra cứu") || q.contains("đơn hàng") || q.contains("vận đơn") ||
            q.contains("giao hàng") || q.contains("bao lâu") || q.contains("trễ") ||
            q.contains("chưa nhận được") || q.contains("shipper") || q.contains("bưu cục") ||
            q.contains("hỏa tốc") || q.contains("ghn") || q.contains("spx") || q.contains("ord-")) {
            return DiagnosticIntent.ORDER_TRACKING_SLA;
        }

        // 5. Thử son / AR Virtual Try-on / Tone makeup (tránh substring match 'son' trong dexamethasone)
        if (q.contains("thử màu") || q.matches(".*\\b(son|thỏi son|màu son|chất son)\\b.*") ||
            q.contains("màu môi") || q.contains("vto") || q.contains("undertone") ||
            q.contains("romand") || q.contains("makeup") || q.contains("ar 60 fps")) {
            return DiagnosticIntent.VTO_MAKEUP_ADVICE;
        }

        if (q.contains("mụn") || q.contains("màng ẩm") || q.contains("phục hồi da") ||
            q.contains("bha") || q.contains("aha") || q.contains("dưỡng da")) {
            return DiagnosticIntent.SKIN_IRRITATION_INCI;
        }

        return DiagnosticIntent.GENERAL_INQUIRY;
    }

    /**
     * Xác định mức độ khẩn cấp Triage.
     */
    public static UrgencyLevel evaluateUrgency(DiagnosticIntent intent, String query) {
        if (query == null) return UrgencyLevel.STANDARD;
        String q = query.toLowerCase(Locale.ROOT);

        if (intent == DiagnosticIntent.SKIN_IRRITATION_INCI) {
            if (q.contains("bỏng") || q.contains("phồng rộp") || q.contains("châm chích dữ dội") ||
                q.contains("cứu em") || q.contains("sưng vù") || q.contains("dexamethasone") || q.contains("thủy ngân")) {
                return UrgencyLevel.CRITICAL;
            }
            if (q.contains("đỏ rát") || q.contains("bong tróc") || q.contains("dị ứng") || q.contains("kích ứng")) {
                return UrgencyLevel.HIGH;
            }
            return UrgencyLevel.STANDARD;
        }

        if (intent == DiagnosticIntent.RETURN_REFUND_ESCROW) {
            if (q.contains("vỡ nát") || q.contains("bị vỡ") || q.contains("nứt toác") ||
                q.contains("lừa đảo") || q.contains("tranh chấp") || q.contains("rò rỉ")) {
                return UrgencyLevel.HIGH;
            }
            return UrgencyLevel.MEDIUM;
        }

        if (intent == DiagnosticIntent.ORDER_TRACKING_SLA) {
            if (q.contains("3 ngày") || q.contains("quá hạn") || q.contains("thất lạc")) {
                return UrgencyLevel.HIGH;
            }
            return UrgencyLevel.MEDIUM;
        }

        if (intent == DiagnosticIntent.CBMP_VERIFICATION) {
            if (q.contains("fake") || q.contains("hàng giả") || q.contains("chất cấm")) {
                return UrgencyLevel.HIGH;
            }
            return UrgencyLevel.STANDARD;
        }

        return UrgencyLevel.STANDARD;
    }

    /**
     * Mô phỏng và đánh giá đầy đủ quy trình suy luận 5 giai đoạn cho câu hỏi người dùng.
     */
    public static DiagnosticResult run5StageDiagnostic(String query, String skinType, List<String> allergies) {
        DiagnosticIntent intent = classifyIntent(query);
        UrgencyLevel urgency = evaluateUrgency(intent, query);

        String s1;
        String s2;
        List<String> s3 = new ArrayList<>();
        Map<String, String> s4 = new LinkedHashMap<>();
        String s5;
        List<ActionCardDto> cards = new ArrayList<>();
        List<String> tokens = new ArrayList<>();

        // Stage 1: Empathy & Triage
        switch (urgency) {
            case CRITICAL -> s1 = "✨ Chào bạn, tôi rất thấu cảm với tình trạng cấp tính mà bạn đang trải qua! " +
                    "Hãy ngưng sử dụng sản phẩm ngay lập tức, rửa mặt nhẹ nhàng bằng nước muối sinh lý hoặc nước cất mát. " +
                    "[ƯU TIÊN: CẤP CỨU DA LIỄU KHẨN CẤP]";
            case HIGH -> s1 = "✨ Chào bạn, tôi rất hiểu cảm giác lo lắng và bức xúc của bạn khi gặp sự cố này. " +
                    "Bạn hãy yên tâm, quyền lợi và sự an toàn của bạn luôn được Aura Beauty Mall bảo vệ tối đa. [ƯU TIÊN: XỬ LÝ KHẨN]";
            default -> s1 = "✨ Chào bạn, cảm ơn bạn đã kết nối với Trợ Lý Da Liễu AI Advisor của Aura Beauty Mall. " +
                    "Tôi sẽ đồng hành hỗ trợ bạn phân tích chi tiết ngay sau đây.";
        }

        // Stage 2: Root-Cause Diagnosis
        switch (intent) {
            case SKIN_IRRITATION_INCI -> {
                s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Hoạt chất mạnh (như Retinoid/Acid) làm gián đoạn liên kết phiến sừng, " +
                     "phá hủy màng lipid sinh lý gây mất nước xuyên biểu bì (TEWL tăng vọt), dẫn đến kích ứng thụ thể cảm giác dưới da.";
                cards.add(new ActionCardDto("ACT_VIEW_72H", "[Xem Phác Đồ Phục Hồi 72H]", "CheckCircle2", "success", "OPEN_DRAWER", "SOOTHING_PROTOCOL", Map.of("protocolId", "RECOVERY_72H")));
                cards.add(new ActionCardDto("ACT_REFUND", "[Yêu Cầu Hoàn Tiền]", "RotateCcw", "danger", "OPEN_MODAL", "REFUND_MODAL", Map.of("reason", "SKIN_IRRITATION")));
            }
            case ORDER_TRACKING_SLA -> {
                s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Điểm nghẽn xử lý tại kho trung chuyển luân chuyển của đối tác vận chuyển " +
                     "hoặc sự cố điều phối bưu tá khiến thời gian phát thực tế vượt quá cam kết SLA quy định.";
                cards.add(new ActionCardDto("ACT_TRACK_ORDER", "[Xem Lộ Trình Vận Đơn]", "Truck", "info", "NAVIGATE", "ORDER_TRACKING", Map.of("orderId", "CURRENT_ORDER")));
                cards.add(new ActionCardDto("ACT_REFUND", "[Yêu Cầu Hoàn Tiền]", "RotateCcw", "danger", "OPEN_MODAL", "REFUND_MODAL", Map.of("reason", "SHIPPING_DELAY")));
            }
            case RETURN_REFUND_ESCROW -> {
                s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Hàng hóa bị va đập do thiếu lớp bóng khí chống sốc trong vận chuyển " +
                     "hoặc sự cố phát sinh từ người bán không đúng mô tả sản phẩm đăng ký.";
                cards.add(new ActionCardDto("ACT_REFUND", "[Yêu Cầu Hoàn Tiền]", "RotateCcw", "danger", "OPEN_MODAL", "REFUND_MODAL", Map.of("reason", "DAMAGED_PACKAGE")));
                cards.add(new ActionCardDto("ACT_HOTLINE", "[Hotline CSKH 1900 6868]", "PhoneCall", "outline", "TEL_LINK", "tel:19006868", Map.of()));
            }
            case CBMP_VERIFICATION -> {
                s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Sản phẩm mỹ phẩm lưu thông bắt buộc phải có Số tiếp nhận Phiếu công bố mỹ phẩm (CBMP) " +
                     "do Cục Quản Lý Dược hoặc Sở Y Tế cấp phép hợp lệ theo Thông tư 06/2011/TT-BYT.";
                cards.add(new ActionCardDto("ACT_VERIFY_CBMP", "[Kiểm Tra Số CBMP]", "ShieldCheck", "success", "OPEN_MODAL", "CBMP_POLICY", Map.of()));
                cards.add(new ActionCardDto("ACT_REFUND", "[Cam Kết Đền 200%]", "RotateCcw", "danger", "OPEN_MODAL", "REFUND_MODAL", Map.of("reason", "FAKE_SUSPECT")));
            }
            case VTO_MAKEUP_ADVICE -> {
                s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Sắc tố da undertone quyết định độ tương phản và hòa sắc của màu son/phấn trên khuôn mặt.";
                cards.add(new ActionCardDto("ACT_TRY_AR_VTO", "[Thử Màu AR 60 FPS]", "Sparkles", "gradient", "OPEN_MODAL", "VTO_MODAL", Map.of("shadeHex", "#C72C48")));
            }
            default -> s2 = "🔬 Chẩn đoán nguyên nhân gốc rễ: Cần đối chiếu hồ sơ loại da cá nhân với danh mục sản phẩm và bảng thành phần INCI.";
        }

        // Stage 3: Comparative Pareto Options
        switch (intent) {
            case SKIN_IRRITATION_INCI -> {
                s3.add("⚡ Phương án 1 (Nhanh nhất): Áp dụng phác đồ phục hồi cấp tốc 72h với Panthenol B5 5% và Ceramide tại nhà.");
                s3.add("🔄 Phương án 2 (Đổi mới / Tiết kiệm): Đổi sang dòng kem dưỡng phục hồi chuyên sâu dịu nhẹ hơn, tặng voucher 15%.");
                s3.add("🛡️ Phương án 3 (Hoàn tiền Escrow): Trả hàng hoàn 100% tiền qua Escrow nếu kích ứng không thuyên giảm.");
            }
            case ORDER_TRACKING_SLA -> {
                s3.add("⚡ Phương án 1 (Nhanh nhất): Phát lệnh điều phối khẩn cấp giao bưu kiện trong 4 giờ tới.");
                s3.add("🎁 Phương án 2 (Đền bù trễ hạn): Tặng voucher giảm giá vận chuyển 50.000đ cho đơn tiếp theo.");
                s3.add("🛡️ Phương án 3 (Hủy & Hoàn tiền): Hủy đơn hàng và hoàn tiền 100% về tài khoản người mua ngay lập tức.");
            }
            case RETURN_REFUND_ESCROW -> {
                s3.add("⚡ Phương án 1 (Gửi bù mới 100%): Shop gửi ngay kiện hàng mới đóng gói gia cố bọt khí, thu hồi hàng hỏng 0đ.");
                s3.add("🔄 Phương án 2 (Đổi SKU tương đương): Lựa chọn sản phẩm thay thế cùng phân khúc với sự đồng ý của bạn.");
                s3.add("🛡️ Phương án 3 (Hoàn tiền 100% qua Escrow): Sàn giải ngân hoàn 100% tiền tạm giữ trong Escrow về tài khoản.");
            }
            default -> {
                s3.add("⚡ Phương án 1: Trải nghiệm thử màu AR 60 FPS trực tiếp để kiểm chứng độ tôn da.");
                s3.add("🔄 Phương án 2: Khám phá routine chuẩn Skin Cycling 28 ngày.");
                s3.add("🛡️ Phương án 3: Liên hệ Dược sĩ da liễu Aura Beauty Mall qua tổng đài 1900 6868.");
            }
        }

        // Stage 4: Step-by-Step Action Plan
        s4.put("24h", "Trong 24 giờ tới: Ngưng thoa sản phẩm nghi ngờ / Chụp ảnh chứng từ / Gửi yêu cầu qua ứng dụng.");
        s4.put("48h", "Trong 48 giờ tiếp theo: Bưu tá thu hồi kiện hàng tận nhà miễn cước / Dùng Ceramide tái tạo màng ẩm.");
        s4.put("7d", "Sau 7 ngày: Hoàn tất đối soát tài chính Sổ cái / Màng bảo vệ da khôi phục hoàn toàn trước khi bắt đầu routine mới.");

        // Stage 5: Failsafe & Guarantee
        s5 = "🛡️ Cam kết bảo chứng từ Aura Beauty Mall: Khoản thanh toán của bạn đang được khóa an toàn 100% tại tài khoản Escrow sàn. " +
             "Người bán hoàn toàn chưa nhận được tiền cho đến khi bạn xác nhận hài lòng. Sàn cam kết đền bù 200% nếu phát hiện hàng giả, " +
             "và hỗ trợ can thiệp trọng tài qua hotline 1900 6868.";

        // Construct Markdown Tokens
        tokens.add(s1 + "\n\n");
        tokens.add(s2 + "\n\n");
        tokens.add("⚖️ **Các phương án Pareto tối ưu**:\n");
        for (String opt : s3) {
            tokens.add("• " + opt + "\n");
        }
        tokens.add("\n📋 **Kế hoạch hành động chi tiết**:\n");
        s4.forEach((k, v) -> tokens.add("• ⏰ Mốc " + k + ": " + v + "\n"));
        tokens.add("\n" + s5 + "\n\n");

        // Dual inline action tags
        for (ActionCardDto c : cards) {
            tokens.add(String.format("[ACTION:%s|%s] ", c.actionId(), c.label().replace("[", "").replace("]", "")));
        }

        StringBuilder sb = new StringBuilder();
        for (String t : tokens) {
            sb.append(t);
        }

        return new DiagnosticResult(
                intent, urgency, s1, s2, s3, s4, s5, cards, tokens, sb.toString()
        );
    }

    /**
     * Xác thực số CBMP Bộ Y Tế theo quy chuẩn định dạng.
     */
    public static boolean isValidCbmp(String registrationNo) {
        if (registrationNo == null || registrationNo.isBlank()) {
            return false;
        }
        return CBMP_PATTERN.matcher(registrationNo.trim().toUpperCase(Locale.ROOT)).matches();
    }

    /**
     * Rà soát thành phần cấm theo danh mục ASEAN.
     */
    public static List<String> detectBannedSubstances(List<String> ingredients) {
        if (ingredients == null || ingredients.isEmpty()) return List.of();
        List<String> detected = new ArrayList<>();
        for (String ing : ingredients) {
            if (ing == null) continue;
            String upper = ing.toUpperCase(Locale.ROOT);
            for (String banned : BANNED_SUBSTANCES) {
                if (upper.contains(banned)) {
                    detected.add(banned);
                }
            }
        }
        return Collections.unmodifiableList(detected);
    }

    /**
     * Tính toán hạch toán Sổ Cái Kép khi quyết toán đơn hàng thành công (10% Sàn / 90% Seller).
     */
    public static DoubleEntryBatch calculateEscrowSettlement(BigDecimal grossAmount) {
        if (grossAmount == null || grossAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Gross amount cannot be negative");
        }
        BigDecimal commissionRate = new BigDecimal("0.10");
        BigDecimal platformCommission = grossAmount.multiply(commissionRate).setScale(2, RoundingMode.HALF_UP);
        BigDecimal sellerPayable = grossAmount.subtract(platformCommission);

        BigDecimal totalDebit = grossAmount; // Debit ESCROW_HOLDING
        BigDecimal totalCredit = platformCommission.add(sellerPayable); // Credit PLATFORM_REVENUE + Credit SELLER_PAYABLE

        boolean balanced = totalDebit.compareTo(totalCredit) == 0;
        return new DoubleEntryBatch(totalDebit, totalCredit, platformCommission, sellerPayable, BigDecimal.ZERO, balanced);
    }

    /**
     * Tính toán hạch toán Sổ Cái Kép khi hoàn tiền hủy đơn / trả hàng (100% Hoàn Buyer).
     */
    public static DoubleEntryBatch calculateEscrowRefund(BigDecimal grossAmount) {
        if (grossAmount == null || grossAmount.compareTo(BigDecimal.ZERO) < 0) {
            throw new IllegalArgumentException("Gross amount cannot be negative");
        }
        BigDecimal totalDebit = grossAmount; // Debit ESCROW_HOLDING
        BigDecimal totalCredit = grossAmount; // Credit BUYER_ACCOUNT

        boolean balanced = totalDebit.compareTo(totalCredit) == 0;
        return new DoubleEntryBatch(totalDebit, totalCredit, BigDecimal.ZERO, BigDecimal.ZERO, grossAmount, balanced);
    }

    /**
     * Đánh giá vi phạm SLA giao hàng theo loại dịch vụ vận chuyển.
     */
    public static SlaStatus evaluateCourierSla(String shippingService, long elapsedHours) {
        if (elapsedHours > 120) {
            return SlaStatus.LOST_IN_TRANSIT;
        }

        if ("EXPRESS_2H".equalsIgnoreCase(shippingService)) {
            if (elapsedHours <= 2) return SlaStatus.ON_TIME;
            if (elapsedHours <= 4) return SlaStatus.DELAY_TIER_1;
            return SlaStatus.DELAY_TIER_2;
        }

        if ("STANDARD_INNER_CITY".equalsIgnoreCase(shippingService)) {
            if (elapsedHours <= 24) return SlaStatus.ON_TIME;
            if (elapsedHours <= 48) return SlaStatus.DELAY_TIER_1;
            return SlaStatus.DELAY_TIER_2;
        }

        // STANDARD_INTER_PROVINCIAL
        if (elapsedHours <= 72) return SlaStatus.ON_TIME;
        if (elapsedHours <= 96) return SlaStatus.DELAY_TIER_1;
        return SlaStatus.DELAY_TIER_2;
    }

    /**
     * Trích xuất các thẻ hành động inline từ chuỗi văn bản.
     */
    public static List<String> extractInlineActionTags(String content) {
        if (content == null) return List.of();
        List<String> tags = new ArrayList<>();
        Matcher m = INLINE_ACTION_PATTERN.matcher(content);
        while (m.find()) {
            tags.add(m.group(0));
        }
        return tags;
    }

    /**
     * Kiểm tra cấu trúc JSON schema của Action Card DTO.
     */
    public static boolean validateActionCardJson(ActionCardDto card) {
        if (card == null) return false;
        if (card.actionId() == null || card.actionId().isBlank()) return false;
        if (card.label() == null || card.label().isBlank()) return false;
        if (card.icon() == null || card.icon().isBlank()) return false;
        if (card.variant() == null || card.variant().isBlank()) return false;
        if (card.actionType() == null || card.actionType().isBlank()) return false;
        if (card.target() == null || card.target().isBlank()) return false;

        Set<String> validActionTypes = Set.of("OPEN_MODAL", "NAVIGATE", "OPEN_DRAWER", "TEL_LINK", "TOAST_INFO");
        return validActionTypes.contains(card.actionType());
    }

    /**
     * Kiểm tra sinh vector 384 chiều cục bộ không mất phí API.
     */
    public static float[] generateLocalEmbedding(String text) {
        return EMBEDDING_SERVICE.generateEmbedding(text);
    }
}
