// frontend/src/features/vto/VirtualTryOnModal.jsx
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { createPortal } from 'react-dom';
import {
  Sparkles,
  X,
  Camera,
  Upload,
  ShoppingBag,
  Bot,
  ZoomIn,
  User,
  Sliders,
  Sparkle,
  RotateCcw,
  Sun,
  Moon,
  SunMedium,
  SplitSquareHorizontal,
  Download,
  Wand2,
  ChevronDown,
  Search,
  Send,
  Check
} from 'lucide-react';
import { apiSaveSkinProfile, streamAdvisorChat } from '../../api';
import {
  renderCompleteMakeupLook,
  FaceMeshJitterFilter,
  detectSkinTone,
  classifyPersonalColorSeason,
  computeShadeHarmonyScore,
  recommendBestShadeForSkin
} from './vtoEngine';
import {
  getVideoFaceLandmarker,
  detectFaceInImage,
  computeCoverCrop,
  mapLandmarksToCoverCanvas
} from './engine/faceLandmarkerService';
import {
  getRealVtoCatalog,
  getDefaultRealVtoProducts,
  buildRealCuratedLooks,
  normalizeVtoShades,
  buildVtoColoristAnalysis
} from './vtoCatalogMapper';
import { LIP_OUTER_LOOP } from './faceLandmarks';
import presetLandmarksData from './presetLandmarks.json';

// High-resolution models with 478 MediaPipe 3D landmarks
export const PRESET_MODELS = [
  {
    id: 'model-1-warm',
    name: 'Mẫu 1: Tone Ấm (Asian Warm)',
    shortLabel: 'Tone Ấm',
    skinTone: 'WARM',
    skinHex: '#E8C6A8',
    itaAngle: 34.5,
    fileName: 'model1_warm.jpg',
    img: '/models/model1_warm.jpg',
    landmarks: presetLandmarksData['model1_warm.jpg']
  },
  {
    id: 'model-2-fair',
    name: 'Mẫu 2: Tone Sáng (Fair Radiant)',
    shortLabel: 'Tone Sáng',
    skinTone: 'COOL',
    skinHex: '#F6DDD0',
    itaAngle: 42.0,
    fileName: 'model2_fair.jpg',
    img: '/models/model2_fair.jpg',
    landmarks: presetLandmarksData['model2_fair.jpg']
  },
  {
    id: 'model-3-medium',
    name: 'Mẫu 3: Tone Tự Nhiên (Neutral Medium)',
    shortLabel: 'Tự Nhiên',
    skinTone: 'NEUTRAL',
    skinHex: '#E2B895',
    itaAngle: 28.5,
    fileName: 'model3_medium.jpg',
    img: '/models/model3_medium.jpg',
    landmarks: presetLandmarksData['model3_medium.jpg']
  }
];

const FINISH_VI = {
  MATTE: 'Lì mịn',
  VELVET: 'Nhung mềm',
  GLOSSY: 'Căng bóng',
  SATIN: 'Satin mịn',
  SHIMMER: 'Ánh nhũ',
  DEWY: 'Căng mọng'
};

const UNDERTONE_VI = {
  ALL: 'Mọi tông da',
  WARM: 'Da Ấm',
  COOL: 'Da Lạnh',
  NEUTRAL: 'Trung Tính'
};

// Calibrated Haute Couture VTO Catalog with rich, vivid, realistic shades
export const DEFAULT_VTO_CATALOG = {
  LIPSTICK: {
    categoryName: 'Son môi',
    shortName: 'Son môi',
    defaultProduct: {
      id: 'prod-vto-lip',
      name: 'Son Lì Nhung Cao Cấp Aura Rouge Velvet',
      price: 390000,
      brand: 'Aura Couture'
    },
    shades: [
      { skuCode: 'LIP-01', shadeName: '01 Ruby Velvet (Đỏ Nhung)', hexColor: '#A61124', finishType: 'MATTE', opacity: 0.86, glossiness: 0.08, shimmerIntensity: 0.0, bestUndertone: 'ALL' },
      { skuCode: 'LIP-02', shadeName: '02 Brick Terracotta (Đỏ Gạch)', hexColor: '#B83D2B', finishType: 'VELVET', opacity: 0.84, glossiness: 0.16, shimmerIntensity: 0.0, bestUndertone: 'WARM' },
      { skuCode: 'LIP-03', shadeName: '03 Peach Gloss (Cam Đào Mọng)', hexColor: '#E55B6E', finishType: 'GLOSSY', opacity: 0.80, glossiness: 0.88, shimmerIntensity: 0.18, bestUndertone: 'WARM' },
      { skuCode: 'LIP-04', shadeName: '04 Berry Plum (Hồng Mận Tây)', hexColor: '#7A203E', finishType: 'SATIN', opacity: 0.85, glossiness: 0.42, shimmerIntensity: 0.0, bestUndertone: 'COOL' },
      { skuCode: 'LIP-05', shadeName: '05 Sunset Coral (Cam San Hô)', hexColor: '#E84F37', finishType: 'MATTE', opacity: 0.84, glossiness: 0.12, shimmerIntensity: 0.0, bestUndertone: 'WARM' },
      { skuCode: 'LIP-06', shadeName: '06 Rosewood MLBB (Hồng Đất)', hexColor: '#C84458', finishType: 'VELVET', opacity: 0.84, glossiness: 0.22, shimmerIntensity: 0.0, bestUndertone: 'ALL' }
    ]
  },
  BLUSH: {
    categoryName: 'Phấn má',
    shortName: 'Phấn má',
    defaultProduct: {
      id: 'prod-vto-blush',
      name: 'Phấn Má Lụa Tán Mịn Aura Silk Cheek',
      price: 320000,
      brand: 'Aura Couture'
    },
    shades: [
      { skuCode: 'BLUSH-01', shadeName: '01 Coral Sunset (Cam San Hô)', hexColor: '#EC6860', finishType: 'MATTE', opacity: 0.68, glossiness: 0.0, shimmerIntensity: 0.0, bestUndertone: 'WARM' },
      { skuCode: 'BLUSH-02', shadeName: '02 Rose Petal (Hồng Đào Pháp)', hexColor: '#E65886', finishType: 'SATIN', opacity: 0.66, glossiness: 0.2, shimmerIntensity: 0.25, bestUndertone: 'COOL' },
      { skuCode: 'BLUSH-03', shadeName: '03 Warm Terracotta (Cam Đất)', hexColor: '#C6543E', finishType: 'MATTE', opacity: 0.68, glossiness: 0.0, shimmerIntensity: 0.0, bestUndertone: 'WARM' },
      { skuCode: 'BLUSH-04', shadeName: '04 Berry Flush (Hồng Mận)', hexColor: '#AF325B', finishType: 'VELVET', opacity: 0.64, glossiness: 0.1, shimmerIntensity: 0.0, bestUndertone: 'COOL' },
      { skuCode: 'BLUSH-05', shadeName: '05 Apricot Glow (Cam Mơ Nhũ)', hexColor: '#EE7B52', finishType: 'SHIMMER', opacity: 0.66, glossiness: 0.25, shimmerIntensity: 0.38, bestUndertone: 'WARM' },
      { skuCode: 'BLUSH-06', shadeName: '06 Mauve Silk (Hồng Khô Tây)', hexColor: '#BA5672', finishType: 'SATIN', opacity: 0.66, glossiness: 0.15, shimmerIntensity: 0.20, bestUndertone: 'ALL' }
    ]
  },
  EYESHADOW: {
    categoryName: 'Phấn mắt',
    shortName: 'Phấn mắt',
    defaultProduct: {
      id: 'prod-vto-eye',
      name: 'Bảng Phấn Mắt Couture 6 Ô Nhũ & Lì',
      price: 460000,
      brand: 'Aura Couture'
    },
    shades: [
      { skuCode: 'EYE-01', shadeName: '01 Bronze Gold (Nâu Đồng Nhũ)', hexColor: '#9E5C32', finishType: 'SHIMMER', opacity: 0.78, glossiness: 0.3, shimmerIntensity: 0.75, bestUndertone: 'WARM' },
      { skuCode: 'EYE-02', shadeName: '02 Dusty Rose (Hồng Đất Paris)', hexColor: '#BA5B78', finishType: 'MATTE', opacity: 0.76, glossiness: 0.0, shimmerIntensity: 0.0, bestUndertone: 'COOL' },
      { skuCode: 'EYE-03', shadeName: '03 Champagne Silk (Vàng Sâm Panh)', hexColor: '#CFA03C', finishType: 'SHIMMER', opacity: 0.74, glossiness: 0.4, shimmerIntensity: 0.85, bestUndertone: 'ALL' },
      { skuCode: 'EYE-04', shadeName: '04 Smoky Plum (Tím Mận Khói)', hexColor: '#6E325C', finishType: 'SATIN', opacity: 0.80, glossiness: 0.2, shimmerIntensity: 0.45, bestUndertone: 'COOL' },
      { skuCode: 'EYE-05', shadeName: '05 Peach Coral (Cam Đào Ánh Ngọc)', hexColor: '#DC7056', finishType: 'SHIMMER', opacity: 0.74, glossiness: 0.3, shimmerIntensity: 0.55, bestUndertone: 'WARM' },
      { skuCode: 'EYE-06', shadeName: '06 Espresso Matte (Nâu Tây Sâu)', hexColor: '#5E3A2C', finishType: 'MATTE', opacity: 0.78, glossiness: 0.0, shimmerIntensity: 0.0, bestUndertone: 'ALL' }
    ]
  },
  FOUNDATION: {
    categoryName: 'Cushion / Nền',
    shortName: 'Kem nền',
    defaultProduct: {
      id: 'prod-vto-found',
      name: 'Cushion Kiềm Dầu Căng Bóng Aura Lumière',
      price: 540000,
      brand: 'Aura Couture'
    },
    shades: [
      { skuCode: 'FND-19C', shadeName: '19C Porcelain (Trắng Sứ)', hexColor: '#FCE8DC', finishType: 'SATIN', opacity: 0.42, glossiness: 0.2, shimmerIntensity: 0.0, bestUndertone: 'COOL' },
      { skuCode: 'FND-21N', shadeName: '21N Ivory (Sáng Tự Nhiên)', hexColor: '#F3D4C0', finishType: 'DEWY', opacity: 0.40, glossiness: 0.3, shimmerIntensity: 0.0, bestUndertone: 'ALL' },
      { skuCode: 'FND-23W', shadeName: '23W Sand (Trung Bình Ấm)', hexColor: '#E2B28E', finishType: 'MATTE', opacity: 0.42, glossiness: 0.0, shimmerIntensity: 0.0, bestUndertone: 'WARM' },
      { skuCode: 'FND-25W', shadeName: '25W Honey (Nâu Mật Ong)', hexColor: '#CE956C', finishType: 'SATIN', opacity: 0.44, glossiness: 0.15, shimmerIntensity: 0.0, bestUndertone: 'WARM' }
    ]
  }
};

const REAL_VTO_CATALOG = getRealVtoCatalog();
const DEFAULT_REAL_PRODUCTS = getDefaultRealVtoProducts();

// One-Click Curated Signature Looks backed 100% by real catalog products & SKUs
const CURATED_LOOKS = buildRealCuratedLooks();

/**
 * Calculates macro bounding crop around lips and maps all landmarks to the cropped viewport.
 */
function computeMacroTransform(landmarks) {
  if (!landmarks || landmarks.length === 0) return null;

  const xs = LIP_OUTER_LOOP.map(i => landmarks[i].x);
  const ys = LIP_OUTER_LOOP.map(i => landmarks[i].y);
  const minX = Math.min(...xs);
  const maxX = Math.max(...xs);
  const minY = Math.min(...ys);
  const maxY = Math.max(...ys);

  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const span = Math.max(maxX - minX, maxY - minY);
  const cropSize = Math.min(0.55, span * 2.3);

  const cropX = Math.max(0, Math.min(1 - cropSize, cx - cropSize / 2));
  const cropY = Math.max(0, Math.min(1 - cropSize, cy - cropSize / 2));

  const macroLandmarks = landmarks.map(pt => ({
    x: (pt.x - cropX) / cropSize,
    y: (pt.y - cropY) / cropSize,
    z: pt.z
  }));

  return { cropX, cropY, cropSize, macroLandmarks };
}

export default function VirtualTryOnModal({
  isOpen,
  onClose,
  initialProduct = null,
  initialVariant = null,
  currentUser = null,
  onAddToCart = () => {},
  onAddToast = () => {}
}) {
  // Input mode: 'preset' | 'camera' | 'upload'
  const [mode, setMode] = useState('preset');
  const [selectedModel, setSelectedModel] = useState(PRESET_MODELS[0]);
  const [isMacroView, setIsMacroView] = useState(false);
  const [uploadedImgUrl, setUploadedImgUrl] = useState(null);
  const [uploadedLandmarks, setUploadedLandmarks] = useState(null);

  // Studio Lighting: 'natural' | 'evening' | 'daylight'
  const [lightingMode, setLightingMode] = useState('natural');

  // Active Category tab: 'LIPSTICK' | 'BLUSH' | 'EYESHADOW' | 'FOUNDATION'
  const [activeTab, setActiveTab] = useState('LIPSTICK');

  // Active looks — initialized with real store flagship products (Romand + 3CE)
  const [activeProducts, setActiveProducts] = useState(() => ({
    LIPSTICK: DEFAULT_REAL_PRODUCTS.LIPSTICK || DEFAULT_VTO_CATALOG.LIPSTICK.defaultProduct,
    BLUSH: DEFAULT_REAL_PRODUCTS.BLUSH || DEFAULT_VTO_CATALOG.BLUSH.defaultProduct,
    EYESHADOW: DEFAULT_REAL_PRODUCTS.EYESHADOW || DEFAULT_VTO_CATALOG.EYESHADOW.defaultProduct,
    FOUNDATION: DEFAULT_REAL_PRODUCTS.FOUNDATION || DEFAULT_VTO_CATALOG.FOUNDATION.defaultProduct
  }));

  const [activeLooks, setActiveLooks] = useState(() => ({
    LIPSTICK: DEFAULT_REAL_PRODUCTS.LIPSTICK?.vtoConfig?.shades?.[0] || DEFAULT_VTO_CATALOG.LIPSTICK.shades[0],
    BLUSH: DEFAULT_REAL_PRODUCTS.BLUSH?.vtoConfig?.shades?.[1] || DEFAULT_VTO_CATALOG.BLUSH.shades[1],
    EYESHADOW: null,
    FOUNDATION: null
  }));
  const [activePresetId, setActivePresetId] = useState(null);

  // Split-slider (Before / After) comparison
  const [isSplitView, setIsSplitView] = useState(false);
  const [splitPos, setSplitPos] = useState(50);
  const isDraggingSplitRef = useRef(false);

  // Skin Analysis Result
  const [detectedSkin, setDetectedSkin] = useState({
    hexColor: PRESET_MODELS[0].skinHex,
    undertone: PRESET_MODELS[0].skinTone,
    itaAngle: PRESET_MODELS[0].itaAngle
  });
  const [isSavingSkin, setIsSavingSkin] = useState(false);
  const [skinSaveSuccess, setSkinSaveSuccess] = useState(false);

  // AI Advisor Drawer (Multi-turn Colorist)
  const [isAiDrawerOpen, setIsAiDrawerOpen] = useState(false);
  const [aiChatMessages, setAiChatMessages] = useState([]);
  const [isAiStreaming, setIsAiStreaming] = useState(false);
  const [aiFollowUpInput, setAiFollowUpInput] = useState('');

  // MediaPipe Tracking, Product Switcher & Face Notice
  const [isLandmarkerLoading, setIsLandmarkerLoading] = useState(false);
  const [landmarkerReady, setLandmarkerReady] = useState(false);
  const [faceDetectNotice, setFaceDetectNotice] = useState(null);
  const [isProductPickerOpen, setIsProductPickerOpen] = useState(false);
  const [productSearchTerm, setProductSearchTerm] = useState('');

  // Refs
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const cachedImgRef = useRef(null);
  const landmarkerRef = useRef(null);
  const lastWebcamSkinSampleRef = useRef(0);
  const aiAbortRef = useRef(null);
  const jitterFilterRef = useRef(new FaceMeshJitterFilter(478, 1.0, 0.007));
  const [cameraError, setCameraError] = useState(null);

  // GPU Optimization: Pause background animations ONLY while VTO Studio modal is OPEN
  useEffect(() => {
    if (!isOpen) {
      document.body.classList.remove('vto-active-no-anim');
      setIsProductPickerOpen(false);
      aiAbortRef.current?.abort?.();
      return;
    }
    document.body.classList.add('vto-active-no-anim');
    return () => {
      document.body.classList.remove('vto-active-no-anim');
      jitterFilterRef.current?.reset();
      aiAbortRef.current?.abort?.();
    };
  }, [isOpen]);

  // Initialize with initialProduct & initialVariant when modal opens
  useEffect(() => {
    if (!initialProduct) return;

    const vto = initialProduct.vtoConfig;
    if (vto && vto.category && vto.shades && vto.shades.length > 0) {
      const rawCat = String(vto.category || '').toUpperCase();
      const cat = DEFAULT_VTO_CATALOG[rawCat] ? rawCat : 'LIPSTICK';
      const normalizedShades = normalizeVtoShades(initialProduct, cat);
      const normalizedProduct = {
        ...initialProduct,
        price: initialProduct.price || initialProduct.variants?.[0]?.price || 295000,
        vtoConfig: { ...vto, category: cat, shades: normalizedShades }
      };
      setActiveTab(cat);

      let targetShade = normalizedShades[0];
      if (initialVariant) {
        const vSku = String(initialVariant.skuCode || initialVariant.sku || '').toLowerCase();
        const vName = String(initialVariant.name || initialVariant.title || initialVariant.attributes?.Shade || '').toLowerCase();
        const matched = normalizedShades.find(
          (s) =>
            (vSku && String(s.skuCode || '').toLowerCase() === vSku) ||
            (vName && s.shadeName && (vName.includes(s.shadeName.toLowerCase()) || s.shadeName.toLowerCase().includes(vName)))
        );
        if (matched) targetShade = matched;
      }

      setActiveLooks(prev => ({ ...prev, [cat]: targetShade }));
      setActiveProducts(prev => ({ ...prev, [cat]: normalizedProduct }));
    } else {
      const catName = (initialProduct.category || '').toLowerCase();
      const prodName = (initialProduct.name || '').toLowerCase();
      let detectedCat = null;
      if (catName.includes('son') || prodName.includes('son') || catName.includes('lipstick')) detectedCat = 'LIPSTICK';
      else if (catName.includes('má') || catName.includes('blush') || prodName.includes('má')) detectedCat = 'BLUSH';
      else if (catName.includes('nền') || catName.includes('cushion') || catName.includes('foundation')) detectedCat = 'FOUNDATION';
      else if (catName.includes('mắt') || catName.includes('eyeshadow') || prodName.includes('mắt')) detectedCat = 'EYESHADOW';

      if (detectedCat && DEFAULT_REAL_PRODUCTS[detectedCat]) {
        const realFallback = DEFAULT_REAL_PRODUCTS[detectedCat];
        setActiveTab(detectedCat);
        setActiveLooks(prev => ({ ...prev, [detectedCat]: realFallback.vtoConfig.shades[0] }));
        setActiveProducts(prev => ({ ...prev, [detectedCat]: realFallback }));
      } else {
        const realLip = DEFAULT_REAL_PRODUCTS.LIPSTICK || DEFAULT_VTO_CATALOG.LIPSTICK.defaultProduct;
        setActiveTab('LIPSTICK');
        setActiveLooks(prev => ({ ...prev, LIPSTICK: realLip.vtoConfig?.shades?.[0] || DEFAULT_VTO_CATALOG.LIPSTICK.shades[0] }));
        setActiveProducts(prev => ({ ...prev, LIPSTICK: realLip }));
      }
    }
  }, [initialProduct, initialVariant, isOpen]);

  // Update skin analysis when model changes
  useEffect(() => {
    if (mode === 'preset' && selectedModel) {
      setFaceDetectNotice(null);
      setDetectedSkin({
        hexColor: selectedModel.skinHex,
        undertone: selectedModel.skinTone,
        itaAngle: selectedModel.itaAngle
      });
    }
  }, [mode, selectedModel]);

  // Main canvas render frame using MediaPipe landmarks + Cover-Crop geometry
  const renderCurrentFrame = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width || 560;
    const h = canvas.height || 560;
    ctx.clearRect(0, 0, w, h);

    const splitRatio = isSplitView ? splitPos / 100 : 1.0;

    if (mode === 'camera' && videoRef.current && videoRef.current.readyState >= 2) {
      const vid = videoRef.current;
      const vw = vid.videoWidth || w;
      const vh = vid.videoHeight || h;
      const vCrop = computeCoverCrop(vw, vh, w, h);

      ctx.save();
      ctx.translate(w, 0);
      ctx.scale(-1, 1);
      ctx.drawImage(vid, vCrop.sx, vCrop.sy, vCrop.sw, vCrop.sh, 0, 0, w, h);
      ctx.restore();

      if (landmarkerRef.current) {
        try {
          const now = performance.now();
          const res = landmarkerRef.current.detectForVideo(vid, now);
          if (res.faceLandmarks && res.faceLandmarks.length > 0) {
            const rawLandmarks = res.faceLandmarks[0];
            const covered = mapLandmarksToCoverCanvas(rawLandmarks, vw, vh, w, h);
            const mirrored = covered.map(p => ({ x: 1 - p.x, y: p.y, z: p.z }));
            const smoothed = jitterFilterRef.current.filterLandmarks(mirrored);

            if (now - lastWebcamSkinSampleRef.current > 2500) {
              lastWebcamSkinSampleRef.current = now;
              const liveSkin = detectSkinTone(ctx, smoothed, w, h);
              if (liveSkin?.hexColor) {
                setDetectedSkin({
                  hexColor: liveSkin.hexColor,
                  undertone: liveSkin.undertone,
                  itaAngle: liveSkin.itaAngle
                });
              }
            }
            renderCompleteMakeupLook(ctx, smoothed, w, h, activeLooks, splitRatio, lightingMode);
          }
        } catch (e) {}
      }
    } else if (mode === 'upload' && cachedImgRef.current) {
      const img = cachedImgRef.current;
      const natW = img.naturalWidth || w;
      const natH = img.naturalHeight || h;
      const crop = computeCoverCrop(natW, natH, w, h);

      if (isMacroView && uploadedLandmarks) {
        const macro = computeMacroTransform(uploadedLandmarks);
        if (macro) {
          const sx = crop.sx + macro.cropX * crop.sw;
          const sy = crop.sy + macro.cropY * crop.sh;
          const sw = macro.cropSize * crop.sw;
          const sh = macro.cropSize * crop.sh;
          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
          renderCompleteMakeupLook(ctx, macro.macroLandmarks, w, h, activeLooks, splitRatio, lightingMode);
          return;
        }
      }

      ctx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, w, h);
      if (uploadedLandmarks) {
        renderCompleteMakeupLook(ctx, uploadedLandmarks, w, h, activeLooks, splitRatio, lightingMode);
      }
    } else if (cachedImgRef.current && selectedModel) {
      const img = cachedImgRef.current;
      const landmarks = selectedModel.landmarks || presetLandmarksData[selectedModel.fileName];

      if (!landmarks) {
        ctx.drawImage(img, 0, 0, w, h);
        return;
      }

      if (isMacroView) {
        const macro = computeMacroTransform(landmarks);
        if (macro) {
          const naturalW = img.naturalWidth || 560;
          const naturalH = img.naturalHeight || 560;
          const sx = macro.cropX * naturalW;
          const sy = macro.cropY * naturalH;
          const sw = macro.cropSize * naturalW;
          const sh = macro.cropSize * naturalH;

          ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
          renderCompleteMakeupLook(ctx, macro.macroLandmarks, w, h, activeLooks, splitRatio, lightingMode);
        } else {
          ctx.drawImage(img, 0, 0, w, h);
          renderCompleteMakeupLook(ctx, landmarks, w, h, activeLooks, splitRatio, lightingMode);
        }
      } else {
        ctx.drawImage(img, 0, 0, w, h);
        renderCompleteMakeupLook(ctx, landmarks, w, h, activeLooks, splitRatio, lightingMode);
      }
    }
  }, [mode, selectedModel, isMacroView, isSplitView, splitPos, activeLooks, uploadedLandmarks, lightingMode]);

  // Camera Management with 3-tier resilient constraints & real MediaPipe Video Landmarker
  const startCamera = async () => {
    try {
      setCameraError(null);
      setFaceDetectNotice(null);
      let stream = null;

      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
          audio: false
        });
      } catch (tier1Err) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: 'user' },
            audio: false
          });
        } catch (tier2Err) {
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false
          });
        }
      }

      streamRef.current = stream;

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current.play().catch(e => console.warn('Autoplay prevented:', e));
        };
        setMode('camera');
        setIsMacroView(false);
      }

      if (!landmarkerRef.current) {
        setIsLandmarkerLoading(true);
        getVideoFaceLandmarker()
          .then((lm) => {
            landmarkerRef.current = lm;
            setLandmarkerReady(true);
          })
          .catch(() => {
            setFaceDetectNotice('Không khởi tạo được bộ nhận diện khuôn mặt trên trình duyệt này. Bạn có thể dùng Người mẫu Studio hoặc Tải ảnh.');
          })
          .finally(() => setIsLandmarkerLoading(false));
      } else {
        setLandmarkerReady(true);
      }
    } catch (err) {
      console.warn('Webcam connection error:', err);
      let message = 'Không thể mở Camera.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        message = 'Trình duyệt đang chặn quyền Camera. Vui lòng nhấn biểu tượng ổ khóa trên thanh địa chỉ và chọn "Cho phép".';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        message = 'Không tìm thấy Webcam trên thiết bị. Đã tự động chuyển sang Người mẫu Studio.';
      } else if (err.name === 'NotReadableError' || err.name === 'TrackStartError') {
        message = 'Webcam đang được ứng dụng khác sử dụng. Đã chuyển sang Người mẫu Studio.';
      } else {
        message = `Không thể kết nối camera (${err.message || 'Lỗi thiết bị'}). Đã chuyển sang Người mẫu Studio.`;
      }
      setCameraError(message);
      setMode('preset');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      videoRef.current.srcObject.getTracks().forEach(t => t.stop());
      videoRef.current.srcObject = null;
    }
  };

  useEffect(() => {
    if (!isOpen) stopCamera();
    return () => stopCamera();
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || mode === 'camera') return;

    const img = new Image();
    img.src = mode === 'upload' && uploadedImgUrl ? uploadedImgUrl : selectedModel.img;
    img.onload = () => {
      cachedImgRef.current = img;
      renderCurrentFrame();
    };
    if (img.complete) {
      cachedImgRef.current = img;
      renderCurrentFrame();
    }
  }, [isOpen, mode, selectedModel, uploadedImgUrl, renderCurrentFrame]);

  useEffect(() => {
    if (!isOpen) return;
    let animId;
    if (mode === 'camera') {
      const loop = () => {
        renderCurrentFrame();
        animId = requestAnimationFrame(loop);
      };
      animId = requestAnimationFrame(loop);
    } else {
      renderCurrentFrame();
    }
    return () => {
      if (animId) cancelAnimationFrame(animId);
    };
  }, [isOpen, mode, renderCurrentFrame]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (e.target) e.target.value = '';
    if (!file) return;

    const url = URL.createObjectURL(file);
    setUploadedImgUrl(url);
    setMode('upload');
    setIsMacroView(false);
    setUploadedLandmarks(null);
    setFaceDetectNotice(null);
    stopCamera();

    const img = new Image();
    img.onload = async () => {
      const natW = img.naturalWidth || 560;
      const natH = img.naturalHeight || 560;
      const crop = computeCoverCrop(natW, natH, 560, 560);
      const offCanvas = document.createElement('canvas');
      offCanvas.width = 560;
      offCanvas.height = 560;
      const offCtx = offCanvas.getContext('2d');
      offCtx.drawImage(img, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, 560, 560);

      setIsLandmarkerLoading(true);
      const result = await detectFaceInImage(offCanvas);
      setIsLandmarkerLoading(false);

      if (result.ok && result.landmarks) {
        setUploadedLandmarks(result.landmarks);
        const skin = detectSkinTone(offCtx, result.landmarks, 560, 560);
        if (skin?.hexColor) {
          setDetectedSkin({
            hexColor: skin.hexColor,
            undertone: skin.undertone,
            itaAngle: skin.itaAngle
          });
        }
        onAddToast?.({
          type: 'success',
          message: `Đã nhận diện 478 điểm khuôn mặt & sắc tố da ${skin?.undertone || 'WARM'} trên ảnh của bạn!`
        });
      } else {
        setUploadedLandmarks(null);
        setFaceDetectNotice('Không nhận diện rõ khuôn mặt trong ảnh — hãy chọn ảnh chân dung nhìn thẳng, đủ sáng hoặc dùng Người mẫu Studio.');
      }
    };
    img.src = url;
  };

  const currentPersonalSeason = classifyPersonalColorSeason(detectedSkin.itaAngle, detectedSkin.undertone);

  const handleSaveSkinProfile = async () => {
    setIsSavingSkin(true);
    setSkinSaveSuccess(false);
    try {
      await apiSaveSkinProfile(currentUser, {
        skinToneHex: detectedSkin.hexColor,
        skinUndertone: detectedSkin.undertone,
        itaAngle: detectedSkin.itaAngle,
        personalSeason: currentPersonalSeason.label
      });
      setSkinSaveSuccess(true);
      onAddToast?.({
        type: 'success',
        message: `Đã lưu hồ sơ tông da ${currentPersonalSeason.shortLabel} (${detectedSkin.hexColor}) vào tài khoản!`
      });
      setTimeout(() => setSkinSaveSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to save skin profile:', err);
      onAddToast?.({ type: 'error', message: err.message || 'Chưa lưu được hồ sơ da. Vui lòng thử lại.' });
    } finally {
      setIsSavingSkin(false);
    }
  };

  const runVtoColoristQuery = (userQuestion = '') => {
    const currentLook = activeLooks[activeTab];
    const product = activeProducts[activeTab] || DEFAULT_REAL_PRODUCTS[activeTab] || DEFAULT_VTO_CATALOG[activeTab]?.defaultProduct;
    if (!currentLook && !userQuestion.trim()) return;

    setIsAiDrawerOpen(true);
    setIsAiStreaming(true);

    const promptText = userQuestion.trim()
      ? userQuestion.trim()
      : `Nhận xét màu ${currentLook?.shadeName || ''} (${currentLook?.hexColor || ''}) của ${product?.name || 'sản phẩm'} có hợp tông da ${currentPersonalSeason.label} không?`;

    const coloristFallback = buildVtoColoristAnalysis({
      activeLooks,
      activeProducts,
      detectedSkin,
      season: currentPersonalSeason,
      activeTab,
      userFollowUp: promptText
    });

    const userBubble = userQuestion.trim() ? [{ role: 'USER', content: userQuestion.trim() }] : [];
    const baseHistory = userQuestion.trim()
      ? [...aiChatMessages, ...userBubble]
      : [{ role: 'USER', content: promptText }];

    setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: '' }]);

    aiAbortRef.current?.abort?.();
    const controller = new AbortController();
    aiAbortRef.current = controller;

    // Stream smoothly via local Colorist fallback or configured server LLM (zero broken EventSource)
    let finished = false;
    const safetyTimer = setTimeout(() => {
      if (!finished) {
        finished = true;
        setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: coloristFallback }]);
        setIsAiStreaming(false);
      }
    }, 8000);

    const streamLocalColorist = () => {
      const tokens = coloristFallback.split(/(?<=\s+)|(?<=\n)/);
      let out = '';
      let idx = 0;
      const iv = setInterval(() => {
        if (controller.signal.aborted) {
          clearInterval(iv);
          clearTimeout(safetyTimer);
          setIsAiStreaming(false);
          return;
        }
        if (idx < tokens.length) {
          out += tokens[idx];
          idx++;
          setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: out }]);
        } else {
          clearInterval(iv);
          clearTimeout(safetyTimer);
          finished = true;
          setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: coloristFallback }]);
          setIsAiStreaming(false);
        }
      }, 10);
    };

    const cleanVtoText = (raw = '') => String(raw || '').replace(/\[ACTION:[^\]]+\]/g, '').trim();

    const payloadQuestion = `${promptText}\n[Thông tin thử màu hiện tại: ${product?.name} - ${currentLook?.shadeName || 'Chưa chọn'} (${currentLook?.hexColor || ''}), Tông da: ${currentPersonalSeason.label} ITA ${detectedSkin.itaAngle}° ${detectedSkin.hexColor}]`;
    streamAdvisorChat(
      payloadQuestion,
      {
        skinType: currentUser?.skinType || 'COMBINATION',
        skinUndertone: detectedSkin.undertone,
        allergies: []
      },
      (chunk) => {
        if (finished || controller.signal.aborted) return;
        const cleaned = cleanVtoText(chunk);
        if (cleaned) {
          setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: cleaned }]);
        }
      },
      (fullText) => {
        if (finished) return;
        finished = true;
        clearTimeout(safetyTimer);
        const cleaned = cleanVtoText(fullText);
        const hasVtoActionLeak = /\[ACTION:/i.test(fullText || '');
        const useFallback = !cleaned || hasVtoActionLeak || !/(hài hòa|xuân ấm|thu trầm|hạ dịu|đông sắc nét)/i.test(cleaned);
        setAiChatMessages([...baseHistory, { role: 'ASSISTANT', content: useFallback ? coloristFallback : cleaned }]);
        setIsAiStreaming(false);
      },
      () => {
        if (!finished) streamLocalColorist();
      },
      currentUser,
      baseHistory.map((m) => ({ sender: m.role === 'USER' ? 'user' : 'ai', text: m.content })),
      'vto-colorist',
      {
        activeProduct: product,
        signal: controller.signal
      }
    ).catch(() => {
      if (!finished) streamLocalColorist();
    });
  };

  const handleAskAiAdvisor = () => runVtoColoristQuery('');

  const handleSendAiFollowUp = (e) => {
    e?.preventDefault?.();
    if (!aiFollowUpInput.trim() || isAiStreaming) return;
    const q = aiFollowUpInput.trim();
    setAiFollowUpInput('');
    runVtoColoristQuery(q);
  };

  const handleAutoPickBestForSkin = () => {
    setActivePresetId(null);
    const nextLooks = {};
    let bestLipName = '';
    for (const catKey of ['LIPSTICK', 'BLUSH', 'EYESHADOW', 'FOUNDATION']) {
      const prod = activeProducts[catKey] || DEFAULT_REAL_PRODUCTS[catKey];
      const shades = prod?.vtoConfig?.shades || DEFAULT_VTO_CATALOG[catKey]?.shades || [];
      const best = recommendBestShadeForSkin(detectedSkin, shades, catKey);
      nextLooks[catKey] = best?.shade ? { ...best.shade } : null;
      if (catKey === 'LIPSTICK' && best?.shade) {
        bestLipName = `${best.shade.shadeName} (${best.harmony.score}%)`;
      }
    }
    setActiveLooks(nextLooks);
    onAddToast?.({
      type: 'success',
      message: `✨ Đã chọn trọn bộ tôn da ${currentPersonalSeason.shortLabel}! Son nổi bật: ${bestLipName}`
    });
  };

  const handleBuyActiveLook = () => {
    const itemsToAdd = [];
    Object.entries(activeLooks).forEach(([catKey, shade]) => {
      if (shade) {
        const prod = activeProducts[catKey] || DEFAULT_REAL_PRODUCTS[catKey] || DEFAULT_VTO_CATALOG[catKey].defaultProduct;
        itemsToAdd.push({
          id: prod.id,
          name: prod.name,
          brand: prod.brand || 'Official Mall',
          shopId: prod.shopId || 'shop-001',
          image: prod.image || prod.images?.[0] || '/aura-brand-logo-official.jpg',
          variantSku: shade.skuCode,
          variantTitle: shade.shadeName,
          price: prod.price || (prod.variants?.[0]?.price) || 295000,
          quantity: 1
        });
      }
    });

    if (itemsToAdd.length === 0) return;

    itemsToAdd.forEach(item => onAddToCart(item));
    onAddToast?.({
      type: 'success',
      message: `Đã thêm trọn bộ ${itemsToAdd.length} món trang điểm AR vào giỏ hàng!`
    });
  };

  const selectShade = (catKey, shade) => {
    setActivePresetId(null);
    setActiveLooks(prev => ({ ...prev, [catKey]: { ...shade } }));
  };

  const removeShade = (catKey) => {
    setActivePresetId(null);
    setActiveLooks(prev => ({ ...prev, [catKey]: null }));
  };

  const handleSelectCatalogProduct = (catKey, prod) => {
    if (!prod) return;
    setActivePresetId(null);
    setIsProductPickerOpen(false);
    setProductSearchTerm('');
    setActiveProducts(prev => ({ ...prev, [catKey]: prod }));
    const shades = prod.vtoConfig?.shades || [];
    if (shades.length > 0) {
      const best = recommendBestShadeForSkin(detectedSkin, shades, catKey);
      setActiveLooks(prev => ({ ...prev, [catKey]: { ...(best?.shade || shades[0]) } }));
    }
  };

  const applyCuratedLook = (preset) => {
    setActivePresetId(preset.id);
    setIsMacroView(false);
    if (preset.products) {
      setActiveProducts({
        LIPSTICK: preset.products.LIPSTICK || DEFAULT_REAL_PRODUCTS.LIPSTICK,
        BLUSH: preset.products.BLUSH || DEFAULT_REAL_PRODUCTS.BLUSH,
        EYESHADOW: preset.products.EYESHADOW || DEFAULT_REAL_PRODUCTS.EYESHADOW,
        FOUNDATION: preset.products.FOUNDATION || DEFAULT_REAL_PRODUCTS.FOUNDATION
      });
    }
    setActiveLooks({
      LIPSTICK: preset.looks.LIPSTICK ? { ...preset.looks.LIPSTICK } : null,
      BLUSH: preset.looks.BLUSH ? { ...preset.looks.BLUSH } : null,
      EYESHADOW: preset.looks.EYESHADOW ? { ...preset.looks.EYESHADOW } : null,
      FOUNDATION: preset.looks.FOUNDATION ? { ...preset.looks.FOUNDATION } : null
    });
  };

  const handleResetAllLooks = () => {
    setActivePresetId(null);
    setActiveLooks({ LIPSTICK: null, BLUSH: null, EYESHADOW: null, FOUNDATION: null });
  };

  // Interactive direct drag on canvas when Split View is enabled
  const updateSplitFromClientX = (clientX) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const pct = Math.max(2, Math.min(98, Math.round(((clientX - rect.left) / rect.width) * 100)));
    setSplitPos(pct);
  };

  const handleDownloadSnapshot = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    try {
      const dataUrl = canvas.toDataURL('image/png');
      const link = document.createElement('a');
      link.download = `aura-tryon-look-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      onAddToast?.({
        type: 'success',
        message: 'Đã lưu ảnh chân dung thử màu chất lượng cao về thiết bị!'
      });
    } catch (err) {
      onAddToast?.({
        type: 'error',
        message: 'Không thể xuất ảnh do giới hạn bảo mật trình duyệt.'
      });
    }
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

  const currentTabProducts = REAL_VTO_CATALOG[activeTab] || [];
  const filteredPickerProducts = productSearchTerm.trim()
    ? currentTabProducts.filter((p) =>
        `${p.name || ''} ${p.brand || ''}`.toLowerCase().includes(productSearchTerm.trim().toLowerCase())
      )
    : currentTabProducts;

  const currentTabShades =
    activeProducts[activeTab]?.vtoConfig?.shades ||
    DEFAULT_REAL_PRODUCTS[activeTab]?.vtoConfig?.shades ||
    DEFAULT_VTO_CATALOG[activeTab]?.shades ||
    DEFAULT_VTO_CATALOG.LIPSTICK.shades;

  const activeLookCount = Object.values(activeLooks).filter(Boolean).length;
  const totalActivePrice = Object.entries(activeLooks).reduce((sum, [catKey, shade]) => {
    if (!shade) return sum;
    const p = activeProducts[catKey] || DEFAULT_REAL_PRODUCTS[catKey] || DEFAULT_VTO_CATALOG[catKey]?.defaultProduct || DEFAULT_VTO_CATALOG.LIPSTICK.defaultProduct;
    return sum + (p.price || (p.variants?.[0]?.price) || 295000);
  }, 0);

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
        backgroundColor: 'rgba(10, 7, 6, 0.88)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '14px',
        animation: 'fadeIn 200ms ease'
      }}
    >
      <div
        style={{
          position: 'relative',
          width: '1220px',
          maxWidth: '98vw',
          height: '93vh',
          maxHeight: '880px',
          background: 'linear-gradient(155deg, #161110 0%, #0E0A09 55%, #140D10 100%)',
          border: '1px solid rgba(212, 175, 106, 0.28)',
          borderRadius: '26px',
          boxShadow: '0 32px 80px -12px rgba(0,0,0,0.85), inset 0 1px 0 rgba(255,240,215,0.08)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          color: '#FAF6F1'
        }}
      >
        {/* TOP HAUTE COUTURE STUDIO BAR */}
        <div
          style={{
            padding: '13px 22px',
            background: 'linear-gradient(90deg, rgba(24,18,16,0.98) 0%, rgba(16,11,10,0.98) 100%)',
            borderBottom: '1px solid rgba(212, 175, 106, 0.18)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            flexWrap: 'wrap'
          }}
        >
          {/* Brand Title */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '38px',
                height: '38px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #D4AF6A 0%, #9E1B3A 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 6px 18px rgba(158, 27, 58, 0.35)',
                color: '#FFFDF9'
              }}
            >
              <Sparkles size={19} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <h2
                  style={{
                    fontFamily: '"Cormorant Garamond", "Playfair Display", Georgia, serif',
                    fontSize: '21px',
                    fontWeight: 700,
                    margin: 0,
                    color: '#FDF8F2',
                    letterSpacing: '0.02em'
                  }}
                >
                  Aura Beauty Atelier — AR 3D
                </h2>
                <span
                  style={{
                    fontSize: '10px',
                    fontWeight: 700,
                    letterSpacing: '0.08em',
                    textTransform: 'uppercase',
                    padding: '3px 9px',
                    borderRadius: '999px',
                    backgroundColor: 'rgba(212, 175, 106, 0.14)',
                    color: '#E8CFA0',
                    border: '1px solid rgba(212, 175, 106, 0.35)'
                  }}
                >
                  478 Mesh PBR
                </span>
              </div>
              <p style={{ fontSize: '11.5px', color: '#B4A599', margin: '1px 0 0 0' }}>
                Chuẩn sắc độ từng chất liệu son, má hồng, phấn mắt & nền • Không lem răng & nhãn cầu
              </p>
            </div>
          </div>

          {/* Studio Header Controls */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {/* View Zoom Toggle (Preset & Uploaded Selfie) */}
            {(mode === 'preset' || (mode === 'upload' && uploadedLandmarks)) && (
              <div
                style={{
                  backgroundColor: 'rgba(255,255,255,0.04)',
                  padding: '3px',
                  borderRadius: '10px',
                  display: 'flex',
                  gap: '3px',
                  border: '1px solid rgba(212, 175, 106, 0.2)'
                }}
              >
                <button
                  type="button"
                  onClick={() => setIsMacroView(false)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 650,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    border: 'none',
                    cursor: 'pointer',
                    background: !isMacroView ? 'linear-gradient(135deg, #B91C47, #881337)' : 'transparent',
                    color: !isMacroView ? '#FFFDF9' : '#B4A599',
                    transition: 'all 150ms ease'
                  }}
                >
                  <User size={13} /> Toàn Mặt
                </button>
                <button
                  type="button"
                  onClick={() => setIsMacroView(true)}
                  style={{
                    padding: '6px 11px',
                    borderRadius: '7px',
                    fontSize: '11.5px',
                    fontWeight: 650,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px',
                    border: 'none',
                    cursor: 'pointer',
                    background: isMacroView ? 'linear-gradient(135deg, #B91C47, #881337)' : 'transparent',
                    color: isMacroView ? '#FFFDF9' : '#B4A599',
                    transition: 'all 150ms ease'
                  }}
                >
                  <ZoomIn size={13} /> Cận Môi
                </button>
              </div>
            )}

            {/* Input Mode Selector */}
            <div
              style={{
                backgroundColor: 'rgba(255,255,255,0.04)',
                padding: '3px',
                borderRadius: '10px',
                display: 'flex',
                gap: '3px',
                border: '1px solid rgba(212, 175, 106, 0.2)'
              }}
            >
              <button
                type="button"
                onClick={() => { stopCamera(); setMode('preset'); }}
                style={{
                  padding: '6px 11px',
                  borderRadius: '7px',
                  fontSize: '11.5px',
                  fontWeight: 650,
                  border: 'none',
                  cursor: 'pointer',
                  background: mode === 'preset' ? 'rgba(212, 175, 106, 0.22)' : 'transparent',
                  color: mode === 'preset' ? '#F5E1B9' : '#B4A599'
                }}
              >
                Người Mẫu
              </button>
              <button
                type="button"
                onClick={startCamera}
                style={{
                  padding: '6px 11px',
                  borderRadius: '7px',
                  fontSize: '11.5px',
                  fontWeight: 650,
                  border: 'none',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px',
                  background: mode === 'camera' ? 'linear-gradient(135deg, #B91C47, #881337)' : 'transparent',
                  color: mode === 'camera' ? '#FFFDF9' : '#B4A599'
                }}
              >
                <Camera size={13} /> Webcam
              </button>
            </div>

            {/* Split Compare */}
            <button
              type="button"
              onClick={() => setIsSplitView(!isSplitView)}
              style={{
                padding: '7px 12px',
                borderRadius: '10px',
                fontSize: '11.5px',
                fontWeight: 650,
                border: isSplitView ? '1px solid rgba(212, 175, 106, 0.65)' : '1px solid rgba(255,255,255,0.12)',
                backgroundColor: isSplitView ? 'rgba(212, 175, 106, 0.16)' : 'rgba(255,255,255,0.04)',
                color: isSplitView ? '#F5E1B9' : '#D4C8BE',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <SplitSquareHorizontal size={14} />
              {isSplitView ? 'Tắt So Sánh' : 'So Sánh Trước/Sau'}
            </button>

            {/* Snapshot */}
            <button
              type="button"
              onClick={handleDownloadSnapshot}
              title="Lưu ảnh thử màu về máy"
              style={{
                padding: '7px 12px',
                borderRadius: '10px',
                fontSize: '11.5px',
                fontWeight: 650,
                border: '1px solid rgba(255,255,255,0.12)',
                backgroundColor: 'rgba(255,255,255,0.04)',
                color: '#D4C8BE',
                display: 'flex',
                alignItems: 'center',
                gap: '5px',
                cursor: 'pointer'
              }}
            >
              <Download size={13} /> Lưu Ảnh
            </button>

            {/* Close */}
            <button
              type="button"
              onClick={() => { stopCamera(); onClose(); }}
              aria-label="Đóng buồng thử son AR"
              title="Đóng (ESC)"
              style={{
                width: '34px',
                height: '34px',
                borderRadius: '50%',
                backgroundColor: 'rgba(255,255,255,0.08)',
                border: '1px solid rgba(212, 175, 106, 0.25)',
                color: '#FAF6F1',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              <X size={17} />
            </button>
          </div>
        </div>

        {/* Camera / Face Detection Notices */}
        {cameraError && (
          <div
            style={{
              padding: '8px 22px',
              backgroundColor: 'rgba(217, 119, 6, 0.14)',
              borderBottom: '1px solid rgba(217, 119, 6, 0.3)',
              color: '#FDE68A',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between'
            }}
          >
            <span>{cameraError}</span>
            <button
              type="button"
              onClick={() => setCameraError(null)}
              style={{ background: 'none', border: 'none', textDecoration: 'underline', fontWeight: 700, color: '#FDE68A', cursor: 'pointer' }}
            >
              Đóng thông báo
            </button>
          </div>
        )}
        {faceDetectNotice && (
          <div
            style={{
              padding: '8px 22px',
              backgroundColor: 'rgba(245, 158, 11, 0.16)',
              borderBottom: '1px solid rgba(245, 158, 11, 0.35)',
              color: '#FDE68A',
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '10px'
            }}
          >
            <span>{faceDetectNotice}</span>
            <button
              type="button"
              onClick={() => { setFaceDetectNotice(null); setMode('preset'); }}
              style={{ background: 'none', border: 'none', textDecoration: 'underline', fontWeight: 700, color: '#FDE68A', cursor: 'pointer', flexShrink: 0 }}
            >
              Dùng Người Mẫu
            </button>
          </div>
        )}

        {/* MAIN WORKSPACE */}
        <div style={{ position: 'relative', flex: 1, display: 'flex', overflow: 'hidden' }}>
          {/* LEFT: MIRROR VIEWPORT STAGE */}
          <div
            style={{
              position: 'relative',
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '18px 20px',
              overflow: 'hidden',
              background: 'radial-gradient(circle at 50% 42%, rgba(158, 27, 58, 0.12) 0%, rgba(14, 10, 9, 0.98) 70%)'
            }}
          >
            <video ref={videoRef} playsInline muted style={{ display: 'none' }} />

            {/* Studio Mirror Frame */}
            <div
              style={{
                position: 'relative',
                width: 'min(545px, 100%)',
                aspectRatio: '1 / 1',
                maxHeight: 'calc(93vh - 150px)',
                borderRadius: '22px',
                overflow: 'hidden',
                boxShadow: '0 24px 60px rgba(0, 0, 0, 0.72), 0 0 0 1px rgba(212, 175, 106, 0.3)',
                backgroundColor: '#120D0C',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
              onPointerDown={(e) => {
                if (!isSplitView) return;
                isDraggingSplitRef.current = true;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerMove={(e) => {
                if (!isSplitView || !isDraggingSplitRef.current) return;
                updateSplitFromClientX(e.clientX);
              }}
              onPointerUp={() => { isDraggingSplitRef.current = false; }}
              onPointerLeave={() => { isDraggingSplitRef.current = false; }}
            >
              <canvas
                ref={canvasRef}
                width={560}
                height={560}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'contain',
                  cursor: isSplitView ? 'ew-resize' : 'default',
                  display: 'block',
                  userSelect: 'none'
                }}
              />

              {/* Top-Left Skin Tone Pill */}
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  left: '12px',
                  zIndex: 10,
                  backgroundColor: 'rgba(18, 13, 12, 0.86)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(212, 175, 106, 0.28)',
                  borderRadius: '14px',
                  padding: '7px 12px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '9px'
                }}
              >
                <div
                  style={{
                    width: '18px',
                    height: '18px',
                    borderRadius: '50%',
                    border: '2px solid #E8CFA0',
                    backgroundColor: detectedSkin.hexColor
                  }}
                />
                <div style={{ fontSize: '11px', lineHeight: 1.25 }}>
                  <div style={{ fontWeight: 700, color: '#FAF6F1', display: 'flex', alignItems: 'center', gap: '5px', flexWrap: 'wrap' }}>
                    <span>Tông da: <span style={{ color: '#E8CFA0' }}>{UNDERTONE_VI[detectedSkin.undertone] || detectedSkin.undertone}</span></span>
                    <span
                      style={{
                        fontSize: '9.5px',
                        padding: '1px 6px',
                        borderRadius: '999px',
                        backgroundColor: 'rgba(212, 175, 106, 0.18)',
                        color: '#F5E1B9',
                        border: '1px solid rgba(212, 175, 106, 0.35)'
                      }}
                    >
                      {currentPersonalSeason.shortLabel}
                    </span>
                  </div>
                  <div style={{ fontSize: '10px', color: '#A6978B' }}>
                    ITA {detectedSkin.itaAngle}° • {detectedSkin.hexColor}
                    {isLandmarkerLoading && ' • Đang nhận diện 478 điểm...'}
                    {mode === 'camera' && landmarkerReady && !isLandmarkerLoading && ' • AR 478 điểm'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleSaveSkinProfile}
                  disabled={isSavingSkin}
                  style={{
                    marginLeft: '4px',
                    padding: '4px 9px',
                    background: skinSaveSuccess ? '#059669' : 'rgba(212, 175, 106, 0.2)',
                    color: skinSaveSuccess ? '#FFFFFF' : '#F5E1B9',
                    border: '1px solid rgba(212, 175, 106, 0.4)',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    borderRadius: '8px',
                    cursor: 'pointer'
                  }}
                >
                  {isSavingSkin ? 'Đang lưu...' : skinSaveSuccess ? '✓ Đã lưu' : 'Lưu tông da'}
                </button>
              </div>

              {/* Top-Right Studio Lighting Switcher */}
              <div
                style={{
                  position: 'absolute',
                  top: '12px',
                  right: '12px',
                  zIndex: 10,
                  display: 'flex',
                  gap: '4px',
                  backgroundColor: 'rgba(18, 13, 12, 0.86)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(212, 175, 106, 0.24)',
                  borderRadius: '11px',
                  padding: '4px'
                }}
              >
                {[
                  { id: 'natural', label: 'Tự nhiên', Icon: SunMedium },
                  { id: 'evening', label: 'Ánh tiệc', Icon: Moon },
                  { id: 'daylight', label: 'Nắng mai', Icon: Sun }
                ].map(({ id, label, Icon }) => {
                  const active = lightingMode === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setLightingMode(id)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '7px',
                        border: 'none',
                        fontSize: '10px',
                        fontWeight: 650,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        backgroundColor: active ? 'rgba(212, 175, 106, 0.24)' : 'transparent',
                        color: active ? '#F5E1B9' : '#9E8F84'
                      }}
                    >
                      <Icon size={11} /> {label}
                    </button>
                  );
                })}
              </div>

              {/* Split Before/After Labels */}
              {isSplitView && (
                <>
                  <div
                    style={{
                      position: 'absolute',
                      top: '62px',
                      left: '14px',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(14,10,9,0.72)',
                      color: '#D4C8BE',
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      pointerEvents: 'none'
                    }}
                  >
                    Mặt mộc
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      top: '62px',
                      right: '14px',
                      padding: '3px 9px',
                      borderRadius: '999px',
                      backgroundColor: 'rgba(158, 27, 58, 0.85)',
                      color: '#FFFDF9',
                      fontSize: '10px',
                      fontWeight: 700,
                      letterSpacing: '0.06em',
                      textTransform: 'uppercase',
                      pointerEvents: 'none'
                    }}
                  >
                    Đã trang điểm AR
                  </div>
                  <div
                    style={{
                      position: 'absolute',
                      bottom: '14px',
                      left: '50%',
                      transform: 'translateX(-50%)',
                      zIndex: 12,
                      backgroundColor: 'rgba(18, 13, 12, 0.90)',
                      backdropFilter: 'blur(8px)',
                      border: '1px solid rgba(212, 175, 106, 0.35)',
                      borderRadius: '999px',
                      padding: '6px 14px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '10px'
                    }}
                  >
                    <span style={{ fontSize: '10.5px', fontWeight: 650, color: '#B4A599' }}>Mộc</span>
                    <input
                      type="range"
                      min="2"
                      max="98"
                      value={splitPos}
                      onChange={(e) => setSplitPos(parseInt(e.target.value, 10))}
                      style={{ width: '150px', accentColor: '#D4AF6A', cursor: 'pointer' }}
                    />
                    <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#E8CFA0' }}>Makeup</span>
                  </div>
                </>
              )}

              {/* Bottom-Left Active Layers Chips */}
              {!isSplitView && activeLookCount > 0 && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    left: '12px',
                    zIndex: 10,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '6px',
                    maxWidth: '58%'
                  }}
                >
                  {Object.entries(activeLooks).map(([catKey, shade]) => {
                    if (!shade) return null;
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => removeShade(catKey)}
                        title="Nhấn để gỡ lớp này"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          padding: '4px 9px',
                          borderRadius: '999px',
                          backgroundColor: 'rgba(18, 13, 12, 0.86)',
                          backdropFilter: 'blur(8px)',
                          border: '1px solid rgba(212, 175, 106, 0.3)',
                          color: '#FAF6F1',
                          fontSize: '10px',
                          fontWeight: 650,
                          cursor: 'pointer'
                        }}
                      >
                        <span style={{ width: '9px', height: '9px', borderRadius: '50%', backgroundColor: shade.hexColor, border: '1px solid rgba(255,255,255,0.6)' }} />
                        <span>{DEFAULT_VTO_CATALOG[catKey]?.shortName}</span>
                        <span style={{ color: '#A6978B' }}>×</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Bottom-Right Model Thumbnail Switcher */}
              {(mode === 'preset' || mode === 'upload') && !isSplitView && (
                <div
                  style={{
                    position: 'absolute',
                    bottom: '12px',
                    right: '12px',
                    zIndex: 10,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                    backgroundColor: 'rgba(18, 13, 12, 0.88)',
                    backdropFilter: 'blur(10px)',
                    padding: '5px 7px',
                    borderRadius: '14px',
                    border: '1px solid rgba(212, 175, 106, 0.25)'
                  }}
                >
                  {PRESET_MODELS.map(m => {
                    const isSel = mode === 'preset' && selectedModel.id === m.id;
                    return (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => { setMode('preset'); setSelectedModel(m); }}
                        title={m.name}
                        style={{
                          padding: '3px 7px 3px 3px',
                          borderRadius: '10px',
                          border: isSel ? '1px solid #D4AF6A' : '1px solid transparent',
                          backgroundColor: isSel ? 'rgba(212, 175, 106, 0.22)' : 'rgba(255,255,255,0.04)',
                          color: isSel ? '#FDF8F2' : '#B4A599',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '5px',
                          fontSize: '10.5px',
                          fontWeight: 650,
                          cursor: 'pointer'
                        }}
                      >
                        <img
                          src={m.img}
                          alt={m.shortLabel}
                          style={{ width: '22px', height: '22px', borderRadius: '50%', objectFit: 'cover', border: `1.5px solid ${m.skinHex}` }}
                        />
                        <span>{m.shortLabel}</span>
                      </button>
                    );
                  })}
                  <label
                    title="Tải ảnh khuôn mặt của bạn"
                    style={{
                      cursor: 'pointer',
                      padding: '5px 8px',
                      fontSize: '10.5px',
                      fontWeight: 650,
                      borderRadius: '10px',
                      backgroundColor: 'rgba(255,255,255,0.07)',
                      color: '#E8CFA0',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <Upload size={12} /> Ảnh bạn
                    <input type="file" accept="image/*" onChange={handleFileUpload} style={{ display: 'none' }} />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: COUTURE PALETTE & CONTROLS */}
          <div
            style={{
              width: '430px',
              maxWidth: '43%',
              background: 'linear-gradient(180deg, #171110 0%, #110C0B 100%)',
              borderLeft: '1px solid rgba(212, 175, 106, 0.2)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: '16px 18px',
              overflowY: 'auto'
            }}
          >
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {/* 1. One-Click Signature Looks + AI Auto-Match */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '10.5px', fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#D4AF6A', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Wand2 size={12} /> Layout Trang Điểm Gợi Ý
                  </span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={handleAutoPickBestForSkin}
                      style={{
                        padding: '4px 9px',
                        borderRadius: '999px',
                        border: '1px solid rgba(212, 175, 106, 0.45)',
                        background: 'linear-gradient(135deg, rgba(212, 175, 106, 0.22), rgba(185, 28, 71, 0.18))',
                        color: '#F5E1B9',
                        fontSize: '10.5px',
                        fontWeight: 700,
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: 'pointer'
                      }}
                    >
                      <Sparkles size={11} /> AI Chọn Tôn Da
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAllLooks}
                      disabled={activeLookCount === 0}
                      style={{
                        background: 'none',
                        border: 'none',
                        color: activeLookCount === 0 ? '#5C504A' : '#C9B8AA',
                        fontSize: '11px',
                        fontWeight: 650,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        cursor: activeLookCount === 0 ? 'default' : 'pointer'
                      }}
                    >
                      <RotateCcw size={11} /> Tẩy trang hết
                    </button>
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '6px' }}>
                  {CURATED_LOOKS.map((preset) => {
                    const isSel = activePresetId === preset.id;
                    return (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => applyCuratedLook(preset)}
                        style={{
                          padding: '7px 10px',
                          borderRadius: '10px',
                          border: isSel ? '1px solid #D4AF6A' : '1px solid rgba(255,255,255,0.08)',
                          background: isSel ? 'rgba(212, 175, 106, 0.16)' : 'rgba(255,255,255,0.03)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          cursor: 'pointer',
                          transition: 'all 140ms ease'
                        }}
                      >
                        <span style={{ fontSize: '11.5px', fontWeight: 650, color: isSel ? '#FDF8F2' : '#D4C8BE' }}>
                          {preset.name}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center' }}>
                          {[preset.looks.LIPSTICK.hexColor, preset.looks.BLUSH.hexColor, preset.looks.EYESHADOW.hexColor].map((hex, idx) => (
                            <span
                              key={idx}
                              style={{
                                width: '11px',
                                height: '11px',
                                borderRadius: '50%',
                                backgroundColor: hex,
                                border: '1.5px solid #171110',
                                marginLeft: idx === 0 ? 0 : '-4px'
                              }}
                            />
                          ))}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Category Tabs */}
              <div>
                <label style={{ fontSize: '10.5px', fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A6978B', marginBottom: '7px', display: 'block' }}>
                  Chọn Vùng Phối Màu (Mix & Match)
                </label>
                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(4, 1fr)',
                    gap: '5px',
                    backgroundColor: 'rgba(0,0,0,0.35)',
                    padding: '4px',
                    borderRadius: '12px',
                    border: '1px solid rgba(212, 175, 106, 0.16)'
                  }}
                >
                  {Object.entries(DEFAULT_VTO_CATALOG).map(([catKey, info]) => {
                    const isActive = activeTab === catKey;
                    const activeShade = activeLooks[catKey];
                    return (
                      <button
                        key={catKey}
                        type="button"
                        onClick={() => {
                          setActiveTab(catKey);
                          setIsProductPickerOpen(false);
                          setProductSearchTerm('');
                          if (catKey !== 'LIPSTICK' && isMacroView) setIsMacroView(false);
                        }}
                        style={{
                          position: 'relative',
                          padding: '9px 4px',
                          borderRadius: '9px',
                          border: isActive ? '1px solid rgba(212, 175, 106, 0.55)' : '1px solid transparent',
                          background: isActive ? 'linear-gradient(135deg, #B91C47 0%, #831234 100%)' : 'transparent',
                          color: isActive ? '#FFFDF9' : '#B4A599',
                          fontSize: '11px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 140ms ease',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '4px'
                        }}
                      >
                        <span
                          style={{
                            width: '14px',
                            height: '14px',
                            borderRadius: '50%',
                            backgroundColor: activeShade ? activeShade.hexColor : 'rgba(255,255,255,0.14)',
                            border: activeShade ? '2px solid #FFFDF9' : '1px dashed rgba(255,255,255,0.35)'
                          }}
                        />
                        <span style={{ whiteSpace: 'nowrap', fontSize: '10.5px' }}>{info.shortName}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Current Active Product Strip + 85-Product Real Catalog Switcher */}
              <div
                style={{
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.03)',
                  border: '1px solid rgba(212, 175, 106, 0.16)',
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    padding: '10px 13px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: '10px'
                  }}
                >
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div style={{ fontSize: '10px', color: '#E8CFA0', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                      {DEFAULT_VTO_CATALOG[activeTab]?.categoryName} • {activeProducts[activeTab]?.brand || 'Aura'}
                    </div>
                    <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#FAF6F1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {activeProducts[activeTab]?.name || DEFAULT_REAL_PRODUCTS[activeTab]?.name || DEFAULT_VTO_CATALOG[activeTab]?.defaultProduct?.name}
                    </div>
                    <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#F4A0B0', fontVariantNumeric: 'tabular-nums' }}>
                      {(activeProducts[activeTab]?.price || activeProducts[activeTab]?.variants?.[0]?.price || DEFAULT_REAL_PRODUCTS[activeTab]?.price || 295000).toLocaleString('vi-VN')}&nbsp;đ
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '5px', flexShrink: 0 }}>
                    {currentTabProducts.length > 1 && (
                      <button
                        type="button"
                        onClick={() => setIsProductPickerOpen((v) => !v)}
                        style={{
                          fontSize: '10.5px',
                          color: '#F5E1B9',
                          padding: '5px 8px',
                          borderRadius: '8px',
                          border: '1px solid rgba(212, 175, 106, 0.35)',
                          backgroundColor: isProductPickerOpen ? 'rgba(212, 175, 106, 0.22)' : 'rgba(212, 175, 106, 0.1)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          cursor: 'pointer'
                        }}
                      >
                        <span>Đổi SP ({currentTabProducts.length})</span>
                        <ChevronDown size={11} style={{ transform: isProductPickerOpen ? 'rotate(180deg)' : 'none', transition: 'transform 140ms ease' }} />
                      </button>
                    )}
                    {activeLooks[activeTab] && (
                      <button
                        type="button"
                        onClick={() => removeShade(activeTab)}
                        style={{
                          fontSize: '10.5px',
                          color: '#D4C8BE',
                          padding: '5px 8px',
                          borderRadius: '8px',
                          border: '1px solid rgba(255,255,255,0.14)',
                          backgroundColor: 'rgba(255,255,255,0.05)',
                          cursor: 'pointer'
                        }}
                      >
                        Gỡ
                      </button>
                    )}
                  </div>
                </div>

                {isProductPickerOpen && (
                  <div
                    style={{
                      borderTop: '1px solid rgba(212, 175, 106, 0.14)',
                      backgroundColor: 'rgba(10, 7, 6, 0.65)',
                      padding: '8px 10px',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '6px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', backgroundColor: 'rgba(255,255,255,0.05)', borderRadius: '8px', padding: '5px 8px', border: '1px solid rgba(255,255,255,0.1)' }}>
                      <Search size={12} style={{ color: '#A6978B' }} />
                      <input
                        type="text"
                        value={productSearchTerm}
                        onChange={(e) => setProductSearchTerm(e.target.value)}
                        placeholder={`Tìm trong ${currentTabProducts.length} sản phẩm chính hãng...`}
                        style={{
                          width: '100%',
                          background: 'transparent',
                          border: 'none',
                          outline: 'none',
                          color: '#FAF6F1',
                          fontSize: '11px'
                        }}
                      />
                    </div>
                    <div style={{ maxHeight: '140px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '4px' }}>
                      {filteredPickerProducts.map((prod) => {
                        const isCur = activeProducts[activeTab]?.id === prod.id;
                        return (
                          <button
                            key={prod.id}
                            type="button"
                            onClick={() => handleSelectCatalogProduct(activeTab, prod)}
                            style={{
                              width: '100%',
                              textAlign: 'left',
                              padding: '6px 8px',
                              borderRadius: '8px',
                              border: isCur ? '1px solid #D4AF6A' : '1px solid transparent',
                              backgroundColor: isCur ? 'rgba(212, 175, 106, 0.16)' : 'rgba(255,255,255,0.03)',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'space-between',
                              gap: '8px',
                              cursor: 'pointer'
                            }}
                          >
                            <div style={{ minWidth: 0, flex: 1 }}>
                              <div style={{ fontSize: '11px', fontWeight: 650, color: '#FAF6F1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                {prod.name}
                              </div>
                              <div style={{ fontSize: '9.5px', color: '#A6978B' }}>
                                {prod.brand} • {prod.vtoConfig.shades.length} màu
                              </div>
                            </div>
                            <span style={{ fontSize: '10.5px', fontWeight: 700, color: '#F4A0B0', flexShrink: 0 }}>
                              {Number(prod.price || 0).toLocaleString('vi-VN')}đ
                            </span>
                            {isCur && <Check size={12} style={{ color: '#E8CFA0', flexShrink: 0 }} />}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Vivid Shade Swatch Grid */}
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '7px' }}>
                  <label style={{ fontSize: '10.5px', fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#A6978B' }}>
                    Bảng Màu Chuẩn Sắc ({currentTabShades.length} tông)
                  </label>
                  {activeLooks[activeTab] && (
                    <span style={{ fontSize: '10.5px', color: '#E8CFA0', fontWeight: 650 }}>
                      {FINISH_VI[activeLooks[activeTab].finishType] || activeLooks[activeTab].finishType}
                    </span>
                  )}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '7px', maxHeight: '215px', overflowY: 'auto', paddingRight: '3px' }}>
                  {currentTabShades.map((shade) => {
                    const isSelected = activeLooks[activeTab]?.skuCode === shade.skuCode;
                    const harmony = computeShadeHarmonyScore(detectedSkin, shade, activeTab);
                    return (
                      <button
                        key={shade.skuCode}
                        type="button"
                        onClick={() => selectShade(activeTab, shade)}
                        title={harmony.reason}
                        style={{
                          padding: '8px 9px',
                          borderRadius: '12px',
                          border: isSelected ? '1.5px solid #D4AF6A' : '1px solid rgba(255,255,255,0.08)',
                          background: isSelected
                            ? 'linear-gradient(135deg, rgba(185, 28, 71, 0.22), rgba(212, 175, 106, 0.14))'
                            : 'rgba(255,255,255,0.025)',
                          textAlign: 'left',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '9px',
                          cursor: 'pointer',
                          transition: 'all 120ms ease'
                        }}
                      >
                        <div
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            flexShrink: 0,
                            border: isSelected ? '2px solid #F5E1B9' : '2px solid rgba(255,255,255,0.28)',
                            background: shade.finishType === 'SHIMMER' || shade.finishType === 'GLOSSY'
                              ? `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.65) 0%, ${shade.hexColor} 45%, ${shade.hexColor} 100%)`
                              : shade.hexColor,
                            boxShadow: isSelected ? `0 0 12px ${shade.hexColor}99` : 'none'
                          }}
                        />
                        <div style={{ minWidth: 0, flex: 1 }}>
                          <div style={{ fontSize: '11.5px', fontWeight: 700, color: '#FAF6F1', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {shade.shadeName}
                          </div>
                          <div style={{ fontSize: '9.5px', color: '#A6978B', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '4px', marginTop: '3px' }}>
                            <span style={{ color: '#D4C8BE', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {FINISH_VI[shade.finishType] || shade.finishType}
                            </span>
                            <span
                              style={{
                                padding: '1px 5px',
                                borderRadius: '999px',
                                fontWeight: 700,
                                flexShrink: 0,
                                backgroundColor: harmony.score >= 90 ? 'rgba(212, 175, 106, 0.24)' : 'rgba(255,255,255,0.06)',
                                color: harmony.score >= 90 ? '#F5E1B9' : '#B4A599',
                                border: harmony.score >= 90 ? '1px solid rgba(212, 175, 106, 0.4)' : '1px solid transparent'
                              }}
                            >
                              Hợp {harmony.score}%
                            </span>
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 4. Precision Intensity & Lip Style Sliders */}
              {activeLooks[activeTab] && (
                <div
                  style={{
                    padding: '11px 13px',
                    borderRadius: '12px',
                    backgroundColor: 'rgba(0,0,0,0.32)',
                    border: '1px solid rgba(212, 175, 106, 0.16)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '9px'
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontWeight: 750, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#D4AF6A', display: 'flex', alignItems: 'center', gap: '5px' }}>
                    <Sliders size={12} /> Tinh Chỉnh Độ Lên Màu
                  </div>

                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#D4C8BE', marginBottom: '3px' }}>
                      <span>Độ đậm sắc tố</span>
                      <span style={{ fontWeight: 700, color: '#F5E1B9' }}>{Math.round((activeLooks[activeTab].opacity || 0.75) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0.15"
                      max="1.0"
                      step="0.05"
                      value={activeLooks[activeTab].opacity || 0.75}
                      onChange={(e) => {
                        const val = parseFloat(e.target.value);
                        setActiveLooks(prev => ({
                          ...prev,
                          [activeTab]: { ...prev[activeTab], opacity: val }
                        }));
                      }}
                      style={{ width: '100%', accentColor: '#D4AF6A', cursor: 'pointer' }}
                    />
                  </div>

                  {activeTab === 'LIPSTICK' && (
                    <>
                      <div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: '#D4C8BE', marginBottom: '3px' }}>
                          <span>Độ bóng căng mọng</span>
                          <span style={{ fontWeight: 700, color: '#F5E1B9' }}>{Math.round((activeLooks[activeTab].glossiness || 0.2) * 100)}%</span>
                        </div>
                        <input
                          type="range"
                          min="0.0"
                          max="1.0"
                          step="0.05"
                          value={activeLooks[activeTab].glossiness || 0.2}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            setActiveLooks(prev => ({
                              ...prev,
                              [activeTab]: { ...prev[activeTab], glossiness: val }
                            }));
                          }}
                          style={{ width: '100%', accentColor: '#D4AF6A', cursor: 'pointer' }}
                        />
                      </div>

                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px' }}>
                        {[
                          { id: 'full', label: 'Full Môi Quyến Rũ' },
                          { id: 'gradient', label: 'Lòng Môi Ombré' }
                        ].map((st) => {
                          const isCur = (activeLooks.LIPSTICK?.lipStyle || 'full') === st.id;
                          return (
                            <button
                              key={st.id}
                              type="button"
                              onClick={() => setActiveLooks(prev => ({ ...prev, LIPSTICK: { ...prev.LIPSTICK, lipStyle: st.id } }))}
                              style={{
                                padding: '6px 8px',
                                borderRadius: '8px',
                                fontSize: '11px',
                                fontWeight: 650,
                                border: isCur ? '1px solid #D4AF6A' : '1px solid rgba(255,255,255,0.1)',
                                backgroundColor: isCur ? 'rgba(212, 175, 106, 0.18)' : 'rgba(255,255,255,0.03)',
                                color: isCur ? '#FDF8F2' : '#A6978B',
                                cursor: 'pointer'
                              }}
                            >
                              {st.label}
                            </button>
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>
              )}

              {/* AI Consultant Button */}
              {activeLooks[activeTab] && (
                <button
                  type="button"
                  onClick={handleAskAiAdvisor}
                  style={{
                    width: '100%',
                    padding: '10px 13px',
                    borderRadius: '11px',
                    background: 'linear-gradient(135deg, rgba(124, 58, 237, 0.28) 0%, rgba(79, 70, 229, 0.28) 100%)',
                    border: '1px solid rgba(167, 139, 250, 0.35)',
                    color: '#EDE9FE',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '7px',
                    cursor: 'pointer'
                  }}
                >
                  <Bot size={15} />
                  <span>Hỏi Chuyên Gia AI: Màu này có hợp {UNDERTONE_VI[detectedSkin.undertone] || detectedSkin.undertone}?</span>
                </button>
              )}
            </div>

            {/* BOTTOM CHECKOUT SUMMARY */}
            <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid rgba(212, 175, 106, 0.18)', display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: '12px', color: '#C9B8AA' }}>
                <span>Trọn bộ đang thử ({activeLookCount} món):</span>
                <span style={{ fontWeight: 800, color: '#F5E1B9', fontSize: '14px', fontVariantNumeric: 'tabular-nums' }}>
                  {totalActivePrice.toLocaleString('vi-VN')}&nbsp;đ
                </span>
              </div>

              <button
                type="button"
                onClick={handleBuyActiveLook}
                disabled={activeLookCount === 0}
                style={{
                  width: '100%',
                  padding: '12px',
                  background: activeLookCount === 0
                    ? 'rgba(255,255,255,0.08)'
                    : 'linear-gradient(135deg, #C81E4F 0%, #8E1336 100%)',
                  color: '#FFFDF9',
                  border: '1px solid rgba(255, 220, 228, 0.22)',
                  borderRadius: '12px',
                  fontSize: '12px',
                  fontWeight: 800,
                  textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                  opacity: activeLookCount === 0 ? 0.5 : 1,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  boxShadow: activeLookCount === 0 ? 'none' : '0 8px 24px rgba(185, 28, 71, 0.42)',
                  cursor: activeLookCount === 0 ? 'not-allowed' : 'pointer'
                }}
              >
                <ShoppingBag size={16} />
                <span>Thêm Trọn Bộ Vào Giỏ ({activeLookCount})</span>
              </button>
            </div>
          </div>

          {/* AI Advisor SSE Slide-over Drawer */}
          {isAiDrawerOpen && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                right: 0,
                bottom: 0,
                width: '430px',
                maxWidth: '100%',
                backgroundColor: '#15100F',
                borderLeft: '1px solid rgba(212, 175, 106, 0.28)',
                boxShadow: '-12px 0 36px rgba(0,0,0,0.65)',
                zIndex: 30,
                display: 'flex',
                flexDirection: 'column'
              }}
            >
              <div
                style={{
                  padding: '13px 16px',
                  backgroundColor: '#1B1412',
                  borderBottom: '1px solid rgba(212, 175, 106, 0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  color: '#FAF6F1'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Bot size={18} style={{ color: '#D4AF6A' }} />
                  <div style={{ fontSize: '12.5px', fontWeight: 750 }}>Chuyên Gia Phối Màu & Da Liễu AI</div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsAiDrawerOpen(false)}
                  style={{ color: '#D4C8BE', fontSize: '11px', padding: '4px 9px', borderRadius: '7px', border: '1px solid rgba(255,255,255,0.12)', backgroundColor: 'rgba(255,255,255,0.05)', cursor: 'pointer' }}
                >
                  Đóng ✕
                </button>
              </div>

              <div style={{ flex: 1, padding: '16px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12.5px', lineHeight: 1.65, color: '#EAE1D8' }}>
                {aiChatMessages.map((msg, i) => {
                  const isUserMsg = msg.role === 'USER';
                  return (
                    <div
                      key={i}
                      style={{
                        alignSelf: isUserMsg ? 'flex-end' : 'stretch',
                        maxWidth: isUserMsg ? '88%' : '100%',
                        padding: '10px 13px',
                        borderRadius: '12px',
                        backgroundColor: isUserMsg ? 'rgba(185, 28, 71, 0.24)' : 'rgba(255,255,255,0.03)',
                        border: isUserMsg ? '1px solid rgba(244, 160, 176, 0.35)' : '1px solid rgba(212, 175, 106, 0.16)',
                        color: isUserMsg ? '#FFFDF9' : '#EAE1D8',
                        whiteSpace: 'pre-wrap'
                      }}
                    >
                      {msg.content ? (
                        String(msg.content)
                          .replace(/\[ACTION:[^\]]+\]/g, '')
                          .split(/(\*\*[^*]+\*\*)/g)
                          .map((part, pIdx) =>
                            part.startsWith('**') && part.endsWith('**') ? (
                              <strong key={pIdx} style={{ color: '#F5E1B9', fontWeight: 700 }}>
                                {part.slice(2, -2)}
                              </strong>
                            ) : (
                              <React.Fragment key={pIdx}>{part}</React.Fragment>
                            )
                          )
                      ) : (
                        <span style={{ color: '#A6978B', fontStyle: 'italic' }}>Đang phân tích sắc tố & độ hài hòa màu sắc...</span>
                      )}
                    </div>
                  );
                })}
                {isAiStreaming && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#E8CFA0', fontSize: '11.5px', fontStyle: 'italic' }}>
                    <Sparkle size={12} />
                    <span>AI đang phân tích & phản hồi trực tiếp...</span>
                  </div>
                )}
              </div>

              <form
                onSubmit={handleSendAiFollowUp}
                style={{
                  padding: '10px 14px',
                  backgroundColor: '#1B1412',
                  borderTop: '1px solid rgba(212, 175, 106, 0.18)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px'
                }}
              >
                <div style={{ display: 'flex', gap: '6px' }}>
                  <input
                    type="text"
                    value={aiFollowUpInput}
                    onChange={(e) => setAiFollowUpInput(e.target.value)}
                    placeholder="Hỏi thêm: Đi làm hợp không? Nên đổi màu nào?..."
                    disabled={isAiStreaming}
                    style={{
                      flex: 1,
                      padding: '7px 10px',
                      borderRadius: '8px',
                      backgroundColor: 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(212, 175, 106, 0.25)',
                      color: '#FAF6F1',
                      fontSize: '11.5px',
                      outline: 'none'
                    }}
                  />
                  <button
                    type="submit"
                    disabled={isAiStreaming || !aiFollowUpInput.trim()}
                    style={{
                      padding: '7px 11px',
                      borderRadius: '8px',
                      background: 'linear-gradient(135deg, #C81E4F, #8E1336)',
                      border: '1px solid rgba(255, 220, 228, 0.25)',
                      color: '#FFFDF9',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '4px',
                      fontSize: '11.5px',
                      fontWeight: 700,
                      cursor: isAiStreaming || !aiFollowUpInput.trim() ? 'not-allowed' : 'pointer',
                      opacity: isAiStreaming || !aiFollowUpInput.trim() ? 0.55 : 1
                    }}
                  >
                    <Send size={12} />
                  </button>
                </div>
                <div style={{ fontSize: '10.5px', color: '#A6978B', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span>Chuyên gia Phối Màu Personal Color 4 Mùa</span>
                  <button
                    type="button"
                    onClick={handleAskAiAdvisor}
                    disabled={isAiStreaming}
                    style={{
                      padding: '4px 10px',
                      backgroundColor: 'rgba(212, 175, 106, 0.18)',
                      border: '1px solid rgba(212, 175, 106, 0.35)',
                      color: '#FDF8F2',
                      borderRadius: '7px',
                      cursor: isAiStreaming ? 'not-allowed' : 'pointer',
                      fontSize: '10.5px'
                    }}
                  >
                    Chấm điểm lại
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalContent, document.body) : modalContent;
}
