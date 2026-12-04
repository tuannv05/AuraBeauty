// frontend/src/components/SkinScannerModal.jsx
import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import {
  X,
  Camera,
  Upload,
  Sparkles,
  CheckCircle2,
  AlertTriangle,
  RefreshCw,
  ShoppingBag,
  ShieldCheck,
  ScanFace,
  FlaskConical,
  Ban,
  ArrowRight
} from 'lucide-react';
import { MOCK_PRODUCTS } from '../api';
import { getEnrichedCatalog } from '../lib/submenuCatalogMapper';
import { buildVerifiedSkincareRoutine, buildDynamicScanReport } from '../lib/skinScannerEngine';
import { PRESET_MODELS } from '../features/vto/VirtualTryOnModal';
import { detectFaceInImage, computeCoverCrop } from '../features/vto/engine/faceLandmarkerService';
import { analyzeFacialSkinZones } from '../features/vto/engine/skinToneDetector';

const ENRICHED_SCANNER_CATALOG = getEnrichedCatalog(MOCK_PRODUCTS);

// Clinical VISIA-Grade Dermatological Diagnostic Profiles for the 3 Standard Studio Models
const MODEL_DIAGNOSTIC_PROFILES = {
  'model-1-warm': {
    profileKey: 'OILY',
    skinScore: 78,
    skinAge: 23,
    skinType: 'Da Hỗn Hợp Thiên Dầu (Oily-Dehydrated)',
    summary: 'Tuyến bã nhờn hoạt động mạnh ở vùng chữ T gây bít tắc lỗ chân lông nhẹ; màng ẩm gò má ở mức ổn định.',
    skinConcerns: ['Bã nhờn vùng chữ T', 'Thâm mụn sau viêm (PIE)', 'Lỗ chân lông cánh mũi'],
    zones: [
      { zone: 'Vùng chữ T (Trán & Mũi)', status: 'Cần kiềm dầu', level: 'warning', note: 'Lỗ chân lông giãn nhẹ, dầu thừa tập trung buổi trưa' },
      { zone: 'Hai bên Gò má', status: 'Ổn định', level: 'good', note: 'Độ ẩm cân bằng, có vài nốt thâm đỏ PIE mờ' },
      { zone: 'Vùng Cằm & Quai hàm', status: 'Lưu ý mụn ẩn', level: 'warning', note: 'Tích tụ sợi bã nhờn nhỏ, nên tẩy da chết BHA 2 lần/tuần' }
    ],
    inciRecommend: ['Niacinamide 5–10%', 'Salicylic Acid (BHA 2%)', 'Panthenol B5', 'Zinc PCA'],
    inciAvoid: ['Dầu dừa (Comedogenic)', 'Cồn khô nồng độ cao', 'Hương liệu tổng hợp'],
    metrics: [
      { short: 'Bã nhờn', name: 'Chỉ số bã nhờn (Sebum)', score: 72, level: 'Thừa dầu vùng T', status: 'warning' },
      { short: 'Mụn ẩn', name: 'Mụn viêm & mụn ẩn', score: 68, level: 'Nhẹ — trung bình', status: 'warning' },
      { short: 'Màng ẩm', name: 'Hàng rào màng ẩm', score: 84, level: 'Khá khỏe mạnh', status: 'good' },
      { short: 'Sắc tố', name: 'Sắc tố Melanin', score: 74, level: 'Thâm đỏ mới mờ', status: 'warning' },
      { short: 'Đàn hồi', name: 'Độ đàn hồi & Collagen', score: 92, level: 'Săn chắc tối ưu', status: 'good' }
    ],
    prescribedRoutine: buildVerifiedSkincareRoutine('OILY', ENRICHED_SCANNER_CATALOG)
  },
  'model-2-fair': {
    profileKey: 'SENSITIVE',
    skinScore: 85,
    skinType: 'Da Nhạy Cảm Sáng Màu (Sensitive & Fair)',
    skinAge: 21,
    summary: 'Bề mặt da mịn sáng, ít bã nhờn nhưng lớp sừng mỏng dễ ửng đỏ mao mạch khi thay đổi nhiệt độ.',
    skinConcerns: ['Đỏ da mao mạch gò má', 'Màng lipid mỏng', 'Dễ mất nước qua biểu bì'],
    zones: [
      { zone: 'Vùng chữ T (Trán & Mũi)', status: 'Cân bằng tốt', level: 'good', note: 'Lỗ chân lông nhỏ mịn, ít bít tắc' },
      { zone: 'Hai bên Gò má', status: 'Nhạy cảm nhẹ', level: 'warning', note: 'Xuất hiện ửng đỏ mao mạch, cần Ceramide & B5' },
      { zone: 'Vùng Cằm & Quai hàm', status: 'Khỏe mạnh', level: 'good', note: 'Không ổ viêm, bề mặt đồng đều' }
    ],
    inciRecommend: ['Ceramide NP/EOP', 'Centella Asiatica (Cica)', 'Panthenol B5', 'Hyaluronic Acid'],
    inciAvoid: ['AHA/BHA nồng độ cao', 'Retinol > 0.5%', 'Tinh dầu cam chanh'],
    metrics: [
      { short: 'Bã nhờn', name: 'Chỉ số bã nhờn (Sebum)', score: 88, level: 'Rất cân bằng', status: 'good' },
      { short: 'Mụn ẩn', name: 'Mụn viêm & mụn ẩn', score: 86, level: 'Làn da sạch mịn', status: 'good' },
      { short: 'Màng ẩm', name: 'Hàng rào màng ẩm', score: 69, level: 'Cần củng cố B5', status: 'warning' },
      { short: 'Sắc tố', name: 'Sắc tố Melanin', score: 90, level: 'Sáng hồng đều màu', status: 'good' },
      { short: 'Đàn hồi', name: 'Độ đàn hồi & Collagen', score: 94, level: 'Căng mịn xuất sắc', status: 'good' }
    ],
    prescribedRoutine: buildVerifiedSkincareRoutine('SENSITIVE', ENRICHED_SCANNER_CATALOG)
  },
  'model-3-medium': {
    profileKey: 'NORMAL',
    skinScore: 89,
    skinAge: 20,
    summary: 'Cấu trúc hàng rào lipid vững chắc, tỷ lệ dầu-nước lý tưởng. Ưu tiên chống oxy hóa và chống nắng phổ rộng.',
    skinConcerns: ['Chống oxy hóa sớm', 'Duy trì độ sáng đều màu', 'Cấp ẩm nhẹ ban đêm'],
    zones: [
      { zone: 'Vùng chữ T (Trán & Mũi)', status: 'Lý tưởng', level: 'good', note: 'Tiết dầu ổn định, bề mặt sạch thoáng' },
      { zone: 'Hai bên Gò má', status: 'Căng khỏe', level: 'good', note: 'Hàng rào lipid vững, đàn hồi cao' },
      { zone: 'Vùng Cằm & Quai hàm', status: 'Sạch mịn', level: 'good', note: 'Không dấu hiệu kích ứng hay mụn ẩn' }
    ],
    inciRecommend: ['Vitamin C (L-AA / SAP)', 'Peptide Complex', 'Niacinamide 5%', 'Squalane'],
    inciAvoid: ['Tẩy da chết vật lý hạt to', 'Xà phòng pH kiềm cao'],
    metrics: [
      { short: 'Bã nhờn', name: 'Chỉ số bã nhờn (Sebum)', score: 85, level: 'Cân bằng lý tưởng', status: 'good' },
      { short: 'Mụn ẩn', name: 'Mụn viêm & mụn ẩn', score: 88, level: 'Không có ổ viêm', status: 'good' },
      { short: 'Màng ẩm', name: 'Hàng rào màng ẩm', score: 90, level: 'Màng lipid vững', status: 'good' },
      { short: 'Sắc tố', name: 'Sắc tố Melanin', score: 84, level: 'Đều màu sáng khỏe', status: 'good' },
      { short: 'Đàn hồi', name: 'Độ đàn hồi & Collagen', score: 91, level: 'Căng bóng tự nhiên', status: 'good' }
    ],
    prescribedRoutine: buildVerifiedSkincareRoutine('NORMAL', ENRICHED_SCANNER_CATALOG)
  }
};

/**
 * Custom Clinical 5-Axis SVG Radar Chart
 */
function SkinRadarChart({ metrics = [] }) {
  const size = 240;
  const cx = size / 2;
  const cy = size / 2 + 4;
  const maxR = 76;
  const levels = [0.25, 0.5, 0.75, 1.0];

  const getPoint = (index, ratio) => {
    const angle = (Math.PI * 2 * index) / metrics.length - Math.PI / 2;
    return {
      x: cx + Math.cos(angle) * maxR * ratio,
      y: cy + Math.sin(angle) * maxR * ratio
    };
  };

  const dataPoints = metrics.map((m, i) => getPoint(i, (m.score || 70) / 100));
  const polygonStr = dataPoints.map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={{ display: 'block', margin: '0 auto', overflow: 'visible' }}>
      <defs>
        <radialGradient id="radarFill" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#10b981" stopOpacity="0.45" />
          <stop offset="100%" stopColor="#059669" stopOpacity="0.12" />
        </radialGradient>
      </defs>

      {/* Concentric pentagon grid */}
      {levels.map((lvl, lIdx) => {
        const ringPts = metrics.map((_, i) => getPoint(i, lvl)).map(p => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
        return (
          <polygon
            key={lIdx}
            points={ringPts}
            fill="none"
            stroke="rgba(16, 185, 129, 0.22)"
            strokeWidth={lIdx === levels.length - 1 ? 1.2 : 0.8}
            strokeDasharray={lIdx < levels.length - 1 ? '3 3' : undefined}
          />
        );
      })}

      {/* Axis spokes */}
      {metrics.map((_, i) => {
        const edge = getPoint(i, 1.0);
        return (
          <line
            key={i}
            x1={cx}
            y1={cy}
            x2={edge.x}
            y2={edge.y}
            stroke="rgba(16, 185, 129, 0.22)"
            strokeWidth="0.9"
          />
        );
      })}

      {/* Data polygon */}
      <polygon
        points={polygonStr}
        fill="url(#radarFill)"
        stroke="#34d399"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />

      {/* Vertices & Labels */}
      {metrics.map((m, i) => {
        const pt = dataPoints[i];
        const lbl = getPoint(i, 1.26);
        return (
          <g key={i}>
            <circle cx={pt.x} cy={pt.y} r="4" fill="#10b981" stroke="#ecfdf5" strokeWidth="1.8" />
            <text
              x={lbl.x}
              y={lbl.y - 4}
              textAnchor="middle"
              fill="#e2f7ee"
              fontSize="10.5"
              fontWeight="700"
            >
              {m.short}
            </text>
            <text
              x={lbl.x}
              y={lbl.y + 9}
              textAnchor="middle"
              fill={m.status === 'good' ? '#34d399' : '#fbbf24'}
              fontSize="10"
              fontWeight="800"
            >
              {m.score}
            </text>
          </g>
        );
      })}
    </svg>
  );
}

/**
 * Circular SVG Score Gauge
 */
function ScoreRing({ score }) {
  const r = 36;
  const circ = 2 * Math.PI * r;
  const offset = circ * (1 - Math.max(0, Math.min(100, score)) / 100);
  return (
    <div style={{ position: 'relative', width: '88px', height: '88px', flexShrink: 0 }}>
      <svg width="88" height="88" viewBox="0 0 88 88" style={{ transform: 'rotate(-90deg)' }}>
        <circle cx="44" cy="44" r={r} fill="none" stroke="rgba(16, 185, 129, 0.18)" strokeWidth="7" />
        <circle
          cx="44"
          cy="44"
          r={r}
          fill="none"
          stroke="url(#scoreGrad)"
          strokeWidth="7"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          strokeLinecap="round"
        />
        <defs>
          <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#d4af6a" />
          </linearGradient>
        </defs>
      </svg>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center'
        }}
      >
        <span style={{ fontSize: '23px', fontWeight: 900, color: '#FAF6F1', lineHeight: 1, fontVariantNumeric: 'tabular-nums' }}>
          {score}
        </span>
        <span style={{ fontSize: '9px', fontWeight: 700, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: '2px' }}>
          / 100
        </span>
      </div>
    </div>
  );
}

export default function SkinScannerModal({
  isOpen,
  onClose,
  onUpdateSkinProfile,
  onAddToCart,
  onAddToast,
  onSelectProduct
}) {
  const [step, setStep] = useState('capture'); // 'capture' | 'analyzing' | 'result'
  const [analyzingProgress, setAnalyzingProgress] = useState(0);
  const [analyzingStatus, setAnalyzingStatus] = useState('Khởi tạo cảm biến quang học...');
  const [capturedImage, setCapturedImage] = useState(null);
  const [previewModel, setPreviewModel] = useState(PRESET_MODELS[0]);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(null);
  const [analysisResult, setAnalysisResult] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const fileInputRef = useRef(null);
  const timersRef = useRef([]);

  const clearTimers = () => {
    timersRef.current.forEach(t => clearTimeout(t));
    timersRef.current = [];
  };

  useEffect(() => {
    return () => {
      clearTimers();
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    try {
      let stream = null;
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false
        });
      } catch (tier1Err) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
        } catch (tier2Err) {
          stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
        }
      }

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(e => console.warn('Autoplay prevented:', e));
        };
        setIsCameraActive(true);
      }
    } catch (err) {
      let message = 'Không thể mở Camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        message = 'Trình duyệt chưa cấp quyền Camera. Hãy bấm biểu tượng ổ khóa trên thanh địa chỉ và chọn "Cho phép".';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        message = 'Không tìm thấy Webcam trên thiết bị. Bạn có thể chọn Người mẫu chuẩn bên cạnh.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        message = 'Webcam đang được ứng dụng khác (Zoom, Meet...) sử dụng.';
      } else {
        message = `Không thể kết nối webcam: ${err.message || 'Lỗi thiết bị'}.`;
      }
      setCameraError(message);
      setIsCameraActive(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach((t) => t.stop());
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
  };

  const analyzeCanvasPixelsAndStart = async (offCanvas, offCtx, fallbackProfileKey = 'COMBINATION') => {
    const faceRes = await detectFaceInImage(offCanvas);
    const zoneMetrics = analyzeFacialSkinZones(
      offCtx,
      faceRes.ok ? faceRes.landmarks : null,
      offCanvas.width,
      offCanvas.height
    );
    const report = buildDynamicScanReport(
      zoneMetrics || { profileKey: fallbackProfileKey },
      ENRICHED_SCANNER_CATALOG
    );
    startAnalysis(report);
  };

  const capturePhotoFromVideo = () => {
    if (!videoRef.current) return;
    const vid = videoRef.current;
    const vw = vid.videoWidth || 640;
    const vh = vid.videoHeight || 640;
    const crop = computeCoverCrop(vw, vh, 560, 560);
    const canvas = document.createElement('canvas');
    canvas.width = 560;
    canvas.height = 560;
    const ctx = canvas.getContext('2d');
    ctx.drawImage(vid, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, 560, 560);
    setCapturedImage(canvas.toDataURL('image/jpeg'));
    stopCamera();
    analyzeCanvasPixelsAndStart(canvas, ctx, 'COMBINATION');
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCapturedImage(url);
    stopCamera();

    const img = new Image();
    img.onload = () => {
      const natW = img.naturalWidth || 560;
      const natH = img.naturalHeight || 560;
      const crop = computeCoverCrop(natW, natH, 560, 560);
      const canvas = document.createElement('canvas');
      canvas.width = 560;
      canvas.height = 560;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, 560, 560);
      analyzeCanvasPixelsAndStart(canvas, ctx, 'SENSITIVE');
    };
    img.src = url;
  };

  const handleSelectModel = (model) => {
    setPreviewModel(model);
    setCapturedImage(model.img);
    stopCamera();
    const profile = MODEL_DIAGNOSTIC_PROFILES[model.id] || MODEL_DIAGNOSTIC_PROFILES['model-1-warm'];
    startAnalysis(profile);
  };

  const startAnalysis = (customResult = null) => {
    clearTimers();
    setStep('analyzing');
    setAnalyzingProgress(12);
    setAnalyzingStatus('Lập bản đồ lưới 478 điểm giải phẫu khuôn mặt...');

    timersRef.current.push(
      setTimeout(() => {
        setAnalyzingProgress(40);
        setAnalyzingStatus('Đo độ phản chiếu bã nhờn & lỗ chân lông vùng chữ T...');
      }, 600),
      setTimeout(() => {
        setAnalyzingProgress(72);
        setAnalyzingStatus('Quét mật độ hắc tố Melanin & mao mạch dưới biểu bì...');
      }, 1250),
      setTimeout(() => {
        setAnalyzingProgress(94);
        setAnalyzingStatus('Thiết lập phác đồ hoạt chất INCI chuẩn Da liễu...');
      }, 1900),
      setTimeout(() => {
        setAnalyzingProgress(100);
        setAnalysisResult(customResult || MODEL_DIAGNOSTIC_PROFILES['model-1-warm']);
        setStep('result');
      }, 2400)
    );
  };

  const handleResetScan = () => {
    clearTimers();
    setStep('capture');
    setAnalysisResult(null);
    setAnalyzingProgress(0);
  };

  const handleApplyToSkinProfile = () => {
    if (onUpdateSkinProfile && analysisResult) {
      const normKey = String(analysisResult.profileKey || 'OILY').toUpperCase();
      onUpdateSkinProfile({
        skinType: normKey,
        concerns: analysisResult.skinConcerns || [],
        sensitivity: normKey === 'SENSITIVE' ? 'high' : 'medium',
        skinScore: analysisResult.skinScore,
        ...(analysisResult.detectedSkin?.hexColor
          ? {
              skinToneHex: analysisResult.detectedSkin.hexColor,
              skinUndertone: analysisResult.detectedSkin.undertone
            }
          : {})
      });
    }
    onAddToast?.({
      type: 'success',
      message: `Đã đồng bộ Hồ sơ làn da (${analysisResult?.skinScore}/100 điểm) từ AI Skin Scanner!`
    });
    onClose();
  };

  const handleAddFullRoutineToCart = () => {
    if (!analysisResult?.prescribedRoutine) return;
    analysisResult.prescribedRoutine.forEach(({ product: prod }) => {
      if (prod && onAddToCart) {
        onAddToCart({
          id: prod.id,
          name: prod.name,
          variantTitle: prod.variants?.[0]?.title || 'Tiêu chuẩn',
          variantSku: prod.variants?.[0]?.sku || `${prod.id}-STD`,
          shopId: prod.shopId,
          price: prod.variants?.[0]?.price ?? prod.price ?? 0,
          quantity: 1,
          image: prod.images?.[0]
        });
      }
    });
    onAddToast?.({
      type: 'success',
      message: 'Đã thêm trọn bộ 3 sản phẩm theo phác đồ Da liễu AI vào giỏ hàng!'
    });
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        stopCamera();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const modalContent = (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          stopCamera();
          onClose();
        }
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: 'rgba(6, 13, 12, 0.88)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px',
        animation: 'fadeIn 200ms ease'
      }}
    >
      <div
        style={{
          width: '980px',
          maxWidth: '98vw',
          maxHeight: '93vh',
          background: 'linear-gradient(160deg, #0D1715 0%, #091110 60%, #0D1418 100%)',
          border: '1px solid rgba(52, 211, 153, 0.28)',
          borderRadius: '26px',
          boxShadow: '0 32px 80px -12px rgba(0,0,0,0.85), inset 0 1px 0 rgba(167,243,208,0.1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          color: '#F3FAF7'
        }}
      >
        {/* CLINICAL LUXURY HEADER */}
        <div
          style={{
            padding: '15px 24px',
            borderBottom: '1px solid rgba(52, 211, 153, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            background: 'linear-gradient(90deg, rgba(13,26,23,0.98) 0%, rgba(9,17,16,0.98) 100%)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '13px',
                background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 18px rgba(16, 185, 129, 0.35)',
                color: '#FFFFFF'
              }}
            >
              <ScanFace size={21} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                <h3
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    fontSize: '21px',
                    fontWeight: 700,
                    margin: 0,
                    color: '#F7FDFB',
                    letterSpacing: '0.02em'
                  }}
                >
                  Aura Clinical Skin Scanner
                </h3>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    background: 'rgba(16, 185, 129, 0.16)',
                    color: '#6EE7B7',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    border: '1px solid rgba(52, 211, 153, 0.35)'
                  }}
                >
                  Chẩn Đoán VISIA 5 Chỉ Số
                </span>
              </div>
              <p style={{ fontSize: '11.5px', color: '#94B3A8', margin: '1px 0 0 0' }}>
                Phân tích biểu bì theo phân vùng khuôn mặt, tuổi da sinh học & gợi ý hoạt chất INCI
              </p>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            {step === 'result' && (
              <button
                type="button"
                onClick={handleResetScan}
                style={{
                  padding: '7px 12px',
                  borderRadius: '10px',
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  border: '1px solid rgba(52, 211, 153, 0.25)',
                  color: '#A7F3D0',
                  fontSize: '11.5px',
                  fontWeight: 650,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  cursor: 'pointer'
                }}
              >
                <RefreshCw size={13} /> Quét lại
              </button>
            )}
            <button
              type="button"
              onClick={() => { stopCamera(); onClose(); }}
              aria-label="Đóng máy soi da"
              style={{
                background: 'rgba(255,255,255,0.07)',
                border: '1px solid rgba(255,255,255,0.14)',
                borderRadius: '50%',
                width: '35px',
                height: '35px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#D1FAE5',
                cursor: 'pointer'
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Camera Error Banner */}
        {cameraError && (
          <div
            style={{
              padding: '10px 24px',
              backgroundColor: 'rgba(239, 68, 68, 0.14)',
              borderBottom: '1px solid rgba(239, 68, 68, 0.3)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              fontSize: '12px',
              color: '#FECACA'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={15} style={{ color: '#F87171', flexShrink: 0 }} />
              <span>{cameraError}</span>
            </div>
            <button
              type="button"
              onClick={() => setCameraError(null)}
              style={{ background: 'none', border: 'none', color: '#FCA5A5', textDecoration: 'underline', fontSize: '11.5px', cursor: 'pointer' }}
            >
              Đóng
            </button>
          </div>
        )}

        {/* BODY */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '22px 24px' }}>
          {/* STEP 1: CAPTURE VIEWFINDER */}
          {step === 'capture' && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.15fr', gap: '24px', alignItems: 'stretch' }}>
              {/* Left: Clinical HUD Viewfinder */}
              <div
                style={{
                  minHeight: '390px',
                  background: '#060C0B',
                  borderRadius: '20px',
                  position: 'relative',
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  border: '1px solid rgba(52, 211, 153, 0.28)',
                  boxShadow: 'inset 0 0 40px rgba(16, 185, 129, 0.12)'
                }}
              >
                {isCameraActive ? (
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    style={{ width: '100%', height: '100%', objectFit: 'cover', transform: 'scaleX(-1)' }}
                  />
                ) : (
                  <>
                    {/* Soft Portrait Preview behind HUD */}
                    <img
                      src={previewModel.img}
                      alt={previewModel.name}
                      style={{
                        position: 'absolute',
                        inset: 0,
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        opacity: 0.42,
                        filter: 'contrast(1.06) saturate(0.9)'
                      }}
                    />
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'radial-gradient(circle at 50% 45%, rgba(6, 18, 15, 0.15) 0%, rgba(6, 12, 11, 0.85) 85%)'
                      }}
                    />
                  </>
                )}

                {/* HUD Corner Brackets */}
                {[
                  { top: 16, left: 16, borderTop: '2px solid #34d399', borderLeft: '2px solid #34d399' },
                  { top: 16, right: 16, borderTop: '2px solid #34d399', borderRight: '2px solid #34d399' },
                  { bottom: 16, left: 16, borderBottom: '2px solid #34d399', borderLeft: '2px solid #34d399' },
                  { bottom: 16, right: 16, borderBottom: '2px solid #34d399', borderRight: '2px solid #34d399' }
                ].map((pos, idx) => (
                  <div
                    key={idx}
                    style={{ position: 'absolute', width: '24px', height: '24px', borderRadius: '4px', pointerEvents: 'none', ...pos }}
                  />
                ))}

                {/* Oval Clinical Face Guide */}
                <div
                  style={{
                    position: 'relative',
                    width: '192px',
                    height: '252px',
                    border: '1.5px dashed rgba(110, 231, 183, 0.78)',
                    borderRadius: '50%',
                    boxShadow: '0 0 32px rgba(16, 185, 129, 0.28), inset 0 0 24px rgba(16, 185, 129, 0.14)',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'flex-end',
                    paddingBottom: '18px',
                    pointerEvents: 'none',
                    zIndex: 2
                  }}
                >
                  <span
                    style={{
                      fontSize: '10px',
                      fontWeight: 750,
                      letterSpacing: '0.08em',
                      textTransform: 'uppercase',
                      color: '#A7F3D0',
                      backgroundColor: 'rgba(6, 18, 15, 0.78)',
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: '1px solid rgba(52, 211, 153, 0.35)'
                    }}
                  >
                    {isCameraActive ? 'Căn mặt vào khung bầu dục' : 'Sẵn sàng quét 5 chỉ số'}
                  </span>
                </div>

                {/* Live Telemetry Top Badge */}
                <div
                  style={{
                    position: 'absolute',
                    top: '14px',
                    left: '50%',
                    transform: 'translateX(-50%)',
                    background: 'rgba(6, 18, 15, 0.84)',
                    backdropFilter: 'blur(8px)',
                    color: '#6EE7B7',
                    border: '1px solid rgba(52, 211, 153, 0.3)',
                    borderRadius: '999px',
                    padding: '4px 12px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    zIndex: 3
                  }}
                >
                  <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#10b981' }} />
                  {isCameraActive ? 'Camera Trực Tiếp HD' : `Đang xem trước: ${previewModel.shortLabel}`}
                </div>
              </div>

              {/* Right: Scan Method & 3 Studio Models */}
              <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '16px' }}>
                <div>
                  <div style={{ fontSize: '10.5px', fontWeight: 750, color: '#D4AF6A', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '4px' }}>
                    Quy trình phân tích quang học
                  </div>
                  <h4 style={{ fontSize: '18px', fontWeight: 800, color: '#F7FDFB', margin: 0 }}>
                    Chọn Nguồn Ảnh Phân Tích Làn Da
                  </h4>
                  <p style={{ fontSize: '12.5px', color: '#94B3A8', lineHeight: 1.55, margin: '6px 0 0 0' }}>
                    Hệ thống đo đạc độ bóng bã nhờn, mật độ hắc tố Melanin, vi điểm mụn ẩn và độ nguyên vẹn hàng rào lipid trên 3 phân vùng khuôn mặt.
                  </p>
                </div>

                {/* Camera / Upload CTAs */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                  {isCameraActive ? (
                    <button
                      type="button"
                      onClick={capturePhotoFromVideo}
                      style={{
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: '#ffffff',
                        border: 'none',
                        borderRadius: '13px',
                        padding: '13px',
                        fontSize: '13.5px',
                        fontWeight: 800,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        boxShadow: '0 8px 24px rgba(16,185,129,0.35)'
                      }}
                    >
                      <Camera size={18} /> Chụp & Chẩn Đoán Ngay
                    </button>
                  ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: '10px' }}>
                      <button
                        type="button"
                        onClick={startCamera}
                        style={{
                          background: 'linear-gradient(135deg, #10b981 0%, #047857 100%)',
                          color: '#ffffff',
                          border: '1px solid rgba(167, 243, 208, 0.35)',
                          borderRadius: '12px',
                          padding: '12px',
                          fontSize: '12.5px',
                          fontWeight: 750,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '7px',
                          boxShadow: '0 6px 20px rgba(16, 185, 129, 0.28)'
                        }}
                      >
                        <Camera size={16} /> Bật Camera Soi Da
                      </button>

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        style={{
                          padding: '12px',
                          borderRadius: '12px',
                          border: '1px solid rgba(255,255,255,0.16)',
                          background: 'rgba(255,255,255,0.05)',
                          color: '#E2F7EE',
                          fontSize: '12.5px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '6px'
                        }}
                      >
                        <Upload size={15} /> Tải Ảnh Mặt Mộc
                      </button>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileUpload}
                        style={{ display: 'none' }}
                      />
                    </div>
                  )}
                </div>

                {/* Divider */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(52, 211, 153, 0.18)' }} />
                  <span style={{ fontSize: '10.5px', color: '#D4AF6A', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                    Trải Nghiệm Nhanh Với Mẫu Studio
                  </span>
                  <div style={{ flex: 1, height: '1px', background: 'rgba(52, 211, 153, 0.18)' }} />
                </div>

                {/* 3 Studio Models Grid */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px' }}>
                  {PRESET_MODELS.map((model) => {
                    const prof = MODEL_DIAGNOSTIC_PROFILES[model.id];
                    const isHover = previewModel.id === model.id;
                    return (
                      <button
                        key={model.id}
                        type="button"
                        onMouseEnter={() => setPreviewModel(model)}
                        onClick={() => handleSelectModel(model)}
                        style={{
                          padding: '12px 9px',
                          borderRadius: '15px',
                          border: isHover ? '1.5px solid #34d399' : '1px solid rgba(255,255,255,0.1)',
                          background: isHover ? 'rgba(16, 185, 129, 0.12)' : 'rgba(255,255,255,0.03)',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          textAlign: 'center',
                          gap: '6px',
                          transition: 'all 150ms ease'
                        }}
                      >
                        <div style={{ width: '58px', height: '58px', borderRadius: '50%', overflow: 'hidden', border: `2px solid ${model.skinHex}` }}>
                          <img src={model.img} alt={model.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                        </div>
                        <div style={{ fontSize: '12px', fontWeight: 750, color: '#F7FDFB' }}>
                          {model.shortLabel}
                        </div>
                        <div style={{ fontSize: '10px', color: '#94B3A8', lineHeight: 1.3 }}>
                          {model.id === 'model-1-warm' ? 'Hỗn hợp dầu • Mụn ẩn' : model.id === 'model-2-fair' ? 'Nhạy cảm • Đỏ mao mạch' : 'Da thường • Khỏe cân bằng'}
                        </div>
                        <span
                          style={{
                            marginTop: '2px',
                            fontSize: '10px',
                            fontWeight: 750,
                            color: '#6EE7B7',
                            background: 'rgba(16, 185, 129, 0.15)',
                            padding: '2px 8px',
                            borderRadius: '999px'
                          }}
                        >
                          Quét ngay →
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CLINICAL LASER SCANNING ANIMATION */}
          {step === 'analyzing' && (
            <div style={{ textAlign: 'center', padding: '32px 20px' }}>
              <div style={{ position: 'relative', width: '210px', height: '210px', margin: '0 auto 24px auto', borderRadius: '50%', overflow: 'hidden', border: '2px solid rgba(52, 211, 153, 0.65)', boxShadow: '0 0 40px rgba(16, 185, 129, 0.25)' }}>
                <img
                  src={capturedImage}
                  alt="Scanning"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', filter: 'contrast(1.08)' }}
                />
                {/* Geometric Face Mesh SVG Wireframe Overlay */}
                <svg
                  viewBox="0 0 200 200"
                  style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', opacity: 0.65 }}
                >
                  <ellipse cx="100" cy="100" rx="64" ry="82" fill="none" stroke="#34d399" strokeWidth="1" strokeDasharray="4 3" />
                  <line x1="100" y1="18" x2="100" y2="182" stroke="#34d399" strokeWidth="0.7" />
                  <line x1="36" y1="88" x2="164" y2="88" stroke="#34d399" strokeWidth="0.7" />
                  <line x1="46" y1="132" x2="154" y2="132" stroke="#34d399" strokeWidth="0.7" />
                  <polygon points="100,45 64,90 100,155 136,90" fill="none" stroke="#6ee7b7" strokeWidth="0.9" />
                  {[[68, 86], [132, 86], [100, 108], [76, 126], [124, 126], [100, 146]].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r="2.6" fill="#a7f3d0" />
                  ))}
                </svg>

                {/* Moving Laser Beam */}
                <div
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: 'linear-gradient(90deg, transparent, #34d399, #d4af6a, #34d399, transparent)',
                    boxShadow: '0 0 18px 3px rgba(52, 211, 153, 0.85)',
                    top: `${analyzingProgress}%`,
                    transition: 'top 0.45s ease'
                  }}
                />
              </div>

              <h4 style={{ fontFamily: '"Cormorant Garamond", Georgia, serif', fontSize: '24px', fontWeight: 700, color: '#F7FDFB', margin: '0 0 6px 0' }}>
                AI Đang Phân Tích Cấu Trúc Biểu Bì
              </h4>
              <p style={{ fontSize: '13px', color: '#6EE7B7', fontWeight: 600, marginBottom: '20px' }}>
                {analyzingStatus}
              </p>

              <div style={{ width: '360px', maxWidth: '100%', height: '7px', background: 'rgba(255,255,255,0.08)', borderRadius: '999px', margin: '0 auto', overflow: 'hidden' }}>
                <div
                  style={{
                    width: `${analyzingProgress}%`,
                    height: '100%',
                    background: 'linear-gradient(90deg, #10b981, #d4af6a)',
                    transition: 'width 0.4s ease'
                  }}
                />
              </div>
              <span style={{ fontSize: '12px', fontWeight: 750, color: '#94B3A8', marginTop: '8px', display: 'block', fontVariantNumeric: 'tabular-nums' }}>
                {analyzingProgress}% hoàn tất
              </span>
            </div>
          )}

          {/* STEP 3: CLINICAL VISIA DIAGNOSTIC REPORT */}
          {step === 'result' && analysisResult && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
              {/* Top Diagnostic Banner */}
              <div
                style={{
                  padding: '18px 20px',
                  borderRadius: '18px',
                  background: 'linear-gradient(135deg, rgba(16, 185, 129, 0.14) 0%, rgba(212, 175, 106, 0.08) 100%)',
                  border: '1px solid rgba(52, 211, 153, 0.3)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '18px',
                  flexWrap: 'wrap'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px', flex: 1, minWidth: '280px' }}>
                  <ScoreRing score={analysisResult.skinScore} />
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                      <span style={{ fontSize: '10.5px', fontWeight: 750, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
                        Hồ Sơ Chẩn Đoán Da Liễu
                      </span>
                      <span style={{ fontSize: '10.5px', fontWeight: 750, color: '#F5E1B9', background: 'rgba(212,175,106,0.18)', border: '1px solid rgba(212,175,106,0.35)', padding: '2px 8px', borderRadius: '999px' }}>
                        Tuổi da sinh học: {analysisResult.skinAge} tuổi
                      </span>
                    </div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, color: '#F7FDFB', margin: '4px 0' }}>
                      {analysisResult.skinType}
                    </h3>
                    <p style={{ fontSize: '12px', color: '#B5CEC4', margin: '0 0 8px 0', lineHeight: 1.45 }}>
                      {analysisResult.summary}
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {analysisResult.skinConcerns.map((c, i) => (
                        <span
                          key={i}
                          style={{
                            fontSize: '10.5px',
                            fontWeight: 650,
                            background: 'rgba(6, 18, 15, 0.7)',
                            color: '#A7F3D0',
                            padding: '3px 9px',
                            borderRadius: '999px',
                            border: '1px solid rgba(52, 211, 153, 0.28)'
                          }}
                        >
                          {c}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleApplyToSkinProfile}
                  style={{
                    background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: '#ffffff',
                    border: '1px solid rgba(167, 243, 208, 0.4)',
                    borderRadius: '12px',
                    padding: '11px 16px',
                    fontSize: '12px',
                    fontWeight: 750,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '7px',
                    boxShadow: '0 6px 18px rgba(16, 185, 129, 0.3)',
                    flexShrink: 0
                  }}
                >
                  <CheckCircle2 size={16} /> Đồng Bộ Hồ Sơ Da
                </button>
              </div>

              {/* 2-Column Middle Section: 5-Axis Radar Chart + Zone-by-Zone & INCI Matrix */}
              <div style={{ display: 'grid', gridTemplateColumns: '0.92fr 1.25fr', gap: '16px' }}>
                {/* Left: SVG Radar Chart */}
                <div
                  style={{
                    padding: '16px',
                    borderRadius: '16px',
                    background: 'rgba(255,255,255,0.025)',
                    border: '1px solid rgba(52, 211, 153, 0.2)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'center'
                  }}
                >
                  <div style={{ fontSize: '11px', fontWeight: 750, color: '#6EE7B7', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '6px', textAlign: 'center' }}>
                    Biểu Đồ Radar 5 Chỉ Số Biểu Bì
                  </div>
                  <SkinRadarChart metrics={analysisResult.metrics} />
                </div>

                {/* Right: Zone Breakdown + INCI Recommend / Avoid */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {/* Zone-by-Zone */}
                  <div style={{ padding: '14px 16px', borderRadius: '16px', background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.08)' }}>
                    <div style={{ fontSize: '11px', fontWeight: 750, color: '#D4AF6A', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: '9px' }}>
                      Đánh Giá Từng Phân Vùng Khuôn Mặt
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                      {analysisResult.zones.map((z, idx) => (
                        <div key={idx} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: '10px', paddingBottom: idx < 2 ? '8px' : 0, borderBottom: idx < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
                          <div>
                            <div style={{ fontSize: '12px', fontWeight: 750, color: '#F3FAF7' }}>{z.zone}</div>
                            <div style={{ fontSize: '11px', color: '#94B3A8', marginTop: '2px' }}>{z.note}</div>
                          </div>
                          <span
                            style={{
                              fontSize: '10px',
                              fontWeight: 750,
                              padding: '3px 8px',
                              borderRadius: '999px',
                              whiteSpace: 'nowrap',
                              background: z.level === 'good' ? 'rgba(16, 185, 129, 0.16)' : 'rgba(245, 158, 11, 0.16)',
                              color: z.level === 'good' ? '#6EE7B7' : '#FCD34D',
                              border: z.level === 'good' ? '1px solid rgba(52, 211, 153, 0.3)' : '1px solid rgba(251, 191, 36, 0.3)'
                            }}
                          >
                            {z.status}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* INCI Recommend / Avoid */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                    <div style={{ padding: '12px 13px', borderRadius: '14px', background: 'rgba(16, 185, 129, 0.08)', border: '1px solid rgba(52, 211, 153, 0.22)' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 750, color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '7px' }}>
                        <FlaskConical size={12} /> Hoạt Chất Nên Dùng
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {analysisResult.inciRecommend.map((ing, i) => (
                          <span key={i} style={{ fontSize: '10.5px', fontWeight: 650, color: '#ECFDF5', background: 'rgba(16,185,129,0.2)', padding: '2px 7px', borderRadius: '6px' }}>
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div style={{ padding: '12px 13px', borderRadius: '14px', background: 'rgba(244, 63, 94, 0.08)', border: '1px solid rgba(244, 63, 94, 0.22)' }}>
                      <div style={{ fontSize: '10.5px', fontWeight: 750, color: '#FDA4AF', display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '7px' }}>
                        <Ban size={12} /> Cần Hạn Chế
                      </div>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                        {analysisResult.inciAvoid.map((ing, i) => (
                          <span key={i} style={{ fontSize: '10.5px', fontWeight: 650, color: '#FFE4E6', background: 'rgba(244,63,94,0.18)', padding: '2px 7px', borderRadius: '6px' }}>
                            {ing}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5 Metric Bars Row */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '9px' }}>
                {analysisResult.metrics.map((m, idx) => (
                  <div
                    key={idx}
                    style={{
                      padding: '11px 12px',
                      borderRadius: '14px',
                      background: 'rgba(255,255,255,0.03)',
                      border: '1px solid rgba(255,255,255,0.08)'
                    }}
                  >
                    <div style={{ fontSize: '11px', fontWeight: 700, color: '#D1EAE0', marginBottom: '6px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {m.short}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: '6px' }}>
                      <span style={{ fontSize: '18px', fontWeight: 900, color: m.status === 'good' ? '#34d399' : '#fbbf24', fontVariantNumeric: 'tabular-nums' }}>
                        {m.score}
                      </span>
                      <span style={{ fontSize: '10px', color: '#7D9B90' }}>/100</span>
                    </div>
                    <div style={{ height: '4px', borderRadius: '999px', background: 'rgba(255,255,255,0.08)', overflow: 'hidden', marginBottom: '6px' }}>
                      <div style={{ width: `${m.score}%`, height: '100%', background: m.status === 'good' ? '#10b981' : '#f59e0b' }} />
                    </div>
                    <div style={{ fontSize: '10px', color: '#94B3A8' }}>{m.level}</div>
                  </div>
                ))}
              </div>

              {/* Prescribed 3-Step Clinical Routine */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', gap: '12px', flexWrap: 'wrap' }}>
                  <div>
                    <h4 style={{ fontSize: '14.5px', fontWeight: 800, color: '#F7FDFB', margin: 0, display: 'flex', alignItems: 'center', gap: '7px' }}>
                      <ShieldCheck size={16} style={{ color: '#34d399' }} />
                      Phác Đồ 3 Bước Dược Mỹ Phẩm Đề Xuất (Chuẩn CBMP)
                    </h4>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddFullRoutineToCart}
                    style={{
                      background: 'linear-gradient(135deg, #D4AF6A 0%, #B48A42 100%)',
                      color: '#120E0B',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 15px',
                      fontSize: '11.5px',
                      fontWeight: 800,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <ShoppingBag size={14} /> Thêm Cả Bộ 3 Bước Vào Giỏ
                  </button>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '13px' }}>
                  {analysisResult.prescribedRoutine.map(({ stepLabel, product: prod }, pIdx) => {
                    if (!prod) return null;
                    return (
                      <div
                        key={`${prod.id}-${pIdx}`}
                        style={{
                          padding: '12px',
                          borderRadius: '16px',
                          border: '1px solid rgba(255,255,255,0.1)',
                          background: 'rgba(255,255,255,0.03)',
                          display: 'flex',
                          flexDirection: 'column'
                        }}
                      >
                        <div style={{ position: 'relative', height: '130px', borderRadius: '11px', overflow: 'hidden', marginBottom: '10px', backgroundColor: '#131D1B' }}>
                          <img src={prod.images?.[0]} alt={prod.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          <span
                            style={{
                              position: 'absolute',
                              top: '7px',
                              left: '7px',
                              background: 'rgba(9, 17, 16, 0.88)',
                              color: '#6EE7B7',
                              border: '1px solid rgba(52, 211, 153, 0.35)',
                              fontSize: '10px',
                              fontWeight: 750,
                              padding: '3px 8px',
                              borderRadius: '999px'
                            }}
                          >
                            {stepLabel}
                          </span>
                        </div>

                        <div style={{ fontSize: '10px', fontWeight: 750, color: '#D4AF6A', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                          {prod.brand}
                        </div>
                        <h5 style={{ fontSize: '12.5px', fontWeight: 700, color: '#F7FDFB', margin: '3px 0 8px 0', lineHeight: 1.35, minHeight: '34px', overflow: 'hidden' }}>
                          {prod.name}
                        </h5>

                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                          <span style={{ fontSize: '13.5px', fontWeight: 850, color: '#6EE7B7', fontVariantNumeric: 'tabular-nums' }}>
                            {(prod.variants?.[0]?.price ?? prod.price ?? 0).toLocaleString('vi-VN')}&nbsp;đ
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              if (onSelectProduct) onSelectProduct(prod);
                              onClose();
                            }}
                            style={{
                              padding: '5px 10px',
                              background: 'rgba(255,255,255,0.07)',
                              border: '1px solid rgba(255,255,255,0.14)',
                              borderRadius: '8px',
                              fontSize: '11px',
                              fontWeight: 700,
                              color: '#E2F7EE',
                              cursor: 'pointer',
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: '4px'
                            }}
                          >
                            Chi tiết <ArrowRight size={11} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
