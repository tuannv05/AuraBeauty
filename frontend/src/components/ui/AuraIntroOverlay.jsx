// frontend/src/components/ui/AuraIntroOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsapStudio';
import { OUTER_PETALS, MID_PETALS, CORE_BUD } from './AuraBrandLogo2D';

/**
 * AuraIntroOverlay — "L'Aube Cashmere" Parisian Maison Cinema Title Sequence (3.9s, 60 FPS)
 *
 * Harmonized 100% with Aura Beauty Mall's Warm Cashmere Silk & French Champagne palette:
 *  - Canvas: Warm Cashmere Silk (#F5EFE6), Carrara Ivory (#F8F4ED), Warm Sand (#EDE5D8), Porcelain Pearl (#FCFAF6)
 *  - Accents: 18K Champagne Gold (#C5A059), Editorial Rose (#B84A62), Maison Burgundy (#7C2235), Espresso Ink (#1C1815)
 *
 * Choreography:
 *  - Act 1 (0.00s–0.70s): Silk letterbox curtains open as sunlit Champagne god-rays sweep & Peony Bokeh focuses.
 *  - Act 2 (0.18s–1.65s): Crane dolly push-in as 7 3D Burgundy/Rose enamel petals & orbital rings lock; A U R A glides from silk mask.
 *  - Act 3 (1.65s–2.90s): Magnetic lock — gentle dolly-breath, dual #C5A059/#B84A62 ripple halos, gold sheen sweep, subtitle & trust strip.
 *  - Act 4 (2.90s–3.90s): Seamless silk curtain parting straight into the #F5EFE6 Boutique with zero color flash.
 */

const INTRO_DURATION_MS = 3900;
const INTRO_STORAGE_KEY = 'aura_cinema_intro_v16';

const CINEMA_TRUST_ITEMS = ['Chính Hãng 100%', 'Giao Hỏa Tốc 2H', 'Tư Vấn Da Chuyên Sâu'];

function buildCinemaEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0xf5efe6);

  const overheadSoftbox = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 6),
    new THREE.MeshBasicMaterial({ color: 0xfffdf8, side: THREE.DoubleSide })
  );
  overheadSoftbox.position.set(0, 9.0, 3.5);
  overheadSoftbox.lookAt(0, 0, 0);
  envScene.add(overheadSoftbox);

  const leftGoldStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 14),
    new THREE.MeshBasicMaterial({ color: 0xe8ce8e, side: THREE.DoubleSide })
  );
  leftGoldStrip.position.set(-7.5, 1.5, 3.5);
  leftGoldStrip.lookAt(0, 0, 0);
  envScene.add(leftGoldStrip);

  const rightRoseStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5.5, 14),
    new THREE.MeshBasicMaterial({ color: 0xf6d2dc, side: THREE.DoubleSide })
  );
  rightRoseStrip.position.set(7.5, 1.0, 2.5);
  rightRoseStrip.lookAt(0, 0, 0);
  envScene.add(rightRoseStrip);

  const backRimCard = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 5),
    new THREE.MeshBasicMaterial({ color: 0xfff9ec, side: THREE.DoubleSide })
  );
  backRimCard.position.set(0, 3.2, -8.0);
  backRimCard.lookAt(0, 0, 0);
  envScene.add(backRimCard);

  // Warm taupe contrast cards give 18K gold & clearcoat enamel crisp reflections on a bright cyclorama
  const leftWarmContrast = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 14),
    new THREE.MeshBasicMaterial({ color: 0x8a7665, side: THREE.DoubleSide })
  );
  leftWarmContrast.position.set(-8.5, -1.2, -3.0);
  leftWarmContrast.lookAt(0, 0, 0);
  envScene.add(leftWarmContrast);

  const rightWarmContrast = new THREE.Mesh(
    new THREE.PlaneGeometry(4.2, 14),
    new THREE.MeshBasicMaterial({ color: 0x8a7665, side: THREE.DoubleSide })
  );
  rightWarmContrast.position.set(8.5, -1.2, -3.0);
  rightWarmContrast.lookAt(0, 0, 0);
  envScene.add(rightWarmContrast);

  const envRT = pmrem.fromScene(envScene, 0.035);
  [overheadSoftbox, leftGoldStrip, rightRoseStrip, backRimCard, leftWarmContrast, rightWarmContrast].forEach((m) => {
    m.geometry.dispose();
    m.material.dispose();
  });
  pmrem.dispose();
  return envRT;
}

export default function AuraIntroOverlay({ isOpen = true, onComplete }) {
  const [isVisible, setIsVisible] = useState(isOpen);

  const containerRef = useRef(null);
  const threeHostRef = useRef(null);
  const dismissedRef = useRef(false);
  const autoTimerRef = useRef(null);
  const exitBurstRef = useRef({ active: false, startTime: 0 });
  const introTlRef = useRef(null);
  const firstFrameReadyRef = useRef(false);

  useEffect(() => {
    setIsVisible(isOpen);
    if (isOpen) {
      dismissedRef.current = false;
      firstFrameReadyRef.current = false;
      exitBurstRef.current = { active: false, startTime: 0 };
    }
  }, [isOpen]);

  // Act 4: Seamless Cashmere Silk Curtain Parting into the Boutique
  const handleDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    delete document.body.dataset.auraIntroActive;
    exitBurstRef.current = { active: true, startTime: performance.now() };
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);

    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch (e) {}

    const root = containerRef.current;
    gsap.ticker.lagSmoothing(0);
    if (!root || prefersReducedMotion()) {
      setIsVisible(false);
      onComplete?.();
      return;
    }

    root.style.pointerEvents = 'none';

    const exitTl = gsap.timeline({
      onComplete: () => {
        setIsVisible(false);
        onComplete?.();
      }
    });

    exitTl
      .to(
        root.querySelectorAll('.cinema-lockup'),
        {
          y: -18,
          scale: 1.03,
          opacity: 0,
          duration: 0.34,
          ease: 'power3.in'
        },
        0
      )
      .to(
        root.querySelector('.cinema-bar-top'),
        {
          yPercent: -104,
          duration: 0.5,
          ease: 'expo.inOut'
        },
        0.04
      )
      .to(
        root.querySelector('.cinema-bar-bottom'),
        {
          yPercent: 104,
          duration: 0.5,
          ease: 'expo.inOut'
        },
        0.04
      )
      .to(
        root,
        {
          opacity: 0,
          duration: 0.48,
          ease: 'power2.inOut'
        },
        0.16
      );
  };

  useEffect(() => {
    if (!isVisible) return;
    document.body.dataset.auraIntroActive = 'true';
    gsap.ticker.lagSmoothing(400, 50);
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      delete document.body.dataset.auraIntroActive;
      firstFrameReadyRef.current = false;
      gsap.ticker.lagSmoothing(0);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isVisible]);

  // 1. Live Bright-Atelier 3D Sculpted Aura Rose + Champagne Orbital Rings + Silk Bokeh
  useEffect(() => {
    if (!isVisible || prefersReducedMotion()) return;
    const host = threeHostRef.current;
    if (!host) return;

    let renderer;
    let envRT;
    let rafId;
    const geos = [];
    const mats = [];
    let dotTex;
    let roseTex;

    try {
      const w = window.innerWidth;
      const h = window.innerHeight;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(48, w / h, 0.25, 60);
      camera.position.set(-2.4, -0.85, 18.8);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      host.appendChild(renderer.domElement);

      envRT = buildCinemaEnvironment(renderer);
      scene.environment = envRT.texture;

      const keyLight = new THREE.DirectionalLight(0xfffaf0, 2.2);
      keyLight.position.set(5, 8.5, 9);
      scene.add(keyLight);

      const hemiLight = new THREE.HemisphereLight(0xfff8ed, 0xd8c3b2, 1.15);
      scene.add(hemiLight);

      const sweepLight = new THREE.SpotLight(0xffe6ad, 52, 36, Math.PI / 5, 0.65);
      sweepLight.position.set(-7.5, 2.8, 6.5);
      scene.add(sweepLight);

      const rimLight = new THREE.DirectionalLight(0xfbe2ea, 2.4);
      rimLight.position.set(0, 7, -8.5);
      scene.add(rimLight);

      // Center Haute-Joaillerie 3D Extruded Aura Rose Logo + Dual Rings + Partial Champagne Arc
      const emblemGroup = new THREE.Group();
      emblemGroup.position.set(0, 0.82, 0);
      emblemGroup.scale.set(0.84, 0.84, 0.84);
      scene.add(emblemGroup);

      const outerEnamelMat = new THREE.MeshPhysicalMaterial({
        color: 0x7c2235,
        emissive: 0x2e0b14,
        emissiveIntensity: 0.16,
        metalness: 0.25,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 1.85,
        side: THREE.DoubleSide
      });
      const coreEnamelMat = new THREE.MeshPhysicalMaterial({
        color: 0xb84a62,
        emissive: 0x3d121d,
        emissiveIntensity: 0.2,
        metalness: 0.28,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 2.0,
        side: THREE.DoubleSide
      });
      const gold18K = new THREE.MeshPhysicalMaterial({
        color: 0xc5a059,
        emissive: 0x241908,
        emissiveIntensity: 0.1,
        metalness: 0.94,
        roughness: 0.14,
        clearcoat: 0.6,
        envMapIntensity: 2.3,
        side: THREE.DoubleSide
      });
      const roseGold = new THREE.MeshPhysicalMaterial({
        color: 0xd4a3ae,
        emissive: 0x261219,
        emissiveIntensity: 0.08,
        metalness: 0.88,
        roughness: 0.18,
        envMapIntensity: 1.9,
        side: THREE.DoubleSide
      });
      mats.push(outerEnamelMat, coreEnamelMat, gold18K, roseGold);

      // Exact 7 Fibonacci Rose Paths extruded in 3D via SVGLoader
      const svgPaths = [...OUTER_PETALS, ...MID_PETALS, CORE_BUD];
      const svgMarkup = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256">${svgPaths
        .map((d) => `<path d="${d}"/>`)
        .join('')}</svg>`;
      const svgData = new SVGLoader().parse(svgMarkup);

      const roseSculpture = new THREE.Group();
      roseSculpture.scale.set(0.0195, -0.0195, 0.0195);
      emblemGroup.add(roseSculpture);

      const petalPivots = [];
      svgData.paths.forEach((svgPath, idx) => {
        const isCore = idx === svgData.paths.length - 1;
        const isMid = idx >= OUTER_PETALS.length && !isCore;
        const faceMat = isCore ? coreEnamelMat : outerEnamelMat;
        const shapes = SVGLoader.createShapes(svgPath);
        const angle = (idx / Math.max(1, svgData.paths.length)) * Math.PI * 2;
        const spread = isCore ? 0 : isMid ? 250 : 390;
        const zOffset = isCore ? 380 : isMid ? 290 : 210;

        shapes.forEach((shape) => {
          const geo = new THREE.ExtrudeGeometry(shape, {
            depth: 22,
            bevelEnabled: true,
            bevelThickness: 5.5,
            bevelSize: 3.6,
            bevelSegments: 3,
            curveSegments: 12
          });
          geo.translate(-128, -128, -11);
          geos.push(geo);

          const pivot = new THREE.Group();
          pivot.position.set(Math.cos(angle) * spread, Math.sin(angle) * spread, zOffset);
          pivot.rotation.set(
            isCore ? 1.1 : idx % 2 === 0 ? 1.25 : -1.15,
            isCore ? -0.95 : Math.sin(angle) * 1.4,
            isCore ? 1.05 : idx % 2 === 0 ? -1.0 : 1.1
          );
          pivot.scale.set(0.42, 0.42, 0.42);

          const mesh = new THREE.Mesh(geo, [faceMat, gold18K]);
          pivot.add(mesh);
          roseSculpture.add(pivot);
          petalPivots.push({
            pivot,
            delay: isCore ? 0.08 : isMid ? 0.16 + (idx - 3) * 0.05 : 0.25 + idx * 0.05
          });
        });
      });

      // Sculpted Champagne Gold & Satin Rose-Gold Astrolabe Orbital Rings
      const ringGeo1 = new THREE.TorusGeometry(2.68, 0.032, 16, 112);
      const ring1 = new THREE.Mesh(ringGeo1, gold18K);
      ring1.rotation.set(0.46, 0.3, 0);
      ring1.position.set(-9.5, 0, 0);
      ring1.scale.set(1.7, 1.7, 1.7);

      const ringGeo2 = new THREE.TorusGeometry(3.12, 0.02, 16, 112);
      const ring2 = new THREE.Mesh(ringGeo2, roseGold);
      ring2.rotation.set(-0.52, -0.26, 0.38);
      ring2.position.set(9.5, 0, 0);
      ring2.scale.set(1.7, 1.7, 1.7);

      const ringGeo3 = new THREE.TorusGeometry(3.54, 0.012, 12, 112);
      const ring3 = new THREE.Mesh(ringGeo3, gold18K);
      ring3.rotation.set(0.85, 0.45, -0.3);
      ring3.position.set(0, 7.0, -2);
      ring3.scale.set(1.8, 1.8, 1.8);

      const arcGeo = new THREE.TorusGeometry(2.35, 0.014, 12, 72, Math.PI * 1.15);
      const goldArc = new THREE.Mesh(arcGeo, gold18K);
      goldArc.rotation.set(0.28, -0.35, 0.5);
      goldArc.scale.set(0.01, 0.01, 0.01);

      emblemGroup.add(ring1, ring2, ring3, goldArc);
      geos.push(ringGeo1, ringGeo2, ringGeo3, arcGeo);

      // Warm Champagne Gold & Peony Rose Silk Bokeh Motes (NormalBlending for crisp visibility on light Cashmere Silk)
      const makeBokehTex = (c0, c1, c2) => {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');
        const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        grad.addColorStop(0, c0);
        grad.addColorStop(0.42, c1);
        grad.addColorStop(1, c2);
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        return new THREE.CanvasTexture(canvas);
      };

      dotTex = makeBokehTex('rgba(255, 250, 238, 0.95)', 'rgba(197, 160, 89, 0.55)', 'rgba(197, 160, 89, 0)');
      roseTex = makeBokehTex('rgba(255, 244, 247, 0.92)', 'rgba(184, 74, 98, 0.36)', 'rgba(184, 74, 98, 0)');

      const spriteMat = new THREE.SpriteMaterial({
        map: dotTex,
        color: 0xf7e6be,
        opacity: 0.44,
        transparent: true,
        blending: THREE.NormalBlending,
        depthWrite: false
      });
      const auraCoreSprite = new THREE.Sprite(spriteMat);
      auraCoreSprite.position.set(0, 0.82, -1.8);
      auraCoreSprite.scale.set(8.2, 8.2, 1);
      scene.add(auraCoreSprite);
      mats.push(spriteMat);

      const count = 140;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = Math.random() * 9.5 - 2.6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 1.5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.28,
        map: dotTex,
        color: 0xc5a059,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const bokehPoints = new THREE.Points(pGeo, pMat);
      scene.add(bokehPoints);
      geos.push(pGeo);
      mats.push(pMat);

      const roseDustCount = 80;
      const rosePos = new Float32Array(roseDustCount * 3);
      for (let i = 0; i < roseDustCount; i++) {
        rosePos[i * 3] = (Math.random() - 0.5) * 26;
        rosePos[i * 3 + 1] = Math.random() * 12 - 3.8;
        rosePos[i * 3 + 2] = -5.5 - Math.random() * 14;
      }
      const roseGeo = new THREE.BufferGeometry();
      roseGeo.setAttribute('position', new THREE.BufferAttribute(rosePos, 3));
      const roseMat = new THREE.PointsMaterial({
        size: 0.2,
        map: roseTex,
        color: 0xd98fa0,
        transparent: true,
        opacity: 0.45,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const rosePoints = new THREE.Points(roseGeo, roseMat);
      scene.add(rosePoints);
      geos.push(roseGeo);
      mats.push(roseMat);

      const camState = { x: -2.4, y: -0.85, z: 18.8, lookY: -0.05, roll: -0.055, fov: 48, exposure: 1.04 };

      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 0.78;
        pointer.y = (e.clientY / window.innerHeight - 0.5) * 0.42;
      };
      window.addEventListener('pointermove', onPointerMove);

      const onResize = () => {
        const nw = window.innerWidth;
        const nh = window.innerHeight;
        camera.aspect = nw / nh;
        camera.updateProjectionMatrix();
        renderer.setSize(nw, nh);
      };
      window.addEventListener('resize', onResize);

      // Warm up & render Frame 0 synchronously, wait 2 rAF frames so GPU upload settles before launch
      camera.lookAt(0, camState.lookY, 0);
      renderer.render(scene, camera);
      firstFrameReadyRef.current = true;

      let threeTl = null;
      let startRaf1 = 0;
      let startRaf2 = 0;
      let cancelled = false;

      startRaf1 = requestAnimationFrame(() => {
        startRaf2 = requestAnimationFrame(() => {
          if (cancelled) return;
          threeTl = gsap.timeline();

          // Act 2 (0.14s–1.62s): Spiral Petal Assembly & Triple Orbital Ring Lock
          petalPivots.forEach(({ pivot, delay }) => {
            threeTl.to(pivot.position, { x: 0, y: 0, z: 0, duration: 1.25, ease: 'power4.inOut' }, delay);
            threeTl.to(pivot.rotation, { x: 0, y: 0, z: 0, duration: 1.25, ease: 'power4.inOut' }, delay);
            threeTl.to(pivot.scale, { x: 1, y: 1, z: 1, duration: 1.2, ease: 'power4.inOut' }, delay);
          });
          threeTl.to(
            [ring1.position, ring2.position, ring3.position],
            { x: 0, y: 0, z: 0, duration: 1.38, ease: 'power4.inOut' },
            0.14
          );
          threeTl.to(
            [ring1.scale, ring2.scale, ring3.scale],
            { x: 1, y: 1, z: 1, duration: 1.38, ease: 'power4.inOut' },
            0.14
          );
          threeTl.to(goldArc.scale, { x: 1, y: 1, z: 1, duration: 1.05, ease: 'power3.out' }, 0.42);

          // Dolly-Zoom Cinema Crane Push-In to Symmetrical Atelier Framing
          threeTl.to(
            camState,
            {
              x: 0,
              y: 0.04,
              z: 13.0,
              lookY: 0.0,
              roll: 0,
              fov: 36,
              exposure: 1.08,
              duration: 1.56,
              ease: 'power3.inOut'
            },
            0.04
          );

          // Act 3 (1.65s): Magnetic Lock Impact — Subtle Dolly-Breath + Warm Champagne Bloom
          threeTl.to(camState, { z: 12.6, exposure: 1.22, duration: 0.2, ease: 'power2.out' }, 1.65);
          threeTl.to(camState, { z: 13.15, exposure: 1.06, duration: 0.65, ease: 'power2.inOut' }, 1.85);
          threeTl.to(auraCoreSprite.scale, { x: 11.4, y: 11.4, duration: 0.24, ease: 'power2.out' }, 1.65);
          threeTl.to(spriteMat, { opacity: 0.68, duration: 0.22, ease: 'power2.out' }, 1.65);
          threeTl.to(sweepLight, { intensity: 92, duration: 0.22, ease: 'power2.out' }, 1.65);
          threeTl.to(auraCoreSprite.scale, { x: 8.6, y: 8.6, duration: 0.72, ease: 'power2.inOut' }, 1.92);
          threeTl.to(spriteMat, { opacity: 0.34, duration: 0.72, ease: 'power2.inOut' }, 1.92);
          threeTl.to(sweepLight, { intensity: 46, duration: 0.72, ease: 'power2.inOut' }, 1.92);

          introTlRef.current?.play(0);
          if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
          autoTimerRef.current = setTimeout(() => {
            handleDismiss();
          }, INTRO_DURATION_MS + 25000);
        });
      });

      const startTime = performance.now();
      const tick = () => {
        rafId = requestAnimationFrame(tick);
        const t = (performance.now() - startTime) / 1000;

        let portalEase = 0;
        if (exitBurstRef.current.active) {
          portalEase = Math.min(1, (performance.now() - exitBurstRef.current.startTime) / 480);
        }

        const boost = 1 + portalEase * 3.8;
        roseSculpture.rotation.y = Math.sin(t * 0.72) * 0.22 + portalEase * 0.95;
        roseSculpture.rotation.x = Math.cos(t * 0.52) * 0.07;
        ring1.rotation.z = t * 0.24 * boost;
        ring2.rotation.z = -t * 0.17 * boost;
        ring3.rotation.z = t * 0.13 * boost;
        ring3.rotation.y = Math.sin(t * 0.45) * 0.16;
        goldArc.rotation.z = t * 0.32 * boost;
        bokehPoints.rotation.y = t * 0.04 * boost;
        rosePoints.rotation.y = -t * 0.028 * boost;
        if (portalEase > 0) {
          bokehPoints.scale.setScalar(1 + portalEase * 1.5);
          rosePoints.scale.setScalar(1 + portalEase * 1.3);
        }

        if (Math.abs(camera.fov - camState.fov) > 0.01) {
          camera.fov = camState.fov;
          camera.updateProjectionMatrix();
        }
        renderer.toneMappingExposure = camState.exposure;

        sweepLight.position.x = Math.sin(t * 1.05) * 8.2;
        const targetZ = camState.z - portalEase * 6.0;
        camera.position.x += (camState.x + pointer.x - camera.position.x) * 0.07;
        camera.position.y += (camState.y - pointer.y - camera.position.y) * 0.07;
        camera.position.z += (targetZ - camera.position.z) * 0.09;
        camera.lookAt(0, camState.lookY, 0);
        camera.rotation.z += camState.roll;
        renderer.render(scene, camera);
      };
      rafId = requestAnimationFrame(tick);

      return () => {
        cancelled = true;
        if (startRaf1) cancelAnimationFrame(startRaf1);
        if (startRaf2) cancelAnimationFrame(startRaf2);
        threeTl?.kill();
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        if (rafId) cancelAnimationFrame(rafId);
        petalPivots.forEach(({ pivot }) => {
          gsap.killTweensOf(pivot.position);
          gsap.killTweensOf(pivot.rotation);
          gsap.killTweensOf(pivot.scale);
        });
        [ring1, ring2, ring3, goldArc].forEach((r) => {
          gsap.killTweensOf(r.position);
          gsap.killTweensOf(r.scale);
        });
        gsap.killTweensOf([
          camState,
          hemiLight,
          keyLight,
          sweepLight,
          spriteMat,
          auraCoreSprite.scale
        ]);
        envRT?.dispose();
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        dotTex?.dispose();
        roseTex?.dispose();
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    } catch {
      firstFrameReadyRef.current = true;
      introTlRef.current?.play(0);
      if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
      autoTimerRef.current = setTimeout(() => {
        handleDismiss();
      }, INTRO_DURATION_MS + 25000);
      return undefined;
    }
  }, [isVisible]);

  // 2. 4-Act GSAP Choreography (Silk Aperture -> Atelier Lockup -> Champagne Sheen -> Boutique Parting)
  useGSAP(
    () => {
      if (!isVisible) return;

      if (prefersReducedMotion()) {
        autoTimerRef.current = setTimeout(() => {
          handleDismiss();
        }, 1200);
        return () => {
          if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
        };
      }

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      introTlRef.current = tl;

      // Act 1 (0.00s–0.70s): CinemaScope Silk Curtains Open, Peony Bokeh Focuses, God-Rays Sweep
      tl.fromTo(
        '.cinema-bar-top',
        { scaleY: 1.65 },
        { scaleY: 1, duration: 0.68, ease: 'expo.out', transformOrigin: 'top center' },
        0
      )
        .fromTo(
          '.cinema-bar-bottom',
          { scaleY: 1.65 },
          { scaleY: 1, duration: 0.68, ease: 'expo.out', transformOrigin: 'bottom center' },
          0
        )
        .fromTo(
          '.cinema-wallpaper-layer',
          { scale: 1.1, opacity: 0.35, filter: 'blur(8px)' },
          { scale: 1, opacity: 0.85, filter: 'blur(0px)', duration: 1.8, ease: 'power2.out' },
          0
        )
        .fromTo(
          '.cinema-frame-corners',
          { opacity: 0, scale: 1.03 },
          { opacity: 0.78, scale: 1, duration: 0.6, ease: 'power2.out' },
          0.16
        )
        .fromTo(
          '.cinema-anamorphic-streak',
          { scaleX: 0.04, opacity: 0 },
          { scaleX: 1, opacity: 0.9, duration: 0.64, ease: 'expo.out' },
          0.04
        )
        .fromTo(
          '.cinema-anamorphic-core',
          { scale: 0.3, opacity: 0 },
          { scale: 1.15, opacity: 0.85, duration: 0.56, ease: 'power2.out' },
          0.08
        )
        .fromTo(
          '.cinema-godrays',
          { opacity: 0.18, scale: 0.96, rotation: -5 },
          { opacity: 0.72, scale: 1.05, rotation: 5, duration: 1.6, ease: 'power2.inOut' },
          0.06
        )
        .to(
          '.cinema-anamorphic-streak',
          { opacity: 0.22, scaleX: 1.24, duration: 0.7, ease: 'power2.inOut' },
          0.74
        )
        // Act 2 (0.28s–1.65s): Editorial Silk Mask Reveal & Tracking Compression for A U R A
        .fromTo(
          '.cinema-wordmark',
          { letterSpacing: '0.60em' },
          { letterSpacing: '0.40em', duration: 1.32, ease: 'power3.inOut' },
          0.28
        );

      const letterEls = containerRef.current?.querySelectorAll('.cinema-letter') || [];
      letterEls.forEach((el, idx) => {
        tl.fromTo(
          el,
          { yPercent: 115, opacity: 0, rotateX: -28 },
          {
            yPercent: 0,
            opacity: 1,
            rotateX: 0,
            duration: 1.02,
            ease: 'power3.out'
          },
          0.32 + idx * 0.08
        );
      });

      const subChars = containerRef.current?.querySelectorAll('.cinema-sub-char') || [];
      subChars.forEach((el, idx) => {
        const isLeftHalf = idx < 6;
        const offset = isLeftHalf ? -90 + idx * 14 : 24 + (idx - 6) * 16;
        tl.fromTo(
          el,
          { x: offset, y: 10, opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: 0.88, ease: 'power3.out' },
          0.7 + Math.abs(idx - 5.5) * 0.025
        );
      });

      tl.fromTo(
        '.cinema-rule-line-left',
        { x: -120, scaleX: 0, opacity: 0 },
        { x: 0, scaleX: 1, opacity: 1, duration: 0.85, ease: 'power3.inOut' },
        0.72
      )
        .fromTo(
          '.cinema-rule-line-right',
          { x: 120, scaleX: 0, opacity: 0 },
          { x: 0, scaleX: 1, opacity: 1, duration: 0.85, ease: 'power3.inOut' },
          0.72
        )
        // Act 3 (1.65s–2.90s): Precision Jeweler's Lock — Flash Bloom, Dual Ripple Halos, Gold Sheen Sweep
        .to(
          '.cinema-anamorphic-streak',
          { scaleX: 1.12, opacity: 0.72, duration: 0.18, ease: 'power2.out' },
          1.65
        )
        .to(
          '.cinema-anamorphic-streak',
          { opacity: 0.14, duration: 0.65, ease: 'power2.inOut' },
          1.92
        )
        .fromTo(
          '.cinema-flash-bloom',
          { opacity: 0, scale: 0.82 },
          { opacity: 0.42, scale: 1.04, duration: 0.16, ease: 'power2.out' },
          1.65
        )
        .to(
          '.cinema-flash-bloom',
          { opacity: 0, scale: 1.24, duration: 0.52, ease: 'power2.out' },
          1.82
        )
        .fromTo(
          '.cinema-shockwave',
          { scale: 0.14, opacity: 0.9 },
          { scale: 2.8, opacity: 0, duration: 0.82, ease: 'expo.out' },
          1.65
        )
        .fromTo(
          '.cinema-shockwave-outer',
          { scale: 0.18, opacity: 0.72 },
          { scale: 3.4, opacity: 0, duration: 0.9, ease: 'expo.out' },
          1.73
        )
        .fromTo(
          '.cinema-lock-beam',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.3, ease: 'power2.out' },
          1.66
        )
        .to(
          '.cinema-lock-beam',
          { scaleX: 0.56, opacity: 0.65, duration: 0.65, ease: 'power2.inOut' },
          2.05
        )
        .fromTo(
          '.cinema-lockup',
          { scale: 1.028 },
          { scale: 1, duration: 0.34, ease: 'power2.out' },
          1.66
        )
        .fromTo(
          '.cinema-sheen-sweep',
          { xPercent: -120, opacity: 0 },
          { xPercent: 18, opacity: 0.95, duration: 0.28, ease: 'power2.in' },
          1.66
        )
        .to(
          '.cinema-sheen-sweep',
          { xPercent: 145, opacity: 0, duration: 0.36, ease: 'power2.out' },
          1.94
        )
        .to(
          '.cinema-godrays',
          { opacity: 0.24, duration: 0.78, ease: 'power2.inOut' },
          2.05
        )
        .fromTo(
          '.cinema-pillar-sep',
          { opacity: 0 },
          { opacity: 1, duration: 0.36, stagger: 0.06, ease: 'power2.out' },
          2.14
        )
        .fromTo(
          '.cinema-pillar',
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: 'power2.out' },
          2.08
        )
        .fromTo(
          '.cinema-progress-fill',
          { scaleX: 0 },
          { scaleX: 1, duration: INTRO_DURATION_MS / 1000, ease: 'none' },
          0
        )
        // Act 4 (2.90s–3.90s): Trigger Seamless Silk Curtain Parting into the Live Storefront
        .call(() => handleDismiss(), [], 2.95);

      if (firstFrameReadyRef.current) {
        tl.play(0);
      }

      return () => {
        introTlRef.current = null;
        if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
      };
    },
    { scope: containerRef, dependencies: [isVisible] }
  );

  if (!isVisible) return null;

  const auraLetters = ['A', 'U', 'R', 'A'];

  return (
    <div
      ref={containerRef}
      onClick={handleDismiss}
      role="dialog"
      aria-label="Giới thiệu thương hiệu Aura Beauty Mall"
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: '#F5EFE6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'pointer'
      }}
    >
      {/* Layer 0: Warm Cashmere Silk Atelier Backdrop + Storefront Peony Bokeh + Sunlit Champagne God-Rays */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 82% 72% at 50% 44%, #FCFAF6 0%, #F5EFE6 54%, #EDE5D8 100%)'
        }}
      >
        <img
          src="/backgrounds/aura-floral-bokeh-wallpaper.jpg"
          alt=""
          className="cinema-wallpaper-layer"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.85,
            willChange: 'transform, opacity, filter'
          }}
        />
        {/* Radial Cashmere Feathering Mask matching GlobalWallpaper.jsx 1:1 */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 920px 74% at 50% 44%, rgba(252, 250, 246, 0.90) 0%, rgba(245, 239, 230, 0.74) 48%, rgba(245, 239, 230, 0.24) 82%, rgba(245, 239, 230, 0.08) 100%)'
          }}
        />
        {/* Diagonal Champagne Gold & Soft Peony Sunbeams */}
        <div
          className="cinema-godrays"
          style={{
            position: 'absolute',
            inset: '-15%',
            background:
              'conic-gradient(from 215deg at 50% 38%, transparent 0deg, rgba(197,160,89,0.18) 22deg, transparent 48deg, rgba(184,74,98,0.08) 78deg, transparent 110deg, rgba(197,160,89,0.13) 152deg, transparent 192deg)',
            willChange: 'transform, opacity'
          }}
        />
      </div>

      {/* Layer 1: Live WebGL 3D Extruded Burgundy/Rose Aura Rose & Champagne Bokeh Motes */}
      <div
        ref={threeHostRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}
      />

      {/* Layer 2: Subtle 18K Champagne Gold CinemaScope Corner Viewfinder Brackets */}
      <div
        className="cinema-frame-corners"
        aria-hidden="true"
        style={{
          position: 'absolute',
          top: 'clamp(36px, 5.8vh, 54px)',
          bottom: 'clamp(60px, 9.5vh, 84px)',
          left: '24px',
          right: '24px',
          zIndex: 3,
          pointerEvents: 'none',
          opacity: 0,
          willChange: 'transform, opacity'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '22px',
            height: '22px',
            borderTop: '1px solid rgba(197, 160, 89, 0.68)',
            borderLeft: '1px solid rgba(197, 160, 89, 0.68)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '22px',
            height: '22px',
            borderTop: '1px solid rgba(197, 160, 89, 0.68)',
            borderRight: '1px solid rgba(197, 160, 89, 0.68)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '22px',
            height: '22px',
            borderBottom: '1px solid rgba(197, 160, 89, 0.68)',
            borderLeft: '1px solid rgba(197, 160, 89, 0.68)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: '22px',
            height: '22px',
            borderBottom: '1px solid rgba(197, 160, 89, 0.68)',
            borderRight: '1px solid rgba(197, 160, 89, 0.68)'
          }}
        />
      </div>

      {/* Layer 3: Sunlit Champagne Flare + Exposure Bloom + Dual Concentric Ripple Halos */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 4,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none'
        }}
      >
        <div
          className="cinema-flash-bloom"
          style={{
            position: 'absolute',
            top: '42%',
            width: '540px',
            height: '540px',
            marginTop: '-270px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,252,244,0.92) 0%, rgba(197,160,89,0.28) 38%, transparent 70%)',
            opacity: 0,
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-anamorphic-streak"
          style={{
            width: '92vw',
            height: '1.5px',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(197,160,89,0.38) 18%, rgba(255,252,244,0.95) 50%, rgba(197,160,89,0.38) 82%, transparent 100%)',
            boxShadow: '0 0 22px 2px rgba(197, 160, 89, 0.36)',
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-anamorphic-core"
          style={{
            position: 'absolute',
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,252,244,0.9) 0%, rgba(197,160,89,0.28) 40%, transparent 72%)',
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-shockwave"
          style={{
            position: 'absolute',
            top: '42%',
            width: '180px',
            height: '180px',
            marginTop: '-90px',
            borderRadius: '50%',
            border: '1.5px solid rgba(197, 160, 89, 0.85)',
            boxShadow: '0 0 24px rgba(197, 160, 89, 0.35)',
            opacity: 0,
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-shockwave-outer"
          style={{
            position: 'absolute',
            top: '42%',
            width: '210px',
            height: '210px',
            marginTop: '-105px',
            borderRadius: '50%',
            border: '1px solid rgba(184, 74, 98, 0.55)',
            boxShadow: '0 0 18px rgba(184, 74, 98, 0.22)',
            opacity: 0,
            willChange: 'transform, opacity'
          }}
        />
      </div>

      {/* CinemaScope 2.39:1 Upper Warm Silk Letterbox Curtain */}
      <div
        className="cinema-bar-top"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 'clamp(24px, 4.2vh, 40px)',
          background: 'linear-gradient(180deg, #EDE5D8 0%, #F8F4ED 100%)',
          borderBottom: '1px solid rgba(197, 160, 89, 0.45)',
          zIndex: 10,
          pointerEvents: 'none'
        }}
      />

      {/* Coupled Lower Brand Signature & Minimalist Maison Credits */}
      <div
        className="cinema-lockup"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 'clamp(60px, 10vh, 94px)',
          zIndex: 6,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          pointerEvents: 'none',
          padding: '0 20px'
        }}
      >
        <div
          className="cinema-lock-beam"
          style={{
            width: 'min(340px, 68vw)',
            height: '1.5px',
            marginBottom: '12px',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(197,160,89,0.58) 25%, #B84A62 50%, rgba(197,160,89,0.58) 75%, transparent 100%)',
            boxShadow: '0 0 12px 1px rgba(197, 160, 89, 0.28)'
          }}
        />

        {/* Editorial Silk Mask Wordmark A U R A + Specular Gold Sheen Sweep */}
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            className="cinema-wordmark"
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '4px 12px',
              overflow: 'hidden',
              letterSpacing: '0.40em',
              perspective: '1100px',
              transformStyle: 'preserve-3d'
            }}
          >
            {auraLetters.map((char, idx) => (
              <span
                key={idx}
                className="cinema-letter"
                style={{
                  position: 'relative',
                  display: 'inline-block',
                  fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                  fontSize: 'clamp(2.2rem, 4.6vw, 3.5rem)',
                  fontWeight: 700,
                  lineHeight: 1.04,
                  background: 'linear-gradient(180deg, #1C1815 0%, #3D352F 64%, #7C2235 100%)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  filter: 'drop-shadow(0 2px 10px rgba(197, 160, 89, 0.24))',
                  willChange: 'transform, opacity'
                }}
              >
                {char}
              </span>
            ))}
          </div>
          <div
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '-6px -24px',
              overflow: 'hidden',
              pointerEvents: 'none',
              zIndex: 3
            }}
          >
            <div
              className="cinema-sheen-sweep"
              style={{
                width: '42%',
                height: '140%',
                marginTop: '-10%',
                transform: 'skewX(-24deg)',
                background:
                  'linear-gradient(90deg, transparent 0%, rgba(255,250,234,0.92) 45%, rgba(197,160,89,0.55) 55%, transparent 100%)',
                opacity: 0,
                willChange: 'transform, opacity'
              }}
            />
          </div>
        </div>

        {/* Flanking Champagne Gold Hairlines + Split-Flying BEAUTY MALL */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            marginTop: '8px'
          }}
        >
          <span
            className="cinema-rule-line-left"
            style={{
              width: '44px',
              height: '1px',
              transformOrigin: 'right center',
              background: 'linear-gradient(90deg, transparent, #C5A059)'
            }}
          />
          <span
            className="cinema-subtitle"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              fontSize: '12px',
              fontWeight: 700,
              letterSpacing: '0.42em',
              textTransform: 'uppercase'
            }}
          >
            {['B', 'E', 'A', 'U', 'T', 'Y', '\u00A0', 'M', 'A', 'L', 'L'].map((ch, idx) => (
              <span
                key={idx}
                className="cinema-sub-char"
                style={{
                  display: 'inline-block',
                  color: '#7C2235',
                  willChange: 'transform, opacity'
                }}
              >
                {ch}
              </span>
            ))}
          </span>
          <span
            className="cinema-rule-line-right"
            style={{
              width: '44px',
              height: '1px',
              transformOrigin: 'left center',
              background: 'linear-gradient(270deg, transparent, #C5A059)'
            }}
          />
        </div>

        {/* Single-Line Boutique Signature Strip */}
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px 16px',
            marginTop: '14px',
            fontSize: '10px',
            fontWeight: 600,
            letterSpacing: '0.24em',
            textTransform: 'uppercase',
            color: '#6E645B'
          }}
        >
          {CINEMA_TRUST_ITEMS.map((item, idx) => (
            <React.Fragment key={item}>
              {idx > 0 && (
                <span aria-hidden="true" className="cinema-pillar-sep" style={{ color: '#C5A059', letterSpacing: 0 }}>
                  ✦
                </span>
              )}
              <span className="cinema-pillar">{item}</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* CinemaScope 2.39:1 Lower Warm Silk Letterbox Curtain */}
      <div
        className="cinema-bar-bottom"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 'clamp(48px, 7.8vh, 70px)',
          background: 'linear-gradient(0deg, #EDE5D8 0%, #F8F4ED 100%)',
          borderTop: '1px solid rgba(197, 160, 89, 0.45)',
          zIndex: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 24px',
          overflow: 'hidden'
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '7px'
          }}
        >
          <div
            style={{
              position: 'relative',
              zIndex: 2,
              width: 'min(260px, 60vw)',
              height: '2px',
              backgroundColor: 'rgba(197, 160, 89, 0.24)',
              borderRadius: '9999px',
              overflow: 'hidden'
            }}
          >
            <div
              className="cinema-progress-fill"
              style={{
                width: '100%',
                height: '100%',
                transformOrigin: 'left center',
                background: 'linear-gradient(90deg, #C5A059, #B84A62, #7C2235)'
              }}
            />
          </div>
          <span
            className="cinema-hint-text"
            style={{
              position: 'relative',
              zIndex: 2,
              fontSize: '9.5px',
              letterSpacing: '0.24em',
              color: '#6E645B',
              textTransform: 'uppercase',
              fontWeight: 600
            }}
          >
            Nhấn bất kỳ điểm nào để bước vào Boutique
          </span>
        </div>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          aria-label="Bỏ qua intro"
          style={{
            position: 'absolute',
            right: '20px',
            zIndex: 3,
            padding: '5px 12px',
            borderRadius: '9999px',
            backgroundColor: 'rgba(252, 250, 246, 0.88)',
            border: '1px solid rgba(197, 160, 89, 0.45)',
            color: '#3D352F',
            fontSize: '10.5px',
            fontWeight: 700,
            letterSpacing: '0.12em',
            textTransform: 'uppercase',
            cursor: 'pointer'
          }}
        >
          Bỏ qua →
        </button>
      </div>
    </div>
  );
}
