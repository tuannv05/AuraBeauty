// frontend/src/features/vto/engine/faceLandmarkerService.js
/**
 * Offline MediaPipe 478-Point FaceLandmarker Service & Cover-Crop Geometry
 * Uses local /wasm & /models/face_landmarker.task (zero CDN dependency).
 */

const WASM_PATH = '/wasm';
const MODEL_ASSET_PATH = '/models/face_landmarker.task';

let imageLandmarkerPromise = null;
let videoLandmarkerPromise = null;

/**
 * Computes source crop rectangle { sx, sy, sw, sh } matching object-fit: cover
 * without stretching portrait or landscape photos.
 */
export function computeCoverCrop(srcW, srcH, dstW, dstH) {
  const safeSrcW = Math.max(1, Number(srcW) || 560);
  const safeSrcH = Math.max(1, Number(srcH) || 560);
  const safeDstW = Math.max(1, Number(dstW) || 560);
  const safeDstH = Math.max(1, Number(dstH) || 560);

  const srcRatio = safeSrcW / safeSrcH;
  const dstRatio = safeDstW / safeDstH;

  if (srcRatio > dstRatio) {
    const sh = safeSrcH;
    const sw = safeSrcH * dstRatio;
    const sx = (safeSrcW - sw) / 2;
    return { sx, sy: 0, sw, sh };
  }

  const sw = safeSrcW;
  const sh = safeSrcW / dstRatio;
  const sy = (safeSrcH - sh) / 2;
  return { sx: 0, sy, sw, sh };
}

/**
 * Maps MediaPipe normalized landmarks from original source image [0..1]
 * into destination cover-cropped canvas [0..1] coordinates.
 */
export function mapLandmarksToCoverCanvas(landmarks = [], srcW = 560, srcH = 560, dstW = 560, dstH = 560) {
  if (!Array.isArray(landmarks) || landmarks.length === 0) return [];
  const crop = computeCoverCrop(srcW, srcH, dstW, dstH);
  const safeSrcW = Math.max(1, Number(srcW) || 560);
  const safeSrcH = Math.max(1, Number(srcH) || 560);
  const zScale = safeSrcW / crop.sw;

  return landmarks.map((pt) => ({
    x: (pt.x * safeSrcW - crop.sx) / crop.sw,
    y: (pt.y * safeSrcH - crop.sy) / crop.sh,
    z: (pt.z || 0) * zScale
  }));
}

async function createLandmarkerWithFallback(runningMode = 'IMAGE') {
  const vision = await import('@mediapipe/tasks-vision');
  const { FaceLandmarker, FilesetResolver } = vision;
  const filesetResolver = await FilesetResolver.forVisionTasks(WASM_PATH);

  const baseConfig = {
    numFaces: 1,
    runningMode,
    minFaceDetectionConfidence: 0.45,
    minFacePresenceConfidence: 0.45,
    minTrackingConfidence: 0.45,
    outputFaceBlendshapes: false,
    outputFacialTransformationMatrixes: false
  };

  try {
    return await FaceLandmarker.createFromOptions(filesetResolver, {
      ...baseConfig,
      baseOptions: {
        modelAssetPath: MODEL_ASSET_PATH,
        delegate: 'GPU'
      }
    });
  } catch {
    return await FaceLandmarker.createFromOptions(filesetResolver, {
      ...baseConfig,
      baseOptions: {
        modelAssetPath: MODEL_ASSET_PATH,
        delegate: 'CPU'
      }
    });
  }
}

export async function getImageFaceLandmarker() {
  if (!imageLandmarkerPromise) {
    imageLandmarkerPromise = createLandmarkerWithFallback('IMAGE').catch((err) => {
      imageLandmarkerPromise = null;
      throw err;
    });
  }
  return imageLandmarkerPromise;
}

export async function getVideoFaceLandmarker() {
  if (!videoLandmarkerPromise) {
    videoLandmarkerPromise = createLandmarkerWithFallback('VIDEO').catch((err) => {
      videoLandmarkerPromise = null;
      throw err;
    });
  }
  return videoLandmarkerPromise;
}

/**
 * Safely detects 478 3D face landmarks on a static HTMLImageElement / HTMLCanvasElement.
 * Never throws uncaught errors.
 */
export async function detectFaceInImage(imageElement) {
  if (!imageElement) {
    return { landmarks: null, ok: false, reason: 'NO_IMAGE' };
  }
  try {
    const landmarker = await getImageFaceLandmarker();
    const res = landmarker.detect(imageElement);
    const firstFace = res?.faceLandmarks?.[0];
    if (Array.isArray(firstFace) && firstFace.length >= 400) {
      return { landmarks: firstFace, ok: true, reason: 'OK' };
    }
    return { landmarks: null, ok: false, reason: 'NO_FACE_DETECTED' };
  } catch (err) {
    return { landmarks: null, ok: false, reason: err?.message || 'LANDMARKER_UNAVAILABLE' };
  }
}
