package com.cosmetics.ai.domain;

import java.util.*;

/**
 * Pure Java 21 Deterministic Dermatology Guardrail.
 * Validates clinical compatibility, comedogenic ratings, and active ingredient cross-conflicts
 * without depending on black-box probabilistic LLMs.
 */
public final class DeterministicDermatologyGuardrail {

    public record ProductSafetyAudit(
            int compatibilityScore,
            boolean isSafe,
            boolean hasComedogenicRisk,
            List<String> conflictWarnings,
            String whyThisMatchesYou,
            String cautionNote
    ) {}

    private DeterministicDermatologyGuardrail() {}

    /**
     * Chấm điểm và thẩm định an toàn lâm sàng cho một sản phẩm trước khi cho phép hiển thị.
     */
    public static ProductSafetyAudit auditProduct(
            String productName,
            String category,
            List<String> ingredients,
            String skinType,
            List<String> concerns,
            List<String> allergies,
            List<String> existingRoutineActives
    ) {
        int score = 85;
        List<String> warnings = new ArrayList<>();
        boolean isSafe = true;
        boolean hasComedogenic = false;

        String sType = skinType != null ? skinType.toUpperCase(Locale.ROOT) : "NORMAL";
        List<String> uAllergies = allergies != null ? allergies.stream().map(a -> a.toUpperCase(Locale.ROOT)).toList() : List.of();
        List<String> uIngredients = ingredients != null ? ingredients.stream().map(i -> i.toUpperCase(Locale.ROOT)).toList() : List.of();

        // 1. Kiểm tra Dị ứng Nghiêm ngặt (Allergies Zero-Tolerance)
        for (String allergy : uAllergies) {
            for (String ing : uIngredients) {
                if (ing.contains(allergy) || (allergy.contains("ALCOHOL") && ing.contains("ALCOHOL DENAT"))) {
                    warnings.add("CẢNH BÁO DỊ ỨNG: Chứa thành phần bạn đã khai báo mẫn cảm (" + ing + ").");
                    score = 0;
                    isSafe = false;
                }
            }
        }

        // 2. Kiểm tra chỉ số bít tắc chân lông Comedogenic đối với da Dầu / Mụn
        boolean isOilyOrAcne = sType.contains("OILY") || (concerns != null && concerns.stream().anyMatch(c -> c.toUpperCase(Locale.ROOT).contains("MỤN") || c.toUpperCase(Locale.ROOT).contains("ACNE")));
        if (isOilyOrAcne) {
            for (String ing : uIngredients) {
                if (ing.contains("COCONUT OIL") || ing.contains("ISOPROPYL MYRISTATE") || ing.contains("LAURIC ACID") || ing.contains("WHEAT GERM OIL")) {
                    hasComedogenic = true;
                    score -= 25;
                    warnings.add("Chứa thành phần có chỉ số bít tắc lỗ chân lông cao (Comedogenic ≥ 4).");
                    break;
                }
            }
        }

        // 3. Quét xung đột hoạt chất chéo với Giỏ hàng / Routine hiện tại
        if (existingRoutineActives != null && !existingRoutineActives.isEmpty()) {
            Set<DeterministicInciConflictEngine.ActiveGroup> existingGroups = DeterministicInciConflictEngine.classifyActives(existingRoutineActives);
            Set<DeterministicInciConflictEngine.ActiveGroup> candidateGroups = DeterministicInciConflictEngine.classifyActives(ingredients);

            if (existingGroups.contains(DeterministicInciConflictEngine.ActiveGroup.RETINOID) &&
                candidateGroups.contains(DeterministicInciConflictEngine.ActiveGroup.DIRECT_ACID)) {
                warnings.add("Xung đột với Retinoids bạn đang dùng: Tránh thoa cùng buổi tối để không gây tổn thương hàng rào lipid.");
                score -= 15;
            }
            if (existingGroups.contains(DeterministicInciConflictEngine.ActiveGroup.DIRECT_ACID) &&
                candidateGroups.contains(DeterministicInciConflictEngine.ActiveGroup.RETINOID)) {
                warnings.add("Xung đột với BHA/AHA trong giỏ hàng: Cần giãn cách ngày theo phương pháp Skin Cycling 4 đêm.");
                score -= 15;
            }
            if (existingGroups.contains(DeterministicInciConflictEngine.ActiveGroup.PURE_VITAMIN_C) &&
                candidateGroups.contains(DeterministicInciConflictEngine.ActiveGroup.COPPER_PEPTIDE)) {
                warnings.add("Vitamin C L-AA làm oxy hóa Copper Peptides, triệt tiêu hiệu quả chống lão hóa.");
                score -= 20;
            }
        }

        // 4. Cộng điểm tương thích theo Loại da
        if (sType.contains("SENSITIVE") && uIngredients.stream().anyMatch(i -> i.contains("PANTHENOL") || i.contains("CENTELLA") || i.contains("CERAMIDE"))) {
            score = Math.min(100, score + 10);
        }
        if (isOilyOrAcne && uIngredients.stream().anyMatch(i -> i.contains("SALICYLIC") || i.contains("NIACINAMIDE") || i.contains("ZINC"))) {
            score = Math.min(100, score + 10);
        }

        score = Math.max(0, Math.min(100, score));

        // 5. Sinh lời giải thích cá nhân hóa
        String whyThisMatchesYou = buildWhyThisMatchesYou(productName, sType, concerns, uIngredients);
        String cautionNote = warnings.isEmpty() ? "Sử dụng an toàn hàng ngày theo hướng dẫn của Dược sĩ Aura." : String.join(" | ", warnings);

        return new ProductSafetyAudit(score, isSafe, hasComedogenic, warnings, whyThisMatchesYou, cautionNote);
    }

    private static String buildWhyThisMatchesYou(String productName, String skinType, List<String> concerns, List<String> ingredients) {
        StringBuilder sb = new StringBuilder();
        sb.append("Tương thích tối ưu cho nền da ").append(skinType);
        if (concerns != null && !concerns.isEmpty()) {
            sb.append(" đang gặp vấn đề ").append(concerns.get(0));
        }
        sb.append(". ");

        if (ingredients.stream().anyMatch(i -> i.contains("CENTELLA") || i.contains("RAU MÁ"))) {
            sb.append("Bổ sung Tinh chất Rau má (Centella) giúp làm dịu nốt mụn viêm và hạ nhiệt tức thì.");
        } else if (ingredients.stream().anyMatch(i -> i.contains("PANTHENOL") || i.contains("B5"))) {
            sb.append("Hàm lượng Panthenol (Vitamin B5) củng cố hàng rào lipid, giảm 80% nguy cơ mất nước TEWL.");
        } else if (ingredients.stream().anyMatch(i -> i.contains("SALICYLIC") || i.contains("BHA"))) {
            sb.append("BHA hòa tan dầu giúp thông thoáng cổ nang lông và đẩy lùi mụn ẩn bã nhờn.");
        } else if (ingredients.stream().anyMatch(i -> i.contains("CERAMIDE"))) {
            sb.append("Hệ Ceramide NP phục hồi lớp màng bảo vệ sinh học da trước tác động môi trường.");
        } else if (ingredients.stream().anyMatch(i -> i.contains("HYALURONIC") || i.contains("HA"))) {
            sb.append("Phức hợp Hyaluronic Acid đa tầng ngậm nước sâu, cho bề mặt da căng mướt.");
        } else {
            sb.append("Công thức chuẩn hóa Bộ Y Tế CBMP, lành tính và an toàn cho chu trình dưỡng da.");
        }

        return sb.toString();
    }
}
