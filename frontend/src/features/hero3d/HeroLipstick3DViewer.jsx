// frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { gsap } from '../../lib/gsapStudio';

/**
 * HeroLipstick3DViewer — Buồng Trình Diễn Studio PBR 3D Chuẩn Haute-Couture
 *
 * - Studio Softbox HDRI qua PMREMGenerator (phản chiếu kim loại vàng 18K sắc nét, không nhựa)
 * - Post-Processing: RenderPass -> UnrealBloomPass -> OutputPass (ACESFilmicToneMapping)
 * - Hình khối chuẩn YSL Rouge Pur Couture: Vỏ vuông bo cạnh cơ khí + Đai đen-vàng khắc nổi + Đầu son vát giọt nước liền khối vân sáp vi mô
 * - Nắp vuông đậy/mở đứng gọn trên bệ đá Nero Marquina bên cạnh thân son (0% cắt khung hình)
 * - Tích hợp sẵn GLTFLoader + DRACOLoader cho file .glb thật (nếu có tại modelUrl)
 */

const CAMERA_PRESETS = {
  hero: { pos: { x: 0.48, y: 1.12, z: 8.75 }, look: { x: 0.48, y: 0.42, z: 0 } },
  bullet: { pos: { x: -0.82, y: 2.36, z: 3.45 }, look: { x: 0, y: 1.92, z: 0 } },
  collar: { pos: { x: -1.18, y: 0.68, z: 3.65 }, look: { x: 0, y: 0.48, z: 0 } }
};

export const LIGHTING_THEMES = {
  studio: {
    bg: 0xf4efe6,
    envBg: 0xcabfae,
    exposure: 1.12,
    bloomStrength: 0.14,
    keyColor: 0xfffaf2,
    keyInt: 2.2,
    fillColor: 0xfbf3ea,
    fillInt: 1.4,
    rimColor: 0xfff2dc,
    rimInt: 2.4,
    envTop: 0xffffff,
    envStripL: 0xfff8eb,
    envStripR: 0xfff2d6,
    envFloor: 0xd9cbb8
  },
  golden: {
    bg: 0x241a14,
    envBg: 0x4f3926,
    exposure: 1.22,
    bloomStrength: 0.24,
    keyColor: 0xffd79a,
    keyInt: 2.6,
    fillColor: 0xd99b66,
    fillInt: 1.4,
    rimColor: 0xffe4b8,
    rimInt: 2.8,
    envTop: 0xffdfad,
    envStripL: 0xffc778,
    envStripR: 0xffe8c2,
    envFloor: 0x5c422c
  },
  obsidian: {
    bg: 0x0d0b0c,
    envBg: 0x201a17,
    exposure: 1.26,
    bloomStrength: 0.28,
    keyColor: 0xfff6ea,
    keyInt: 2.5,
    fillColor: 0xe6c7a8,
    fillInt: 1.1,
    rimColor: 0xffffff,
    rimInt: 3.1,
    envTop: 0xfaf6f0,
    envStripL: 0xffffff,
    envStripR: 0xffe4b3,
    envFloor: 0x1c1816
  }
};

function buildStudioEnvironment(renderer, theme) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(theme.envBg || 0xcabfae);

  // Overhead silk softbox
  const topBox = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 14),
    new THREE.MeshBasicMaterial({ color: theme.envTop, side: THREE.DoubleSide })
  );
  topBox.position.set(0, 7.5, 0);
  topBox.rotation.x = Math.PI / 2;
  envScene.add(topBox);

  // Front-left studio key softbox
  const frontLeftBox = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 10),
    new THREE.MeshBasicMaterial({ color: theme.envStripL, side: THREE.DoubleSide })
  );
  frontLeftBox.position.set(-5.2, 1.5, 6.2);
  frontLeftBox.lookAt(0, 0, 0);
  envScene.add(frontLeftBox);

  // Front-right warm champagne fill softbox
  const frontRightBox = new THREE.Mesh(
    new THREE.PlaneGeometry(7, 10),
    new THREE.MeshBasicMaterial({ color: theme.envStripR, side: THREE.DoubleSide })
  );
  frontRightBox.position.set(5.4, 1.2, 5.8);
  frontRightBox.lookAt(0, 0, 0);
  envScene.add(frontRightBox);

  // Crisp left vertical architectural contrast strip
  const leftStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(2.4, 12),
    new THREE.MeshBasicMaterial({ color: theme.envStripL, side: THREE.DoubleSide })
  );
  leftStrip.position.set(-7.2, 1.0, 1.2);
  leftStrip.lookAt(0, 0, 0);
  envScene.add(leftStrip);

  // Secondary narrower right contrast strip
  const rightStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(1.8, 11),
    new THREE.MeshBasicMaterial({ color: theme.envStripR, side: THREE.DoubleSide })
  );
  rightStrip.position.set(7.2, 0.8, 0.8);
  rightStrip.lookAt(0, 0, 0);
  envScene.add(rightStrip);

  // Warm rim bounce back card
  const backRim = new THREE.Mesh(
    new THREE.PlaneGeometry(10, 10),
    new THREE.MeshBasicMaterial({ color: theme.envStripR, side: THREE.DoubleSide })
  );
  backRim.position.set(0, 2.2, -7.2);
  backRim.lookAt(0, 0, 0);
  envScene.add(backRim);

  // Floor bounce card
  const floorCard = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 16),
    new THREE.MeshBasicMaterial({ color: theme.envFloor, side: THREE.DoubleSide })
  );
  floorCard.position.set(0, -6.5, 0);
  floorCard.rotation.x = -Math.PI / 2;
  envScene.add(floorCard);

  const envRT = pmrem.fromScene(envScene, 0.032);
  [topBox, frontLeftBox, frontRightBox, leftStrip, rightStrip, backRim, floorCard].forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
  pmrem.dispose();

  return envRT;
}

function createGoldPbrMaps() {
  const size = 512;
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = size;
  roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d');

  // Subtle vertical brushed champagne gold grain (grayscale roughness centered around ~0.16)
  rCtx.fillStyle = 'rgb(40,40,40)';
  rCtx.fillRect(0, 0, size, size);
  for (let x = 0; x < size; x++) {
    const shade = 28 + Math.floor(Math.random() * 26);
    rCtx.fillStyle = `rgb(${shade},${shade},${shade})`;
    rCtx.fillRect(x, 0, 1, size);
  }
  rCtx.fillStyle = 'rgba(255,255,255,0.04)';
  for (let i = 0; i < 400; i++) {
    rCtx.fillRect(Math.random() * size, Math.random() * size, 1, 24 + Math.random() * 60);
  }

  const roughnessMap = new THREE.CanvasTexture(roughCanvas);
  roughnessMap.wrapS = THREE.RepeatWrapping;
  roughnessMap.wrapT = THREE.RepeatWrapping;

  return { roughnessMap };
}

function createMonogramBandMaps() {
  const w = 1024;
  const h = 384;

  const colCanvas = document.createElement('canvas');
  colCanvas.width = w;
  colCanvas.height = h;
  const cCtx = colCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = w;
  bumpCanvas.height = h;
  const bCtx = bumpCanvas.getContext('2d');

  // Obsidian glossy lacquer base
  cCtx.fillStyle = '#0D0C0E';
  cCtx.fillRect(0, 0, w, h);
  bCtx.fillStyle = '#141414';
  bCtx.fillRect(0, 0, w, h);

  // Subtle horizontal gold hairline trim edges
  const grad = cCtx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, '#C7A258');
  grad.addColorStop(0.5, '#F2DC9F');
  grad.addColorStop(1, '#C7A258');

  cCtx.fillStyle = grad;
  cCtx.fillRect(0, 14, w, 12);
  cCtx.fillRect(0, h - 26, w, 12);
  bCtx.fillStyle = '#E0E0E0';
  bCtx.fillRect(0, 14, w, 12);
  bCtx.fillRect(0, h - 26, w, 12);

  // Repeating precision machined micro fluting on left & right shoulders
  cCtx.strokeStyle = 'rgba(214, 178, 99, 0.28)';
  cCtx.lineWidth = 2;
  bCtx.strokeStyle = '#686868';
  bCtx.lineWidth = 2;
  for (let x = 24; x < w - 24; x += 18) {
    if (Math.abs(x - w / 2) > 95) {
      cCtx.beginPath();
      cCtx.moveTo(x, 42);
      cCtx.lineTo(x, h - 42);
      cCtx.stroke();

      bCtx.beginPath();
      bCtx.moveTo(x, 42);
      bCtx.lineTo(x, h - 42);
      bCtx.stroke();
    }
  }

  // Center raised architectural couture monogram emblem
  const drawEmblem = (ctx, strokeColor, fillColor, lineW) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.save();
    ctx.strokeStyle = strokeColor;
    ctx.fillStyle = fillColor;
    ctx.lineWidth = lineW;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer lozenge frame
    ctx.beginPath();
    ctx.moveTo(cx, cy - 115);
    ctx.lineTo(cx + 68, cy);
    ctx.lineTo(cx, cy + 115);
    ctx.lineTo(cx - 68, cy);
    ctx.closePath();
    ctx.stroke();

    // Inner interlocking Couture Serif "A / Y" lines
    ctx.beginPath();
    ctx.moveTo(cx - 32, cy + 54);
    ctx.lineTo(cx, cy - 58);
    ctx.lineTo(cx + 32, cy + 54);
    ctx.moveTo(cx - 21, cy + 16);
    ctx.lineTo(cx + 21, cy + 16);
    ctx.moveTo(cx - 44, cy - 22);
    ctx.lineTo(cx, cy + 8);
    ctx.lineTo(cx + 44, cy - 22);
    ctx.stroke();

    // Center diamond star dot
    ctx.beginPath();
    ctx.arc(cx, cy - 82, 5, 0, Math.PI * 2);
    ctx.arc(cx, cy + 82, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  };

  drawEmblem(cCtx, '#E8C87A', '#F5DF9D', 8);
  drawEmblem(bCtx, '#FFFFFF', '#FFFFFF', 10);

  const map = new THREE.CanvasTexture(colCanvas);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const bumpMap = new THREE.CanvasTexture(bumpCanvas);
  bumpMap.anisotropy = 8;

  return { map, bumpMap };
}

function createWaxMicroTextureMaps() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  // Natural micro-porous cosmetic wax grain (never plastic flat!)
  ctx.fillStyle = 'rgb(128,128,128)';
  ctx.fillRect(0, 0, size, size);

  for (let i = 0; i < 22000; i++) {
    const x = Math.random() * size;
    const y = Math.random() * size;
    const r = 0.6 + Math.random() * 1.4;
    const v = 96 + Math.floor(Math.random() * 68);
    ctx.fillStyle = `rgba(${v},${v},${v},0.42)`;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Faint mold-release micro striations along vertical press axis
  ctx.strokeStyle = 'rgba(155,155,155,0.14)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 65; i++) {
    const x = Math.random() * size;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + (Math.random() - 0.5) * 8, size);
    ctx.stroke();
  }

  const bumpMap = new THREE.CanvasTexture(canvas);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  bumpMap.repeat.set(3, 3);

  return { bumpMap };
}

function createMarblePlinthMap() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#151314';
  ctx.fillRect(0, 0, size, size);

  // Soft white-champagne Nero Marquina marble veins
  for (let i = 0; i < 22; i++) {
    ctx.strokeStyle = i % 3 === 0 ? 'rgba(214, 178, 108, 0.16)' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = 0.7 + Math.random() * 1.8;
    ctx.beginPath();
    let x = Math.random() * size;
    let y = Math.random() * size;
    ctx.moveTo(x, y);
    for (let s = 0; s < 8; s++) {
      x += (Math.random() - 0.35) * 90;
      y += (Math.random() - 0.5) * 70;
      ctx.lineTo(x, y);
    }
    ctx.stroke();
  }

  const map = new THREE.CanvasTexture(canvas);
  map.colorSpace = THREE.SRGBColorSpace;
  return map;
}

/**
 * Builds a single continuous multi-ring lipstick bullet BufferGeometry
 * with an organic sculpted teardrop bevel top (zero separate patch seams).
 */
function createSeamlessLipstickBulletGeometry() {
  const radialSegs = 64;
  const bodyRings = 34;
  const capRings = 14;
  const baseRadius = 0.370;
  const slope = 0.96;
  const baseHeight = 1.18;

  const positions = [];
  const uvs = [];
  const indices = [];

  const getCutY = (x, z) => {
    // Sculpted teardrop slant + soft concave lip spoon + subtle rounded ridge
    const rawPlane = baseHeight - slope * z - 0.12 * (x * x);
    return rawPlane;
  };

  // Ring builder from bottom cylinder up through concentric closing top cap
  const totalRings = bodyRings + capRings + 1;
  for (let rIdx = 0; rIdx < totalRings; rIdx++) {
    let ringFrac;
    let rScale;

    if (rIdx <= bodyRings) {
      ringFrac = rIdx / bodyRings;
      // Gentle ergonomic inward taper toward the sculpted bevel top
      rScale = 1.0 - Math.pow(ringFrac, 2.8) * 0.085;
    } else {
      const capFrac = (rIdx - bodyRings) / capRings; // 0..1 to center point
      ringFrac = 1.0;
      rScale = Math.max(0.0, 0.915 * (1.0 - capFrac));
    }

    for (let sIdx = 0; sIdx <= radialSegs; sIdx++) {
      const theta = (sIdx / radialSegs) * Math.PI * 2;
      const x = Math.cos(theta) * baseRadius * rScale;
      const z = Math.sin(theta) * baseRadius * rScale;

      let y;
      const cutY = getCutY(x, z);
      if (rIdx <= bodyRings) {
        y = ringFrac * cutY;
      } else {
        // Subtle convex lipstick wax fillet edge around outer lip
        const capFrac = (rIdx - bodyRings) / capRings;
        const lipArch = Math.sin(capFrac * Math.PI) * 0.018;
        y = cutY + lipArch;
      }

      positions.push(x, y, z);
      uvs.push(sIdx / radialSegs, rIdx / totalRings);
    }
  }

  const rowStride = radialSegs + 1;
  for (let r = 0; r < totalRings - 1; r++) {
    for (let s = 0; s < radialSegs; s++) {
      const a = r * rowStride + s;
      const b = (r + 1) * rowStride + s;
      const c = (r + 1) * rowStride + (s + 1);
      const d = r * rowStride + (s + 1);
      // Outward-facing CCW triangle winding (eliminates backface culling see-through)
      indices.push(a, b, d);
      indices.push(b, c, d);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

export default function HeroLipstick3DViewer({
  activeColorHex = '#B81D24',
  isCapOpen = true,
  finishType = 'satin', // 'matte' | 'satin' | 'gloss'
  cameraPreset = 'hero', // 'hero' | 'bullet' | 'collar'
  lightingPreset = 'studio', // 'studio' | 'golden' | 'obsidian'
  twistLevel = 1, // 0..1 bullet extension inside hollow machined barrel
  zoomLevel = 1, // 0.75..1.55 tactile inspection zoom
  modelUrl = '/models/ysl-rouge-pur-couture.glb',
  scrollProgressRef = null,
  onModelSourceChange = null,
  className = 'w-full h-full min-h-[420px]'
}) {
  const containerRef = useRef(null);
  const [webglError, setWebglError] = useState(false);
  const isInteractingRef = useRef(false);
  const lastInteractTimeRef = useRef(0);
  const previousPointerPosRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.06, y: 0.36 });
  const targetRotationRef = useRef({ x: 0.06, y: 0.36 });
  const isVisibleRef = useRef(true);

  // Persistent Three.js refs
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const composerRef = useRef(null);
  const bloomPassRef = useRef(null);
  const lightsRef = useRef({});
  const envTargetRef = useRef(null);
  const cameraRef = useRef(null);
  const cameraLookAtRef = useRef({ x: CAMERA_PRESETS.hero.look.x, y: CAMERA_PRESETS.hero.look.y, z: 0 });
  const bulletMaterialRef = useRef(null);
  const bulletMeshRef = useRef(null);
  const capGroupRef = useRef(null);
  const capShadowRef = useRef(null);
  const rootGroupRef = useRef(null);
  const particlesRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // 1. GSAP Smooth Shade Color & Wax PBR Finish Morph
  useEffect(() => {
    const mat = bulletMaterialRef.current;
    if (!mat) return;

    const targetCol = new THREE.Color(activeColorHex);
    const targetSheen = targetCol.clone().lerp(new THREE.Color(0xffffff), 0.10);

    const roughness = finishType === 'matte' ? 0.62 : finishType === 'satin' ? 0.32 : 0.11;
    const clearcoat = finishType === 'matte' ? 0.05 : finishType === 'satin' ? 0.44 : 0.96;
    const clearcoatRoughness = finishType === 'matte' ? 0.42 : finishType === 'satin' ? 0.16 : 0.04;
    const sheen = finishType === 'matte' ? 0.90 : finishType === 'satin' ? 0.55 : 0.25;

    gsap.to(mat.color, {
      r: targetCol.r,
      g: targetCol.g,
      b: targetCol.b,
      duration: 0.52,
      ease: 'power2.out',
      overwrite: 'auto'
    });

    if (mat.sheenColor) {
      gsap.to(mat.sheenColor, {
        r: targetSheen.r,
        g: targetSheen.g,
        b: targetSheen.b,
        duration: 0.52,
        ease: 'power2.out',
        overwrite: 'auto'
      });
    }

    gsap.to(mat, {
      roughness,
      clearcoat,
      clearcoatRoughness,
      sheen,
      duration: 0.52,
      ease: 'power2.out',
      overwrite: 'auto'
    });

    if (!isInteractingRef.current) {
      targetRotationRef.current.y += 0.42;
    }
  }, [activeColorHex, finishType]);

  // 2. GSAP Square Cap Open (Rest Upright Beside Base on Marble Plinth) <-> Magnetic Seat
  useEffect(() => {
    const cap = capGroupRef.current;
    const capShadow = capShadowRef.current;
    if (!cap) return;

    const tl = gsap.timeline({ overwrite: 'auto' });
    if (isCapOpen) {
      tl.to(cap.position, { y: 1.55, duration: 0.34, ease: 'power2.out' })
        .to(cap.position, { x: 1.48, z: -0.18, y: -1.493, duration: 0.68, ease: 'back.out(1.08)' })
        .to(cap.rotation, { y: -0.28, duration: 0.68, ease: 'power3.out' }, '<');
      if (capShadow) {
        gsap.to(capShadow.material, { opacity: 0.85, duration: 0.55, delay: 0.3 });
      }
    } else {
      if (capShadow) {
        gsap.to(capShadow.material, { opacity: 0, duration: 0.25 });
      }
      tl.to(cap.position, { y: 1.65, x: 0, z: 0, duration: 0.58, ease: 'power3.inOut' })
        .to(cap.rotation, { y: 0, duration: 0.52, ease: 'power3.inOut' }, '<')
        .to(cap.position, { y: 0.762, duration: 0.36, ease: 'power2.inOut' });
    }
  }, [isCapOpen]);

  // 2.5 GSAP Bullet Twist-Up Inside Hollow Barrel
  useEffect(() => {
    const bullet = bulletMeshRef.current;
    if (!bullet) return;

    const targetExt = isCapOpen ? Math.max(0, Math.min(1, twistLevel)) : 0;
    gsap.to(bullet.position, {
      y: 0.46 + targetExt * 0.72,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto'
    });
    gsap.to(bullet.rotation, {
      y: targetExt * Math.PI * 1.2,
      duration: 0.45,
      ease: 'power2.out',
      overwrite: 'auto'
    });
  }, [twistLevel, isCapOpen]);

  // 3. GSAP Cinema Camera Dolly + Tactile Inspection Zoom
  useEffect(() => {
    const camera = cameraRef.current;
    if (!camera) return;

    const preset = CAMERA_PRESETS[cameraPreset] || CAMERA_PRESETS.hero;
    const zoom = Math.max(0.75, Math.min(1.55, zoomLevel));
    const lookVec = new THREE.Vector3(preset.look.x, preset.look.y, 0);
    const basePos = new THREE.Vector3(preset.pos.x, preset.pos.y, preset.pos.z);
    const zoomedPos = basePos.clone().sub(lookVec).divideScalar(zoom).add(lookVec);

    gsap.to(camera.position, {
      x: zoomedPos.x,
      y: zoomedPos.y,
      z: zoomedPos.z,
      duration: 0.75,
      ease: 'power3.out',
      overwrite: 'auto'
    });
    gsap.to(cameraLookAtRef.current, {
      x: preset.look.x,
      y: preset.look.y,
      z: preset.look.z,
      duration: 0.75,
      ease: 'power3.out',
      overwrite: 'auto'
    });
  }, [cameraPreset, zoomLevel]);

  // 4. Studio Lighting Theme Switcher (Rebuild Softbox PMREM & Animate Backdrop/Lights)
  useEffect(() => {
    const scene = sceneRef.current;
    const renderer = rendererRef.current;
    if (!scene || !renderer) return;

    const theme = LIGHTING_THEMES[lightingPreset] || LIGHTING_THEMES.studio;
    const targetBg = new THREE.Color(theme.bg);
    if (scene.background instanceof THREE.Color) {
      gsap.to(scene.background, {
        r: targetBg.r,
        g: targetBg.g,
        b: targetBg.b,
        duration: 0.65,
        ease: 'power2.out'
      });
    }
    gsap.to(renderer, { toneMappingExposure: theme.exposure, duration: 0.6 });
    if (bloomPassRef.current) {
      gsap.to(bloomPassRef.current, { strength: theme.bloomStrength, duration: 0.6 });
    }
    const { keyLight, fillLight, rimLight } = lightsRef.current;
    if (keyLight) {
      keyLight.color.setHex(theme.keyColor);
      gsap.to(keyLight, { intensity: theme.keyInt, duration: 0.6 });
    }
    if (fillLight) {
      fillLight.color.setHex(theme.fillColor);
      gsap.to(fillLight, { intensity: theme.fillInt, duration: 0.6 });
    }
    if (rimLight) {
      rimLight.color.setHex(theme.rimColor);
      gsap.to(rimLight, { intensity: theme.rimInt, duration: 0.6 });
    }

    const oldEnv = envTargetRef.current;
    const newEnv = buildStudioEnvironment(renderer, theme);
    scene.environment = newEnv.texture;
    envTargetRef.current = newEnv;
    oldEnv?.dispose();
  }, [lightingPreset]);

  // 5. Persistent Studio WebGL Scene + Post-Processing + Optional Real .glb Loader
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 500;
    const theme = LIGHTING_THEMES[lightingPreset] || LIGHTING_THEMES.studio;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(theme.bg);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(35, width / height, 0.25, 45);
    camera.position.set(CAMERA_PRESETS.hero.pos.x, CAMERA_PRESETS.hero.pos.y, CAMERA_PRESETS.hero.pos.z);
    camera.lookAt(CAMERA_PRESETS.hero.look.x, CAMERA_PRESETS.hero.look.y, 0);
    cameraRef.current = camera;

    let renderer;
    let composer;
    let pointSparkle = null;
    let disposed = false;
    const disposables = { geos: [], mats: [], texs: [] };

    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = theme.exposure;
      rendererRef.current = renderer;
      container.appendChild(renderer.domElement);

      const envRT = buildStudioEnvironment(renderer, theme);
      envTargetRef.current = envRT;
      scene.environment = envRT.texture;

      // Studio Three-Point Lights complementing PMREM IBL
      const keyLight = new THREE.DirectionalLight(theme.keyColor, theme.keyInt);
      keyLight.position.set(5, 7, 6);
      scene.add(keyLight);

      const fillLight = new THREE.DirectionalLight(theme.fillColor, theme.fillInt);
      fillLight.position.set(-6, 3, 5);
      scene.add(fillLight);

      const rimLight = new THREE.DirectionalLight(theme.rimColor, theme.rimInt);
      rimLight.position.set(0.5, 6, -6);
      scene.add(rimLight);

      pointSparkle = new THREE.PointLight(0xfff1d6, 2.2, 14);
      pointSparkle.position.set(2.5, 2.4, 4.2);
      scene.add(pointSparkle);

      lightsRef.current = { keyLight, fillLight, rimLight };

      composer = new EffectComposer(renderer);
      const renderPass = new RenderPass(scene, camera);
      const bloomPass = new UnrealBloomPass(
        new THREE.Vector2(Math.max(1, Math.floor(width / 2)), Math.max(1, Math.floor(height / 2))),
        theme.bloomStrength,
        0.36,
        0.90
      );
      bloomPassRef.current = bloomPass;
      const outputPass = new OutputPass();
      composer.addPass(renderPass);
      composer.addPass(bloomPass);
      composer.addPass(outputPass);
      composerRef.current = composer;
    } catch (err) {
      setWebglError(true);
      return;
    }

    // --- Procedural PBR Maps ---
    const { roughnessMap: goldRoughMap } = createGoldPbrMaps();
    const { map: bandMap, bumpMap: bandBump } = createMonogramBandMaps();
    const { bumpMap: waxBumpMap } = createWaxMicroTextureMaps();
    const marbleMap = createMarblePlinthMap();
    disposables.texs.push(goldRoughMap, bandMap, bandBump, waxBumpMap, marbleMap);

    // --- Studio PBR Materials ---
    const gold18KMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xebd08c,
      metalness: 0.96,
      roughness: 0.19,
      roughnessMap: goldRoughMap,
      clearcoat: 0.55,
      clearcoatRoughness: 0.08,
      envMapIntensity: 1.65
    });

    const brushedGoldInnerMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xd9b364,
      metalness: 1.0,
      roughness: 0.28,
      roughnessMap: goldRoughMap,
      envMapIntensity: 1.65
    });

    const monogramBandMaterial = new THREE.MeshPhysicalMaterial({
      map: bandMap,
      bumpMap: bandBump,
      bumpScale: 0.018,
      metalness: 0.72,
      roughness: 0.24,
      clearcoat: 0.88,
      clearcoatRoughness: 0.07,
      envMapIntensity: 1.6
    });

    const darkRecessMaterial = new THREE.MeshStandardMaterial({
      color: 0x050404,
      metalness: 0.12,
      roughness: 0.92
    });

    const marblePlinthMaterial = new THREE.MeshPhysicalMaterial({
      map: marbleMap,
      metalness: 0.12,
      roughness: 0.18,
      clearcoat: 0.82,
      clearcoatRoughness: 0.09,
      envMapIntensity: 1.25
    });

    const bulletMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(activeColorHex),
      metalness: 0.01,
      roughness: finishType === 'matte' ? 0.62 : finishType === 'satin' ? 0.32 : 0.11,
      bumpMap: waxBumpMap,
      bumpScale: 0.018,
      clearcoat: finishType === 'matte' ? 0.05 : finishType === 'satin' ? 0.44 : 0.96,
      clearcoatRoughness: finishType === 'matte' ? 0.42 : 0.14,
      sheen: finishType === 'matte' ? 0.85 : finishType === 'satin' ? 0.48 : 0.22,
      sheenRoughness: 0.28,
      sheenColor: new THREE.Color(activeColorHex).lerp(new THREE.Color(0xffffff), 0.10),
      envMapIntensity: 0.65
    });
    bulletMaterialRef.current = bulletMaterial;
    disposables.mats.push(
      gold18KMaterial,
      brushedGoldInnerMaterial,
      monogramBandMaterial,
      darkRecessMaterial,
      marblePlinthMaterial,
      bulletMaterial
    );

    // --- Soft Radial Contact Shadow Texture ---
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const sCtx = shadowCanvas.getContext('2d');
    const sGrad = sCtx.createRadialGradient(64, 64, 0, 64, 64, 62);
    sGrad.addColorStop(0, 'rgba(8, 6, 5, 0.72)');
    sGrad.addColorStop(0.45, 'rgba(8, 6, 5, 0.34)');
    sGrad.addColorStop(1, 'rgba(8, 6, 5, 0)');
    sCtx.fillStyle = sGrad;
    sCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    disposables.texs.push(shadowTex);

    // --- Root Showcase Group ---
    const rootGroup = new THREE.Group();
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    // Marble Studio Plinth (shared grounded pedestal for Lipstick + Standing Cap)
    const plinthGroup = new THREE.Group();
    const plinthTopGeo = new THREE.CylinderGeometry(2.38, 2.46, 0.24, 72);
    const plinthRimGeo = new THREE.TorusGeometry(2.42, 0.022, 16, 80);
    plinthRimGeo.rotateX(Math.PI / 2);
    const plinthTop = new THREE.Mesh(plinthTopGeo, marblePlinthMaterial);
    plinthTop.position.set(0.48, -1.62, -0.05);
    const plinthRim = new THREE.Mesh(plinthRimGeo, gold18KMaterial);
    plinthRim.position.set(0.48, -1.50, -0.05);
    plinthGroup.add(plinthTop, plinthRim);
    disposables.geos.push(plinthTopGeo, plinthRimGeo);
    rootGroup.add(plinthGroup);

    // Contact shadows on plinth surface
    const makeShadowMesh = (x, z, scale) => {
      const geo = new THREE.PlaneGeometry(scale, scale);
      geo.rotateX(-Math.PI / 2);
      const mat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, opacity: 0.85, depthWrite: false });
      disposables.geos.push(geo);
      disposables.mats.push(mat);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(x, -1.496, z);
      return mesh;
    };
    rootGroup.add(makeShadowMesh(0, 0, 2.35));
    const capShadow = makeShadowMesh(1.48, -0.18, 2.15);
    capShadow.material.opacity = isCapOpen ? 0.85 : 0;
    capShadowRef.current = capShadow;
    rootGroup.add(capShadow);

    // --- Procedural Square 18K Gold YSL Lipstick Assembly ---
    const proceduralGroup = new THREE.Group();
    rootGroup.add(proceduralGroup);

    // [A] Recessed Square Foot + Main Square Gold Lower Monolith
    const footGeo = new RoundedBoxGeometry(1.06, 0.09, 1.06, 4, 0.03);
    const footMesh = new THREE.Mesh(footGeo, brushedGoldInnerMaterial);
    footMesh.position.y = -1.448;

    const baseGeo = new RoundedBoxGeometry(1.16, 1.78, 1.16, 6, 0.08);
    const baseMesh = new THREE.Mesh(baseGeo, gold18KMaterial);
    baseMesh.position.y = -0.55;

    // [B] Center Iconic Black-and-Gold Engraved Monogram Collar (strictly separated Y planes -> 0% Z-fighting)
    const collarGeo = new RoundedBoxGeometry(1.20, 0.42, 1.20, 4, 0.055);
    const collarMesh = new THREE.Mesh(collarGeo, monogramBandMaterial);
    collarMesh.position.y = 0.53;

    const trimBottomGeo = new RoundedBoxGeometry(1.21, 0.044, 1.21, 3, 0.015);
    const trimBottom = new THREE.Mesh(trimBottomGeo, gold18KMaterial);
    trimBottom.position.y = 0.318;

    const trimTop = new THREE.Mesh(trimBottomGeo, gold18KMaterial);
    trimTop.position.y = 0.742;

    // [C] Hollow CNC-Machined 18K Gold Barrel via LatheGeometry (Real Outer + Chamfered Rim + Deep Inner Bore)
    const collarRingGeo = new THREE.CylinderGeometry(0.46, 0.48, 0.14, 64);
    const collarRing = new THREE.Mesh(collarRingGeo, gold18KMaterial);
    collarRing.position.y = 0.830;

    const sleevePoints = [
      new THREE.Vector2(0.415, 0.0),
      new THREE.Vector2(0.415, 0.670),
      new THREE.Vector2(0.410, 0.686),
      new THREE.Vector2(0.388, 0.686),
      new THREE.Vector2(0.376, 0.670),
      new THREE.Vector2(0.376, 0.05)
    ];
    const sleeveGeo = new THREE.LatheGeometry(sleevePoints, 72);
    const sleeveMesh = new THREE.Mesh(sleeveGeo, brushedGoldInnerMaterial);
    sleeveMesh.position.y = 0.82;

    // [D] Solid Seamless Sculpted Teardrop Bullet (Seated Deep Inside Hollow Machined Barrel)
    const bulletGeo = createSeamlessLipstickBulletGeometry();
    const bulletMesh = new THREE.Mesh(bulletGeo, bulletMaterial);
    const initExt = isCapOpen ? Math.max(0, Math.min(1, twistLevel)) : 0;
    bulletMesh.position.y = 0.46 + initExt * 0.72;
    bulletMesh.rotation.y = initExt * Math.PI * 1.2;
    bulletMeshRef.current = bulletMesh;

    proceduralGroup.add(
      footMesh,
      baseMesh,
      collarMesh,
      trimBottom,
      trimTop,
      collarRing,
      sleeveMesh,
      bulletMesh
    );

    // [E] Square 18K Gold Cap (Standing neatly on plinth when open -> seats over bullet when closed)
    const capGroup = new THREE.Group();
    capGroup.position.set(isCapOpen ? 1.48 : 0, isCapOpen ? -1.493 : 0.762, isCapOpen ? -0.18 : 0);
    capGroup.rotation.set(0, isCapOpen ? -0.28 : 0, 0);
    capGroupRef.current = capGroup;

    const capOuterGeo = new RoundedBoxGeometry(1.19, 2.12, 1.19, 6, 0.08);
    const capOuterMesh = new THREE.Mesh(capOuterGeo, gold18KMaterial);
    capOuterMesh.position.y = 1.06;

    const capCrownGeo = new RoundedBoxGeometry(1.06, 0.05, 1.06, 4, 0.02);
    const capCrownMesh = new THREE.Mesh(capCrownGeo, brushedGoldInnerMaterial);
    capCrownMesh.position.y = 2.13;

    const capHollowGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.14, 48);
    const capHollowMesh = new THREE.Mesh(capHollowGeo, darkRecessMaterial);
    capHollowMesh.position.y = 0.08;

    capGroup.add(capOuterMesh, capCrownMesh, capHollowMesh);
    proceduralGroup.add(capGroup);

    disposables.geos.push(
      footGeo,
      baseGeo,
      collarGeo,
      trimBottomGeo,
      collarRingGeo,
      sleeveGeo,
      bulletGeo,
      capOuterGeo,
      capCrownGeo,
      capHollowGeo
    );

    // Optional Real .glb Asset Loader (if real 3D scan uploaded to /models/ysl-rouge-pur-couture.glb)
    let dracoLoader = null;
    if (modelUrl) {
      fetch(modelUrl, { method: 'HEAD' })
        .then((resp) => {
          const ct = resp.headers.get('content-type') || '';
          if (!disposed && resp.ok && !ct.includes('text/html')) {
            const loader = new GLTFLoader();
            dracoLoader = new DRACOLoader();
            dracoLoader.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
            loader.setDRACOLoader(dracoLoader);
            loader.load(
              modelUrl,
              (gltf) => {
                if (disposed) return;
                const realModel = gltf.scene;
                const box = new THREE.Box3().setFromObject(realModel);
                const sizeVec = new THREE.Vector3();
                box.getSize(sizeVec);
                const maxAxis = Math.max(sizeVec.x, sizeVec.y, sizeVec.z) || 1;
                const scaleFactor = 3.6 / maxAxis;
                realModel.scale.setScalar(scaleFactor);
                realModel.position.y = -1.48;
                realModel.traverse((child) => {
                  if (child.isMesh) {
                    const n = (child.name || '').toLowerCase();
                    if (n.includes('bullet') || n.includes('wax') || n.includes('lip')) {
                      child.material = bulletMaterial;
                    } else if (child.material) {
                      child.material.envMapIntensity = 1.6;
                    }
                  }
                });
                proceduralGroup.visible = false;
                rootGroup.add(realModel);
                onModelSourceChange?.('glb');
              },
              undefined,
              () => {
                onModelSourceChange?.('pbr');
              }
            );
          } else {
            onModelSourceChange?.('pbr');
          }
        })
        .catch(() => {
          onModelSourceChange?.('pbr');
        });
    }

    // Subtle Champagne Micro-Dust Particle Halo
    const particleCount = 48;
    const pPos = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const r = 1.9 + Math.random() * 1.9;
      const a = Math.random() * Math.PI * 2;
      pPos[i * 3] = Math.cos(a) * r + 0.4;
      pPos[i * 3 + 1] = (Math.random() - 0.35) * 4.2;
      pPos[i * 3 + 2] = Math.sin(a) * r;
    }
    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext('2d');
    const dGrad = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    dGrad.addColorStop(0, 'rgba(235, 198, 118, 0.9)');
    dGrad.addColorStop(0.5, 'rgba(235, 198, 118, 0.25)');
    dGrad.addColorStop(1, 'rgba(235, 198, 118, 0)');
    dCtx.fillStyle = dGrad;
    dCtx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dotCanvas);
    const pMat = new THREE.PointsMaterial({
      size: 0.09,
      map: dotTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(pGeo, pMat);
    particlesRef.current = particles;
    scene.add(particles);
    disposables.geos.push(pGeo);
    disposables.mats.push(pMat);
    disposables.texs.push(dotTex);

    // Entrance settle
    rootGroup.scale.set(0.9, 0.9, 0.9);
    gsap.to(rootGroup.scale, { x: 1, y: 1, z: 1, duration: 0.9, ease: 'power3.out' });

    const startTime = performance.now();
    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      if (!isVisibleRef.current || document.body.dataset.auraIntroActive === 'true') return;

      const t = (performance.now() - startTime) / 1000;
      const idlePaused = performance.now() - lastInteractTimeRef.current < 2800;
      if (!isInteractingRef.current && !idlePaused) {
        targetRotationRef.current.y += 0.0028;
      }

      const scrollOffset = scrollProgressRef?.current || 0;
      const desiredY = targetRotationRef.current.y + scrollOffset * Math.PI * 0.95;
      const desiredX = Math.max(-0.75, Math.min(0.95, targetRotationRef.current.x + (scrollOffset - 0.5) * 0.12));

      rotationRef.current.x += (desiredX - rotationRef.current.x) * 0.08;
      rotationRef.current.y += (desiredY - rotationRef.current.y) * 0.08;

      if (rootGroupRef.current) {
        rootGroupRef.current.rotation.x = rotationRef.current.x;
        rootGroupRef.current.rotation.y = rotationRef.current.y;
      }

      if (particlesRef.current) {
        particlesRef.current.rotation.y = t * 0.08;
      }

      if (pointSparkle) {
        pointSparkle.position.x = Math.cos(t * 0.55) * 3.2;
        pointSparkle.position.z = Math.sin(t * 0.55) * 3.2 + 2.4;
      }

      camera.lookAt(cameraLookAtRef.current.x, cameraLookAtRef.current.y, cameraLookAtRef.current.z);
      composer.render();
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container || !renderer || !composer) return;
      const nw = container.clientWidth || 560;
      const nh = container.clientHeight || 500;
      camera.aspect = nw / nh;
      camera.updateProjectionMatrix();
      renderer.setSize(nw, nh);
      composer.setSize(nw, nh);
    };
    window.addEventListener('resize', handleResize);

    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.06 }
    );
    observer.observe(container);

    return () => {
      disposed = true;
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);

      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(cameraLookAtRef.current);
      gsap.killTweensOf(capGroup.position);
      gsap.killTweensOf(capGroup.rotation);
      gsap.killTweensOf(bulletMaterial);
      gsap.killTweensOf(bulletMaterial.color);
      gsap.killTweensOf(bulletMesh.position);
      gsap.killTweensOf(bulletMesh.rotation);
      gsap.killTweensOf(rootGroup.scale);

      dracoLoader?.dispose();
      envTargetRef.current?.dispose();
      composer?.dispose();
      disposables.geos.forEach((g) => g.dispose());
      disposables.mats.forEach((m) => m.dispose());
      disposables.texs.forEach((tx) => tx.dispose());
      renderer?.dispose();
      if (renderer?.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [modelUrl]);

  // Pointer orbit controls
  const handlePointerDown = (e) => {
    isInteractingRef.current = true;
    previousPointerPosRef.current = { x: e.clientX, y: e.clientY };
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
  };

  const handlePointerMove = (e) => {
    if (!isInteractingRef.current) return;
    const dx = e.clientX - previousPointerPosRef.current.x;
    const dy = e.clientY - previousPointerPosRef.current.y;
    targetRotationRef.current.y += dx * 0.011;
    targetRotationRef.current.x = Math.max(-0.72, Math.min(0.92, targetRotationRef.current.x + dy * 0.008));
    previousPointerPosRef.current = { x: e.clientX, y: e.clientY };
    lastInteractTimeRef.current = performance.now();
  };

  const handlePointerUp = () => {
    isInteractingRef.current = false;
    lastInteractTimeRef.current = performance.now();
  };

  if (webglError) {
    return (
      <div className={`relative flex items-center justify-center rounded-2xl overflow-hidden bg-[#F4EFE6] ${className}`}>
        <img
          src="/products/ysl-rouge-pur-couture-studio.jpg"
          alt="YSL Rouge Pur Couture Studio"
          className="w-full h-full object-contain max-h-[480px]"
        />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      className={`relative select-none cursor-grab active:cursor-grabbing ${className}`}
      style={{ touchAction: 'pan-y' }}
      title="Kéo xoay 360° để ngắm chi tiết sản phẩm"
    />
  );
}
