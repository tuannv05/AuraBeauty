package com.cosmetics.ai.domain;

public enum DiagnosticIntent {
    SKIN_IRRITATION_INCI("Kích ứng da & Xung đột hoạt chất INCI"),
    ORDER_TRACKING_SLA("Tra cứu lộ trình & Trễ hạn vận chuyển SLA"),
    RETURN_REFUND_ESCROW("Yêu cầu Đổi trả & Ký quỹ Escrow 10%/90%"),
    CBMP_VERIFICATION("Xác thực Số Công Bố Mỹ Phẩm (CBMP) Bộ Y Tế"),
    VTO_MAKEUP_ADVICE("Tư vấn Trang điểm AR & Thử son VTO"),
    GENERAL_CONSULTATION("Tư vấn Da liễu & Chăm sóc da toàn diện");

    private final String description;

    DiagnosticIntent(String description) {
        this.description = description;
    }

    public String getDescription() {
        return description;
    }
}
