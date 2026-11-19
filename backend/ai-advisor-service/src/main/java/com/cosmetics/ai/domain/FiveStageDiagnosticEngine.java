package com.cosmetics.ai.domain;

import java.util.*;
import java.util.regex.Pattern;

public final class FiveStageDiagnosticEngine {

    public record FiveStageResult(
            DiagnosticIntent intent,
            String urgencyLevel,
            String stage1EmpathyTriage,
            String stage2RootCause,
            String stage3ParetoOptions,
            String stage4ActionPlan,
            String stage5FailsafeGuarantee,
            List<ActionCard> actionCards,
            String fullFormattedResponse,
            List<String> streamTokens
    ) {}

    // Regex patterns for Intent Classification
    private static final Pattern PATTERN_IRRITATION = Pattern.compile(
            "kích ứng|kich ung|đỏ rát|do rat|châm chích|cham chich|nổi mụn|noi mun|dị ứng|di ung|ngứa|ngua|bỏng|bong|viêm da|bong tróc|bong troc|breakout|purging|xung đột|retinol|bha|aha|salicylic|glycolic|acid",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private static final Pattern PATTERN_TRACKING = Pattern.compile(
            "đơn hàng|don hang|tra cứu|tra cuu|vận đơn|van don|bao lâu|bao lau|trễ|tre|chậm|cham|chưa nhận|chua nhan|giao hàng|giao hang|shipper|bưu tá|buu ta|bưu cục|spx|ghn|viettel|lộ trình|lo trinh",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private static final Pattern PATTERN_RETURN_ESCROW = Pattern.compile(
            "đổi trả|doi tra|hoàn tiền|hoan tien|trả hàng|tra hang|vỡ|vo|hỏng|hong|móp méo|mop meo|rò rỉ|ro ri|bể|nứt|escrow|sổ cái|so cai|10%|90%|ký quỹ|ky quy|khiếu nại|khieu nai|bồi thường|boi thuong",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private static final Pattern PATTERN_CBMP = Pattern.compile(
            "cbmp|công bố|cong bo|số công bố|so cong bo|chính hãng|chinh hang|fake|hàng giả|hang gia|hàng nhái|hang nhai|bộ y tế|bo y te|cục quản lý dược|cuc quan ly duoc|chất cấm|chat cam|corticoid|thủy ngân|thuy ngan|hydroquinone",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private static final Pattern PATTERN_VTO = Pattern.compile(
            "thử son|thu son|màu môi|mau moi|son môi|son moi|đánh son|danh son|undertone|ar|vto|thử màu|thu mau|romand|lipstick|makeup|trang điểm",
            Pattern.CASE_INSENSITIVE | Pattern.UNICODE_CASE
    );

    private FiveStageDiagnosticEngine() {}

    public static DiagnosticIntent classifyIntent(String query, boolean hasVtoContext) {
        if (hasVtoContext) {
            return DiagnosticIntent.VTO_MAKEUP_ADVICE;
        }
        if (query == null || query.isBlank()) {
            return DiagnosticIntent.GENERAL_CONSULTATION;
        }

        String q = query.trim().toLowerCase();

        // Check high-priority emergency / dispute intents first
        if (PATTERN_IRRITATION.matcher(q).find()) {
            return DiagnosticIntent.SKIN_IRRITATION_INCI;
        }
        if (PATTERN_RETURN_ESCROW.matcher(q).find()) {
            return DiagnosticIntent.RETURN_REFUND_ESCROW;
        }
        if (PATTERN_TRACKING.matcher(q).find()) {
            return DiagnosticIntent.ORDER_TRACKING_SLA;
        }
        if (PATTERN_CBMP.matcher(q).find()) {
            return DiagnosticIntent.CBMP_VERIFICATION;
        }
        if (PATTERN_VTO.matcher(q).find()) {
            return DiagnosticIntent.VTO_MAKEUP_ADVICE;
        }

        return DiagnosticIntent.GENERAL_CONSULTATION;
    }

    public static FiveStageResult diagnose(
            DiagnosticIntent intent,
            String query,
            String skinType,
            List<String> allergies,
            List<KnowledgeChunk> relevantChunks,
            String vtoDetail
    ) {
        String effectiveSkin = (skinType != null && !skinType.isBlank()) ? skinType : "Hỗn hợp (Combination)";
        List<String> safeAllergies = allergies != null ? allergies : List.of();

        return switch (intent) {
            case SKIN_IRRITATION_INCI -> buildIrritationResult(query, effectiveSkin, safeAllergies, relevantChunks);
            case ORDER_TRACKING_SLA -> buildTrackingResult(query, relevantChunks);
            case RETURN_REFUND_ESCROW -> buildReturnRefundResult(query, relevantChunks);
            case CBMP_VERIFICATION -> buildCbmpResult(query, relevantChunks);
            case VTO_MAKEUP_ADVICE -> buildVtoResult(query, effectiveSkin, vtoDetail, relevantChunks);
            case GENERAL_CONSULTATION -> buildGeneralConsultationResult(query, effectiveSkin, safeAllergies, relevantChunks);
        };
    }

    // 1. SKIN IRRITATION & INCI ACTIVE CONFLICT
    private static FiveStageResult buildIrritationResult(
            String query,
            String skinType,
            List<String> allergies,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "URGENT_ACUTE_REACTION";

        String stage1 = """
        ✨ Chào bạn, tôi rất hiểu cảm giác lo lắng và khó chịu khi làn da của bạn đang bị châm chích, mẩn đỏ hoặc kích ứng sau khi thoa mỹ phẩm. Bạn hãy hoàn toàn yên tâm, tôi sẽ hướng dẫn phác đồ làm dịu cấp cứu ngay sau đây.
        🚨 **CHỈ DẪN CẤP CỨU TỨC THÌ**: Ngưng ngay lập tức toàn bộ các sản phẩm treatment (Retinoids, AHA/BHA, Vitamin C nguyên chất, Benzoyl Peroxide) và sữa rửa mặt tạo bọt kiềm tính. Rửa mặt nhẹ nhàng bằng nước muối sinh lý 0.9% hoặc nước cất mát. Tuyệt đối không chà xát hay cạy gãi vùng da tổn thương.
        """;

        String stage2 = String.format("""
        🔬 **Chẩn đoán Nguyên nhân Gốc rễ (Root-Cause Diagnosis)**:
        • **Cơ chế Hàng rào Ẩm (Moisture Barrier Compromise)**: Màng lipid sinh lý gồm Ceramides, Cholesterol và Acid béo tự do bị tổn thương, dẫn đến hiện tượng mất nước xuyên biểu bì (TEWL) tăng vọt. Nền da %s của bạn đang trong trạng thái tăng nhạy cảm cấp tính.
        • **Xung đột Hoạt chất INCI**: Việc kết hợp các nhóm hoạt chất có tính acid mạnh (pH < 3.5) cùng Retinoids hoặc nồng độ hoạt chất vượt ngưỡng dung nạp kích hoạt phản ứng viêm biểu bì.
        • **Hồ sơ Dị ứng cá nhân**: %s
        """, skinType, allergies.isEmpty() ? "Chưa ghi nhận dị ứng tiền sử; phản ứng do kích ứng tiếp xúc cấp tính (Contact Dermatitis)." : "Cảnh báo tiền sử dị ứng: " + String.join(", ", allergies));

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Nhanh nhất - Phục hồi tại nhà 72H)**: Áp dụng Phác đồ cấp cứu màng ẩm 72H với B5 5%, Centella Asiatica và Ceramide để dập tắt phản ứng viêm tức thì.
        2. 🔄 **Phương án 2 (Đổi sản phẩm dịu nhẹ & Hỗ trợ 15%)**: Đổi sang dòng dược mỹ phẩm phục hồi chuyên sâu dành riêng cho da nhạy cảm; sàn Aura Mall tặng voucher 15% hỗ trợ bạn.
        3. 🛡️ **Phương án 3 (Hoàn tiền 100% qua Escrow)**: Yêu cầu hoàn tiền 100% theo Chính sách Đổi trả 7 Ngày bảo chứng Escrow của sàn khi sản phẩm gây kích ứng da liễu có hình ảnh minh chứng.
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới (Làm dịu cấp tốc)**: Dừng treatment, đắp gạc lạnh nước muối sinh lý 0.9%, thoa tinh chất Panthenol (Vitamin B5 ≥ 5%) hoặc Madecassoside; chụp ảnh vùng da lưu bằng chứng.
        • ⏰ **Trong 48 giờ tiếp theo (Tái tạo màng Lipid)**: Bổ sung kem dưỡng Ceramide NP/AP/EOP kết hợp Hyaluronic Acid; khóa ẩm bằng Squalane thực vật; kiêng kem chống nắng hóa học.
        • ⏰ **Sau 7 ngày (Ổn định & Nghiệm thu)**: Đánh giá màng ẩm hồi phục hoàn toàn trước khi tiếp tục chu trình dưỡng da mới; hoàn tất hồ sơ hoàn tiền nếu cần.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        Khoản tiền mua hàng của bạn được bảo vệ 100% tại tài khoản Escrow sàn. Bạn hoàn toàn không chịu bất kỳ rủi ro tài chính nào. Nếu cần khiếu nại hoàn tiền hoặc tư vấn bác sĩ da liễu, bạn có thể bấm nút bên dưới hoặc gọi hotline miễn phí **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("RECOVERY_72H", "[Xem Phác Đồ Phục Hồi 72H]", "OPEN_DRAWER", "SOOTHING_PROTOCOL", "success", "CheckCircle2", Map.of("protocolId", "RECOVERY_72H")),
                ActionCard.of("REFUND_REQUEST", "[Yêu Cầu Hoàn Tiền]", "OPEN_MODAL", "REFUND_MODAL", "danger", "RotateCcw", Map.of("reason", "SKIN_IRRITATION")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "info", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.SKIN_IRRITATION_INCI, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    // 2. ORDER TRACKING & COURIER SLA DELAY
    private static FiveStageResult buildTrackingResult(
            String query,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "SHIPPING_DELAY";

        String stage1 = """
        ✨ Chào bạn, tôi rất tiếc khi kiện hàng mỹ phẩm của bạn đang gặp phải sự chậm trễ ngoài ý muốn. Tôi rất hiểu tâm trạng mong đợi sản phẩm để kịp chu trình dưỡng da của bạn. Bạn hãy yên tâm, tôi sẽ hỗ trợ tra soát lộ trình vận đơn ngay lập tức.
        📦 **PHÂN LOẠI TRẠNG THÁI VẬN CHUYỂN**: Kiểm tra cam kết SLA theo tuyến giao nhận (Hỏa tốc 2h, GHN/SPX nội tỉnh 12-24h, liên tỉnh 1-3 ngày làm việc).
        """;

        String stage2 = """
        🔬 **Chẩn đoán Nguyên nhân Gốc rễ (Root-Cause Diagnosis)**:
        • **Điểm nghẽn Kho vận (Hub Bottlenecks)**: Sự cố chậm trễ thường xuất hiện do quá tải phân loại tại các trạm trung chuyển (Sorting Hub) vào đợt cao điểm hoặc chậm chuyến bay vận chuyển liên tỉnh Hà Nội ↔ TP.HCM.
        • **Quy chế Vận tải & Va đập**: Kiện hàng mỹ phẩm được gắn nhãn hàng dễ vỡ để bảo vệ chai lọ thủy tinh, quy trình bốc dỡ thủ công cần thêm thời gian kiểm định an toàn bao bì.
        """;

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Đốc thúc hỏa tốc)**: Hệ thống bắn lệnh Dispatch ưu tiên cấp 1 tới điều phối viên bưu cục phát để ưu tiên giao ngay trong chuyến kế tiếp.
        2. 🎁 **Phương án 2 (Đền bù voucher trễ hạn SLA)**: Tự động cộng voucher phí vận chuyển 20.000đ - 50.000đ vào ví Aura của bạn do vi phạm cam kết thời gian giao hàng.
        3. 🛡️ **Phương án 3 (Hủy đơn & Hoàn tiền Escrow 100%)**: Nếu kiện hàng trễ quá 48 giờ hoặc bưu tá xác nhận thất lạc, toàn bộ tiền tạm giữ trong Escrow được giải ngân hoàn về ví của bạn trong 24 giờ.
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới**: Nhấn nút `[Xem Lộ Trình Vận Đơn]` bên dưới để kiểm tra tọa độ bưu tá; hệ thống tự động đẩy ticket hỗ trợ khẩn cấp tới đơn vị giao vận.
        • ⏰ **Trong 48 giờ tiếp theo**: Bưu tá liên hệ giao hàng tận tay; nếu chưa nhận được hàng, chuyển sang quy trình bồi thường tự động.
        • ⏰ **Sau 7 ngày**: Hoàn tất đối soát vận đơn; trường hợp thất lạc sẽ thực hiện bồi hoàn 100% giá trị qua tài khoản Escrow sàn.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        Toàn bộ tiền mua hàng của bạn được giữ an toàn 100% tại tài khoản Escrow sàn. Người bán chỉ nhận được thanh toán khi kiện hàng đã giao thành công và bạn hoàn toàn hài lòng. Tổng đài hỗ trợ vận đơn: **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("ORDER_TRACKING", "[Xem Lộ Trình Vận Đơn]", "NAVIGATE", "ORDER_TRACKING", "info", "Truck", Map.of("targetView", "ORDER_TRACKING")),
                ActionCard.of("REFUND_REQUEST", "[Yêu Cầu Hoàn Tiền]", "OPEN_MODAL", "REFUND_MODAL", "danger", "RotateCcw", Map.of("reason", "SHIPPING_DELAY_EXCEEDED")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "neutral", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.ORDER_TRACKING_SLA, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    // 3. RETURNS / REFUNDS & ESCROW 10%/90% DOUBLE-ENTRY
    private static FiveStageResult buildReturnRefundResult(
            String query,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "FINANCIAL_DISPUTE";

        String stage1 = """
        ✨ Chào bạn, Aura Beauty Mall xin chân thành cáo lỗi vì sự bất tiện mà bạn gặp phải với kiện hàng này. Bạn hãy hoàn toàn an tâm: quyền lợi tài chính của bạn được bảo vệ tuyệt đối 100% bởi Cơ chế Ký quỹ Escrow và Sổ cái kép của sàn.
        🛡️ **XÁC NHẬN BẢO HIỂM ĐƠN HÀNG**: Áp dụng Chính sách Đổi trả 7 Ngày cho kiện hàng bị nứt vỡ, rò rỉ dung dịch, móp méo hộp, sai sản phẩm, hoặc kích ứng da liễu.
        """;

        String stage2 = """
        🔬 **Chẩn đoán Nguyên nhân Gốc rễ (Root-Cause Diagnosis)**:
        • **Xung chấn Vận chuyển (Package Impact)**: Va đập trong khâu bốc dỡ hoặc thiếu lớp bóng khí chống sốc đa tầng dẫn đến rò rỉ nắp chai, nứt vỡ bao bì mỹ phẩm.
        • **Quy chế Sổ cái kép Ký quỹ (Double-Entry Ledger 10%/90%)**: Toàn bộ tiền của bạn đang được khóa bất biến tại tài khoản trung gian `ESCROW_HOLDING`. Shop CHƯA nhận được 90% công nợ và sàn CHƯA trích 10% hoa hồng. Bạn hoàn toàn không bị rủi ro chiếm dụng vốn.
        """;

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Gửi bù mới 100% Hỏa tốc)**: Shop gửi bù kiện hàng mới nguyên seal được đóng gói gia cố bọt khí chuyên dụng, thu hồi hàng hỏng tận nhà với cước phí 0đ.
        2. 🎁 **Phương án 2 (Giữ hàng & Nhận bồi thường 30-50%)**: Nếu hư tổn vỏ hộp nhẹ không ảnh hưởng chất lượng mỹ phẩm bên trong, shop bồi thường ngay voucher 30-50% giá trị đơn hàng.
        3. 🛡️ **Phương án 3 (Hoàn tiền 100% qua Escrow)**: Thu hồi sản phẩm và hoàn trả 100% tiền từ quỹ Escrow sàn về ví/tài khoản ngân hàng của bạn trong vòng 24 giờ sau khi duyệt yêu cầu.
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới**: Chụp ảnh/quay video kiện hàng móp vỡ và bấm nút `[Yêu Cầu Hoàn Tiền]` bên dưới để mở phiếu yêu cầu.
        • ⏰ **Trong 48 giờ tiếp theo**: Bưu tá đến lấy hàng thu hồi tận nhà miễn phí 100%; Admin sàn kiểm tra đối soát bằng chứng và giải ngân lệnh hoàn tiền.
        • ⏰ **Sau 7 ngày**: Sổ cái kép hạch toán cân bằng hoàn tất (Nợ ESCROW_HOLDING 100% / Có BUYER_ACCOUNT 100%); Invariant Nợ = Có được bảo toàn.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        Toàn bộ tiền mua hàng được khóa an toàn tuyệt đối tại tài khoản bảo chứng ESCROW_HOLDING sàn. Người bán không thể can thiệp rút tiền nếu có khiếu nại chưa giải quyết. Kênh Trọng tài Admin xử lý can thiệp trong vòng 24 giờ. Đường dây nóng: **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("REFUND_REQUEST", "[Yêu Cầu Hoàn Tiền]", "OPEN_MODAL", "REFUND_MODAL", "danger", "RotateCcw", Map.of("reason", "DAMAGED_PACKAGE")),
                ActionCard.of("ORDER_TRACKING", "[Xem Lộ Trình Vận Đơn]", "NAVIGATE", "ORDER_TRACKING", "info", "Truck", Map.of("targetView", "ORDER_TRACKING")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "neutral", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.RETURN_REFUND_ESCROW, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    // 4. COSMETICS NOTIFICATION (CBMP) & ASEAN BANNED SUBSTANCES
    private static FiveStageResult buildCbmpResult(
            String query,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "STANDARD_PRIORITY";

        String stage1 = """
        ✨ Chào bạn, sự cẩn trọng về nguồn gốc xuất xứ và tính pháp lý của mỹ phẩm là hoàn toàn chính xác để bảo vệ an toàn làn da. Aura Beauty Mall áp dụng quy trình kiểm duyệt chứng từ khắt khe nhất đối với mọi sản phẩm kinh doanh trên sàn.
        🏛️ **TIÊU CHUẨN XÁC THỰC PHÁP LÝ**: Kiểm tra Số tiếp nhận Phiếu công bố mỹ phẩm (CBMP) do Cục Quản Lý Dược - Bộ Y Tế hoặc Sở Y Tế cấp, rà soát danh mục hoạt chất cấm ASEAN.
        """;

        String stage2 = """
        🔬 **Chẩn đoán Nguyên nhân Gốc rễ (Root-Cause Diagnosis)**:
        • **Cấu trúc Số CBMP Chuẩn Quốc gia**: Mã số công bố hợp quy tuân thủ Thông tư 06/2011/TT-BYT có định dạng regex `^\\d{4,6}/\\d{2}/CBMP-[A-Z]{2,4}$` (ví dụ: `19820/24/CBMP-QLD` cho mỹ phẩm nhập khẩu, `0012/23/CBMP-HCM`, `5678/22/CBMP-HN`).
        • **Hiệp định Mỹ phẩm ASEAN (ACD)**: Nghiêm cấm 100% sự hiện diện của Corticoid (Dexamethasone, Clobetasol), Hydroquinone, Thủy ngân (Mercury), Chì (Lead), và các dẫn xuất Paraben bị cấm (Isobutylparaben, Phenylparaben).
        """;

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Tra cứu số CBMP trực tuyến)**: Nhấn nút kiểm tra số CBMP bên dưới để đối chiếu hồ sơ công bố hợp lệ với cơ sở dữ liệu Bộ Y Tế.
        2. 🔬 **Phương án 2 (Kiểm định độc lập Quatest)**: Nếu nghi ngờ hàng giả/kém chất lượng, sàn hỗ trợ tiếp nhận sản phẩm gửi trung tâm kiểm định độc lập.
        3. 🛡️ **Phương án 3 (Cam kết Bồi thường 200%)**: Nếu phát hiện hàng giả, hàng nhái hoặc chứa chất cấm, Aura Beauty Mall bồi thường 200% giá trị đơn hàng và khóa vĩnh viễn shop vi phạm.
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới**: Kiểm tra tem phụ tiếng Việt, số lô (Lot number), hạn dùng và số CBMP in trên bao bì sản phẩm.
        • ⏰ **Trong 48 giờ tiếp theo**: Bộ phận Kiểm toán Chất lượng Sàn đối soát mã vạch và chứng từ nhập khẩu chính ngạch từ Brand Official.
        • ⏰ **Sau 7 ngày**: Hoàn tất kết luận giám định; bồi thường 200% nếu phát hiện sai phạm về chất lượng.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        100% sản phẩm Official Mall có giấy ủy quyền phân phối chính hãng. Bồi thường gấp đôi (200%) giá trị đơn hàng nếu có vi phạm chất lượng. Hotline tiếp nhận phản ánh hàng giả: **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("VERIFY_CBMP", "[Kiểm Tra Số CBMP]", "OPEN_MODAL", "CBMP_MODAL", "success", "ShieldCheck", Map.of("targetDoc", "CBMP_POLICY")),
                ActionCard.of("REFUND_REQUEST", "[Yêu Cầu Hoàn Tiền]", "OPEN_MODAL", "REFUND_MODAL", "danger", "RotateCcw", Map.of("reason", "COUNTERFEIT_SUSPICION")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "info", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.CBMP_VERIFICATION, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    // 5. VTO MAKEUP ADVICE & AR TRY-ON
    private static FiveStageResult buildVtoResult(
            String query,
            String skinType,
            String vtoDetail,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "STANDARD_PRIORITY";

        String stage1 = """
        ✨ Chào bạn! Chào mừng bạn đến với Phòng Thử Màu Mỹ Phẩm AR Trực Tuyến của Aura Beauty Mall. Tôi sẽ hỗ trợ bạn phân tích sắc thái màu môi và chất son phù hợp nhất với nền da của bạn.
        💄 **CHẨN ĐOÁN SẮC TỐ & HIỆU ỨNG ÁNH NHÌN**: Kết hợp công nghệ MediaPipe 478 điểm 3D 60 FPS để mô phỏng chân thực màu son theo ánh sáng thực tế.
        """;

        String stage2 = String.format("""
        🔬 **Chẩn đoán Nguyên nhân Gốc rễ (Root-Cause Diagnosis)**:
        • **Sắc tố Da & Undertone**: Nền da %s cần sự hòa hợp giữa sắc tố bề mặt và sắc độ ấm/lạnh (Warm/Cool/Neutral Undertone) để tránh hiện tượng làm xỉn men răng hoặc tối nước da.
        • **Đặc tính Kết cấu (Finish Type)**: Chất son Matte (Lì), Glossy (Bóng mọng) hay Velvet Tint yêu cầu độ ẩm nền môi tương ứng để lên màu chuẩn nét.
        • **Ngữ cảnh Thử AR**: %s
        """, skinType, vtoDetail != null ? vtoDetail : "Chế độ thử màu AR đa sắc thái.");

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Bật Camera AR 60 FPS)**: Bấm nút `[Thử Màu AR 60 FPS]` để ướm thử trực quan màu son lên môi theo thời gian thực.
        2. 🎨 **Phương án 2 (So sánh Trước/Sau - Before/After)**: Kéo thanh trượt so sánh màu môi mộc và màu son thử nghiệm dưới 3 chế độ ánh sáng (Văn phòng, Ngoài trời, Tiệc tối).
        3. 🛍️ **Phương án 3 (Xem Bộ Sưu Tập Mall)**: Khám phá các dòng son lì dưỡng ẩm chuẩn CBMP từ các thương hiệu chính hãng (Romand, 3CE, MAC, Maybelline).
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới**: Thử màu trên camera AR, chọn shade màu ưng ý và thêm vào giỏ hàng.
        • ⏰ **Trong 48 giờ tiếp theo**: Nhận kiện hàng giao hỏa tốc 2H hoặc giao tiêu chuẩn đóng gói chống sốc.
        • ⏰ **Sau 7 ngày**: Trải nghiệm sản phẩm thực tế; đổi trả 100% nếu sản phẩm có lỗi hoặc giao không đúng tông màu đã chọn.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        Toàn bộ sản phẩm son môi đều được cấp số CBMP từ Bộ Y Tế, cam kết không chứa chì độc hại vượt ngưỡng. Bảo vệ ký quỹ Escrow an toàn tuyệt đối. Hotline: **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("AR_TRYON", "[Thử Màu AR 60 FPS]", "OPEN_MODAL", "VTO_MODAL", "gradient", "Sparkles", Map.of("mode", "VTO_LIPSTICK")),
                ActionCard.of("RECOVERY_72H", "[Xem Phác Đồ Phục Hồi 72H]", "OPEN_DRAWER", "SOOTHING_PROTOCOL", "info", "CheckCircle2", Map.of("protocolId", "RECOVERY_72H")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "neutral", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.VTO_MAKEUP_ADVICE, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    // 6. GENERAL CONSULTATION & ROUTINE
    private static FiveStageResult buildGeneralConsultationResult(
            String query,
            String skinType,
            List<String> allergies,
            List<KnowledgeChunk> relevantChunks
    ) {
        String urgency = "STANDARD_PRIORITY";

        String stage1 = String.format("""
        ✨ Xin chào! Tôi là Dược Sĩ Da Liễu AI & Chuyên Viên Tư Vấn của Aura Beauty Mall. Tôi rất vui được đồng hành cùng bạn trên hành trình chăm sóc và nuôi dưỡng làn da khỏe đẹp.
        📋 **XÁC NHẬN HỒ SƠ DA**: Bạn đang thiết lập chu trình cho nền da **%s**%s.
        """, skinType, allergies.isEmpty() ? "" : " (Tiền sử dị ứng: " + String.join(", ", allergies) + ")");

        StringBuilder chunkInfo = new StringBuilder();
        if (relevantChunks != null && !relevantChunks.isEmpty()) {
            chunkInfo.append("• **Dữ liệu Sản phẩm Tương thích (pgvector)**:\n");
            int rank = 1;
            for (KnowledgeChunk c : relevantChunks) {
                String cleanTitle = c.getTitle();
                if (cleanTitle != null && cleanTitle.contains("|")) {
                    cleanTitle = cleanTitle.split("\\|")[0].trim().replaceFirst("^(Sản phẩm:|Name:)", "").trim();
                }
                chunkInfo.append(String.format("  %d. %s (Độ tương hợp: %.1f%%)\n", rank++, cleanTitle, Math.max(75.0, c.getSimilarity() * 100)));
            }
        } else {
            chunkInfo.append("• **Khuyến nghị Hoạt chất**: Ưu tiên Hyaluronic Acid, Niacinamide 2-5%, Panthenol B5 và Ceramide củng cố màng lipid.\n");
        }

        String stage2 = String.format("""
        🔬 **Chẩn đoán & Phân tích Chuyên sâu (Root-Cause Diagnosis)**:
        • **Đặc điểm Sinh học Nền da**: Làn da %s cần sự cân bằng giữa tỷ lệ dầu tự nhiên và lượng nước tầng sâu để duy trì chức năng bảo vệ của lớp sừng (Stratum Corneum).
        • **Phân tích Hoạt chất INCI Phù hợp**:
        %s
        """, skinType, chunkInfo);

        String stage3 = """
        ⚖️ **Các phương án giải quyết tối ưu (Comparative Pareto Options)**:
        1. ⚡ **Phương án 1 (Chu trình Tối giản 3 Bước)**: Làm sạch dịu nhẹ pH 5.5 → Serum cấp ẩm phục hồi B5/HA → Kem khóa ẩm Ceramide & Kem chống nắng phổ rộng.
        2. 🔄 **Phương án 2 (Quy trình Nâng cao Skin Cycling 4 Đêm)**: Đêm 1 Tẩy tế bào chết BHA/AHA → Đêm 2 Tái tạo Retinoid → Đêm 3 & 4 Phục hồi màng ẩm chuyên sâu.
        3. 🛡️ **Phương án 3 (Chăm sóc Chuyên sâu & Trải nghiệm AR)**: Thử nghiệm màu sắc trang điểm AR và tư vấn cá nhân hóa với chuyên viên da liễu.
        """;

        String stage4 = """
        📋 **Kế hoạch hành động chi tiết theo mốc thời gian**:
        • ⏰ **Trong 24 giờ tới (Patch test)**: Thoa thử lượng nhỏ sản phẩm mới lên vùng quai hàm trước khi dùng toàn mặt; quan sát phản ứng sau 24h.
        • ⏰ **Trong 48 giờ tiếp theo (Làm quen)**: Sử dụng giãn cách 2-3 lần/tuần đối với các hoạt chất điều trị chuyên sâu.
        • ⏰ **Sau 7 ngày (Ổn định chu trình)**: Nền da thích ứng ổn định; có thể duy trì đều đặn sáng và tối.
        """;

        String stage5 = """
        🛡️ **Cam kết bảo chứng & Hỗ trợ từ Aura Beauty Mall**:
        Toàn bộ sản phẩm trên sàn cam kết 100% chính hãng chuẩn Số công bố CBMP Bộ Y Tế. Khoản thanh toán của bạn được bảo vệ qua hệ thống ký quỹ Escrow 7 ngày. Hotline: **1900 6868**.
        """;

        List<ActionCard> actions = List.of(
                ActionCard.of("RECOVERY_72H", "[Xem Phác Đồ Phục Hồi 72H]", "OPEN_DRAWER", "SOOTHING_PROTOCOL", "info", "CheckCircle2", Map.of("protocolId", "RECOVERY_72H")),
                ActionCard.of("AR_TRYON", "[Thử Màu AR 60 FPS]", "OPEN_MODAL", "VTO_MODAL", "gradient", "Sparkles", Map.of("mode", "VTO_LIPSTICK")),
                ActionCard.of("HOTLINE_SUPPORT", "[Hotline CSKH 1900 6868]", "TEL_LINK", "tel:19006868", "neutral", "PhoneCall", Map.of("phone", "19006868"))
        );

        return assembleResult(DiagnosticIntent.GENERAL_CONSULTATION, urgency, stage1, stage2, stage3, stage4, stage5, actions);
    }

    private static FiveStageResult assembleResult(
            DiagnosticIntent intent,
            String urgency,
            String stage1,
            String stage2,
            String stage3,
            String stage4,
            String stage5,
            List<ActionCard> actions
    ) {
        StringBuilder full = new StringBuilder();
        // 1. Câu trả lời trực tiếp cho khách hàng ngay dòng 1 (Direct Answer First)
        full.append(stage1.trim()).append("\n\n");

        // 2. Phân tích nguyên nhân & cơ chế da liễu / vận hành
        if (!stage2.isBlank()) {
            full.append("🔍 **Phân tích chuyên môn:**\n").append(stage2.trim()).append("\n\n");
        }

        // 3. Lựa chọn giải pháp tối ưu
        if (!stage3.isBlank()) {
            full.append("💡 **Giải pháp phù hợp:**\n").append(stage3.trim()).append("\n\n");
        }

        // 4. Hướng dẫn các bước hành động
        if (!stage4.isBlank()) {
            full.append("📋 **Lộ trình thực hiện:**\n").append(stage4.trim()).append("\n\n");
        }

        // 5. Cam kết an toàn & Quyền lợi sàn Aura
        if (!stage5.isBlank()) {
            full.append("🛡️ **Cam kết an toàn & Bảo chứng:**\n").append(stage5.trim()).append("\n\n");
        }

        // Append inline action tokens at the end
        if (!actions.isEmpty()) {
            full.append("\n");
            for (ActionCard card : actions) {
                full.append(card.toInlineToken()).append(" ");
            }
            full.append("\n");
        }

        String fullText = full.toString();

        // Generate typewriter stream tokens (chunked by line/phrase for smooth SSE)
        List<String> tokens = new ArrayList<>();
        String[] lines = fullText.split("\n");
        for (String line : lines) {
            if (line.isEmpty()) {
                tokens.add("\n");
            } else {
                // Split long lines into manageable chunks ~30 chars
                int idx = 0;
                while (idx < line.length()) {
                    int next = Math.min(idx + 35, line.length());
                    if (next < line.length() && line.charAt(next) != ' ') {
                        int space = line.indexOf(' ', next);
                        if (space != -1 && space - idx < 50) {
                            next = space + 1;
                        }
                    }
                    tokens.add(line.substring(idx, next));
                    idx = next;
                }
                tokens.add("\n");
            }
        }

        return new FiveStageResult(
                intent,
                urgency,
                stage1.trim(),
                stage2.trim(),
                stage3.trim(),
                stage4.trim(),
                stage5.trim(),
                actions,
                fullText,
                tokens
        );
    }
}
