package com.cosmetics.ai.domain;

import java.nio.charset.StandardCharsets;
import java.util.Collections;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public final class AuraPolicyKnowledge {

    public record PolicyChunk(
            UUID id,
            String policyKey,
            String category,
            String title,
            String content,
            String metadataJson
    ) {}

    public static final String KEY_ESCROW_DOUBLE_ENTRY = "POLICY:ESCROW_DOUBLE_ENTRY";
    public static final String KEY_RETURN_REFUND_7DAYS = "POLICY:RETURN_REFUND_7DAYS";
    public static final String KEY_CBMP_AUTHENTIC_ASEAN_SAFETY = "POLICY:CBMP_AUTHENTIC_ASEAN_SAFETY";
    public static final String KEY_SHIPPING_SLA_IMPACT = "POLICY:SHIPPING_SLA_IMPACT";
    public static final String KEY_SKIN_RECOVERY_72H = "POLICY:SKIN_RECOVERY_72H";

    private static final List<PolicyChunk> ALL_CHUNKS = List.of(
            // 1. Escrow 10%/90% double-entry rules & buyer protection
            new PolicyChunk(
                    UUID.nameUUIDFromBytes(KEY_ESCROW_DOUBLE_ENTRY.getBytes(StandardCharsets.UTF_8)),
                    KEY_ESCROW_DOUBLE_ENTRY,
                    "FINANCE_ESCROW",
                    "Quy chế Bảo vệ Người mua Ký quỹ Escrow & Sổ cái kép 10%/90%",
                    """
                    CHÍNH SÁCH BẢO VỆ NGƯỜI MUA & KÝ QUỸ ESCROW SỔ CÁI KÉP (DOUBLE-ENTRY LEDGER 10%/90%):
                    1. Cơ chế Ký quỹ Escrow: Toàn bộ 100% tiền thanh toán của Người mua (Buyer) được nạp vào tài khoản trung gian ký quỹ ESCROW_HOLDING ngay khi đặt hàng thành công (Bút toán: Nợ BUYER_ACCOUNT / Có ESCROW_HOLDING).
                    2. Khóa đóng băng tiền: Khoản tiền được khóa bất biến tại tài khoản ESCROW_HOLDING trong suốt thời gian giao hàng và kéo dài đến hết 7 ngày nghiệm thu đổi trả kể từ thời điểm đơn hàng giao thành công (DELIVERED). Người bán (Seller) hoàn toàn chưa nhận được tiền trong giai đoạn này và không thể can thiệp rút tiền sớm.
                    3. Quyết toán tự động sau 7 ngày: Khi đơn hàng giao thành công và sau 7 ngày Người mua không có khiếu nại, hệ thống Sổ cái kép tự động thực hiện bút toán giải tỏa ký quỹ:
                       - Trích 10% phí hoa hồng sàn vào tài khoản doanh thu sàn: PLATFORM_REVENUE (Có: PLATFORM_REVENUE 10%).
                       - Chuyển 90% doanh thu thuần vào công nợ ví của Shop: SELLER_PAYABLE (Có: SELLER_PAYABLE 90%).
                       - Giải tỏa toàn bộ tài khoản ký quỹ: ESCROW_HOLDING (Nợ: ESCROW_HOLDING 100%).
                    4. Xử lý Trả hàng / Hoàn tiền: Khi khiếu nại hoàn tiền được chấp thuận, 100% số tiền được hoàn trả nguyên vẹn từ ESCROW_HOLDING về BUYER_ACCOUNT (Nợ: ESCROW_HOLDING 100% / Có: BUYER_ACCOUNT 100%). Sàn không thu 10% hoa hồng và Người bán không nhận 90% công nợ.
                    5. Quy tắc Bất biến Kế toán (Double-Entry Invariant): Tổng giá trị Nợ (Debit) luôn bằng Tổng giá trị Có (Credit) tuyệt đối trong mọi giao dịch phát sinh.
                    """,
                    "{\"category\":\"FINANCE_ESCROW\",\"intent\":\"RETURN_REFUND_ESCROW\",\"tags\":[\"escrow\",\"so_cai_kep\",\"10%\",\"90%\",\"hoan_tien\",\"bao_ve_buyer\"]}"
            ),

            // 2. 7-day return/refund policy (unopened or dermatological irritation with proof)
            new PolicyChunk(
                    UUID.nameUUIDFromBytes(KEY_RETURN_REFUND_7DAYS.getBytes(StandardCharsets.UTF_8)),
                    KEY_RETURN_REFUND_7DAYS,
                    "RETURN_REFUND",
                    "Chính sách Đổi trả 7 Ngày & Hoàn tiền Kích ứng Da Liễu",
                    """
                    CHÍNH SÁCH ĐỔI TRẢ & HOÀN TIỀN TRONG VÒNG 7 NGÀY AURA BEAUTY MALL:
                    1. Quyền lợi Đổi trả / Hoàn tiền 100%: Người mua có quyền yêu cầu đổi mới sản phẩm hoặc hoàn tiền 100% trong vòng 7 ngày kể từ ngày nhận hàng thành công cho 2 nhóm trường hợp:
                       - Trường hợp 1: Sản phẩm còn nguyên bao bì, chưa mở seal niêm phong; hoặc kiện hàng bị móp méo, nứt vỡ trong vận chuyển, giao sai phân loại SKU, cận hạn sử dụng (< 6 tháng).
                       - Trường hợp 2: Kích ứng da liễu khi sử dụng. Áp dụng ngay cả khi sản phẩm ĐÃ MỞ NẮP và sử dụng một phần. Khách hàng chỉ cần cung cấp hình ảnh hoặc video minh chứng vùng da bị mẩn đỏ, châm chích, nóng rát hoặc xác nhận của cơ sở y tế/bác sĩ da liễu.
                    2. Miễn phí thu hồi 100%: Đơn vị vận chuyển liên kết của sàn đến lấy hàng tận nhà người mua hoàn toàn miễn cước thu hồi.
                    3. Tốc độ giải ngân hoàn tiền: Ngay khi yêu cầu trả hàng được phê duyệt hoặc kiện hàng hoàn về kho, hệ thống giải tỏa Escrow hoàn tiền về ví/tài khoản ngân hàng của khách trong vòng 24 giờ.
                    4. Kênh Trọng tài Admin: Nếu có tranh chấp từ phía Người bán, Người mua có quyền khiếu nại lên Quản trị viên sàn để được can thiệp xử lý bồi hoàn trong vòng 24 giờ.
                    """,
                    "{\"category\":\"RETURN_REFUND\",\"intent\":\"RETURN_REFUND_ESCROW\",\"tags\":[\"doi_tra_7_ngay\",\"hoan_tien\",\"kich_ung_da\",\"mien_phi_thu_hoi\"]}"
            ),

            // 3. CBMP cosmetics notification verification & ASEAN banned ingredients
            new PolicyChunk(
                    UUID.nameUUIDFromBytes(KEY_CBMP_AUTHENTIC_ASEAN_SAFETY.getBytes(StandardCharsets.UTF_8)),
                    KEY_CBMP_AUTHENTIC_ASEAN_SAFETY,
                    "COSMETIC_SAFETY",
                    "Xác thực Số Công Bố Mỹ Phẩm (CBMP) Bộ Y Tế & Danh mục Hoạt chất Cấm ASEAN",
                    """
                    QUY CHUẨN XÁC THỰC SỐ CÔNG BỐ MỸ PHẨM (CBMP) & DANH MỤC CHẤT CẤM ASEAN:
                    1. Quy định Pháp lý Bắt buộc: Mọi sản phẩm mỹ phẩm kinh doanh trên Aura Beauty Mall bắt buộc phải có Số tiếp nhận Phiếu công bố sản phẩm mỹ phẩm (CBMP) hợp quy theo Thông tư 06/2011/TT-BYT do Cục Quản Lý Dược (QLD) - Bộ Y Tế hoặc Sở Y Tế các tỉnh/thành phố cấp.
                    2. Cấu trúc Định dạng Số CBMP Chuẩn: Biểu thức chính quy ^\\d{4,6}/\\d{2}/CBMP-[A-Z]{2,4}$.
                       - Ví dụ hợp lệ: 19820/24/CBMP-QLD (Mỹ phẩm nhập khẩu được Cục Quản Lý Dược cấp năm 2024), 0012/23/CBMP-HCM (Sở Y Tế TP.HCM), 5678/22/CBMP-HN (Sở Y Tế Hà Nội).
                    3. Cam kết Hàng Chính Hãng & Bồi thường 200%: Toàn bộ gian hàng Mall cam kết 100% hàng chính hãng. Nếu phát hiện và chứng minh sản phẩm là hàng giả/hàng nhái, Aura Beauty Mall bồi thường 200% giá trị đơn hàng (100% hoàn tiền + 100% bồi thường danh dự) và khóa vĩnh viễn gian hàng vi phạm.
                    4. Tuân thủ Hiệp định Mỹ phẩm ASEAN (ACD): Cấm tuyệt đối 100% các hoạt chất nguy hại trong danh mục Phụ lục Hiệp định Mỹ phẩm ASEAN: Corticoid (Dexamethasone, Clobetasol, Betamethasone), Hydroquinone, Thủy ngân (Mercury), Chì (Lead), Arsenic, và các paraben bị cấm (Isobutylparaben, Phenylparaben). Sản phẩm vi phạm bị đình chỉ lưu hành ngay lập tức.
                    """,
                    "{\"category\":\"COSMETIC_SAFETY\",\"intent\":\"CBMP_VERIFICATION\",\"tags\":[\"cbmp\",\"so_cong_bo\",\"hang_chinh_hang\",\"den_bu_200%\",\"asean_cosmetic_directive\",\"chat_cam\"]}"
            ),

            // 4. Shipping SLAs (Hỏa tốc 2h, nội vùng 12-24h, liên tỉnh 1-3d) and package impact handling
            new PolicyChunk(
                    UUID.nameUUIDFromBytes(KEY_SHIPPING_SLA_IMPACT.getBytes(StandardCharsets.UTF_8)),
                    KEY_SHIPPING_SLA_IMPACT,
                    "LOGISTICS_SHIPPING",
                    "Cam kết Thời Gian Vận Chuyển (SLA) & Xử lý Kiện hàng Móp vỡ",
                    """
                    CAM KẾT THỜI GIAN VẬN CHUYỂN (SLA) & QUY CHUẨN XỬ LÝ KIỆN HÀNG VA ĐẬP:
                    1. Cam kết SLA theo Tuyến giao nhận:
                       - Tuyến Hỏa Tốc (Aura Express): Cam kết giao trong vòng 2 giờ kể từ khi Shop bàn giao bưu kiện cho tài xế (áp dụng nội thành Hà Nội và TP. Hồ Chí Minh).
                       - Tuyến Giao Nhanh (SPX Express, Giao Hàng Nhanh - GHN, Viettel Post):
                         + Tuyến nội tỉnh / nội vùng: Cam kết giao trong 12 - 24 giờ.
                         + Tuyến liên tỉnh (Hà Nội <-> TP.HCM, Đà Nẵng): Cam kết giao trong 1 - 3 ngày làm việc (tối đa 72 giờ).
                         + Tuyến huyện xã vùng sâu / hải đảo: 3 - 5 ngày làm việc.
                    2. Phân loại và Xử lý Trễ hạn SLA (Delay Triage):
                       - Trễ Tier 1 (12 - 24 giờ so với hẹn): Bắn lệnh ưu tiên Dispatch cấp tốc tới tài xế điều phối trung chuyển.
                       - Trễ Tier 2 (> 48 giờ hoặc bưu kiện kẹt quá 36 giờ tại 1 Hub trung chuyển): Tự động tặng voucher bồi thường cước ship 20.000đ - 50.000đ, mở kênh liên hệ trực tiếp đơn vị vận chuyển.
                       - Thất lạc (Lost in transit - Không có quét mã mới sau 5 ngày làm việc): Tuyên bố thất lạc kiện hàng; kích hoạt giải tỏa 100% tiền Escrow hoàn về tài khoản khách hàng hoặc gửi bù kiện mới miễn phí 100%.
                    3. Quy chuẩn Xử lý Khiếm khuyết Kiện hàng do Va đập (Package Impact):
                       - Khi chai lọ thủy tinh mỹ phẩm bị nứt vỡ, móp méo hộp gây rò rỉ dung dịch: Khách hàng có quyền từ chối nhận hàng (đối với COD) hoặc chụp ảnh/quay video khi bóc hộp gửi khiếu nại trong 7 ngày để được hoàn tiền 100% qua Escrow hoặc nhận kiện hàng mới miễn phí.
                    """,
                    "{\"category\":\"LOGISTICS_SHIPPING\",\"intent\":\"ORDER_TRACKING_SLA\",\"tags\":[\"shipping_sla\",\"hoa_toc_2h\",\"tre_han\",\"kien_hang_vo\",\"package_impact\"]}"
            ),

            // 5. 72H Barrier Soothing & Recovery Protocol (0-24h B5/Centella, 24-48h Ceramide, 48-72h Squalane)
            new PolicyChunk(
                    UUID.nameUUIDFromBytes(KEY_SKIN_RECOVERY_72H.getBytes(StandardCharsets.UTF_8)),
                    KEY_SKIN_RECOVERY_72H,
                    "DERMATOLOGY_PROTOCOL",
                    "Phác đồ Cấp cứu & Phục hồi Hàng rào Ẩm Da Liễu 72 Giờ",
                    """
                    PHÁC ĐỒ CẤP CỨU & PHỤC HỒI HÀNG RÀO ẨM DA LIỄU 72 GIỜ (72H BARRIER PROTOCOL):
                    1. Cơ chế Sinh học & Tổn thương Màng Lipid (TEWL):
                       Hàng rào bảo vệ da (Skin Moisture Barrier) cấu tạo từ các tế bào sừng gắn kết bởi màng lipid sinh lý (tỷ lệ vàng Ceramides : Cholesterol : Free Fatty Acids). Việc kết hợp sai hoạt chất acid mạnh (AHA/BHA), Retinoids hoặc nồng độ vượt ngưỡng dung nạp sẽ phá vỡ màng lipid, làm tăng mất nước xuyên biểu bì (TEWL), gây đỏ rát, châm chích và viêm da tiếp xúc.
                    2. Quy trình Cấp cứu 3 Giai đoạn chuẩn Y khoa (72 Giờ):
                       - Giai đoạn 1 (0h - 24h: Làm dịu cấp tốc & Hạ nhiệt màng biểu bì):
                         + Ngưng ngay lập tức toàn bộ hoạt chất treatment mạnh (Retinol, Tretinoin, AHA, BHA, Pure Vitamin C, Benzoyl Peroxide), ngưng sữa rửa mặt tạo bọt kiềm tính.
                         + Rửa mặt nhẹ nhàng bằng nước muối sinh lý 0.9% hoặc nước cất mát.
                         + Đắp gạc lạnh hoặc xịt khoáng làm dịu chứa khoáng vi lượng.
                         + Thoa lớp mỏng tinh chất làm dịu nồng độ cao: Panthenol (Vitamin B5 ≥ 5%), Madecassoside, Rau má Centella Asiatica để ức chế phản ứng viêm cấp.
                       - Giai đoạn 2 (24h - 48h: Tái thiết lập màng Lipid sinh lý):
                         + Bổ sung kem dưỡng ẩm chứa phức hợp 3 loại Ceramides thiết yếu (Ceramide NP, AP, EOP) kết hợp Hyaluronic Acid đa phân tử để bù ẩm tầng sâu.
                         + Khóa ẩm bề mặt bằng dầu dưỡng Squalane thực vật (Comedogenic Rating = 0) tạo lớp màng nhân tạo ngăn chặn thoát nước TEWL.
                         + Che chắn vật lý, hạn chế tối đa tiếp xúc ánh nắng mặt trời; không dùng kem chống nắng hóa học dễ gây châm chích.
                       - Giai đoạn 3 (48h - 72h: Củng cố hàng rào & Ổn định nền da):
                         + Đánh giá mức độ hồi phục (giảm đỏ rát, da ngậm nước trở lại).
                         + Duy trì chu trình tối giản: Làm sạch dịu nhẹ (pH 5.5) -> Cấp ẩm B5/HA -> Khóa ẩm Ceramide/Squalane.
                         + Kiêng toàn bộ hoạt chất acid và treatment trong tối thiểu 7 - 14 ngày tiếp theo cho đến khi nền da phục hồi hoàn toàn.
                    3. Cảnh báo Y tế Khẩn cấp (Red Flags):
                       Đến ngay bệnh viện hoặc cơ sở y tế chuyên khoa da liễu nếu có dấu hiệu phù nề mạch quanh mắt/môi (angioedema), phồng rộp mụn nước diện rộng hoặc cảm giác bỏng rát dữ dội.
                    """,
                    "{\"category\":\"DERMATOLOGY_PROTOCOL\",\"intent\":\"SKIN_IRRITATION_INCI\",\"tags\":[\"phac_do_72h\",\"b5\",\"centella\",\"ceramide\",\"squalane\",\"phuc_hoi_mang_am\",\"tewl\"]}"
            )
    );

    private AuraPolicyKnowledge() {}

    public static List<PolicyChunk> getAllChunks() {
        return Collections.unmodifiableList(ALL_CHUNKS);
    }

    public static Optional<PolicyChunk> findByKey(String policyKey) {
        if (policyKey == null) return Optional.empty();
        return ALL_CHUNKS.stream()
                .filter(chunk -> policyKey.equalsIgnoreCase(chunk.policyKey()))
                .findFirst();
    }

    public static List<PolicyChunk> findByCategory(String category) {
        if (category == null) return List.of();
        return ALL_CHUNKS.stream()
                .filter(chunk -> category.equalsIgnoreCase(chunk.category()))
                .toList();
    }
}
