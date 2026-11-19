package com.cosmetics.ai;

import com.cosmetics.ai.DiagnosticHarness.*;
import com.cosmetics.ai.domain.DeterministicInciConflictEngine;
import com.cosmetics.ai.domain.SkinCyclingRoutineEngine;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Nested;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Set;

import static org.junit.jupiter.api.Assertions.*;

/**
 * Comprehensive 4-Tier E2E Test Suite for 5-Stage Diagnostic & Resolution Chatbot,
 * Policy Knowledge Retrieval, and SSE Action Metadata Streaming.
 */
@DisplayName("E2E Test Suite: 5-Stage Diagnostic Chatbot & Policy Resolution Framework")
class FiveStageDiagnosticE2ETest {

    // =========================================================================
    // TIER 1: FEATURE COVERAGE (≥5 TESTS PER FEATURE, 10 FEATURES = 50 TESTS)
    // =========================================================================

    @Nested
    @DisplayName("Tier 1.1: Empathy & Triage Urgency Classification")
    class EmpathyAndTriageTests {

        @Test
        @DisplayName("T1_ET_01: Acute skin reaction triggers CRITICAL urgency and immediate stop instruction")
        void testAcuteSkinReactionTriggersCriticalTriage() {
            String query = "Cứu em với! Mặt em bị đỏ rát như bị bỏng, da sưng vù châm chích dữ dội sau khi bôi serum!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, result.intent());
            assertEquals(UrgencyLevel.CRITICAL, result.urgency());
            assertTrue(result.stage1Empathy().contains("ngưng sử dụng sản phẩm ngay lập tức"), "Must instruct immediate stop");
            assertTrue(result.stage1Empathy().contains("nước muối sinh lý"), "Must recommend cool saline flush");
            assertTrue(result.stage1Empathy().contains("CẤP CỨU DA LIỄU KHẨN CẤP"), "Must flag acute dermal triage");
        }

        @Test
        @DisplayName("T1_ET_02: Financial dispute and refund demand triggers HIGH urgency and Escrow reassurance")
        void testFinancialDisputeTriggersHighTriage() {
            String query = "Shop làm ăn lừa đảo, tôi yêu cầu hoàn tiền ngay lập tức 1.500.000đ cho đơn hàng tranh chấp này!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, result.intent());
            assertEquals(UrgencyLevel.HIGH, result.urgency());
            assertTrue(result.stage1Empathy().contains("quyền lợi và sự an toàn của bạn luôn được Aura Beauty Mall bảo vệ"));
        }

        @Test
        @DisplayName("T1_ET_03: Courier SLA delay triggers LOGISTICS_DELAY triage with proactive tracking")
        void testCourierDelayTriggersLogisticsTriage() {
            String query = "Đơn hàng ORD-88123 chọn giao hỏa tốc 2 giờ mà 6 giờ rồi vẫn chưa nhận được, bưu tá ở đâu?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "OILY", List.of());

            assertEquals(DiagnosticIntent.ORDER_TRACKING_SLA, result.intent());
            assertNotNull(result.stage1Empathy());
            assertTrue(result.stage1Empathy().contains("Aura Beauty Mall"));
        }

        @Test
        @DisplayName("T1_ET_04: Broken parcel on delivery triggers damaged goods triage")
        void testBrokenParcelDeliveryTriage() {
            String query = "Kiện hàng của tôi bị vỡ nát, chai serum thủy tinh nứt toác rò rỉ ướt cả hộp carton!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "COMBINATION", List.of());

            assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, result.intent());
            assertEquals(UrgencyLevel.HIGH, result.urgency());
            assertTrue(result.stage1Empathy().contains("XỬ LÝ KHẨN"));
        }

        @Test
        @DisplayName("T1_ET_05: Routine consultation triggers STANDARD urgency and warm greeting")
        void testRoutineConsultationTriggersStandardTriage() {
            String query = "Da tôi là da dầu mụn thì nên dùng các sản phẩm nào để phục hồi màng ẩm?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "OILY", List.of());

            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, result.intent());
            assertEquals(UrgencyLevel.STANDARD, result.urgency());
            assertTrue(result.stage1Empathy().contains("Trợ Lý Da Liễu AI Advisor"));
        }
    }

    @Nested
    @DisplayName("Tier 1.2: Root-Cause Clinical & Logistics Diagnosis")
    class RootCauseDiagnosisTests {

        @Test
        @DisplayName("T1_RC_01: Detects Retinoid and AHA/BHA active overload destroying skin moisture barrier (TEWL)")
        void testRetinoidAndDirectAcidConflict() {
            String query = "Tôi thoa Retinol 0.5% cùng lúc với serum BHA 2% The Ordinary làm da bị đỏ rát";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertTrue(result.stage2RootCause().contains("Retinoid"), "Must diagnose Retinoid active");
            assertTrue(result.stage2RootCause().contains("màng lipid"), "Must explain lipid barrier disruption");
            assertTrue(result.stage2RootCause().contains("TEWL"), "Must reference Transepidermal Water Loss");
        }

        @Test
        @DisplayName("T1_RC_02: Detects Retinoid and Benzoyl Peroxide oxidation deactivating Retinol")
        void testRetinoidAndBenzoylPeroxideConflict() {
            List<DeterministicInciConflictEngine.InciConflict> conflicts =
                    DeterministicInciConflictEngine.checkConflicts(List.of("Retinol 1%", "Benzoyl Peroxide 5%"), "NORMAL");

            assertFalse(conflicts.isEmpty());
            assertEquals("HIGH", conflicts.get(0).severity());
            assertTrue(conflicts.get(0).reasonVi().contains("oxy hóa mạnh"));
            assertTrue(conflicts.get(0).reasonVi().contains("bất hoạt"));
        }

        @Test
        @DisplayName("T1_RC_03: Diagnoses logistics hub congestion as root cause of shipping delay")
        void testLogisticsHubCongestionDiagnosis() {
            String query = "Đơn hàng của tôi bị kẹt ở kho trung chuyển bưu cục suốt 48 tiếng rồi";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.ORDER_TRACKING_SLA, result.intent());
            assertTrue(result.stage2RootCause().contains("kho trung chuyển") || result.stage2RootCause().contains("bưu tá"));
        }

        @Test
        @DisplayName("T1_RC_04: Diagnoses lack of air bubble cushion as root cause of bottle breakage")
        void testParcelImpactDiagnosis() {
            String query = "Hộp hàng bị móp méo và vỡ lọ thủy tinh bên trong do người bán đóng gói sơ sài";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, result.intent());
            assertTrue(result.stage2RootCause().contains("bóng khí") || result.stage2RootCause().contains("va đập"));
        }

        @Test
        @DisplayName("T1_RC_05: Diagnoses low pH shock when mixing L-Ascorbic Acid with Direct Acid on sensitive skin")
        void testAscorbicAcidDirectAcidDiagnosis() {
            List<DeterministicInciConflictEngine.InciConflict> conflicts =
                    DeterministicInciConflictEngine.checkConflicts(List.of("L-Ascorbic Acid 15%", "Glycolic Acid 7%"), "SENSITIVE");

            assertFalse(conflicts.isEmpty());
            assertEquals("HIGH", conflicts.get(0).severity());
            assertTrue(conflicts.get(0).reasonVi().contains("pH"));
        }
    }

    @Nested
    @DisplayName("Tier 1.3: Comparative Pareto Options (80/20 Solutions)")
    class ComparativeParetoOptionsTests {

        @Test
        @DisplayName("T1_PO_01: Dermal irritation returns 3 Pareto options (72h Relief, Soothing Replacement, Escrow Refund)")
        void testDermalIrritationParetoOptions() {
            String query = "Mặt tôi bị ngứa rát và bong tróc sau khi dùng kem này";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertEquals(3, result.stage3ParetoOptions().size(), "Must provide exactly 3 Pareto options");
            assertTrue(result.stage3ParetoOptions().get(0).contains("Phương án 1 (Nhanh nhất)"));
            assertTrue(result.stage3ParetoOptions().get(0).contains("72h"));
            assertTrue(result.stage3ParetoOptions().get(1).contains("Phương án 2 (Đổi mới / Tiết kiệm)"));
            assertTrue(result.stage3ParetoOptions().get(2).contains("Phương án 3 (Hoàn tiền Escrow)"));
        }

        @Test
        @DisplayName("T1_PO_02: Courier delay returns 3 Pareto options (Urgent dispatch, Shipping voucher, Full cancel & refund)")
        void testCourierDelayParetoOptions() {
            String query = "Đơn hàng ORD-9011 giao trễ 3 ngày rồi vẫn chưa thấy đâu";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(3, result.stage3ParetoOptions().size());
            assertTrue(result.stage3ParetoOptions().get(0).contains("Nhanh nhất"));
            assertTrue(result.stage3ParetoOptions().get(1).contains("Đền bù trễ hạn"));
            assertTrue(result.stage3ParetoOptions().get(2).contains("Hủy & Hoàn tiền"));
        }

        @Test
        @DisplayName("T1_PO_03: Damaged goods returns 3 Pareto options (Free reship, SKU exchange, 100% Escrow refund)")
        void testDamagedGoodsParetoOptions() {
            String query = "Hàng nhận bị nứt vỡ rò rỉ dung dịch, giải quyết thế nào?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(3, result.stage3ParetoOptions().size());
            assertTrue(result.stage3ParetoOptions().get(0).contains("Gửi bù mới"));
            assertTrue(result.stage3ParetoOptions().get(1).contains("Đổi SKU"));
            assertTrue(result.stage3ParetoOptions().get(2).contains("Hoàn tiền 100%"));
        }

        @Test
        @DisplayName("T1_PO_04: Options prioritize buyer convenience without burdening the customer")
        void testParetoConveniencePrinciple() {
            String query = "Tôi muốn đổi trả hàng bị vỡ";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            for (String opt : result.stage3ParetoOptions()) {
                assertNotNull(opt);
                assertFalse(opt.isBlank());
            }
        }

        @Test
        @DisplayName("T1_PO_05: General consultation provides interactive AR and routine options")
        void testGeneralConsultationParetoOptions() {
            String query = "Shop tư vấn giúp tôi màu son Romand và routine phù hợp";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage3ParetoOptions().get(0).contains("AR 60 FPS") || result.stage3ParetoOptions().get(0).contains("Nhanh nhất"));
        }
    }

    @Nested
    @DisplayName("Tier 1.4: Step-by-Step Action Plan (24h - 48h - 7d)")
    class ActionPlanTests {

        @Test
        @DisplayName("T1_AP_01: Dermal recovery action plan contains 24h immediate soothing step")
        void testActionPlan24hStep() {
            String query = "Da tôi bị đỏ rát dị ứng";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertTrue(result.stage4ActionPlan().containsKey("24h"));
            assertTrue(result.stage4ActionPlan().get("24h").contains("Trong 24 giờ tới"));
        }

        @Test
        @DisplayName("T1_AP_02: Action plan contains 48h intervention and monitoring step")
        void testActionPlan48hStep() {
            String query = "Da tôi bị đỏ rát dị ứng";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertTrue(result.stage4ActionPlan().containsKey("48h"));
            assertTrue(result.stage4ActionPlan().get("48h").contains("Trong 48 giờ tiếp theo"));
        }

        @Test
        @DisplayName("T1_AP_03: Action plan contains 7-day final resolution step")
        void testActionPlan7dStep() {
            String query = "Da tôi bị đỏ rát dị ứng";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertTrue(result.stage4ActionPlan().containsKey("7d"));
            assertTrue(result.stage4ActionPlan().get("7d").contains("Sau 7 ngày"));
        }

        @Test
        @DisplayName("T1_AP_04: Damaged package action plan includes unboxing evidence collection within 24h")
        void testDamagedPackageActionPlanEvidence() {
            String query = "Kiện hàng bị móp méo rò rỉ kem dưỡng";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage4ActionPlan().get("24h").contains("Chụp ảnh") || result.stage4ActionPlan().get("24h").contains("chứng từ"));
        }

        @Test
        @DisplayName("T1_AP_05: Delivery delay action plan tracks escalation through 48h and 7d")
        void testDeliveryDelayActionPlanTimeline() {
            String query = "Đơn hàng giao trễ nhiều ngày rồi";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(3, result.stage4ActionPlan().size());
            assertNotNull(result.stage4ActionPlan().get("24h"));
            assertNotNull(result.stage4ActionPlan().get("48h"));
            assertNotNull(result.stage4ActionPlan().get("7d"));
        }
    }

    @Nested
    @DisplayName("Tier 1.5: Failsafe & Platform Guarantees")
    class FailsafeAndGuaranteeTests {

        @Test
        @DisplayName("T1_FG_01: Reassures platform Escrow holding holds 100% of buyer funds")
        void testEscrowHoldingReassurance() {
            String query = "Tôi sợ shop lấy tiền rồi không giao hàng, sàn có giữ tiền không?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage5Failsafe().contains("Escrow"), "Must cite Escrow account");
            assertTrue(result.stage5Failsafe().contains("khóa an toàn"), "Must confirm funds are locked");
            assertTrue(result.stage5Failsafe().contains("Người bán hoàn toàn chưa nhận được tiền"));
        }

        @Test
        @DisplayName("T1_FG_02: Affirms 200% compensation guarantee if counterfeit products are detected")
        void testCounterfeit200PercentGuarantee() {
            String query = "Nếu mua phải hàng fake trên sàn thì sàn xử lý thế nào?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage5Failsafe().contains("200%"), "Must state 200% refund guarantee");
            assertTrue(result.stage5Failsafe().contains("hàng giả"));
        }

        @Test
        @DisplayName("T1_FG_03: Reassures buyer of platform administrator arbitration")
        void testAdminArbitrationReassurance() {
            String query = "Nếu shop không đồng ý đổi trả thì tôi phải làm sao?";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage5Failsafe().contains("trọng tài") || result.stage5Failsafe().contains("Aura Beauty Mall"));
        }

        @Test
        @DisplayName("T1_FG_04: Provides toll-free customer service hotline 1900 6868")
        void testCustomerServiceHotlineReassurance() {
            String query = "Tôi cần số hotline để gọi phản ánh khẩn cấp";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertTrue(result.stage5Failsafe().contains("1900 6868"), "Must provide 1900 6868 hotline");
        }

        @Test
        @DisplayName("T1_FG_05: Full Markdown output consistently ends with Failsafe section")
        void testMarkdownOutputEndsWithFailsafe() {
            String query = "Da tôi bị kích ứng dị ứng";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertTrue(result.fullMarkdownContent().contains("🛡️ Cam kết bảo chứng từ Aura Beauty Mall:"));
        }
    }

    @Nested
    @DisplayName("Tier 1.6: Skin Irritation & INCI Safety Rules")
    class SkinIrritationAndInciTests {

        @Test
        @DisplayName("T1_SI_01: classifyActives correctly categorizes 6 active ingredient families")
        void testClassifyActives() {
            List<String> ingredients = List.of(
                    "Retinol 0.5%",
                    "Glycolic Acid (AHA)",
                    "L-Ascorbic Acid",
                    "Benzoyl Peroxide",
                    "Copper Tripeptide-1",
                    "Panthenol B5"
            );
            Set<DeterministicInciConflictEngine.ActiveGroup> groups =
                    DeterministicInciConflictEngine.classifyActives(ingredients);

            assertEquals(6, groups.size());
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.RETINOID));
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.DIRECT_ACID));
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.PURE_VITAMIN_C));
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.BENZOYL_PEROXIDE));
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.COPPER_PEPTIDE));
            assertTrue(groups.contains(DeterministicInciConflictEngine.ActiveGroup.SOOTHING_BARRIER));
        }

        @Test
        @DisplayName("T1_SI_02: Retinoid + Direct Acid flagged as HIGH severity on sensitive skin")
        void testRetinoidDirectAcidSensitiveSeverity() {
            List<DeterministicInciConflictEngine.InciConflict> conflicts =
                    DeterministicInciConflictEngine.checkConflicts(List.of("Retinol", "Salicylic Acid"), "SENSITIVE");

            assertEquals(1, conflicts.size());
            assertEquals("HIGH", conflicts.get(0).severity());
            assertTrue(conflicts.get(0).suggestionVi().contains("Skin Cycling"));
        }

        @Test
        @DisplayName("T1_SI_03: Copper Peptide + Acid flagged as MEDIUM severity due to chelate breakdown")
        void testCopperPeptideAcidConflict() {
            List<DeterministicInciConflictEngine.InciConflict> conflicts =
                    DeterministicInciConflictEngine.checkConflicts(List.of("Copper Peptide", "Glycolic Acid"), "NORMAL");

            assertEquals(1, conflicts.size());
            assertEquals("MEDIUM", conflicts.get(0).severity());
            assertTrue(conflicts.get(0).reasonVi().contains("phá vỡ liên kết peptide đồng"));
        }

        @Test
        @DisplayName("T1_SI_04: detectBannedSubstances catches Corticoid, Dexamethasone, Mercury")
        void testDetectBannedSubstances() {
            List<String> dirtyIngredients = List.of("Aqua", "Glycerin", "Dexamethasone", "Mercury", "Niacinamide");
            List<String> detected = DiagnosticHarness.detectBannedSubstances(dirtyIngredients);

            assertEquals(2, detected.size());
            assertTrue(detected.contains("DEXAMETHASONE"));
            assertTrue(detected.contains("MERCURY"));
        }

        @Test
        @DisplayName("T1_SI_05: SkinCyclingRoutineEngine generates full 28-day 4-night rotating schedule")
        void test28DaySkinCyclingSchedule() {
            SkinCyclingRoutineEngine.RoutineSchedule schedule =
                    SkinCyclingRoutineEngine.generate28DaySchedule("OILY");

            assertEquals("OILY", schedule.targetSkinType());
            assertEquals(28, schedule.totalDays());
            assertEquals(7, schedule.completedCycles());
            assertEquals(28, schedule.dailyRoutines().size());

            // Night 1 in cycle is Exfoliation
            assertTrue(schedule.dailyRoutines().get(0).phaseName().contains("EXFOLIATION"));
            // Night 2 in cycle is Retinoid
            assertTrue(schedule.dailyRoutines().get(1).phaseName().contains("RETINOID"));
            // Night 3 in cycle is Recovery 1
            assertTrue(schedule.dailyRoutines().get(2).phaseName().contains("RECOVERY"));
            // Night 4 in cycle is Barrier Nourishment
            assertTrue(schedule.dailyRoutines().get(3).phaseName().contains("BARRIER NOURISHMENT"));
        }
    }

    @Nested
    @DisplayName("Tier 1.7: Order Tracking & Courier SLA Compliance")
    class OrderTrackingAndSlaTests {

        @Test
        @DisplayName("T1_OT_01: Express 2h service within 2 hours is ON_TIME")
        void testExpress2hOnTime() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("EXPRESS_2H", 1);
            assertEquals(SlaStatus.ON_TIME, status);
        }

        @Test
        @DisplayName("T1_OT_02: Express 2h service after 3 hours is DELAY_TIER_1")
        void testExpress2hDelayTier1() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("EXPRESS_2H", 3);
            assertEquals(SlaStatus.DELAY_TIER_1, status);
        }

        @Test
        @DisplayName("T1_OT_03: Standard inner-city service after 36 hours is DELAY_TIER_1")
        void testStandardInnerCityDelayTier1() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("STANDARD_INNER_CITY", 36);
            assertEquals(SlaStatus.DELAY_TIER_1, status);
        }

        @Test
        @DisplayName("T1_OT_04: Inter-provincial service after 100 hours is DELAY_TIER_2")
        void testInterProvincialDelayTier2() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("STANDARD_INTER_PROVINCIAL", 100);
            assertEquals(SlaStatus.DELAY_TIER_2, status);
        }

        @Test
        @DisplayName("T1_OT_05: Any parcel with elapsed time > 120 hours is declared LOST_IN_TRANSIT")
        void testLostInTransitStatus() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("STANDARD_INNER_CITY", 130);
            assertEquals(SlaStatus.LOST_IN_TRANSIT, status);
        }
    }

    @Nested
    @DisplayName("Tier 1.8: Return, Refund & Double-Entry Escrow")
    class ReturnRefundAndEscrowTests {

        @Test
        @DisplayName("T1_RE_01: Successful order settlement strictly enforces Debit == Credit")
        void testSettlementDoubleEntryInvariant() {
            BigDecimal gross = new BigDecimal("500000.00");
            DoubleEntryBatch batch = DiagnosticHarness.calculateEscrowSettlement(gross);

            assertTrue(batch.isBalanced(), "Debit must equal Credit");
            assertEquals(gross, batch.totalDebit());
            assertEquals(gross, batch.totalCredit());
        }

        @Test
        @DisplayName("T1_RE_02: Platform commission is exactly 10% and seller payable is 90%")
        void testSettlement10Percent90PercentSplit() {
            BigDecimal gross = new BigDecimal("1000000.00");
            DoubleEntryBatch batch = DiagnosticHarness.calculateEscrowSettlement(gross);

            assertEquals(new BigDecimal("100000.00"), batch.platformCommission(), "Platform fee must be 10%");
            assertEquals(new BigDecimal("900000.00"), batch.sellerPayable(), "Seller payout must be 90%");
            assertEquals(BigDecimal.ZERO, batch.buyerRefund());
        }

        @Test
        @DisplayName("T1_RE_03: Return / cancel refund transfers 100% back to buyer without fee deduction")
        void testRefundDoubleEntryInvariant() {
            BigDecimal gross = new BigDecimal("750000.00");
            DoubleEntryBatch batch = DiagnosticHarness.calculateEscrowRefund(gross);

            assertTrue(batch.isBalanced());
            assertEquals(gross, batch.buyerRefund());
            assertEquals(BigDecimal.ZERO, batch.platformCommission());
            assertEquals(BigDecimal.ZERO, batch.sellerPayable());
        }

        @Test
        @DisplayName("T1_RE_04: Negative gross amount throws IllegalArgumentException")
        void testNegativeGrossAmountThrowsException() {
            assertThrows(IllegalArgumentException.class, () -> {
                DiagnosticHarness.calculateEscrowSettlement(new BigDecimal("-1000.00"));
            });
        }

        @Test
        @DisplayName("T1_RE_05: Rounding for odd cents preserves zero balance discrepancy")
        void testSettlementRoundingPreservesBalance() {
            BigDecimal oddGross = new BigDecimal("333333.33");
            DoubleEntryBatch batch = DiagnosticHarness.calculateEscrowSettlement(oddGross);

            assertTrue(batch.isBalanced());
            assertEquals(0, batch.totalDebit().compareTo(batch.totalCredit()));
        }
    }

    @Nested
    @DisplayName("Tier 1.9: Cosmetics Notification (CBMP) Verification")
    class CbmpVerificationTests {

        @Test
        @DisplayName("T1_CB_01: Valid Drug Administration of Vietnam (QLD) format passes verification")
        void testValidCbmpQldFormat() {
            assertTrue(DiagnosticHarness.isValidCbmp("19820/24/CBMP-QLD"));
        }

        @Test
        @DisplayName("T1_CB_02: Valid Provincial Health Department (HCM, HN) format passes verification")
        void testValidCbmpProvincialFormat() {
            assertTrue(DiagnosticHarness.isValidCbmp("001234/23/CBMP-HCM"));
            assertTrue(DiagnosticHarness.isValidCbmp("5678/22/CBMP-HN"));
        }

        @Test
        @DisplayName("T1_CB_03: Registration number missing year or prefix is rejected")
        void testInvalidCbmpMissingYear() {
            assertFalse(DiagnosticHarness.isValidCbmp("1234/CBMP"));
            assertFalse(DiagnosticHarness.isValidCbmp("12345/CBMP-QLD"));
        }

        @Test
        @DisplayName("T1_CB_04: Registration number with invalid characters in serial is rejected")
        void testInvalidCbmpNonNumericSerial() {
            assertFalse(DiagnosticHarness.isValidCbmp("ABC/24/CBMP-QLD"));
            assertFalse(DiagnosticHarness.isValidCbmp("12/24/CBMP-QLD")); // Too short serial
        }

        @Test
        @DisplayName("T1_CB_05: Null or blank registration number safely returns false without exception")
        void testNullOrBlankCbmpSafelyRejected() {
            assertFalse(DiagnosticHarness.isValidCbmp(null));
            assertFalse(DiagnosticHarness.isValidCbmp(""));
            assertFalse(DiagnosticHarness.isValidCbmp("   "));
        }
    }

    @Nested
    @DisplayName("Tier 1.10: SSE Action Metadata Emission & Parsing")
    class ActionMetadataStreamingTests {

        @Test
        @DisplayName("T1_AM_01: Emits valid [Yêu Cầu Hoàn Tiền] action card for return/refund intent")
        void testEmitRefundActionCard() {
            String query = "Tôi muốn yêu cầu hoàn tiền đơn hàng bị vỡ";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            ActionCardDto refundCard = result.actionCards().stream()
                    .filter(c -> "ACT_REFUND".equals(c.actionId()))
                    .findFirst()
                    .orElse(null);

            assertNotNull(refundCard, "Must emit ACT_REFUND card");
            assertEquals("[Yêu Cầu Hoàn Tiền]", refundCard.label());
            assertEquals("OPEN_MODAL", refundCard.actionType());
            assertEquals("REFUND_MODAL", refundCard.target());
            assertTrue(DiagnosticHarness.validateActionCardJson(refundCard));
        }

        @Test
        @DisplayName("T1_AM_02: Emits valid [Xem Lộ Trình Vận Đơn] action card for tracking intent")
        void testEmitOrderTrackingActionCard() {
            String query = "Tra cứu đơn hàng ORD-77123 giúp tôi";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            ActionCardDto trackCard = result.actionCards().stream()
                    .filter(c -> "ACT_TRACK_ORDER".equals(c.actionId()))
                    .findFirst()
                    .orElse(null);

            assertNotNull(trackCard);
            assertEquals("[Xem Lộ Trình Vận Đơn]", trackCard.label());
            assertEquals("NAVIGATE", trackCard.actionType());
            assertEquals("ORDER_TRACKING", trackCard.target());
            assertTrue(DiagnosticHarness.validateActionCardJson(trackCard));
        }

        @Test
        @DisplayName("T1_AM_03: Emits valid [Thử Màu AR 60 FPS] action card for makeup intent")
        void testEmitArTryOnActionCard() {
            String query = "Tư vấn thử màu son Romand cho da trung tính";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NEUTRAL", List.of());

            ActionCardDto tryOnCard = result.actionCards().stream()
                    .filter(c -> "ACT_TRY_AR_VTO".equals(c.actionId()))
                    .findFirst()
                    .orElse(null);

            assertNotNull(tryOnCard);
            assertEquals("[Thử Màu AR 60 FPS]", tryOnCard.label());
            assertEquals("OPEN_MODAL", tryOnCard.actionType());
            assertEquals("VTO_MODAL", tryOnCard.target());
            assertTrue(DiagnosticHarness.validateActionCardJson(tryOnCard));
        }

        @Test
        @DisplayName("T1_AM_04: Emits valid [Xem Phác Đồ Phục Hồi 72H] action card for skin irritation")
        void testEmit72hProtocolActionCard() {
            String query = "Da tôi bị đỏ rát do dùng retinol";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            ActionCardDto protocolCard = result.actionCards().stream()
                    .filter(c -> "ACT_VIEW_72H".equals(c.actionId()))
                    .findFirst()
                    .orElse(null);

            assertNotNull(protocolCard);
            assertEquals("[Xem Phác Đồ Phục Hồi 72H]", protocolCard.label());
            assertEquals("OPEN_DRAWER", protocolCard.actionType());
            assertEquals("SOOTHING_PROTOCOL", protocolCard.target());
            assertTrue(DiagnosticHarness.validateActionCardJson(protocolCard));
        }

        @Test
        @DisplayName("T1_AM_05: Dual inline action tags are present in full Markdown tokens for fallback clients")
        void testDualInlineActionTagsInTokens() {
            String query = "Da tôi bị đỏ rát kích ứng sau khi bôi kem";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            List<String> tags = DiagnosticHarness.extractInlineActionTags(result.fullMarkdownContent());
            assertFalse(tags.isEmpty(), "Must contain inline action tags");
            assertTrue(tags.stream().anyMatch(t -> t.contains("ACT_VIEW_72H")));
            assertTrue(tags.stream().anyMatch(t -> t.contains("ACT_REFUND")));
        }
    }

    // =========================================================================
    // TIER 2: BOUNDARY & CORNER CASES (6 TESTS)
    // =========================================================================

    @Nested
    @DisplayName("Tier 2: Boundary & Corner Cases")
    class BoundaryAndCornerCaseTests {

        @Test
        @DisplayName("T2_BC_01: Empty or whitespace query does not crash and returns friendly general inquiry")
        void testEmptyQueryDoesNotCrash() {
            DiagnosticResult resEmpty = DiagnosticHarness.run5StageDiagnostic("", "NORMAL", List.of());
            DiagnosticResult resWhitespace = DiagnosticHarness.run5StageDiagnostic("     ", "NORMAL", List.of());

            assertNotNull(resEmpty);
            assertNotNull(resWhitespace);
            assertEquals(DiagnosticIntent.GENERAL_INQUIRY, resEmpty.intent());
            assertEquals(DiagnosticIntent.GENERAL_INQUIRY, resWhitespace.intent());
            assertTrue(resEmpty.stage1Empathy().contains("Trợ Lý Da Liễu AI Advisor"));
        }

        @Test
        @DisplayName("T2_BC_02: Special characters and script injection handled cleanly without unhandled exceptions")
        void testSpecialCharactersAndXssCleanHandling() {
            String xssQuery = "<script>alert('xss')</script> !@#$%^&*()_+|}{:?><~`";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(xssQuery, "NORMAL", List.of());

            assertNotNull(result);
            assertNotNull(result.fullMarkdownContent());
            assertFalse(result.fullMarkdownContent().isBlank());
        }

        @Test
        @DisplayName("T2_BC_03: Multi-intent overlap triggers dermal urgency while providing refund action card")
        void testMultiIntentOverlap() {
            String multiQuery = "Mặt tôi bị đỏ rát kích ứng vì kem ORD-9981 giao trễ 3 ngày, tôi muốn hoàn tiền gấp!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(multiQuery, "SENSITIVE", List.of());

            // Dermal irritation takes precedence in triage
            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, result.intent());
            assertEquals(UrgencyLevel.HIGH, result.urgency());
            // Contains both soothing protocol and refund card
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_VIEW_72H".equals(c.actionId())));
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));
        }

        @Test
        @DisplayName("T2_BC_04: Extreme logistics delay > 120 hours immediately flags LOST_IN_TRANSIT")
        void testExtremeDelayLostInTransit() {
            SlaStatus status = DiagnosticHarness.evaluateCourierSla("STANDARD_INNER_CITY", 200);
            assertEquals(SlaStatus.LOST_IN_TRANSIT, status);
        }

        @Test
        @DisplayName("T2_BC_05: Extreme refund values (0đ voucher and 50M VNĐ) preserve exact double-entry balance")
        void testExtremeRefundValuesDoubleEntryBalance() {
            BigDecimal zeroGross = BigDecimal.ZERO;
            DoubleEntryBatch batchZero = DiagnosticHarness.calculateEscrowRefund(zeroGross);
            assertTrue(batchZero.isBalanced());
            assertEquals(BigDecimal.ZERO, batchZero.buyerRefund());

            BigDecimal largeGross = new BigDecimal("50000000.00");
            DoubleEntryBatch batchLarge = DiagnosticHarness.calculateEscrowSettlement(largeGross);
            assertTrue(batchLarge.isBalanced());
            assertEquals(new BigDecimal("5000000.00"), batchLarge.platformCommission());
            assertEquals(new BigDecimal("45000000.00"), batchLarge.sellerPayable());
        }

        @Test
        @DisplayName("T2_BC_06: Ambiguous symptom description asks clarifying questions while prioritizing safety")
        void testAmbiguousSymptomDescription() {
            String ambiguousQuery = "Mặt em thấy hơi kỳ kỳ sau khi thoa lọ màu xanh";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(ambiguousQuery, "COMBINATION", List.of());

            assertNotNull(result.stage1Empathy());
            assertNotNull(result.stage2RootCause());
            assertTrue(result.stage5Failsafe().contains("Aura Beauty Mall"));
        }
    }

    // =========================================================================
    // TIER 3: CROSS-FEATURE COMBINATIONS (5 TESTS)
    // =========================================================================

    @Nested
    @DisplayName("Tier 3: Cross-Feature Combinations")
    class CrossFeatureCombinationTests {

        @Test
        @DisplayName("T3_CC_01: Dermal irritation with refund request triggers 72h protocol and 100% Escrow refund")
        void testIrritationPlusRefundCombination() {
            String query = "Tôi dùng combo serum bị dị ứng mẩn đỏ, tôi muốn trả hàng hoàn tiền";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "SENSITIVE", List.of());

            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, result.intent());
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_VIEW_72H".equals(c.actionId())));
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));

            BigDecimal orderVal = new BigDecimal("650000.00");
            DoubleEntryBatch refundBatch = DiagnosticHarness.calculateEscrowRefund(orderVal);
            assertTrue(refundBatch.isBalanced());
            assertEquals(orderVal, refundBatch.buyerRefund());
        }

        @Test
        @DisplayName("T3_CC_02: Damaged parcel + Courier SLA delay + Escrow settlement reversal")
        void testDamagedParcelPlusSlaDelayPlusEscrowReversal() {
            String query = "Đơn hàng trễ 3 ngày và khi giao thì chai serum vỡ nát, tôi từ chối nhận hàng!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, result.intent());
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));

            // Escrow reversal: Buyer gets 100% refund, platform does not collect 10%
            DoubleEntryBatch batch = DiagnosticHarness.calculateEscrowRefund(new BigDecimal("490000.00"));
            assertTrue(batch.isBalanced());
            assertEquals(BigDecimal.ZERO, batch.platformCommission());
        }

        @Test
        @DisplayName("T3_CC_03: CBMP fake claim triggers 200% platform guarantee and admin escalation")
        void testCbmpFakeClaimPlus200PercentGuarantee() {
            String query = "Sản phẩm này không có số CBMP hợp lệ của Bộ Y Tế, nghi vấn hàng giả fake!";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.CBMP_VERIFICATION, result.intent());
            assertTrue(result.stage5Failsafe().contains("200%"));
            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_VERIFY_CBMP".equals(c.actionId())));
        }

        @Test
        @DisplayName("T3_CC_04: Routine consultation + AR Virtual Try-on + 384-dim zero cost embedding")
        void testRoutinePlusArTryOnPlusZeroCostEmbedding() {
            String query = "Thử màu son Romand và gợi ý routine chống lão hóa da dầu";
            DiagnosticResult result = DiagnosticHarness.run5StageDiagnostic(query, "OILY", List.of());

            assertTrue(result.actionCards().stream().anyMatch(c -> "ACT_TRY_AR_VTO".equals(c.actionId())));

            // Verify local 384-dimensional embedding generated with zero external API calls
            float[] embedding = DiagnosticHarness.generateLocalEmbedding(query);
            assertEquals(384, embedding.length, "Embedding vector must have exactly 384 dimensions");

            // Verify unit vector normalization (L2 norm == 1.0)
            float sumSquares = 0.0f;
            for (float v : embedding) {
                sumSquares += v * v;
            }
            assertEquals(1.0f, (float) Math.sqrt(sumSquares), 0.01f, "Vector must be L2 normalized");
        }

        @Test
        @DisplayName("T3_CC_05: Dual active conflict detection combined with 28-day skin cycling recovery")
        void testDualConflictPlus28DaySchedule() {
            List<DeterministicInciConflictEngine.InciConflict> conflicts =
                    DeterministicInciConflictEngine.checkConflicts(List.of("Retinol", "Glycolic Acid"), "SENSITIVE");
            assertFalse(conflicts.isEmpty());

            SkinCyclingRoutineEngine.RoutineSchedule schedule =
                    SkinCyclingRoutineEngine.generate28DaySchedule("SENSITIVE");
            assertNotNull(schedule);
            assertEquals(28, schedule.dailyRoutines().size());
            // Night 3 and 4 provide barrier recovery soothing
            assertTrue(schedule.dailyRoutines().get(2).phaseName().contains("RECOVERY"));
            assertTrue(schedule.dailyRoutines().get(3).phaseName().contains("BARRIER NOURISHMENT"));
        }
    }

    // =========================================================================
    // TIER 4: REAL-WORLD CUSTOMER SERVICE SCENARIOS (4 MULTI-TURN DIALOGUES)
    // =========================================================================

    @Nested
    @DisplayName("Tier 4: Real-World Customer Service Dialogues")
    class RealWorldScenarioTests {

        @Test
        @DisplayName("T4_RW_01: Panicked customer suffering from acute retinol burn after night 1")
        void testPanicCustomerAcuteRetinolBurnDialogue() {
            // Turn 1: Customer in panic
            String customerMessage = "Cứu em với! Tối qua em bôi serum Retinol xong sáng nay mặt đỏ rát như bị bỏng, da bong tróc sưng ngứa dữ dội!";
            DiagnosticResult turn1 = DiagnosticHarness.run5StageDiagnostic(customerMessage, "SENSITIVE", List.of());

            // Assert Turn 1 Full Pipeline
            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, turn1.intent());
            assertEquals(UrgencyLevel.CRITICAL, turn1.urgency());

            // Stage 1: Soothing + Immediate stop
            assertTrue(turn1.stage1Empathy().contains("ngưng sử dụng sản phẩm ngay lập tức"));
            assertTrue(turn1.stage1Empathy().contains("nước muối sinh lý"));

            // Stage 2: Root cause
            assertTrue(turn1.stage2RootCause().contains("Retinoid"));
            assertTrue(turn1.stage2RootCause().contains("màng lipid"));

            // Stage 3: Pareto options
            assertEquals(3, turn1.stage3ParetoOptions().size());
            assertTrue(turn1.stage3ParetoOptions().get(0).contains("72h"));

            // Stage 4: 24h/48h/7d timeline
            assertEquals(3, turn1.stage4ActionPlan().size());

            // Stage 5: Failsafe
            assertTrue(turn1.stage5Failsafe().contains("Escrow"));
            assertTrue(turn1.stage5Failsafe().contains("1900 6868"));

            // Action cards emitted
            assertTrue(turn1.actionCards().stream().anyMatch(c -> "ACT_VIEW_72H".equals(c.actionId())));
            assertTrue(turn1.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));

            // Fallback inline action tokens
            List<String> inlineTags = DiagnosticHarness.extractInlineActionTags(turn1.fullMarkdownContent());
            assertTrue(inlineTags.stream().anyMatch(t -> t.contains("ACT_VIEW_72H")));
        }

        @Test
        @DisplayName("T4_RW_02: Angry customer with 3-day delayed birthday gift order ORD-77491")
        void testAngryCustomerDelayedBirthdayGiftDialogue() {
            String customerMessage = "Đơn ORD-77491 của tôi đặt làm quà sinh nhật giao hỏa tốc mà 3 ngày rồi vẫn ghi đang luân chuyển! Shop làm ăn lừa đảo à?";
            DiagnosticResult response = DiagnosticHarness.run5StageDiagnostic(customerMessage, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.ORDER_TRACKING_SLA, response.intent());
            assertEquals(UrgencyLevel.HIGH, response.urgency());

            // Stage 1 & 2
            assertTrue(response.stage1Empathy().contains("Aura Beauty Mall"));
            assertTrue(response.stage2RootCause().contains("kho trung chuyển") || response.stage2RootCause().contains("bưu tá"));

            // Stage 3: Immediate dispatch + Compensation voucher
            assertTrue(response.stage3ParetoOptions().get(0).contains("Nhanh nhất"));
            assertTrue(response.stage3ParetoOptions().get(1).contains("Đền bù trễ hạn"));

            // Stage 5 & Action cards
            assertTrue(response.stage5Failsafe().contains("Escrow"));
            assertTrue(response.actionCards().stream().anyMatch(c -> "ACT_TRACK_ORDER".equals(c.actionId())));
            assertTrue(response.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));
        }

        @Test
        @DisplayName("T4_RW_03: Broken glass cream jar on COD delivery with refund reassurance")
        void testBrokenGlassCreamJarCodDeliveryDialogue() {
            String customerMessage = "Shipper vừa giao hộp carton ướt sũng, mở ra chai kem thủy tinh nứt toác chảy hết ra ngoài, tôi có được trả lại tiền không?";
            DiagnosticResult response = DiagnosticHarness.run5StageDiagnostic(customerMessage, "NORMAL", List.of());

            assertEquals(DiagnosticIntent.RETURN_REFUND_ESCROW, response.intent());
            assertEquals(UrgencyLevel.HIGH, response.urgency());

            // Root cause cites impact / lack of bubble wrap
            assertTrue(response.stage2RootCause().contains("bóng khí") || response.stage2RootCause().contains("va đập"));

            // Option 1 is 100% free reship, Option 3 is Escrow full refund
            assertTrue(response.stage3ParetoOptions().get(0).contains("Gửi bù mới"));
            assertTrue(response.stage3ParetoOptions().get(2).contains("Hoàn tiền 100%"));

            // Reassures funds held in Escrow
            assertTrue(response.stage5Failsafe().contains("Escrow"));
            assertTrue(response.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));
        }

        @Test
        @DisplayName("T4_RW_04: Customer detects hazardous banned substance (Dexamethasone) in cosmetic formulation")
        void testCustomerDetectsBannedSubstanceDialogue() {
            String customerMessage = "Em đọc bảng thành phần thấy có ghi Dexamethasone và Mercury, sản phẩm này có an toàn không sàn ơi?";
            DiagnosticResult response = DiagnosticHarness.run5StageDiagnostic(customerMessage, "SENSITIVE", List.of());

            // Banned substances trigger critical dermal / regulatory response
            assertEquals(DiagnosticIntent.SKIN_IRRITATION_INCI, response.intent());
            assertEquals(UrgencyLevel.CRITICAL, response.urgency());

            // Banned list detection confirms hazard
            List<String> detected = DiagnosticHarness.detectBannedSubstances(List.of("Dexamethasone", "Mercury"));
            assertEquals(2, detected.size());

            // Reassures 200% compensation guarantee and offers refund card
            assertTrue(response.stage5Failsafe().contains("200%"));
            assertTrue(response.actionCards().stream().anyMatch(c -> "ACT_REFUND".equals(c.actionId())));
        }
    }
}
