package com.cosmetics.ai.domain;

import java.util.List;
import java.util.Locale;
import java.util.regex.Pattern;

/**
 * Pure Java 21 Cognitive Intent Router.
 * Performs multi-step cognitive triage to determine the proportional, adaptive response mode.
 * Strictly terminates robotic "Template-Dumping".
 */
public final class CognitiveIntentRouter {

    private static final Pattern GREETING_PATTERN = Pattern.compile(
            "\\b(xin chào|chào bạn|chào shop|chào em|hello|hi bot|hi shop|good morning|cảm ơn|cam on|thank you|thanks|tks)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern VAGUE_CONCERN_PATTERN = Pattern.compile(
            "(da.*(xấu quá|tệ quá|chán quá|không đẹp|bị mụn|có vấn đề|khó chịu|sạm quá)|mặt.*(mụn|xấu|chán)|chán da)",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern COMPARISON_PATTERN = Pattern.compile(
            "\\b(so sánh|so sanh|khác nhau|khac nhau|nên chọn|nen chon|giữa .* và|hay là|versus|\\bvs\\b)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern ROUTINE_28D_PATTERN = Pattern.compile(
            "\\b(lộ trình|lo trinh|chu trình|chu trinh|routine|skin cycling|phác đồ 28 ngày|phac do 28|lịch dưỡng da|lich duong da|các bước sáng tối|sang toi|4 đêm)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern VTO_COLOR_PATTERN = Pattern.compile(
            "\\b(son|màu son|mau son|lipstick|undertone|ita|phấn má|phan ma|kem nền|kem nen|thử màu|thu mau|tone cam|tone đỏ|swatch|gương ar|guong ar|hợp da ngăm)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern INCI_GRAPH_PATTERN = Pattern.compile(
            "\\b(niacinamide|vitamin c|retinol|retinal|tretinoin|bha|aha|salicylic|glycolic|lactic|hyaluronic|ceramide|panthenol|b5|corticoid|thủy ngân|paraben|có cồn không|co con khong|kết hợp|ket hop|xung đột|tương tác|tuong tac|bảng thành phần|bang thanh phan|inci)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private static final Pattern ORDER_STORE_PATTERN = Pattern.compile(
            "\\b(đơn hàng|don hang|vận chuyển|van chuyen|freeship|tra cứu|tra cuu|đổi trả|doi tra|hoàn tiền|hoan tien|hạn sử dụng|han su dung|fefo|lô hàng|lo hang|voucher|mã giảm giá|ma giam gia|ký quỹ|ky quy|escrow)\\b",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE | Pattern.UNICODE_CHARACTER_CLASS
    );

    private CognitiveIntentRouter() {}

    /**
     * Phân loại ý định khách hàng bằng Pattern Matching và ngữ cảnh đa tầng.
     */
    public static ConversationIntent route(
            String rawQuery,
            ConversationMemoryWindow memory,
            String skinType,
            boolean isVtoActive
    ) {
        String query = rawQuery != null ? rawQuery.trim() : "";
        String lower = query.toLowerCase(Locale.ROOT);

        // 1. Chế độ Thử màu AR & Virtual Try-On
        if (isVtoActive || VTO_COLOR_PATTERN.matcher(lower).find()) {
            String category = lower.contains("son") ? "LIPSTICK" : lower.contains("má") ? "BLUSH" : "MAKEUP";
            return new ConversationIntent.VirtualTryOnAndColorStyling(
                    ResponseBlueprint.virtualTryOn(),
                    category,
                    skinType != null ? skinType : "NEUTRAL"
            );
        }

        // 2. Chế độ So Sánh & Thẩm Định Trực Diện (So sánh sản phẩm)
        if (COMPARISON_PATTERN.matcher(lower).find()) {
            return new ConversationIntent.ProductComparisonAndVerdict(
                    ResponseBlueprint.productComparison(),
                    List.of()
            );
        }

        // 3. Chế độ Lập Phác Đồ 28 Ngày & Skin Cycling (CHỈ KHI KHÁCH YÊU CẦU CỤ THỂ)
        if (ROUTINE_28D_PATTERN.matcher(lower).find()) {
            return new ConversationIntent.PersonalizedRoutine28Days(
                    ResponseBlueprint.personalizedRoutine(),
                    "Skin Cycling 4 đêm & Tái tạo tế bào 28 ngày"
            );
        }

        // 4. Chế độ Tra Cứu Hoạt Chất INCI & Đồ Thị Graphify
        if (INCI_GRAPH_PATTERN.matcher(lower).find()) {
            boolean hasPotentialConflict = (lower.contains("retinol") && (lower.contains("bha") || lower.contains("aha"))) ||
                                          (lower.contains("vitamin c") && lower.contains("copper"));
            return new ConversationIntent.DeepIngredientAndGraphAnalysis(
                    ResponseBlueprint.ingredientGraph(null),
                    List.of(),
                    hasPotentialConflict
            );
        }

        // 5. Chế độ Hỗ Trợ Đơn Hàng & Chính Sách Sàn
        if (ORDER_STORE_PATTERN.matcher(lower).find()) {
            return new ConversationIntent.OrderAndStoreCopilot(
                    ResponseBlueprint.orderAndStore(),
                    "Tra cứu vận đơn, chính sách Escrow & Hạn dùng FEFO"
            );
        }

        // 6. Chế độ Chẩn Đoán Sơ Bộ (Khi câu hỏi mơ hồ về tình trạng da)
        if (VAGUE_CONCERN_PATTERN.matcher(lower).find() || (query.length() < 25 && lower.contains("mụn") && !lower.contains("mua") && !lower.contains("giá"))) {
            return new ConversationIntent.DiagnosticTriageClarification(
                    ResponseBlueprint.diagnosticTriage(List.of("Da dầu vùng chữ T & mụn cám", "Da khô ráp & bong tróc", "Da ửng đỏ & nhạy cảm kích ứng")),
                    List.of("Tình trạng này xuất hiện bao lâu rồi bạn?", "Hiện bạn có đang dùng kem bôi điều trị nào không?")
            );
        }

        // 7. Chế độ Chào Hỏi & Trò Chuyện Tự Nhiên (Conversational & Empathy - Mặc định khi chào hoặc hỏi tổng quát)
        return new ConversationIntent.ConversationalAndEmpathy(
                ResponseBlueprint.conversational(),
                "Trò chuyện thân thiện, thấu cảm và giải đáp kiến thức làm đẹp tự nhiên"
        );
    }
}
