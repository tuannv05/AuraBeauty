// frontend/src/features/hero3d/HeroLipstick3DViewer.jsx
import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * HeroLipstick3DViewer — Buồng hiển thị 3D PBR Son Môi Cao Cấp
 * 
 * - Thuần Three.js WebGL PBR siêu nhẹ (< 60 KB procedural geometry)
 * - Tương tác xoay 360 độ chuột & cảm ứng di động có gia tốc quán tính (damping)
 * - Hoạt ảnh Mở/Đóng Nắp (Cap Twist & Lift) mượt mà 60 FPS
 * - Đổi màu son tức thì (Real-time PBR Sheen) theo shade được chọn
 * - Tự động tạm dừng render loop khi ra ngoài màn hình (IntersectionObserver)
 * - Dọn dẹp bộ nhớ tuyệt đối khi unmount
 */
export default function HeroLipstick3DViewer({
  activeColorHex = '#B81D24',
  isCapOpen = true,
  finishType = 'matte', // 'matte' | 'satin' | 'gloss'
  className = 'w-full h-full min-h-[420px]'
}) {
  const containerRef = useRef(null);
  const isInteractingRef = useRef(false);
  const previousPointerPosRef = useRef({ x: 0, y: 0 });
  const rotationRef = useRef({ x: 0.15, y: 0.4 });
  const targetRotationRef = useRef({ x: 0.15, y: 0.4 });
  const capAnimProgressRef = useRef(isCapOpen ? 1 : 0);
  const isVisibleRef = useRef(true);

  // References for Three.js state
  const sceneRef = useRef(null);
  const rendererRef = useRef(null);
  const bulletMaterialRef = useRef(null);
  const capGroupRef = useRef(null);
  const rootGroupRef = useRef(null);
  const animFrameIdRef = useRef(null);

  // Sync isCapOpen to animation target
  const targetCapProgress = isCapOpen ? 1 : 0;

  // 1. Update Bullet Color & Finish dynamically without recreating scene
  useEffect(() => {
    if (bulletMaterialRef.current) {
      bulletMaterialRef.current.color.set(activeColorHex);

      // Adjust physical roughness & clearcoat based on finish
      if (finishType === 'matte') {
        bulletMaterialRef.current.roughness = 0.58;
        bulletMaterialRef.current.clearcoat = 0.05;
        bulletMaterialRef.current.clearcoatRoughness = 0.3;
      } else if (finishType === 'satin') {
        bulletMaterialRef.current.roughness = 0.35;
        bulletMaterialRef.current.clearcoat = 0.4;
        bulletMaterialRef.current.clearcoatRoughness = 0.15;
      } else if (finishType === 'gloss') {
        bulletMaterialRef.current.roughness = 0.15;
        bulletMaterialRef.current.clearcoat = 0.95;
        bulletMaterialRef.current.clearcoatRoughness = 0.05;
      }
    }
  }, [activeColorHex, finishType]);

  // 2. Initialize Three.js WebGL Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;

    // --- Scene & Camera ---
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 100);
    camera.position.set(0, 0.2, 9.6);
    camera.lookAt(0, 0.1, 0);

    // --- WebGL Renderer ---
    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // --- Studio Three-Point Lighting ---
    const keyLight = new THREE.DirectionalLight(0xfff5e8, 3.2);
    keyLight.position.set(6, 8, 7);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffd5e5, 1.8);
    fillLight.position.set(-6, 3, 5);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0xffffff, 3.6);
    rimLight.position.set(0, 8, -6);
    scene.add(rimLight);

    const bottomGlow = new THREE.DirectionalLight(0xffa8be, 1.0);
    bottomGlow.position.set(0, -5, 4);
    scene.add(bottomGlow);

    const pointSparkle = new THREE.PointLight(0xffeccc, 3.8, 14);
    pointSparkle.position.set(3, 2, 5);
    scene.add(pointSparkle);

    const ambientLight = new THREE.AmbientLight(0xffffff, 1.0);
    scene.add(ambientLight);

    // --- Materials ---
    // 1. Haute-Couture Mirror Gold Casing
    const goldCasingMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffdc88,
      emissive: 0x2a1d06,
      metalness: 0.95,
      roughness: 0.12,
      clearcoat: 0.9,
      clearcoatRoughness: 0.05,
      reflectivity: 1.0
    });

    // 2. Rose Gold Collar Ring
    const roseGoldCollarMaterial = new THREE.MeshPhysicalMaterial({
      color: 0xffa8bb,
      emissive: 0x330d17,
      metalness: 0.96,
      roughness: 0.08,
      clearcoat: 1.0,
      clearcoatRoughness: 0.04
    });

    // 3. Inner Mechanism Silver/Black Chrome Sleeve
    const innerSleeveMaterial = new THREE.MeshPhysicalMaterial({
      color: 0x1f191c,
      metalness: 0.88,
      roughness: 0.15
    });

    // 4. Lipstick Bullet (PBR Wax Hue)
    const bulletMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color(activeColorHex),
      metalness: 0.02,
      roughness: finishType === 'matte' ? 0.58 : finishType === 'satin' ? 0.35 : 0.15,
      clearcoat: finishType === 'matte' ? 0.05 : finishType === 'satin' ? 0.4 : 0.95,
      clearcoatRoughness: 0.1
    });
    bulletMaterialRef.current = bulletMaterial;

    // --- Geometries & Meshes ---
    const rootGroup = new THREE.Group();
    rootGroup.position.y = -0.3;
    rootGroupRef.current = rootGroup;
    scene.add(rootGroup);

    // [0] Soft Contact Ground Shadow
    const shadowGeo = new THREE.CircleGeometry(1.6, 36);
    shadowGeo.rotateX(-Math.PI / 2);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.32
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.position.y = -2.31;
    rootGroup.add(shadowMesh);

    // [A] Lower Base Casing (Hình trụ vuông vát cạnh sang trọng)
    const baseCasingGeo = new THREE.CylinderGeometry(0.72, 0.72, 2.2, 36);
    const baseCasingMesh = new THREE.Mesh(baseCasingGeo, goldCasingMaterial);
    baseCasingMesh.position.y = -1.2;
    rootGroup.add(baseCasingMesh);

    // [B] Decorative Gold Band (Khuyên đai kim loại khắc thương hiệu)
    const collarGeo = new THREE.CylinderGeometry(0.74, 0.74, 0.3, 36);
    const collarMesh = new THREE.Mesh(collarGeo, roseGoldCollarMaterial);
    collarMesh.position.y = -0.05;
    rootGroup.add(collarMesh);

    // [C] Inner Sleeve (Cổ xoay dẫn lõi son)
    const innerSleeveGeo = new THREE.CylinderGeometry(0.58, 0.58, 1.2, 36);
    const innerSleeveMesh = new THREE.Mesh(innerSleeveGeo, innerSleeveMaterial);
    innerSleeveMesh.position.y = 0.55;
    rootGroup.add(innerSleeveMesh);

    // [D] Lipstick Bullet (Thỏi son vát chéo 45 độ kinh điển)
    const bulletGroup = new THREE.Group();
    bulletGroup.position.y = 0.95;

    // Trụ thân son
    const bulletBodyGeo = new THREE.CylinderGeometry(0.48, 0.48, 1.2, 36);
    const bulletBodyMesh = new THREE.Mesh(bulletBodyGeo, bulletMaterial);
    bulletBodyMesh.position.y = 0.4;
    bulletGroup.add(bulletBodyMesh);

    // Đầu son vát nhọn 45 độ (Tạo bằng hình nón nghiêng vát)
    const bulletTipGeo = new THREE.ConeGeometry(0.48, 0.9, 36);
    bulletTipGeo.rotateZ(0.26); // Góc vát elip chuẩn thỏi son thật
    const bulletTipMesh = new THREE.Mesh(bulletTipGeo, bulletMaterial);
    bulletTipMesh.position.set(-0.06, 1.25, 0);
    bulletGroup.add(bulletTipMesh);

    rootGroup.add(bulletGroup);

    // [E] Detachable Cap (Nắp son nhấc mở có thể xoay)
    const capGroup = new THREE.Group();
    capGroupRef.current = capGroup;

    const capGeo = new THREE.CylinderGeometry(0.74, 0.74, 2.5, 36);
    const capMesh = new THREE.Mesh(capGeo, goldCasingMaterial);
    capMesh.position.y = 1.15;
    capGroup.add(capMesh);

    // Đỉnh nắp chạm khắc logo mạ vàng
    const capTopGeo = new THREE.CylinderGeometry(0.74, 0.74, 0.1, 36);
    const capTopMesh = new THREE.Mesh(capTopGeo, roseGoldCollarMaterial);
    capTopMesh.position.y = 2.4;
    capGroup.add(capTopMesh);

    rootGroup.add(capGroup);

    // --- Render Loop with Smooth Spring Easing ---
    let lastTime = performance.now();

    const animate = (time) => {
      animFrameIdRef.current = requestAnimationFrame(animate);

      if (!isVisibleRef.current) return;

      const delta = Math.min((time - lastTime) / 1000, 0.1);
      lastTime = time;

      // 1. Cap animation easing: interpolate between closed (0) and open (1)
      const currentCap = capAnimProgressRef.current;
      const targetCap = targetCapProgress;
      capAnimProgressRef.current += (targetCap - currentCap) * 0.12;

      const p = capAnimProgressRef.current;
      if (capGroupRef.current) {
        // Translate up by 2.1 units, move slightly right by 1.25, rotate Y by 40 deg, and tilt slightly Z
        capGroupRef.current.position.y = p * 2.1;
        capGroupRef.current.position.x = p * 1.25;
        capGroupRef.current.rotation.y = p * 0.7;
        capGroupRef.current.rotation.z = -p * 0.22;
      }

      // 2. User rotation damping
      if (!isInteractingRef.current) {
        // Idle gentle breathing rotation
        targetRotationRef.current.y += 0.004;
      }

      rotationRef.current.x += (targetRotationRef.current.x - rotationRef.current.x) * 0.08;
      rotationRef.current.y += (targetRotationRef.current.y - rotationRef.current.y) * 0.08;

      if (rootGroupRef.current) {
        rootGroupRef.current.rotation.x = rotationRef.current.x;
        rootGroupRef.current.rotation.y = rotationRef.current.y;
      }

      renderer.render(scene, camera);
    };

    animFrameIdRef.current = requestAnimationFrame(animate);

    // --- Resize Observer ---
    const handleResize = () => {
      if (!container) return;
      const newWidth = container.clientWidth;
      const newHeight = container.clientHeight;
      camera.aspect = newWidth / newHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(newWidth, newHeight);
    };
    window.addEventListener('resize', handleResize);

    // --- Performance Shield: Intersection Observer ---
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisibleRef.current = entry.isIntersecting;
      },
      { threshold: 0.1 }
    );
    observer.observe(container);

    // --- Cleanup on unmount ---
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
      if (animFrameIdRef.current) cancelAnimationFrame(animFrameIdRef.current);

      // Dispose Geometries & Materials
      baseCasingGeo.dispose();
      collarGeo.dispose();
      innerSleeveGeo.dispose();
      bulletBodyGeo.dispose();
      bulletTipGeo.dispose();
      capGeo.dispose();
      capTopGeo.dispose();

      goldCasingMaterial.dispose();
      roseGoldCollarMaterial.dispose();
      innerSleeveMaterial.dispose();
      bulletMaterial.dispose();

      renderer.dispose();
      if (renderer.domElement && renderer.domElement.parentNode) {
        renderer.domElement.parentNode.removeChild(renderer.domElement);
      }
    };
  }, [targetCapProgress]);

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

    // Update target rotation with sensitivity
    targetRotationRef.current.y += deltaX * 0.009;
    targetRotationRef.current.x += deltaY * 0.007;

    // Pitch clamp so it doesn't flip completely upside down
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
      title="Kéo chuột hoặc vuốt để xoay 360 độ chi tiết thỏi son"
    >
      {/* 360 Degree Drag Hint Badge */}
      <div className="absolute bottom-4 left-4 z-10 pointer-events-none flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-slate-900/60 backdrop-blur-md text-[11px] font-semibold text-rose-100 border border-rose-300/20 shadow-lg">
        <span className="animate-spin text-xs">↻</span>
        <span>Kéo để xoay 360° PBR</span>
      </div>
    </div>
  );
}
