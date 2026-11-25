// frontend/src/features/vto/engine/makeupPbrRenderer.js
/**
 * Haute Couture Physical-Based Rendering (PBR) Makeup Engine
 * Multi-layer calibrated compositing for Lipstick, Blush, Foundation, and Eyeshadow
 * Features:
 * - 'evenodd' tooth-mask clipping (zero color bleeding into teeth)
 * - 'evenodd' eyeball protection mask (zero eyeshadow bleeding into eyes)
 * - True-to-swatch chromatic clarity + skin micro-texture preservation
 * - Draped editorial cheekbone blush following anatomical zygomatic axis
 * - Continuous dewy specular sheen & shimmer pearl highlights
 * - Studio Lighting Simulation (Natural / Evening Champagne / Paris Daylight)
 */

import {
  LIP_OUTER_LOOP,
  LIP_INNER_LOOP,
  CHEEK_CENTERS,
  CHEEK_DRAPE_ANCHORS,
  EYESHADOW_LEFT,
  EYESHADOW_RIGHT,
  EYESHADOW_LEFT_SOCKET,
  EYESHADOW_RIGHT_SOCKET,
  EYE_LID_ANCHORS,
  FACE_OVAL,
  EYE_LEFT_HOLE,
  EYE_RIGHT_HOLE
} from '../constants/faceMeshIndices';

import { hexToRgba, tracePathToPath2D } from './colorSpaceUtils';

/**
 * Helper: Builds a face mask Path2D excluding eyes and lips using 'evenodd'
 */
function buildSkinOnlyMask(landmarks, width, height) {
  const path = new Path2D();
  tracePathToPath2D(path, FACE_OVAL, landmarks, width, height);
  tracePathToPath2D(path, EYE_LEFT_HOLE, landmarks, width, height);
  tracePathToPath2D(path, EYE_RIGHT_HOLE, landmarks, width, height);
  tracePathToPath2D(path, LIP_OUTER_LOOP, landmarks, width, height);
  return path;
}

/**
 * Helper: Builds a full-canvas clip mask with both eyeballs cut out via 'evenodd'
 * Guarantees eyeshadow blur NEVER bleeds onto iris/sclera
 */
function buildEyeballCutoutMask(landmarks, width, height) {
  const path = new Path2D();
  path.rect(0, 0, width, height);
  tracePathToPath2D(path, EYE_LEFT_HOLE, landmarks, width, height);
  tracePathToPath2D(path, EYE_RIGHT_HOLE, landmarks, width, height);
  return path;
}

/**
 * 1. LIPSTICK PBR RENDERER — True-to-Swatch Pigment + Natural Lip Crease Preservation
 */
export function renderLipstick(ctx, landmarks, options = {}, width, height) {
  if (!landmarks || landmarks.length < 400 || !ctx) return;

  const {
    hexColor = '#9B111E',
    finishType = 'MATTE',
    opacity = 0.82,
    glossiness = 0.2,
    shimmerIntensity = 0.0,
    lipStyle = 'full' // 'full' or 'gradient' (ombré)
  } = options;

  const op = Math.max(0.1, Math.min(1.0, opacity));
  const finish = String(finishType || 'MATTE').toUpperCase();

  ctx.save();

  // Combined Path2D for tooth-mask clipping using 'evenodd' rule
  const lipPath = new Path2D();
  tracePathToPath2D(lipPath, LIP_OUTER_LOOP, landmarks, width, height);
  tracePathToPath2D(lipPath, LIP_INNER_LOOP, landmarks, width, height);

  ctx.clip(lipPath, 'evenodd');

  const pt0 = landmarks[0];
  const pt17 = landmarks[17];
  const pt13 = landmarks[13];
  const pt14 = landmarks[14];
  const pt61 = landmarks[61];
  const pt291 = landmarks[291];
  const pt84 = landmarks[84];
  const pt314 = landmarks[314];

  if (!pt0 || !pt17 || !pt61 || !pt291) {
    ctx.restore();
    return;
  }

  const lipCenterX = ((pt61.x + pt291.x) / 2) * width;
  const lipCenterY = (((pt13 ? pt13.y : pt0.y) + (pt14 ? pt14.y : pt17.y)) / 2) * height;
  const lipWidth = Math.abs(pt291.x - pt61.x) * width;
  const lipHeight = Math.abs(pt17.y - pt0.y) * height;

  if (lipStyle === 'gradient') {
    // --- KOREAN OMBRÉ / GRADIENT LIP ---
    // Soft diffused outer wash
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = `blur(${Math.max(1.5, width * 0.003)}px)`;
    ctx.fillStyle = hexToRgba(hexColor, op * 0.24);
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();

    // Rich inner lip core (Multiply + True Color)
    const innerGradMult = ctx.createRadialGradient(
      lipCenterX, lipCenterY, Math.max(2, lipHeight * 0.12),
      lipCenterX, lipCenterY, Math.max(12, lipWidth * 0.45)
    );
    innerGradMult.addColorStop(0, hexToRgba(hexColor, op * 0.72));
    innerGradMult.addColorStop(0.55, hexToRgba(hexColor, op * 0.38));
    innerGradMult.addColorStop(1, hexToRgba(hexColor, 0.0));

    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = innerGradMult;
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();

    const innerGradTrue = ctx.createRadialGradient(
      lipCenterX, lipCenterY, Math.max(2, lipHeight * 0.1),
      lipCenterX, lipCenterY, Math.max(12, lipWidth * 0.40)
    );
    innerGradTrue.addColorStop(0, hexToRgba(hexColor, op * 0.65));
    innerGradTrue.addColorStop(0.5, hexToRgba(hexColor, op * 0.28));
    innerGradTrue.addColorStop(1, hexToRgba(hexColor, 0.0));

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = innerGradTrue;
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();
  } else {
    // --- FULL COUTURE LIP ---
    // Layer 1: Multiply Pigment Base (locks into natural lip creases & shadows)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.filter = `blur(${Math.max(0.8, width * 0.0018)}px)`;
    const multAlpha = finish === 'MATTE' ? op * 0.52 : finish === 'VELVET' ? op * 0.48 : op * 0.42;
    ctx.fillStyle = hexToRgba(hexColor, multAlpha);
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();

    // Layer 2: True-to-Swatch Chromatic Pigment (guarantees vivid, accurate hue even for bright pinks/corals/nudes)
    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = `blur(${Math.max(0.9, width * 0.002)}px)`;
    const trueAlpha = finish === 'MATTE' ? op * 0.52 : finish === 'VELVET' ? op * 0.48 : op * 0.38;
    ctx.fillStyle = hexToRgba(hexColor, trueAlpha);
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();

    // Layer 3: Luminous Soft-Light Integration (restores realistic skin depth & velvet dimension)
    ctx.save();
    ctx.globalCompositeOperation = 'soft-light';
    ctx.filter = `blur(${Math.max(1.2, width * 0.0025)}px)`;
    ctx.fillStyle = hexToRgba(hexColor, Math.min(0.85, op * 0.50));
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();
  }

  // --- LAYER 4: Continuous Dewy Specular Reflection (Glossy, Dewy & Satin) ---
  const isGlossy = finish === 'GLOSSY' || finish === 'DEWY' || finish === 'SATIN' || glossiness > 0.22;
  if (isGlossy && pt84 && pt314) {
    const gloss = Math.max(0.18, Math.min(1.0, glossiness || (finish === 'GLOSSY' ? 0.8 : 0.4)));
    ctx.save();

    // 1. Lower-lip central cushion sheen
    const lxCenter = ((pt84.x + pt314.x) / 2) * width;
    const lyCenter = (pt17.y * 0.62 + (pt14 ? pt14.y : pt17.y) * 0.38) * height;
    const lipCushionW = Math.abs(pt314.x - pt84.x) * width * 0.62;
    const lipCushionH = Math.max(3, Math.abs(pt17.y - (pt14 ? pt14.y : pt17.y)) * height * 0.34);

    ctx.filter = `blur(${Math.max(2.0, width * 0.0055)}px)`;
    ctx.globalCompositeOperation = 'screen';

    const cushionGrad = ctx.createRadialGradient(
      lxCenter, lyCenter, Math.max(1, lipCushionH * 0.15),
      lxCenter, lyCenter, Math.max(5, lipCushionW)
    );
    cushionGrad.addColorStop(0, `rgba(255, 252, 254, ${Math.min(0.42, gloss * 0.46)})`);
    cushionGrad.addColorStop(0.55, `rgba(255, 246, 250, ${Math.min(0.20, gloss * 0.22)})`);
    cushionGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');

    ctx.fillStyle = cushionGrad;
    ctx.beginPath();
    ctx.ellipse(lxCenter, lyCenter, lipCushionW, lipCushionH, 0, 0, Math.PI * 2);
    ctx.fill();

    // 2. Crisp wet-look specular streak for Glossy finish
    if (gloss > 0.45) {
      ctx.filter = `blur(${Math.max(1.2, width * 0.0032)}px)`;
      const dewyGrad = ctx.createLinearGradient(
        lxCenter - lipCushionW * 0.55, lyCenter,
        lxCenter + lipCushionW * 0.55, lyCenter
      );
      dewyGrad.addColorStop(0, 'rgba(255, 255, 255, 0)');
      dewyGrad.addColorStop(0.5, `rgba(255, 255, 255, ${Math.min(0.45, gloss * 0.46)})`);
      dewyGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
      ctx.fillStyle = dewyGrad;
      ctx.beginPath();
      ctx.ellipse(lxCenter, lyCenter, lipCushionW * 0.48, Math.max(1.6, lipCushionH * 0.34), 0, 0, Math.PI * 2);
      ctx.fill();
    }

    // 3. Cupid's bow pinpoint highlight
    const uxCenter = pt0.x * width;
    const uyCenter = (pt0.y * 0.72 + (pt13 ? pt13.y : pt0.y) * 0.28) * height;
    ctx.filter = `blur(${Math.max(1.2, width * 0.0035)}px)`;
    const bowGrad = ctx.createRadialGradient(
      uxCenter, uyCenter, 1,
      uxCenter, uyCenter, Math.max(3, lipWidth * 0.14)
    );
    bowGrad.addColorStop(0, `rgba(255, 255, 255, ${Math.min(0.32, gloss * 0.34)})`);
    bowGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = bowGrad;
    ctx.beginPath();
    ctx.ellipse(uxCenter, uyCenter, Math.max(2, lipWidth * 0.10), Math.max(1.5, lipHeight * 0.16), 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  // --- LAYER 5: Micro-Shimmer Pearl Finish ---
  if (finish === 'SHIMMER' || shimmerIntensity > 0.12) {
    const shim = Math.max(0.15, Math.min(1.0, shimmerIntensity || 0.35));
    ctx.save();
    ctx.globalCompositeOperation = 'screen';
    ctx.filter = `blur(${Math.max(1.2, width * 0.003)}px)`;
    const shimGrad = ctx.createRadialGradient(
      lipCenterX, lipCenterY, 2,
      lipCenterX, lipCenterY, Math.max(10, lipWidth * 0.48)
    );
    shimGrad.addColorStop(0, `rgba(255, 244, 224, ${Math.min(0.32, shim * 0.38)})`);
    shimGrad.addColorStop(1, 'rgba(255, 244, 224, 0)');
    ctx.fillStyle = shimGrad;
    ctx.fill(lipPath, 'evenodd');
    ctx.restore();
  }

  ctx.restore();
}

/**
 * 2. BLUSH PBR RENDERER — Sculpted Cheekbone Drape (Vivid & Skin-Natural)
 * Two-pass compositing (Multiply + True-Color Source-Over) clipped inside face oval
 */
export function renderBlush(ctx, landmarks, options = {}, width, height) {
  if (!landmarks || landmarks.length < 400 || !ctx) return;

  const {
    hexColor = '#E76F7B',
    opacity = 0.62,
    finishType = 'MATTE',
    shimmerIntensity = 0.0
  } = options;
  const op = Math.max(0.08, Math.min(1.0, opacity));
  const finish = String(finishType || 'MATTE').toUpperCase();

  const chinPt = landmarks[152];
  const foreheadPt = landmarks[10];
  if (!chinPt || !foreheadPt) return;

  const faceHeight = Math.abs(chinPt.y - foreheadPt.y) * height;
  const rx = Math.max(24, faceHeight * 0.155);
  const ry = Math.max(16, faceHeight * 0.095);

  const skinMask = buildSkinOnlyMask(landmarks, width, height);

  const sides = [
    { anchors: CHEEK_DRAPE_ANCHORS.LEFT, fallback: CHEEK_CENTERS.LEFT, isLeft: true },
    { anchors: CHEEK_DRAPE_ANCHORS.RIGHT, fallback: CHEEK_CENTERS.RIGHT, isLeft: false }
  ];

  ctx.save();
  ctx.clip(skinMask, 'evenodd');

  sides.forEach(({ anchors, fallback, isLeft }) => {
    const apple = landmarks[anchors.apple] || landmarks[fallback];
    const outer = landmarks[anchors.outer] || landmarks[fallback];
    const temple = landmarks[anchors.temple] || outer;
    if (!apple || !outer) return;

    // Sculpted editorial placement: centered along cheekbone ridge between apple & outer zygomatic arch
    const cx = (apple.x * 0.56 + outer.x * 0.44) * width;
    const cy = (apple.y * 0.58 + outer.y * 0.42) * height;

    // Anatomical upward tilt toward temple
    const dx = (temple.x - apple.x) * width;
    const dy = (temple.y - apple.y) * height;
    const angle = Math.atan2(dy, dx);

    const drawEllipticalBlush = (compositeOp, centerAlpha, midAlpha, blurFactor) => {
      ctx.save();
      ctx.globalCompositeOperation = compositeOp;
      ctx.filter = `blur(${Math.max(4, width * blurFactor)}px)`;
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.scale(1, ry / rx);

      const grad = ctx.createRadialGradient(0, 0, rx * 0.08, 0, 0, rx);
      grad.addColorStop(0, hexToRgba(hexColor, centerAlpha));
      grad.addColorStop(0.52, hexToRgba(hexColor, midAlpha));
      grad.addColorStop(1, hexToRgba(hexColor, 0));

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    };

    // Pass 1: Multiply absorption into skin pores & natural shadows
    drawEllipticalBlush('multiply', op * 0.58, op * 0.28, 0.014);

    // Pass 2: True-color chromatic wash so Coral / Rose / Peach / Berry read vividly & accurately
    drawEllipticalBlush('source-over', op * 0.34, op * 0.15, 0.016);

    // Pass 3: Subtle glazed highlighter sheen along upper cheekbone for Satin/Shimmer blushes
    if (finish === 'SATIN' || finish === 'SHIMMER' || shimmerIntensity > 0.08) {
      const glow = Math.max(0.15, shimmerIntensity || 0.25);
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = `blur(${Math.max(3, width * 0.01)}px)`;
      const hx = (apple.x * 0.35 + temple.x * 0.65) * width;
      const hy = (apple.y * 0.35 + temple.y * 0.65 - 0.012) * height;
      const hRad = rx * 0.45;
      const glowGrad = ctx.createRadialGradient(hx, hy, 1, hx, hy, hRad);
      glowGrad.addColorStop(0, `rgba(255, 245, 235, ${Math.min(0.28, glow * 0.32 * (isLeft ? 1 : 1))})`);
      glowGrad.addColorStop(1, 'rgba(255, 245, 235, 0)');
      ctx.fillStyle = glowGrad;
      ctx.beginPath();
      ctx.arc(hx, hy, hRad, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  ctx.restore();
}

/**
 * 3. FOUNDATION / CUSHION PBR RENDERER — Skin-Tone Evening + Satin Glass Radiance
 */
export function renderFoundation(ctx, landmarks, options = {}, width, height) {
  if (!landmarks || landmarks.length < 400 || !ctx) return;

  const {
    hexColor = '#F3D2B5',
    opacity = 0.38,
    finishType = 'SATIN'
  } = options;
  const op = Math.max(0.05, Math.min(0.75, opacity));
  const finish = String(finishType || 'SATIN').toUpperCase();

  const facePath = buildSkinOnlyMask(landmarks, width, height);

  ctx.save();
  ctx.clip(facePath, 'evenodd');

  // Layer 1: True-tone pigment evening (clearly differentiates Ivory / Rose Fair / Sand / Honey)
  ctx.save();
  ctx.globalCompositeOperation = 'source-over';
  ctx.filter = `blur(${Math.max(3.0, width * 0.008)}px)`;
  ctx.fillStyle = hexToRgba(hexColor, op * 0.32);
  ctx.fill(facePath, 'evenodd');
  ctx.restore();

  // Layer 2: Soft-light skin smoothing & pore diffusion
  ctx.save();
  ctx.globalCompositeOperation = 'soft-light';
  ctx.filter = `blur(${Math.max(2.5, width * 0.006)}px)`;
  ctx.fillStyle = hexToRgba(hexColor, op * 0.55);
  ctx.fill(facePath, 'evenodd');
  ctx.restore();

  // Layer 3: Subtle Cushion Satin/Dewy radiance on forehead & nose bridge
  if (finish === 'SATIN' || finish === 'DEWY' || finish === 'GLOSSY') {
    const noseBridge = landmarks[6];
    const forehead = landmarks[151];
    if (noseBridge && forehead) {
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = `blur(${Math.max(6, width * 0.018)}px)`;
      [forehead, noseBridge].forEach((pt, idx) => {
        const cx = pt.x * width;
        const cy = pt.y * height;
        const rad = idx === 0 ? width * 0.09 : width * 0.045;
        const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, rad);
        g.addColorStop(0, `rgba(255, 250, 245, ${op * 0.22})`);
        g.addColorStop(1, 'rgba(255, 250, 245, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(cx, cy, rad, 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }
  }

  ctx.restore();
}

/**
 * 4. EYESHADOW PBR RENDERER — Anatomical Upper-Lid Socket + Lashes-to-Crease Gradient
 * Uses eyeball cutout mask so color is rich, blended, and NEVER touches the eye
 */
export function renderEyeshadow(ctx, landmarks, options = {}, width, height) {
  if (!landmarks || landmarks.length < 400 || !ctx) return;

  const {
    hexColor = '#A66E4E',
    opacity = 0.72,
    finishType = 'SHIMMER',
    shimmerIntensity = 0.4
  } = options;

  const op = Math.max(0.10, Math.min(1.0, opacity));
  const finish = String(finishType || 'MATTE').toUpperCase();

  const eyeballGuard = buildEyeballCutoutMask(landmarks, width, height);

  ctx.save();
  // Protect eyeballs across all eyeshadow blur passes
  ctx.clip(eyeballGuard, 'evenodd');

  const eyes = [
    { socket: EYESHADOW_LEFT_SOCKET, innerLid: EYESHADOW_LEFT, anchors: EYE_LID_ANCHORS.LEFT },
    { socket: EYESHADOW_RIGHT_SOCKET, innerLid: EYESHADOW_RIGHT, anchors: EYE_LID_ANCHORS.RIGHT }
  ];

  eyes.forEach(({ socket, innerLid, anchors }) => {
    const lashTop = landmarks[anchors.lashTop];
    const browUnder = landmarks[anchors.browUnder];
    const outer = landmarks[anchors.outer];
    const inner = landmarks[anchors.inner];
    const crease = landmarks[anchors.crease];
    if (!lashTop || !browUnder || !outer || !inner) return;

    const socketPath = new Path2D();
    tracePathToPath2D(socketPath, socket, landmarks, width, height);

    const lidPath = new Path2D();
    tracePathToPath2D(lidPath, innerLid, landmarks, width, height);

    const eyeCenterX = ((outer.x + inner.x) / 2) * width;
    const lashY = lashTop.y * height;
    const browY = browUnder.y * height;
    const eyeWidth = Math.hypot((outer.x - inner.x) * width, (outer.y - inner.y) * height);

    // Vertical gradient: intensely pigmented near lash line -> airbrushed fade toward brow bone
    const vertGradMult = ctx.createLinearGradient(eyeCenterX, lashY, eyeCenterX, browY);
    vertGradMult.addColorStop(0, hexToRgba(hexColor, op * 0.85));
    vertGradMult.addColorStop(0.58, hexToRgba(hexColor, op * 0.52));
    vertGradMult.addColorStop(1, hexToRgba(hexColor, op * 0.05));

    // Pass 1: Multiply Crease Depth (creates authentic eye-socket shadow & contour)
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.filter = `blur(${Math.max(2.8, width * 0.0085)}px)`;
    ctx.fillStyle = vertGradMult;
    ctx.fill(socketPath);
    ctx.restore();

    // Pass 2: True-to-Swatch Pigment Gradient on mobile lid & crease (makes Rose/Gold/Bronze/Plum unmistakably clear!)
    const vertGradTrue = ctx.createLinearGradient(eyeCenterX, lashY, eyeCenterX, browY);
    vertGradTrue.addColorStop(0, hexToRgba(hexColor, op * 0.62));
    vertGradTrue.addColorStop(0.55, hexToRgba(hexColor, op * 0.34));
    vertGradTrue.addColorStop(1, hexToRgba(hexColor, 0));

    ctx.save();
    ctx.globalCompositeOperation = 'source-over';
    ctx.filter = `blur(${Math.max(2.4, width * 0.0075)}px)`;
    ctx.fillStyle = vertGradTrue;
    ctx.fill(socketPath);
    ctx.restore();

    // Pass 3: Tightlash deepening band right above upper eyelashes for couture definition
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.filter = `blur(${Math.max(1.5, width * 0.004)}px)`;
    ctx.fillStyle = hexToRgba(hexColor, op * 0.45);
    ctx.fill(lidPath);
    ctx.restore();

    // Pass 4: Metallic / Pearl Shimmer Highlight right on the center of the mobile lid
    if (finish === 'SHIMMER' || finish === 'SATIN' || shimmerIntensity > 0.15) {
      const shim = Math.max(0.25, Math.min(1.0, shimmerIntensity || 0.65));
      const sx = eyeCenterX;
      const sy = crease ? ((lashTop.y * 0.55 + crease.y * 0.45) * height) : (lashY - eyeWidth * 0.14);
      const sRad = Math.max(6, eyeWidth * 0.42);

      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      ctx.filter = `blur(${Math.max(1.8, width * 0.005)}px)`;
      const shimmerGrad = ctx.createRadialGradient(sx, sy, 1, sx, sy, sRad);
      shimmerGrad.addColorStop(0, `rgba(255, 248, 232, ${Math.min(0.55, shim * 0.58 * op)})`);
      shimmerGrad.addColorStop(0.5, hexToRgba(hexColor, Math.min(0.35, shim * 0.38 * op)));
      shimmerGrad.addColorStop(1, 'rgba(255, 248, 232, 0)');
      ctx.fillStyle = shimmerGrad;
      ctx.beginPath();
      ctx.ellipse(sx, sy, sRad, sRad * 0.52, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  });

  ctx.restore();
}

/**
 * Optional Studio Lighting Color Grade
 */
function applyStudioLighting(ctx, width, height, lightingMode = 'natural') {
  if (!lightingMode || lightingMode === 'natural') return;

  ctx.save();
  if (lightingMode === 'evening') {
    // Warm Champagne Gala Glow
    ctx.globalCompositeOperation = 'soft-light';
    const g = ctx.createRadialGradient(width * 0.5, height * 0.42, width * 0.08, width * 0.5, height * 0.5, width * 0.72);
    g.addColorStop(0, 'rgba(255, 218, 165, 0.24)');
    g.addColorStop(0.7, 'rgba(180, 115, 65, 0.10)');
    g.addColorStop(1, 'rgba(20, 10, 18, 0.30)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  } else if (lightingMode === 'daylight') {
    // Crisp Paris Morning Daylight
    ctx.globalCompositeOperation = 'soft-light';
    const g = ctx.createLinearGradient(0, 0, width, height);
    g.addColorStop(0, 'rgba(240, 249, 255, 0.22)');
    g.addColorStop(1, 'rgba(255, 245, 238, 0.14)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, width, height);
  }
  ctx.restore();
}

/**
 * MASTER MULTI-LAYER MAKEUP COMPOSITOR
 * Supports Before/After split ratio clipping & Studio Lighting simulation
 */
export function renderCompleteMakeupLook(
  ctx,
  landmarks,
  width,
  height,
  activeLooks = {},
  splitRatio = 1.0,
  lightingMode = 'natural'
) {
  if (!ctx || !landmarks) return;

  ctx.save();

  // Apply Before / After horizontal split view clipping if splitRatio < 1.0
  if (splitRatio < 1.0) {
    const splitX = width * splitRatio;
    ctx.beginPath();
    ctx.rect(splitX, 0, width - splitX, height);
    ctx.clip();
  }

  // 1. Foundation base first
  if (activeLooks.FOUNDATION) {
    renderFoundation(ctx, landmarks, activeLooks.FOUNDATION, width, height);
  }

  // 2. Draped Cheekbone Blush
  if (activeLooks.BLUSH) {
    renderBlush(ctx, landmarks, activeLooks.BLUSH, width, height);
  }

  // 3. Upper-Lid Socket Eyeshadow
  if (activeLooks.EYESHADOW) {
    renderEyeshadow(ctx, landmarks, activeLooks.EYESHADOW, width, height);
  }

  // 4. Couture Lipstick on top
  if (activeLooks.LIPSTICK) {
    renderLipstick(ctx, landmarks, activeLooks.LIPSTICK, width, height);
  }

  // 5. Optional Studio Lighting Grade
  applyStudioLighting(ctx, width, height, lightingMode);

  ctx.restore();

  // Render gilded vertical dividing line for Before / After comparison
  if (splitRatio < 1.0 && splitRatio > 0.0) {
    const splitX = width * splitRatio;
    ctx.save();
    ctx.strokeStyle = '#E8D2A6';
    ctx.lineWidth = 2;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.65)';
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.moveTo(splitX, 0);
    ctx.lineTo(splitX, height);
    ctx.stroke();

    // Champagne gold split handle orb
    ctx.fillStyle = '#18110E';
    ctx.beginPath();
    ctx.arc(splitX, height / 2, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#E8D2A6';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#E8D2A6';
    ctx.font = 'bold 10px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('↔', splitX, height / 2);
    ctx.restore();
  }
}
