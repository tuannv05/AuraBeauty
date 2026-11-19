package com.cosmetics.ai.domain;

import java.util.List;

/**
 * Pure Java 21 Record specifying the adaptive presentation blueprint.
 * Governs which UI generative blocks (Products, 28D Routine, Graph, Comparison Table, AR Button)
 * are permitted to render, completely terminating "Template-Dumping".
 */
public record ResponseBlueprint(
    boolean shouldShowProducts,
    boolean shouldShowRoutine28d,
    boolean shouldShowInciGraph,
    boolean shouldShowComparisonTable,
    boolean shouldShowArButton,
    boolean shouldAskClarifyingQuestions,
    int maxProductCount,
    List<String> thinkingSteps,
    List<String> quickReplyOptions
) {

    public static ResponseBlueprint conversational() {
        return new ResponseBlueprint(
            false,
            false,
            false,
            false,
            false,
            false,
            0,
            List.of("Lắng nghe và thấu cảm cảm xúc khách hàng...", "Tra cứu kiến thức da liễu tổng quan..."),
            List.of("Gợi ý routine cơ bản", "Cách nhận biết loại da", "Hỏi dược sĩ da liễu")
        );
    }

    public static ResponseBlueprint diagnosticTriage(List<String> chips) {
        return new ResponseBlueprint(
            false,
            false,
            false,
            false,
            false,
            true,
            0,
            List.of("Tiếp nhận biểu hiện da lâm sàng sơ bộ...", "Xác định các dấu hiệu cần làm rõ..."),
            chips != null && !chips.isEmpty() ? chips : List.of("Da dầu vùng chữ T", "Da khô bong tróc", "Da nhạy cảm mẩn đỏ")
        );
    }

    public static ResponseBlueprint ingredientGraph(List<String> thinking) {
        return new ResponseBlueprint(
            true,
            false,
            true,
            false,
            false,
            false,
            2,
            thinking != null && !thinking.isEmpty() ? thinking : List.of("Phân tích cơ chế hoạt chất INCI...", "Tra cứu tương tác trên Graphify..."),
            List.of("Xem bảng phân tích INCI", "Hoạt chất thay thế dịu nhẹ hơn", "Thử routine xen kẽ")
        );
    }

    public static ResponseBlueprint productComparison() {
        return new ResponseBlueprint(
            true,
            false,
            false,
            true,
            false,
            false,
            2,
            List.of("Đối chiếu bảng thành phần INCI...", "So sánh hiệu năng lâm sàng và đưa ra nhận định..."),
            List.of("Xem bảng so sánh chi tiết", "Sản phẩm nào lành tính hơn?", "Độ phù hợp nền da của tôi")
        );
    }

    public static ResponseBlueprint virtualTryOn() {
        return new ResponseBlueprint(
            true,
            false,
            false,
            false,
            true,
            false,
            3,
            List.of("Xác định góc sắc tố da ITA và Undertone...", "Đề xuất sắc độ son/phấn chuẩn CIELAB..."),
            List.of("Mở Gương AR 60 FPS", "Tone màu hợp da ngăm", "Son lì không khô môi")
        );
    }

    public static ResponseBlueprint personalizedRoutine() {
        return new ResponseBlueprint(
            true,
            true,
            false,
            false,
            false,
            false,
            4,
            List.of("Khởi tạo thuật toán Skin Cycling 4 đêm...", "Thiết lập lịch trình tái tạo biểu bì 28 ngày..."),
            List.of("Chi tiết đêm tẩy da chết", "Chi tiết đêm Retinoid", "Chi tiết đêm phục hồi B5")
        );
    }

    public static ResponseBlueprint orderAndStore() {
        return new ResponseBlueprint(
            false,
            false,
            false,
            false,
            false,
            false,
            0,
            List.of("Tra cứu thông tin kho vận & chính sách...", "Kiểm toán điều khoản Escrow Sổ cái kép..."),
            List.of("Kiểm tra mã vận đơn", "Chính sách hoàn tiền Escrow", "Hạn sử dụng lô hàng FEFO")
        );
    }
}

