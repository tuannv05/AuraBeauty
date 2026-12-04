// frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from '../../lib/gsapStudio';

/**
 * HeroLipstick3DViewer — Photorealistic Studio PBR 3D Showcase (Three.js + GSAP)
 *
 * - Offscreen Studio HDRI Softbox Environment (PMREMGenerator -> scene.environment)
 *   so 18K Brushed Gold, Anodized Obsidian, and Travertine stone reflect realistically
 * - Square-beveled YSL Rouge Pur Couture The Slim silhouette + diagonal inner sleeve
 * - Procedural Studio Micro-Textures: Brushed Gold, Debossed Cap Lettering,
 *   Front Couture Monogram Plaque, Wax Micro-Grain, Travertine Pedestal
 * - Magnetic Cap Choreography: stands upright on the Travertine pedestal when open,
 *   lifts and snaps cleanly onto the collar when closed (no geometry clipping)
 * - Full WebGL resource disposal on unmount
 */

const CAMERA_PRESETS = {
  hero: { pos: { x: 0.15, y: 0.6, z: 9.2 }, look: { x: -0.2, y: -0.15, z: 0 } },
  bullet: { pos: { x: 0.8, y: 2.15, z: 4.4 }, look: { x: 0.0, y: 1.45, z: 0 } },
  collar: { pos: { x: 0.55, y: -0.8, z: 4.5 }, look: { x: 0.0, y: -1.05, z: 0 } }
};

function createRoundedSquareShape(width, depth, radius) {
  const hw = width / 2;
  const hd = depth / 2;
  const r = Math.min(radius, hw * 0.45, hd * 0.45);
  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);
  return shape;
}

function createBeveledBoxGeo(width, depth, height, radius = 0.06, bevel = 0.022) {
  const shape = createRoundedSquareShape(width - bevel * 2, depth - bevel * 2, radius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.05, height - bevel * 2),
    bevelEnabled: true,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 5,
    curveSegments: 10
  });
  geo.rotateX(-Math.PI / 2);
  geo.center();
  return geo;
}

function createStudioEnvironmentTexture(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x161210);

  // Overhead Softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(18, 12),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xfff5e8).multiplyScalar(2.4), side: THREE.DoubleSide })
  );
  topBox.position.set(0, 9, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Left Vertical Key Strip Light (creates crisp metallic edge highlight)
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(3.5, 16),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffffff).multiplyScalar(3.2), side: THREE.DoubleSide })
  );
  leftStrip.position.set(-8.5, 1.5, 4);
  leftStrip.lookAt(0, 0, 0);
  envScene.add(leftStrip);

  // Right Champagne Fill Strip
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(4.5, 14),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xf7dfc2).multiplyScalar(2.1), side: THREE.DoubleSide })
  );
  rightStrip.position.set(8.5, 1, 3);
  rightStrip.lookAt(0, 0, 0);
  envScene.add(rightStrip);

  // Warm Rim Light Behind
  const backRim = new THREE.Mesh(
    new THREE.PlaneGeometry(12, 6),
    new THREE.MeshBasicMaterial({ color: new THREE.Color(0xffe7d6).multiplyScalar(1.8), side: THREE.DoubleSide })
  );
  backRim.position.set(0, 4.5, -9);
  backRim.lookAt(0, 0, 0);
  envScene.add(backRim);

  // Negative Fill Panels (for luxury high-contrast gold reflections)
  const darkPanelGeo = new THREE.PlaneGeometry(5, 14);
  const darkPanelMat = new THREE.MeshBasicMaterial({ color: 0x070606, side: THREE.DoubleSide });
  const negLeft = new THREE.Mesh(darkPanelGeo, darkPanelMat);
  negLeft.position.set(-5.2, 0, 7.5);
  negLeft.lookAt(0, 0, 0);
  envScene.add(negLeft);

  const envRT = pmrem.fromScene(envScene, 0.035);

  // Clean up temporary offscreen studio meshes immediately
  envScene.traverse((obj) => {
    if (obj.isMesh) {
      obj.geometry.dispose();
      obj.material.dispose();
    }
  });

  return { envRT, pmrem };
}

function createBrushedGoldMaps() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#c8c8c8';
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 1600; i++) {
    const y = Math.random() * 512;
    const alpha = 0.04 + Math.random() * 0.08;
    ctx.strokeStyle = i % 2 === 0 ? `rgba(255,255,255,${alpha})` : `rgba(40,30,15,${alpha})`;
    ctx.lineWidth = 0.6 + Math.random() * 0.9;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y + (Math.random() - 0.5) * 2);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(1, 2);
  return tex;
}

function createWaxMicroGrainMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = 122 + Math.floor((Math.random() - 0.5) * 30);
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function createMonogramPlaqueTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  // Deep obsidian-enamel recessed base with gold hairlines
  const bg = ctx.createLinearGradient(0, 0, 320, 512);
  bg.addColorStop(0, '#181412');
  bg.addColorStop(0.5, '#0c0a09');
  bg.addColorStop(1, '#201a15');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 320, 512);

  // Outer gold frame
  ctx.strokeStyle = '#E7C87D';
  ctx.lineWidth = 10;
  ctx.strokeRect(14, 14, 292, 484);

  // Inner horizontal split line (signature The Slim square medallion)
  ctx.strokeStyle = 'rgba(231, 200, 125, 0.72)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(24, 256);
  ctx.lineTo(296, 256);
  ctx.stroke();

  // Interlocking Couture Monogram typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#F5DF9F';
  ctx.font = '700 124px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Y', 160, 146);
  ctx.fillText('S', 160, 260);
  ctx.fillText('L', 160, 376);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createDebossedCapBumpMap() {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 768;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#909090';
  ctx.fillRect(0, 0, 256, 768);

  // Subtle matte grain
  for (let i = 0; i < 1800; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'rgba(0,0,0,0.04)';
    ctx.fillRect(Math.random() * 256, Math.random() * 768, 2, 2);
  }

  // Vertical engraved brand lettering
  ctx.save();
  ctx.translate(128, 384);
  ctx.rotate(-Math.PI / 2);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#202020';
  ctx.font = '600 32px "Plus Jakarta Sans", "Inter", sans-serif';
  ctx.fillText('YVES SAINT LAURENT', 0, 0);
  ctx.restore();

  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = 8;
  return tex;
}

function createTravertineMarbleTexture() {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  const grad = ctx.createLinearGradient(0, 0, 512, 512);
  grad.addColorStop(0, '#EFE6DA');
  grad.addColorStop(0.5, '#E7DBCA');
  grad.addColorStop(1, '#DDD0BD');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 512);

  for (let i = 0; i < 65; i++) {
    const y = Math.random() * 512;
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(182, 162, 138, 0.25)' : 'rgba(255, 252, 246, 0.32)';
    ctx.lineWidth = 1 + Math.random() * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + (Math.random() - 0.5) * 18, 340, y + (Math.random() - 0.5) * 18, 512, y);
    ctx.stroke();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export default function HeroLipstick3DViewer({
  activeColorHex = '#B81D24',
  isCapOpen = true,
  finishType = 'satin', // 'matte' | 'satin' | 'gloss'
  cameraPreset = 'hero', // 'hero' | 'bullet' | 'collar'
  scrollProgressRef = null,
  className = 'w-full h-full min-h-[420px]'
}) {
  const containerRef = useRef(null);
  const isInteractingRef = useRef(false);
  const previousPointerPosRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.10, y: 0.32 });
  const targetRotationRef = useRef({ x: 0.10, y: 0.32 });
  const isVisibleRef = useRef(true);
  const isFirstCapRenderRef = useRef(true);

  const cameraRef = useRef(null);
  const cameraLookAtRef = useRef({ ...CAMERA_PRESETS.hero.look });
  const bulletMaterialRef = useRef(null);
  const capGroupRef = useRef(null);
  const stageGroupRef = useRef(null);
  const particlesRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // 1. GSAP Smooth Color & PBR Finish Morph
  useEffect(() => {
    const mat = bulletMaterialRef.current;
    if (!mat) return;

    const targetCol = new THREE.Color(activeColorHex);
    const targetSheen = targetCol.clone().lerp(new THREE.Color(0xffffff), 0.3);

    const roughness = finishType === 'matte' ? 0.62 : finishType === 'satin' ? 0.30 : 0.08;
    const clearcoat = finishType === 'matte' ? 0.04 : finishType === 'satin' ? 0.42 : 0.96;
    const clearcoatRoughness = finishType === 'matte' ? 0.48 : finishType === 'satin' ? 0.16 : 0.04;
    const sheen = finishType === 'matte' ? 0.90 : finishType === 'satin' ? 0.62 : 0.25;

    gsap.to(mat.color, {
      r: targetCol.r,
      g: targetCol.g,
      b: targetCol.b,
      duration: 0.55,
      ease: 'power2.out',
      overwrite: 'auto'
    });

    if (mat.sheenColor) {
      gsap.to(mat.sheenColor, {
        r: targetSheen.r,
        g: targetSheen.g,
        b: targetSheen.b,
        duration: 0.55,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }

    gsap.to(mat, {
      roughness,
      clearcoat,
      clearcoatRoughness,
      sheen,
      duration: 0.55,
      ease: 'power2.out',
      overwrite: 'auto'
    });

    if (!isInteractingRef.current) {
      targetRotationRef.current.y += 0.38;
    }
  }, [activeColorHex, finishType]);

  // 2. Realistic Magnetic Cap Choreography (Stands on pedestal when open, snaps straight down when closed)
  useEffect(() => {
    const cap = capGroupRef.current;
    if (!cap) return;

    if (isFirstCapRenderRef.current) {
      isFirstCapRenderRef.current = false;
      return;
    }

    gsap.killTweensOf(cap.position);
    gsap.killTweensOf(cap.rotation);

    const tl = gsap.timeline();
    if (isCapOpen) {
      // Lift straight up off the bullet, then place gracefully upright on the Travertine pedestal beside it
      tl.to(cap.position, { y: 2.35, duration: 0.36, ease: 'power2.out' })
        .to(cap.position, { x: -1.16, z: 0.14, duration: 0.34, ease: 'power2.inOut' }, 0.28)
        .to(cap.rotation, { y: 0.22, duration: 0.34, ease: 'power2.out' }, 0.28)
        .to(cap.position, { y: -1.13, duration: 0.42, ease: 'bounce.out' }, 0.56);
    } else {
      // Pick cap up from pedestal, align directly over lipstick axis, and snap down magnetically
      tl.to(cap.position, { y: 2.35, duration: 0.35, ease: 'power2.out' })
        .to(cap.position, { x: 0.28, z: 0, duration: 0.32, ease: 'power2.inOut' }, 0.24)
        .to(cap.rotation, { y: 0, duration: 0.32, ease: 'power2.out' }, 0.24)
        .to(cap.position, { y: 1.05, duration: 0.38, ease: 'power3.in' }, 0.54);
    }
  }, [isCapOpen]);

  // 3. GSAP Cinema Camera Dolly
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;

    const preset = CAMERA_PRESETS[cameraPreset] || CAMERA_PRESETS.hero;

    gsap.to(camera.position, {
      x: preset.pos.x,
      y: preset.pos.y,
      z: preset.pos.z,
      duration: 0.95,
      ease: 'power3.inOut',
      overwrite: 'auto'
    });

    gsap.to(cameraLookAtRef.current, {
      x: preset.look.x,
      y: preset.look.y,
      z: preset.look.z,
      duration: 0.95,
      ease: 'power3.inOut',
      overwrite: 'auto'
    });
  }, [cameraPreset]);

  // 4. Initialize Photorealistic Studio WebGL Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(CAMERA_PRESETS.hero.pos.x, CAMERA_PRESETS.hero.pos.y, CAMERA_PRESETS.hero.pos.z);
    camera.lookAt(CAMERA_PRESETS.hero.look.x, CAMERA_PRESETS.hero.look.y, CAMERA_PRESETS.hero.look.z);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Studio HDRI Softbox Environment
    const { envRT, pmrem } = createStudioEnvironmentTexture(renderer);
    scene.environment = envRT.texture;

    // Physical Studio Lights (with real soft shadow casting onto Travertine pedestal)
    const keyLight = new THREE.DirectionalLight(0xfff6ea, 2.5);
    keyLight.position.set(4.5, 8.5, 5.5);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 22;
    keyLight.shadow.camera.left = -4;
    keyLight.shadow.camera.right = 4;
    keyLight.shadow.camera.top = 4;
    keyLight.shadow.camera.bottom = -4;
    keyLight.shadow.bias = -0.0005;
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xf6ebe4, 1.35);
    fillLight.position.set(-5.5, 3.5, 4.5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 2.2);
    rimLight.position.set(-1.5, 6.5, -5.5);
    scene.add(rimLight);

    const pointSparkle = new THREE.PointLight(0xffe9c8, 2.4, 14);
    pointSparkle.position.set(2.5, 2.2, 4.2);
    scene.add(pointSparkle);

    const hemiLight = new THREE.HemisphereLight(0xfffbf5, 0xcab9a4, 0.75);
    scene.add(hemiLight);

    // Procedural Studio Textures
    const brushedGoldMap = createBrushedGoldMaps();
    const waxGrainMap = createWaxMicroGrainMap();
    const monogramTex = createMonogramPlaqueTexture();
    const capBumpTex = createDebossedCapBumpMap();
    const travertineTex = createTravertineMarbleTexture();

    // Physical Materials
    const brushedGoldMat = new THREE.MeshPhysicalMaterial({
      color: 0xe6c882,
      metalness: 0.96,
      roughness: 0.22,
      roughnessMap: brushedGoldMap,
      bumpMap: brushedGoldMap,
      bumpScale: 0.003,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
      envMapIntensity: 1.35
    });

    const mirrorGoldTrimMat = new THREE.MeshPhysicalMaterial({
      color: 0xf1d795,
      metalness: 0.98,
      roughness: 0.09,
      clearcoat: 0.85,
      envMapIntensity: 1.5
    });

    const obsidianMatteMat = new THREE.MeshPhysicalMaterial({
      color: 0x161416,
      metalness: 0.08,
      roughness: 0.68,
      clearcoat: 0.06,
      sheen: 0.22,
      sheenRoughness: 0.7,
      envMapIntensity: 0.75
    });

    const capObsidianMat = new THREE.MeshPhysicalMaterial({
      color: 0x171517,
      metalness: 0.08,
      roughness: 0.66,
      bumpMap: capBumpTex,
      bumpScale: 0.018,
      clearcoat: 0.08,
      envMapIntensity: 0.8
    });

    const plaqueMat = new THREE.MeshPhysicalMaterial({
      map: monogramTex,
      metalness: 0.62,
      roughness: 0.22,
      clearcoat: 0.9,
      clearcoatRoughness: 0.06,
      envMapIntensity: 1.25
    });

    const bulletMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(activeColorHex),
      metalness: 0.02,
      roughness: finishType === 'matte' ? 0.62 : finishType === 'satin' ? 0.30 : 0.08,
      bumpMap: waxGrainMap,
      bumpScale: 0.011,
      clearcoat: finishType === 'matte' ? 0.04 : finishType === 'satin' ? 0.42 : 0.96,
      clearcoatRoughness: finishType === 'matte' ? 0.48 : 0.14,
      sheen: finishType === 'matte' ? 0.90 : finishType === 'satin' ? 0.62 : 0.25,
      sheenRoughness: 0.26,
      sheenColor: new THREE.Color(activeColorHex).lerp(new THREE.Color(0xffffff), 0.3),
      envMapIntensity: 1.05
    });
    bulletMaterialRef.current = bulletMaterial;

    const pedestalMat = new THREE.MeshPhysicalMaterial({
      map: travertineTex,
      roughness: 0.42,
      metalness: 0.04,
      clearcoat: 0.24,
      clearcoatRoughness: 0.28,
      envMapIntensity: 0.85
    });

    // --- Stage Group (Rotatable 360°) ---
    const stageGroup = new THREE.Group();
    stageGroup.position.y = -0.15;
    stageGroupRef.current = stageGroup;
    scene.add(stageGroup);

    // 1. Luxury Travertine Studio Pedestal (y top = -2.28)
    const pedestalGeo = new THREE.CylinderGeometry(2.05, 2.18, 0.36, 72);
    const pedestalMesh = new THREE.Mesh(pedestalGeo, pedestalMat);
    pedestalMesh.position.y = -2.46;
    pedestalMesh.receiveShadow = true;
    stageGroup.add(pedestalMesh);

    const pedestalRimGeo = new THREE.TorusGeometry(2.06, 0.022, 16, 84);
    pedestalRimGeo.rotateX(Math.PI / 2);
    const pedestalRim = new THREE.Mesh(pedestalRimGeo, mirrorGoldTrimMat);
    pedestalRim.position.y = -2.29;
    stageGroup.add(pedestalRim);

    // 2. Lipstick Assembly (Positioned on right half of pedestal when cap sits beside it)
    const lipstickGroup = new THREE.Group();
    lipstickGroup.position.x = 0.28;
    stageGroup.add(lipstickGroup);

    // [A] Square Beveled 18K Gold Lower Casing (y from -2.28 to -0.10)
    const lowerCasingGeo = createBeveledBoxGeo(0.84, 0.84, 2.18, 0.06, 0.022);
    const lowerCasingMesh = new THREE.Mesh(lowerCasingGeo, brushedGoldMat);
    lowerCasingMesh.position.y = -1.19;
    lowerCasingMesh.castShadow = true;
    lowerCasingMesh.receiveShadow = true;
    lipstickGroup.add(lowerCasingMesh);

    // Base trim lip
    const baseFootGeo = createBeveledBoxGeo(0.86, 0.86, 0.08, 0.06, 0.015);
    const baseFootMesh = new THREE.Mesh(baseFootGeo, mirrorGoldTrimMat);
    baseFootMesh.position.y = -2.24;
    baseFootMesh.castShadow = true;
    lipstickGroup.add(baseFootMesh);

    // Front Signature YSL Couture Plaque
    const plaqueGeo = new THREE.BoxGeometry(0.42, 0.64, 0.025);
    const plaqueMesh = new THREE.Mesh(plaqueGeo, plaqueMat);
    plaqueMesh.position.set(0, -1.06, 0.42);
    lipstickGroup.add(plaqueMesh);

    // [B] Matte Obsidian Neck Collar + Detent Pin
    const collarGeo = createBeveledBoxGeo(0.76, 0.76, 0.22, 0.05, 0.015);
    const collarMesh = new THREE.Mesh(collarGeo, obsidianMatteMat);
    collarMesh.position.y = 0.01;
    collarMesh.castShadow = true;
    lipstickGroup.add(collarMesh);

    const detentGeo = new THREE.SphereGeometry(0.036, 16, 16);
    const detentMesh = new THREE.Mesh(detentGeo, mirrorGoldTrimMat);
    detentMesh.position.set(0, 0.01, 0.382);
    lipstickGroup.add(detentMesh);

    // [C] Signature Slanted Matte Black Inner Sleeve (matches real The Slim diagonal rim)
    const sleeveGeo = createBeveledBoxGeo(0.65, 0.65, 1.44, 0.045, 0.014);
    const sPos = sleeveGeo.attributes.position;
    for (let i = 0; i < sPos.count; i++) {
      const y = sPos.getY(i);
      const z = sPos.getZ(i);
      if (y > 0.3) {
        // Angle the upper rim gently downward toward the front (+Z)
        sPos.setY(i, y - z * 0.34);
      }
    }
    sleeveGeo.computeVertexNormals();
    const sleeveMesh = new THREE.Mesh(sleeveGeo, obsidianMatteMat);
    sleeveMesh.position.y = 0.82;
    sleeveMesh.castShadow = true;
    sleeveMesh.receiveShadow = true;
    lipstickGroup.add(sleeveMesh);

    // [D] Sculpted Square Couture Lipstick Bullet (Crisp 32° angled facet)
    const bulletGeo = createBeveledBoxGeo(0.48, 0.48, 1.06, 0.045, 0.016);
    const bPos = bulletGeo.attributes.position;
    for (let i = 0; i < bPos.count; i++) {
      const y = bPos.getY(i);
      const z = bPos.getZ(i);
      const cutLimit = 0.36 - z * 0.62;
      if (y > cutLimit) {
        bPos.setY(i, cutLimit);
      }
    }
    bulletGeo.computeVertexNormals();

    const bulletMesh = new THREE.Mesh(bulletGeo, bulletMaterial);
    bulletMesh.position.y = 1.62;
    bulletMesh.castShadow = true;
    bulletMesh.receiveShadow = true;
    lipstickGroup.add(bulletMesh);

    // [E] Detachable Matte Obsidian Cap (Stands beside lipstick on pedestal when open)
    const capGroup = new THREE.Group();
    capGroup.position.set(isCapOpen ? -1.16 : 0.28, isCapOpen ? -1.13 : 1.05, isCapOpen ? 0.14 : 0);
    capGroup.rotation.set(0, isCapOpen ? 0.22 : 0, 0);
    capGroupRef.current = capGroup;

    const capBodyGeo = createBeveledBoxGeo(0.86, 0.86, 2.30, 0.06, 0.022);
    const capBodyMesh = new THREE.Mesh(capBodyGeo, obsidianMatteMat);
    capBodyMesh.castShadow = true;
    capBodyMesh.receiveShadow = true;
    capGroup.add(capBodyMesh);

    // Front Debossed Lettering Face Plate on Cap
    const capFaceGeo = new THREE.PlaneGeometry(0.68, 1.95);
    const capFaceMesh = new THREE.Mesh(capFaceGeo, capObsidianMat);
    capFaceMesh.position.set(0, 0, 0.431);
    capGroup.add(capFaceMesh);

    // Gold inner-rim ring visible at cap lip
    const capLipGeo = createBeveledBoxGeo(0.85, 0.85, 0.04, 0.055, 0.01);
    const capLipMesh = new THREE.Mesh(capLipGeo, mirrorGoldTrimMat);
    capLipMesh.position.y = -1.13;
    capGroup.add(capLipMesh);

    stageGroup.add(capGroup);

    // [F] Restrained Champagne Studio Dust Particles
    const particleCount = 48;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.9 + Math.random() * 1.9;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = -1.8 + Math.random() * 4.4;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext('2d');
    const dGrad = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    dGrad.addColorStop(0, 'rgba(229, 193, 118, 0.85)');
    dGrad.addColorStop(0.5, 'rgba(229, 193, 118, 0.25)');
    dGrad.addColorStop(1, 'rgba(229, 193, 118, 0)');
    dCtx.fillStyle = dGrad;
    dCtx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.095,
      map: dotTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particlesRef.current = particles;
    scene.add(particles);

    // GSAP Entrance scale
    stageGroup.scale.set(0.9, 0.9, 0.9);
    gsap.to(stageGroup.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'power3.out' });

    const clock = new THREE.Clock();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;

      const t = clock.getElapsedTime();
      if (!isInteractingRef.current) {
        targetRotationRef.current.y += 0.0032;
      }

      const scrollOffset = scrollProgressRef?.current || 0;
      const desiredY = targetRotationRef.current.y + scrollOffset * Math.PI * 0.95;
      const desiredX = targetRotationRef.current.x + (scrollOffset - 0.5) * 0.14;

      rotationRef.current.x += (desiredX - rotationRef.current.x) * 0.08;
      rotationRef.current.y += (desiredY - rotationRef.current.y) * 0.08;

      if (stageGroupRef.current) {
        stageGroupRef.current.rotation.x = rotationRef.current.x;
        stageGroupRef.current.rotation.y = rotationRef.current.y;
      }

      if (particlesRef.current) {
        particlesRef.current.rotation.y = t * 0.08 + scrollOffset * 0.6;
      }

      pointSparkle.position.x = Math.cos(t * 0.55) * 3.2;
      pointSparkle.position.z = Math.sin(t * 0.55) * 3.2 + 2.8;

      camera.lookAt(cameraLookAtRef.current.x, cameraLookAtRef.current.y, cameraLookAtRef.current.z);
      renderer.render(scene, camera);
    };
    animFrameIdRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const nw = container.clientWidth || 500;
      const nh = container.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    const observer = new IntersectionObserver(
      ([entry]) => { isVisibleRef.current = entry.isIntersecting; },
      { threshold: 0.08 }
    );
    observer.observe(container);

    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);

      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(cameraLookAtRef.current);
      gsap.killTweensOf(capGroup.position);
      gsap.killTweensOf(capGroup.rotation);
      gsap.killTweensOf(bulletMaterial);
      gsap.killTweensOf(bulletMaterial.color);
      gsap.killTweensOf(stageGroup.scale);

      [
        pedestalGeo, pedestalRimGeo, lowerCasingGeo, baseFootGeo, plaqueGeo,
        collarGeo, detentGeo, sleeveGeo, bulletGeo, capBodyGeo, capFaceGeo, capLipGeo, particleGeo
      ].forEach((g) => g.dispose());

      [
        brushedGoldMap, waxGrainMap, monogramTex, capBumpTex, travertineTex, dotTex
      ].forEach((tx) => tx.dispose());

      [
        brushedGoldMat, mirrorGoldTrimMat, obsidianMatteMat, capObsidianMat,
        plaqueMat, bulletMaterial, pedestalMat, particleMat
      ].forEach((m) => m.dispose());

      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerDown = (e) => {
    isInteractingRef.current = true;
    previousPointerPosRef.current = {
      x: e.clientX || (e.touches && e.touches[0].clientX) || 0,
      y: e.clientY || (e.touches && e.touches[0].clientY) || 0
    };
  };

  const handlePointerMove = (e) => {
    if (!isInteractingRef.current) return;
    const clientX = e.clientX || (e.touches && e.touches[0].clientX) || 0;
    const clientY = e.clientY || (e.touches && e.touches[0].clientY) || 0;

    const deltaX = clientX - previousPointerPosRef.current.x;
    const deltaY = clientY - previousPointerPosRef.current.y;
    previousPointerPosRef.current = { x: clientX, y: clientY };

    targetRotationRef.current.y += deltaX * 0.009;
    targetRotationRef.current.x += deltaY * 0.006;
    targetRotationRef.current.x = Math.max(-0.42, Math.min(0.48, targetRotationRef.current.x));
  };

  const handlePointerUp = () => {
    isInteractingRef.current = false;
  };

  return (
    <div
      ref={containerRef}
      onMouseDown={handlePointerDown}
      onMouseMove={handlePointerMove}
      onMouseUp={handlePointerUp}
      onMouseLeave={handlePointerUp}
      onTouchStart={handlePointerDown}
      onTouchMove={handlePointerMove}
      onTouchEnd={handlePointerUp}
      className={`relative cursor-grab active:cursor-grabbing select-none overflow-hidden ${className}`}
      title="Kéo chuột hoặc cuộn trang để xoay 360 độ chi tiết thỏi son studio"
    >
      <div className="absolute bottom-14 sm:bottom-4 left-4 z-10 pointer-events-none flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-950/80 backdrop-blur-md text-[11px] font-semibold text-amber-100 border border-amber-300/25 shadow-lg">
        <span className="text-xs text-amber-300">↻</span>
        <span>Kéo xoay 360° • Studio PBR</span>
      </div>
    </div>
  );
}
