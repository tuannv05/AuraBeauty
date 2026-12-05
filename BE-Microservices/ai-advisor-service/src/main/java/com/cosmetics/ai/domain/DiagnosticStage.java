package com.cosmetics.ai.domain;

public enum DiagnosticStage {
    STAGE_1_EMPATHY_TRIAGE(1, "Empathy & Triage", "Thấu cảm & Phân loại khẩn cấp"),
    STAGE_2_ROOT_CAUSE(2, "Root-Cause Diagnosis", "Chẩn đoán nguyên nhân gốc rễ"),
    STAGE_3_PARETO_OPTIONS(3, "Comparative Pareto Options", "Lựa chọn giải pháp Pareto tối ưu"),
    STAGE_4_ACTION_PLAN(4, "Step-by-Step Action Plan", "Kế hoạch hành động chi tiết 24h - 48h - 7 ngày"),
    STAGE_5_FAILSAFE_GUARANTEE(5, "Failsafe & Guarantee", "Cam kết an toàn sàn & Bảo chứng Escrow");

    private final int stageNumber;
    private final String stageName;
    private final String labelVi;

    DiagnosticStage(int stageNumber, String stageName, String labelVi) {
        this.stageNumber = stageNumber;
        this.stageName = stageName;
        this.labelVi = labelVi;
    }

    public int getStageNumber() { return stageNumber; }
    public String getStageName() { return stageName; }
    public String getLabelVi() { return labelVi; }
}
