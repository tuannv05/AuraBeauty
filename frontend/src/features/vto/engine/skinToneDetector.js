// frontend/src/features/vto/engine/skinToneDetector.js
/**
 * Skin Tone, 4-Season Personal Color, CIELAB Shade Harmony & 5-Zone Facial Analysis
 */
import { SKIN_SAMPLE_POINTS } from '../constants/faceMeshIndices.js';
import { rgbToLab, calculateITA, classifyUndertone, rgbToHex } from './colorSpaceUtils.js';

function hexToRgb(hex = '#A61124') {
  let clean = String(hex || '#A61124').replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map((ch) => ch + ch).join('');
  }
  const num = parseInt(clean, 16);
  if (Number.isNaN(num)) return { r: 166, g: 17, b: 36 };
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255
  };
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function samplePatchStats(ctx, points, width, height) {
  let totalR = 0;
  let totalG = 0;
  let totalB = 0;
  let count = 0;
  let specularHits = 0;
  const lumList = [];

  for (const pt of points) {
    const cx = Math.floor(pt.x * width);
    const cy = Math.floor(pt.y * height);
    if (cx < 3 || cx >= width - 3 || cy < 3 || cy >= height - 3) continue;

    try {
      const imgData = ctx.getImageData(cx - 2, cy - 2, 5, 5).data;
      for (let i = 0; i < imgData.length; i += 4) {
        const r = imgData[i];
        const g = imgData[i + 1];
        const b = imgData[i + 2];
        const lum = 0.299 * r + 0.587 * g + 0.114 * b;

        if (lum >= 225) specularHits++;
        if (lum > 35 && lum < 245) {
          totalR += r;
          totalG += g;
          totalB += b;
          lumList.push(lum);
          count++;
        }
      }
    } catch {
      return null;
    }
  }

  if (count === 0) return null;

  const avgR = Math.round(totalR / count);
  const avgG = Math.round(totalG / count);
  const avgB = Math.round(totalB / count);
  const avgLum = lumList.reduce((acc, v) => acc + v, 0) / count;
  const variance = lumList.reduce((acc, v) => acc + Math.pow(v - avgLum, 2), 0) / count;
  const lab = rgbToLab(avgR, avgG, avgB);

  return {
    r: avgR,
    g: avgG,
    b: avgB,
    lab,
    avgLum,
    lumStdDev: Math.sqrt(variance),
    specularRatio: specularHits / Math.max(1, count)
  };
}

/**
 * Extracts skin pixels from 2D canvas at 5 anatomically stable landmarks:
 * Forehead (10, 151), Cheeks (118, 347), Chin (199)
 */
export function detectSkinTone(ctx, landmarks, width, height) {
  if (!landmarks || landmarks.length < 400 || !ctx) {
    const defaultLab = rgbToLab(232, 198, 168);
    return {
      hex: '#E8C6A8',
      hexColor: '#E8C6A8',
      ita: 34.5,
      itaAngle: 34.5,
      undertone: 'WARM',
      lab: defaultLab
    };
  }

  const pts = SKIN_SAMPLE_POINTS.map((idx) => landmarks[idx]).filter(Boolean);
  const stats = samplePatchStats(ctx, pts, width, height);
  if (!stats) {
    const defaultLab = rgbToLab(232, 198, 168);
    return {
      hex: '#E8C6A8',
      hexColor: '#E8C6A8',
      ita: 34.5,
      itaAngle: 34.5,
      undertone: 'WARM',
      lab: defaultLab
    };
  }

  const ita = calculateITA(stats.lab.L, stats.lab.b);
  const undertone = classifyUndertone(ita, stats.lab.b);
  const hex = rgbToHex(stats.r, stats.g, stats.b);

  return {
    hex,
    hexColor: hex,
    ita: Math.round(ita * 10) / 10,
    itaAngle: Math.round(ita * 10) / 10,
    undertone,
    rgb: { r: stats.r, g: stats.g, b: stats.b },
    lab: stats.lab
  };
}

/**
 * Classifies skin tone into 4-Season Personal Color system (Xuân / Hạ / Thu / Đông).
 */
export function classifyPersonalColorSeason(ita = 34.5, undertone = 'WARM') {
  const tone = String(undertone || 'WARM').toUpperCase();
  const angle = Number.isFinite(Number(ita)) ? Number(ita) : 34.5;

  if (tone === 'WARM') {
    if (angle >= 32) {
      return {
        id: 'SPRING_WARM',
        label: 'Xuân Ấm • Warm Spring',
        shortLabel: 'Xuân Ấm',
        accentHex: '#E86A4A',
        paletteHint: 'Hợp cam san hô, đỏ cam đất, hồng đào ấm và nhũ champagne.'
      };
    }
    return {
      id: 'AUTUMN_WARM',
      label: 'Thu Trầm • Warm Autumn',
      shortLabel: 'Thu Trầm',
      accentHex: '#B8442C',
      paletteHint: 'Tỏa sáng với đỏ gạch cháy, cam đất mocha, đồng ấm và son velvet.'
    };
  }

  if (angle >= 34) {
    return {
      id: 'SUMMER_COOL',
      label: 'Hạ Dịu • Cool Summer',
      shortLabel: 'Hạ Dịu',
      accentHex: '#D86B86',
      paletteHint: 'Rất tôn da với hồng đào phấn, hồng đất rosewood và phấn nền ánh trung tính.'
    };
  }

  return {
    id: 'WINTER_COOL',
    label: 'Đông Sắc Nét • Cool Winter',
    shortLabel: 'Đông Sắc Nét',
    accentHex: '#9E1B3A',
    paletteHint: 'Nổi bật nhất cùng đỏ nhung thuần, hồng mận berry, rượu vang và phấn mắt khói lạnh.'
  };
}

/**
 * Computes CIELAB ΔE & undertone harmony score (0..99) for a shade against user's skin tone.
 */
export function computeShadeHarmonyScore(skinTone = {}, shade = {}, category = 'LIPSTICK') {
  const skinRgb = skinTone.rgb || hexToRgb(skinTone.hexColor || skinTone.hex || '#E8C6A8');
  const skinLab = skinTone.lab || rgbToLab(skinRgb.r, skinRgb.g, skinRgb.b);
  const undertone = String(skinTone.undertone || 'WARM').toUpperCase();
  const ita = Number.isFinite(Number(skinTone.itaAngle))
    ? Number(skinTone.itaAngle)
    : Number(skinTone.ita || 34.5);

  const shadeRgb = hexToRgb(shade.hexColor || '#A61124');
  const shadeLab = rgbToLab(shadeRgb.r, shadeRgb.g, shadeRgb.b);
  const bestTone = String(shade.bestUndertone || 'ALL').toUpperCase();
  const cat = String(category || 'LIPSTICK').toUpperCase();

  if (cat === 'FOUNDATION') {
    const deltaE = Math.sqrt(
      Math.pow(skinLab.L - shadeLab.L, 2) +
      Math.pow(skinLab.a - shadeLab.a, 2) +
      Math.pow(skinLab.b - shadeLab.b, 2)
    );
    let score = Math.round(100 - deltaE * 2.4);
    if (bestTone === undertone || bestTone === 'ALL') score += 4;
    score = clamp(score, 52, 99);
    return {
      score,
      tier: score >= 90 ? 'PERFECT' : score >= 82 ? 'GOOD' : 'BOLD',
      badgeText: score >= 90 ? 'Tôn da nhất' : score >= 82 ? 'Hài hòa' : 'Sáng / Tối hơn da',
      reason: `Độ lệch sắc tố ΔE=${deltaE.toFixed(1)} so với tông nền ${skinTone.hexColor || '#E8C6A8'}`
    };
  }

  let baseScore = 84;
  if (bestTone === undertone) baseScore = 91;
  else if (bestTone === 'ALL') baseScore = 86;
  else if (undertone === 'NEUTRAL') baseScore = 85;
  else baseScore = 74;

  // Chromatic warmth vs coolness affinity & contrast adjustment
  let bonus = 0;
  if (undertone === 'WARM') {
    bonus += shadeLab.b >= 14 ? 5 : shadeLab.b <= 2 ? -5 : 1;
  } else if (undertone === 'COOL') {
    bonus += shadeLab.b <= 12 ? 5 : shadeLab.b >= 25 ? -4 : 1;
  } else {
    bonus += 3;
  }

  // Fair skin handles clear satin/sheer tones cleanly; deeper skin pops with rich L* < 55
  if (ita >= 36 && shadeLab.L >= 42) bonus += 2;
  if (ita < 30 && shadeLab.L <= 55) bonus += 2;

  const score = clamp(Math.round(baseScore + bonus), 65, 99);
  return {
    score,
    tier: score >= 90 ? 'PERFECT' : score >= 82 ? 'GOOD' : 'BOLD',
    badgeText: score >= 90 ? 'Tôn da nhất' : score >= 82 ? 'Hài hòa' : 'Cá tính',
    reason: bestTone === undertone
      ? `Chuẩn undertone ${undertone}, giúp sáng men răng và đều sắc diện`
      : bestTone === 'ALL'
        ? 'Sắc trung tính dễ phối đa phong cách hằng ngày'
        : 'Tạo độ tương phản nổi bật theo gu trang điểm cá tính'
  };
}

/**
 * Picks the single highest-harmony shade for the detected skin tone.
 */
export function recommendBestShadeForSkin(skinTone = {}, shades = [], category = 'LIPSTICK') {
  if (!Array.isArray(shades) || shades.length === 0) return null;
  let best = null;
  for (const shade of shades) {
    const harmony = computeShadeHarmonyScore(skinTone, shade, category);
    if (!best || harmony.score > best.harmony.score) {
      best = { shade, harmony };
    }
  }
  return best;
}

/**
 * Measures real 5-zone skin pixels (T-zone sebum specular, Cheek erythema a*, Luminance evenness)
 * from canvas pixels for VISIA Skin Scanner.
 */
export function analyzeFacialSkinZones(ctx, landmarks, width = 560, height = 560) {
  const safePts = (indices, fallbackPts) => {
    if (Array.isArray(landmarks) && landmarks.length >= 400) {
      return indices.map((i) => landmarks[i]).filter(Boolean);
    }
    return fallbackPts;
  };

  const tZonePts = safePts([10, 151, 6, 4], [{ x: 0.5, y: 0.28 }, { x: 0.5, y: 0.36 }, { x: 0.5, y: 0.48 }]);
  const cheekPts = safePts([118, 347, 50, 280], [{ x: 0.36, y: 0.55 }, { x: 0.64, y: 0.55 }]);
  const chinPts = safePts([199, 175], [{ x: 0.5, y: 0.72 }]);

  const tStats = ctx ? samplePatchStats(ctx, tZonePts, width, height) : null;
  const cStats = ctx ? samplePatchStats(ctx, cheekPts, width, height) : null;
  const jStats = ctx ? samplePatchStats(ctx, chinPts, width, height) : null;

  const skinTone = detectSkinTone(ctx, landmarks, width, height);
  const season = classifyPersonalColorSeason(skinTone.itaAngle, skinTone.undertone);

  // Derive quantitative scores [55..95]
  const tSpec = tStats?.specularRatio ?? 0.08;
  const cheekA = cStats?.lab?.a ?? 11.5;
  const stdSum = ((tStats?.lumStdDev ?? 9) + (cStats?.lumStdDev ?? 8) + (jStats?.lumStdDev ?? 9)) / 3;
  const avgLum = ((tStats?.avgLum ?? 165) + (cStats?.avgLum ?? 168)) / 2;

  const sebumScore = clamp(Math.round(92 - tSpec * 165), 56, 94);
  const rednessScore = clamp(Math.round(96 - Math.max(0, cheekA - 8) * 2.4), 56, 95);
  const evennessScore = clamp(Math.round(95 - stdSum * 1.4), 58, 94);
  const hydrationScore = clamp(Math.round(avgLum >= 120 && avgLum <= 205 ? 84 - Math.abs(165 - avgLum) * 0.2 : 68), 60, 92);
  const acneScore = clamp(Math.round((sebumScore * 0.65 + rednessScore * 0.35)), 58, 94);
  const elasticityScore = clamp(Math.round(86 + (hydrationScore - 75) * 0.25), 74, 96);

  let profileKey = 'COMBINATION';
  if (rednessScore < 72 && sebumScore >= 78) profileKey = 'SENSITIVE';
  else if (sebumScore < 74) profileKey = 'OILY';
  else if (hydrationScore < 72 && sebumScore >= 82) profileKey = 'DRY';
  else if (sebumScore >= 84 && rednessScore >= 84 && evennessScore >= 84) profileKey = 'NORMAL';

  return {
    profileKey,
    skinTone: { ...skinTone, season },
    sebumScore,
    acneScore,
    hydrationScore,
    evennessScore,
    rednessScore,
    elasticityScore,
    telemetry: {
      tZoneSpecularPct: Math.round(tSpec * 1000) / 10,
      cheekErythemaA: Math.round(cheekA * 10) / 10,
      luminanceStdDev: Math.round(stdSum * 10) / 10
    }
  };
}

/**
 * Backward compatibility alias for analyzeSkinToneFromCanvas
 */
export function analyzeSkinToneFromCanvas(ctx, landmarks, width, height) {
  return detectSkinTone(ctx, landmarks, width, height);
}
