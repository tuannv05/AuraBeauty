// frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { gsap } from '../../lib/gsapStudio';

/**
 * HeroLipstick3DViewer — Buồng Trình Diễn 3D PBR Son Môi (Three.js + GSAP)
 *
 * - Persistent WebGL scene (không tạo lại context khi mở/đóng nắp hoặc đổi màu)
 * - GSAP mượt hóa toàn bộ: Mở/đậy nắp có đàn hồi, chuyển màu PBR RGB mượt,
 *   camera cinema dolly (Toàn cảnh / Cận đầu son / Đai vàng)
 * - Scroll-scrubbed 3D rotation qua scrollProgressRef từ GSAP ScrollTrigger
 * - Hệ thống hạt bụi vàng Champagne GPU (THREE.Points) trôi nổi nhẹ nhàng
 * - Tự động tạm dừng render khi ra khỏi viewport (IntersectionObserver)
 */

const CAMERA_PRESETS = {
  hero: { pos: { x: 0, y: 0.2, z: 9.4 }, look: { x: 0, y: 0.05, z: 0 } },
  bullet: { pos: { x: 0.65, y: 1.75, z: 5.2 }, look: { x: 0, y: 1.15, z: 0 } },
  collar: { pos: { x: -1.1, y: -0.15, z: 5.5 }, look: { x: 0, y: -0.35, z: 0 } }
};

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
  const rotationRef = useRef({ x: 0.14, y: 0.35 });
  const targetRotationRef = useRef({ x: 0.14, y: 0.35 });
  const isVisibleRef = useRef(true);

  // Three.js persistent refs
  const cameraRef = useRef(null);
  const cameraLookAtRef = useRef({ x: 0, y: 0.05, z: 0 });
  const bulletMaterialRef = useRef(null);
  const capGroupRef = useRef(null);
  const rootGroupRef = useRef(null);
  const particlesRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // 1. GSAP Smooth Color & PBR Finish Morph (Zero sudden snap)
  useEffect(() => {
    const mat = bulletMaterialRef.current;
    if (!mat) return;

    const targetCol = new THREE.Color(activeColorHex);
    const targetSheen = targetCol.clone().lerp(new THREE.Color(0xffffff), 0.28);

    const roughness = finishType === 'matte' ? 0.52 : finishType === 'satin' ? 0.28 : 0.10;
    const clearcoat = finishType === 'matte' ? 0.08 : finishType === 'satin' ? 0.48 : 0.98;
    const clearcoatRoughness = finishType === 'matte' ? 0.35 : finishType === 'satin' ? 0.14 : 0.04;
    const sheen = finishType === 'matte' ? 0.85 : finishType === 'satin' ? 0.65 : 0.32;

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

    // Subtle celebration spin nudge when changing shade
    if (!isInteractingRef.current) {
      targetRotationRef.current.y += 0.45;
    }
  }, [activeColorHex, finishType]);

  // 2. GSAP Cap Twist & Lift Choreography (Never recreates WebGL scene!)
  useEffect(() => {
    const cap = capGroupRef.current;
    if (!cap) return;

    gsap.to(cap.position, {
      y: isCapOpen ? 2.15 : 0,
      x: isCapOpen ? 1.28 : 0,
      duration: 0.95,
      ease: isCapOpen ? 'back.out(1.25)' : 'power3.inOut',
      overwrite: 'auto'
    });

    gsap.to(cap.rotation, {
      y: isCapOpen ? 0.72 : 0,
      z: isCapOpen ? -0.22 : 0,
      duration: 0.95,
      ease: 'power3.inOut',
      overwrite: 'auto'
    });
  }, [isCapOpen]);

  // 3. GSAP Cinema Camera Dolly when user picks cameraPreset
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

  // 4. Initialize Persistent Three.js WebGL Scene (runs ONCE on mount)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(CAMERA_PRESETS.hero.pos.x, CAMERA_PRESETS.hero.pos.y, CAMERA_PRESETS.hero.pos.z);
    camera.lookAt(0, 0.05, 0);
    cameraRef.current = camera;

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    container.appendChild(renderer.domElement);

    // --- Studio Three-Point Lighting ---
    const keyLight = new THREE.DirectionalLight(0xfff8ee, 3.3);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xfcf2eb, 2.1);
    fillLight.position.set(-6, 3, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 3.5);
    rimLight.position.set(0, 8, -6);
    scene.add(rimLight);

    const bottomGlow = new THREE.DirectionalLight(0xf5ebe1, 1.3);
    bottomGlow.position.set(0, -5, 4);
    scene.add(bottomGlow);

    const pointSparkle = new THREE.PointLight(0xffecd2, 3.8, 15);
    pointSparkle.position.set(3, 2.2, 5);
    scene.add(pointSparkle);

    const ambientLight = new THREE.AmbientLight(0xfffbf6, 1.15);
    scene.add(ambientLight);

    // --- Materials ---
    const goldCasingMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xE4C886,
      emissive: 0x1A1408,
      metalness: 0.94,
      roughness: 0.16,
      clearcoat: 0.78,
      clearcoatRoughness: 0.07,
      reflectivity: 0.96
    });

    const roseGoldCollarMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xE8B4B8,
      emissive: 0x220D12,
      metalness: 0.95,
      roughness: 0.11,
      clearcoat: 0.92,
      clearcoatRoughness: 0.04
    });

    const innerSleeveMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x181517,
      metalness: 0.90,
      roughness: 0.14
    });

    const bulletMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(activeColorHex),
      metalness: 0.02,
      roughness: finishType === 'matte' ? 0.52 : finishType === 'satin' ? 0.28 : 0.10,
      clearcoat: finishType === 'matte' ? 0.08 : finishType === 'satin' ? 0.48 : 0.98,
      clearcoatRoughness: finishType === 'matte' ? 0.35 : 0.10,
      sheen: finishType === 'matte' ? 0.85 : finishType === 'satin' ? 0.65 : 0.32,
      sheenRoughness: 0.24,
      sheenColor: new THREE.Color(activeColorHex).lerp(new THREE.Color(0xffffff), 0.28)
    });
    bulletMaterialRef.current = bulletMaterial;

    // --- Root Lipstick Group ---
    const rootGroup = new THREE.Group();
    rootGroup.position.y = -0.35;
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    // Soft studio radial floor shadow
    const shadowCanvas = document.createElement('canvas');
    shadowCanvas.width = 128;
    shadowCanvas.height = 128;
    const shadowCtx = shadowCanvas.getContext('2d');
    const shadowGrad = shadowCtx.createRadialGradient(64, 64, 0, 64, 64, 62);
    shadowGrad.addColorStop(0, 'rgba(35, 25, 18, 0.38)');
    shadowGrad.addColorStop(0.35, 'rgba(35, 25, 18, 0.18)');
    shadowGrad.addColorStop(0.75, 'rgba(35, 25, 18, 0.04)');
    shadowGrad.addColorStop(1, 'rgba(35, 25, 18, 0)');
    shadowCtx.fillStyle = shadowGrad;
    shadowCtx.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(shadowCanvas);
    const shadowGeo = new THREE.PlaneGeometry(3.8, 3.8);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = -2.32;
    rootGroup.add(shadowMesh);

    // [A] Lower Gold Casing
    const baseCasingGeo = new THREE.CylinderGeometry(0.72, 0.72, 2.2, 48);
    const baseCasingMesh = new THREE.Mesh(baseCasingGeo, goldCasingMaterial);
    baseCasingMesh.position.y = -1.2;
    rootGroup.add(baseCasingMesh);

    // [B] Rose Gold Engraved Band
    const collarGeo = new THREE.CylinderGeometry(0.745, 0.745, 0.32, 48);
    const collarMesh = new THREE.Mesh(collarGeo, roseGoldCollarMaterial);
    collarMesh.position.y = -0.05;
    rootGroup.add(collarMesh);

    // [C] Inner Black-Chrome Mechanism Sleeve
    const innerSleeveGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.2, 48);
    const innerSleeveMesh = new THREE.Mesh(innerSleeveGeo, innerSleeveMaterial);
    innerSleeveMesh.position.y = 0.55;
    rootGroup.add(innerSleeveMesh);

    // [D] Teardrop Beveled Lipstick Bullet
    const bulletGroup = new THREE.Group();
    bulletGroup.position.y = 0.95;

    const bulletLowerGeo = new THREE.CylinderGeometry(0.48, 0.48, 0.7, 48);
    const bulletLowerMesh = new THREE.Mesh(bulletLowerGeo, bulletMaterial);
    bulletLowerMesh.position.y = 0.2;
    bulletGroup.add(bulletLowerMesh);

    const bulletTipGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.3, 48, 32, false);
    const posAttr = bulletTipGeo.attributes.position;
    const vertex = new THREE.Vector3();
    const slope = 0.92;
    const cutCenterY = 0.15;
    for (let i = 0; i < posAttr.count; i++) {
      vertex.fromBufferAttribute(posAttr, i);
      const cutPlaneY = cutCenterY - slope * (vertex.z / 0.48) * 0.48;
      if (vertex.y > cutPlaneY) vertex.y = cutPlaneY;
      posAttr.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    bulletTipGeo.computeVertexNormals();

    const bulletTipMesh = new THREE.Mesh(bulletTipGeo, bulletMaterial);
    bulletTipMesh.position.y = 0.95;
    bulletGroup.add(bulletTipMesh);

    const facetGeo = new THREE.CircleGeometry(0.47, 48);
    facetGeo.rotateX(Math.atan(slope));
    facetGeo.scale(1.0, Math.sqrt(1 + slope * slope) * 0.98, 1.0);
    const facetMesh = new THREE.Mesh(facetGeo, bulletMaterial);
    facetMesh.position.set(0, 0.95 + cutCenterY, 0);
    facetMesh.rotation.y = Math.PI;
    bulletGroup.add(facetMesh);
    rootGroup.add(bulletGroup);

    // [E] Detachable Cap (Initialized directly at open/closed pose, driven by GSAP afterwards)
    const capGroup = new THREE.Group();
    capGroup.position.set(isCapOpen ? 1.28 : 0, isCapOpen ? 2.15 : 0, 0);
    capGroup.rotation.set(0, isCapOpen ? 0.72 : 0, isCapOpen ? -0.22 : 0);
    capGroupRef.current = capGroup;

    const capGeo = new THREE.CylinderGeometry(0.74, 0.74, 2.5, 36);
    const capMesh = new THREE.Mesh(capGeo, goldCasingMaterial);
    capMesh.position.y = 1.15;
    capGroup.add(capMesh);

    const capTopGeo = new THREE.CylinderGeometry(0.74, 0.74, 0.1, 36);
    const capTopMesh = new THREE.Mesh(capTopGeo, roseGoldCollarMaterial);
    capTopMesh.position.y = 2.4;
    capGroup.add(capTopMesh);
    rootGroup.add(capGroup);

    // [F] Champagne Gold Micro-Dust Particle Halo (Three.js Points)
    const particleCount = 72;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.65 + Math.random() * 2.1;
      const angle = Math.random() * Math.PI * 2;
      positions[i * 3] = Math.cos(angle) * radius;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 4.8;
      positions[i * 3 + 2] = Math.sin(angle) * radius;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    const dotCanvas = document.createElement('canvas');
    dotCanvas.width = 32;
    dotCanvas.height = 32;
    const dCtx = dotCanvas.getContext('2d');
    const dGrad = dCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    dGrad.addColorStop(0, 'rgba(218, 178, 96, 0.95)');
    dGrad.addColorStop(0.45, 'rgba(218, 178, 96, 0.40)');
    dGrad.addColorStop(1, 'rgba(218, 178, 96, 0)');
    dCtx.fillStyle = dGrad;
    dCtx.fillRect(0, 0, 32, 32);
    const dotTex = new THREE.CanvasTexture(dotCanvas);

    const particleMat = new THREE.PointsMaterial({
      size: 0.14,
      map: dotTex,
      transparent: true,
      opacity: 0.78,
      depthWrite: false,
      blending: THREE.AdditiveBlending
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    particlesRef.current = particles;
    scene.add(particles);

    // GSAP Entrance reveal on mount
    rootGroup.scale.set(0.86, 0.86, 0.86);
    gsap.to(rootGroup.scale, { x: 1, y: 1, z: 1, duration: 1.0, ease: 'power3.out' });

    // --- Render Loop ---
    const clock = new THREE.Clock();

    const animate = () => {
      animFrameIdRef.current = requestAnimationFrame(animate);
      if (!isVisibleRef.current) return;

      const t = clock.getElapsedTime();

      if (!isInteractingRef.current) {
        targetRotationRef.current.y += 0.0042;
      }

      const scrollOffset = scrollProgressRef?.current || 0;
      const desiredY = targetRotationRef.current.y + scrollOffset * Math.PI * 1.15;
      const desiredX = targetRotationRef.current.x + (scrollOffset - 0.5) * 0.22;

      rotationRef.current.x += (desiredX - rotationRef.current.x) * 0.08;
      rotationRef.current.y += (desiredY - rotationRef.current.y) * 0.08;

      if (rootGroupRef.current) {
        rootGroupRef.current.rotation.x = rotationRef.current.x;
        rootGroupRef.current.rotation.y = rotationRef.current.y;
        // Subtle weightless luxury float
        rootGroupRef.current.position.y = -0.35 + Math.sin(t * 1.45) * 0.08;
      }

      if (particlesRef.current) {
        particlesRef.current.rotation.y = t * 0.12 + scrollOffset * 0.9;
        particlesRef.current.position.y = Math.sin(t * 0.8) * 0.14;
      }

      // Orbit highlight sparkle softly
      pointSparkle.position.x = Math.cos(t * 0.7) * 3.5;
      pointSparkle.position.z = Math.sin(t * 0.7) * 3.5 + 3.0;

      camera.lookAt(cameraLookAtRef.current.x, cameraLookAtRef.current.y, cameraLookAtRef.current.z);
      renderer.render(scene, camera);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth || 500;
      const newHeight = container.clientHeight || 500;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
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
      gsap.killTweensOf(rootGroup.scale);

      baseCasingGeo.dispose();
      collarGeo.dispose();
      innerSleeveGeo.dispose();
      bulletLowerGeo.dispose();
      bulletTipGeo.dispose();
      facetGeo.dispose();
      capGeo.dispose();
      capTopGeo.dispose();
      shadowGeo.dispose();
      shadowTex.dispose();
      shadowMat.dispose();
      particleGeo.dispose();
      dotTex.dispose();
      particleMat.dispose();

      goldCasingMaterial.dispose();
      roseGoldCollarMaterial.dispose();
      innerSleeveMaterial.dispose();
      bulletMaterial.dispose();

      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- Pointer & Touch Interaction Handlers ---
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
    targetRotationRef.current.x += deltaY * 0.007;
    targetRotationRef.current.x = Math.max(-0.6, Math.min(0.6, targetRotationRef.current.x));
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
      title="Kéo chuột hoặc cuộn trang để xoay 360 độ chi tiết thỏi son"
    >
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-stone-950/75 backdrop-blur-md text-[11px] font-semibold text-amber-100 border border-amber-300/25 shadow-lg">
        <span className="text-xs text-amber-300">↻</span>
        <span>Kéo hoặc cuộn để xoay 360°</span>
      </div>
    </div>
  );
}
