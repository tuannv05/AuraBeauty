// frontend/src/components/ui/AuraIntroOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsapStudio';
import { OUTER_PETALS, MID_PETALS, CORE_BUD } from './AuraBrandLogo2D';

/**
 * AuraIntroOverlay — "L'Aube d'Or" Parisian Maison Cinema Title Film (4.1s Director's Cut, 60 FPS)
 *
 * - Act 1 (0.0s–1.56s Noir Chiaroscuro): CinemaScope aperture opens over deep plum-noir velvet,
 *   warm golden god-rays, and dolly-zoom camera push-in as sculpted 3D ruby-enamel & 18K-gold Aura Rose
 *   petals, triple orbital rings, and tracking-compressed gold foil A U R A letters sweep into alignment.
 * - Act 2 (1.56s–1.90s Magnetic Lock Impact): Micro dolly-breath exposure bloom, dual concentric shockwave
 *   halos, diagonal gold-foil sheen sweep, and burnished hairline lock.
 * - Act 3 (1.90s–2.75s Radial Golden Dawn): Dawn veil blooms radially outward from the rose into Cashmere Silk
 *   (#F5EFE6) & Peony Bokeh wallpaper, transitioning AURA into Espresso-Plum Ink & unveiling the trust strip.
 * - Act 4 (2.75s–4.10s Curtain Parting): CinemaScope 2.39:1 Silk bars retract into the Boutique.
 */

const INTRO_DURATION_MS = 4100;
const INTRO_STORAGE_KEY = 'aura_cinema_intro_v15';

const CINEMA_TRUST_ITEMS = ['Chính Hãng 100%', 'Giao Hỏa Tốc 2H', 'Tư Vấn Da Chuyên Sâu'];

const LETTER_FLIGHT_ORIGINS = [
  { x: -260, y: -90, z: 220, rotateY: -50, rotateZ: -14, scale: 1.65 },
  { x: -75, y: -150, z: 260, rotateX: 42, rotateY: -18, rotateZ: -6, scale: 1.7 },
  { x: 75, y: 150, z: 260, rotateX: -42, rotateY: 18, rotateZ: 6, scale: 1.7 },
  { x: 260, y: 90, z: 220, rotateY: 50, rotateZ: 14, scale: 1.65 }
];

function buildCinemaEnvironment(renderer) {
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();

  const envScene = new THREE.Scene();
  envScene.background = new THREE.Color(0x160b10);

  const overheadSpot = new THREE.Mesh(
    new THREE.PlaneGeometry(14, 4),
    new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide })
  );
  overheadSpot.position.set(0, 8.5, 3);
  overheadSpot.lookAt(0, 0, 0);
  envScene.add(overheadSpot);

  const leftGoldStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 14),
    new THREE.MeshBasicMaterial({ color: 0xffdfa0, side: THREE.DoubleSide })
  );
  leftGoldStrip.position.set(-7.5, 1.5, 3.5);
  leftGoldStrip.lookAt(0, 0, 0);
  envScene.add(leftGoldStrip);

  const rightRoseStrip = new THREE.Mesh(
    new THREE.PlaneGeometry(5, 14),
    new THREE.MeshBasicMaterial({ color: 0xf7b8cc, side: THREE.DoubleSide })
  );
  rightRoseStrip.position.set(7.5, 1.0, 2.5);
  rightRoseStrip.lookAt(0, 0, 0);
  envScene.add(rightRoseStrip);

  const backRimCard = new THREE.Mesh(
    new THREE.PlaneGeometry(16, 5),
    new THREE.MeshBasicMaterial({ color: 0xfff6e0, side: THREE.DoubleSide })
  );
  backRimCard.position.set(0, 3, -8);
  backRimCard.lookAt(0, 0, 0);
  envScene.add(backRimCard);

  const leftNegFill = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 14),
    new THREE.MeshBasicMaterial({ color: 0x0c0508, side: THREE.DoubleSide })
  );
  leftNegFill.position.set(-8.5, -1, -3);
  leftNegFill.lookAt(0, 0, 0);
  envScene.add(leftNegFill);

  const rightNegFill = new THREE.Mesh(
    new THREE.PlaneGeometry(4, 14),
    new THREE.MeshBasicMaterial({ color: 0x0c0508, side: THREE.DoubleSide })
  );
  rightNegFill.position.set(8.5, -1, -3);
  rightNegFill.lookAt(0, 0, 0);
  envScene.add(rightNegFill);

  const envRT = pmrem.fromScene(envScene, 0.035);
  [overheadSpot, leftGoldStrip, rightRoseStrip, backRimCard, leftNegFill, rightNegFill].forEach((m) => {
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

  // Act 4: CinemaScope Silk Curtain Parting & Portal Dolly Exit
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
          scale: 1.04,
          opacity: 0,
          duration: 0.28,
          ease: 'power3.in'
        },
        0
      )
      .to(
        root.querySelector('.cinema-bar-top'),
        {
          yPercent: -102,
          duration: 0.42,
          ease: 'expo.inOut'
        },
        0.02
      )
      .to(
        root.querySelector('.cinema-bar-bottom'),
        {
          yPercent: 102,
          duration: 0.42,
          ease: 'expo.inOut'
        },
        0.02
      )
      .to(
        root,
        {
          opacity: 0,
          duration: 0.36,
          ease: 'power2.inOut'
        },
        0.12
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

  // 1. Live Sculpted Cinema Stage (Noir-to-Dawn Physical Rose + Dual Astrolabe Rings + Crane Push-In + 150 Bokeh Motes)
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

    try {
      const w = window.innerWidth;
      const h = window.innerHeight;

      const scene = new THREE.Scene();

      const camera = new THREE.PerspectiveCamera(50, w / h, 0.25, 60);
      camera.position.set(-3.0, -1.1, 19.2);

      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
      renderer.setClearColor(0x000000, 0);
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.06;
      host.appendChild(renderer.domElement);

      envRT = buildCinemaEnvironment(renderer);
      scene.environment = envRT.texture;

      const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.8);
      keyLight.position.set(5, 8.5, 9);
      scene.add(keyLight);

      const hemiLight = new THREE.HemisphereLight(0xfff4e6, 0x3a1826, 0.55);
      scene.add(hemiLight);

      const sweepLight = new THREE.SpotLight(0xffe09c, 58, 36, Math.PI / 5, 0.6);
      sweepLight.position.set(-7.5, 2.8, 6.5);
      scene.add(sweepLight);

      const rimLight = new THREE.DirectionalLight(0xffdfea, 3.4);
      rimLight.position.set(0, 7, -8.5);
      scene.add(rimLight);

      // Center Haute-Joaillerie 3D Extruded Aura Rose Logo + Dual Rings + Partial Golden Arc
      const emblemGroup = new THREE.Group();
      emblemGroup.position.set(0, 0.72, 0);
      emblemGroup.scale.set(0.84, 0.84, 0.84);
      scene.add(emblemGroup);

      const outerEnamelMat = new THREE.MeshPhysicalMaterial({
        color: 0x991f4b,
        emissive: 0x3b071a,
        emissiveIntensity: 0.32,
        metalness: 0.3,
        roughness: 0.14,
        clearcoat: 1.0,
        clearcoatRoughness: 0.06,
        envMapIntensity: 2.1,
        side: THREE.DoubleSide
      });
      const coreEnamelMat = new THREE.MeshPhysicalMaterial({
        color: 0xc23564,
        emissive: 0x4d0d22,
        emissiveIntensity: 0.38,
        metalness: 0.34,
        roughness: 0.12,
        clearcoat: 1.0,
        clearcoatRoughness: 0.05,
        envMapIntensity: 2.25,
        side: THREE.DoubleSide
      });
      const gold18K = new THREE.MeshPhysicalMaterial({
        color: 0xe6c373,
        emissive: 0x261905,
        emissiveIntensity: 0.16,
        metalness: 0.96,
        roughness: 0.14,
        clearcoat: 0.5,
        envMapIntensity: 2.4,
        side: THREE.DoubleSide
      });
      const roseGold = new THREE.MeshPhysicalMaterial({
        color: 0xdca0b2,
        emissive: 0x240b14,
        emissiveIntensity: 0.14,
        metalness: 0.9,
        roughness: 0.18,
        envMapIntensity: 2.0,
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
        const spread = isCore ? 0 : isMid ? 260 : 410;
        const zOffset = isCore ? 400 : isMid ? 310 : 230;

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
            isCore ? 1.15 : idx % 2 === 0 ? 1.35 : -1.25,
            isCore ? -1.0 : Math.sin(angle) * 1.5,
            isCore ? 1.1 : idx % 2 === 0 ? -1.05 : 1.15
          );
          pivot.scale.set(0.4, 0.4, 0.4);

          const mesh = new THREE.Mesh(geo, [faceMat, gold18K]);
          pivot.add(mesh);
          roseSculpture.add(pivot);
          petalPivots.push({
            pivot,
            delay: isCore ? 0.06 : isMid ? 0.15 + (idx - 3) * 0.05 : 0.24 + idx * 0.05
          });
        });
      });

      // Sculpted Orbital Halo Rings + Horlogerie Filigree Ring + Partial Golden Arc
      const ringGeo1 = new THREE.TorusGeometry(2.68, 0.032, 16, 112);
      const ring1 = new THREE.Mesh(ringGeo1, gold18K);
      ring1.rotation.set(0.46, 0.3, 0);
      ring1.position.set(-10.5, 0, 0);
      ring1.scale.set(1.75, 1.75, 1.75);

      const ringGeo2 = new THREE.TorusGeometry(3.12, 0.02, 16, 112);
      const ring2 = new THREE.Mesh(ringGeo2, roseGold);
      ring2.rotation.set(-0.52, -0.26, 0.38);
      ring2.position.set(10.5, 0, 0);
      ring2.scale.set(1.75, 1.75, 1.75);

      const ringGeo3 = new THREE.TorusGeometry(3.54, 0.012, 12, 112);
      const ring3 = new THREE.Mesh(ringGeo3, gold18K);
      ring3.rotation.set(0.85, 0.45, -0.3);
      ring3.position.set(0, 7.5, -2);
      ring3.scale.set(1.85, 1.85, 1.85);

      const arcGeo = new THREE.TorusGeometry(2.35, 0.014, 12, 72, Math.PI * 1.15);
      const goldArc = new THREE.Mesh(arcGeo, gold18K);
      goldArc.rotation.set(0.28, -0.35, 0.5);
      goldArc.scale.set(0.01, 0.01, 0.01);

      emblemGroup.add(ring1, ring2, ring3, goldArc);
      geos.push(ringGeo1, ringGeo2, ringGeo3, arcGeo);

      // Champagne-Gold Volumetric Halo Sprite + 150 Foreground Bokeh + 90 Far-Depth Golden Stardust
      const texCanvas = document.createElement('canvas');
      texCanvas.width = 64;
      texCanvas.height = 64;
      const tCtx = texCanvas.getContext('2d');
      const grad = tCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 240, 200, 0.95)');
      grad.addColorStop(0.35, 'rgba(225, 185, 105, 0.55)');
      grad.addColorStop(1, 'rgba(197, 160, 89, 0)');
      tCtx.fillStyle = grad;
      tCtx.fillRect(0, 0, 64, 64);
      dotTex = new THREE.CanvasTexture(texCanvas);

      const spriteMat = new THREE.SpriteMaterial({
        map: dotTex,
        color: 0xffebc2,
        opacity: 0.52,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const auraCoreSprite = new THREE.Sprite(spriteMat);
      auraCoreSprite.position.set(0, 0.72, -1.8);
      auraCoreSprite.scale.set(8.6, 8.6, 1);
      scene.add(auraCoreSprite);
      mats.push(spriteMat);

      const count = 150;
      const pos = new Float32Array(count * 3);
      for (let i = 0; i < count; i++) {
        pos[i * 3] = (Math.random() - 0.5) * 20;
        pos[i * 3 + 1] = Math.random() * 9.5 - 2.6;
        pos[i * 3 + 2] = (Math.random() - 0.5) * 16 - 1.5;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      const pMat = new THREE.PointsMaterial({
        size: 0.3,
        map: dotTex,
        color: 0xe6c373,
        transparent: true,
        opacity: 0.68,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const bokehPoints = new THREE.Points(pGeo, pMat);
      scene.add(bokehPoints);
      geos.push(pGeo);
      mats.push(pMat);

      const starCount = 90;
      const starPos = new Float32Array(starCount * 3);
      for (let i = 0; i < starCount; i++) {
        starPos[i * 3] = (Math.random() - 0.5) * 28;
        starPos[i * 3 + 1] = Math.random() * 13 - 4.0;
        starPos[i * 3 + 2] = -6 - Math.random() * 14;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
      const starMat = new THREE.PointsMaterial({
        size: 0.14,
        map: dotTex,
        color: 0xfff3d4,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        blending: THREE.NormalBlending
      });
      const starPoints = new THREE.Points(starGeo, starMat);
      scene.add(starPoints);
      geos.push(starGeo);
      mats.push(starMat);

      const camState = { x: -3.0, y: -1.1, z: 19.2, lookY: -0.08, roll: -0.072, fov: 50, exposure: 1.06 };

      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 0.85;
        pointer.y = (e.clientY / window.innerHeight - 0.5) * 0.45;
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

      // Warm up & render Frame 0 synchronously, wait 2 rAF frames so GPU upload & textures settle before synchronized launch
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

          // Act 1 (0.0s–1.56s): Spiral Petal Assembly & Triple Orbital Ring Lock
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

          // Dolly-Zoom Cinema Crane Push-In to Symmetrical Lock Framing
          threeTl.to(
            camState,
            {
              x: 0,
              y: 0.05,
              z: 13.4,
              lookY: 0.0,
              roll: 0,
              fov: 38,
              exposure: 1.16,
              duration: 1.56,
              ease: 'power3.inOut'
            },
            0.02
          );

          // Act 2 (1.56s): Magnetic Lock Impact — Micro Dolly-Breath + Exposure Bloom
          threeTl.to(camState, { z: 12.9, exposure: 1.44, duration: 0.18, ease: 'power2.out' }, 1.56);
          threeTl.to(camState, { z: 13.5, exposure: 1.18, duration: 0.55, ease: 'power2.inOut' }, 1.74);
          threeTl.to(auraCoreSprite.scale, { x: 13.2, y: 13.2, duration: 0.22, ease: 'power2.out' }, 1.56);
          threeTl.to(spriteMat, { opacity: 0.94, duration: 0.2, ease: 'power2.out' }, 1.56);
          threeTl.to(sweepLight, { intensity: 120, duration: 0.2, ease: 'power2.out' }, 1.56);

          // Act 3 (1.90s): Golden Dawn Bloom Lighting Transition
          threeTl.to(hemiLight, { intensity: 1.6, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(keyLight, { intensity: 3.05, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(sweepLight, { intensity: 46, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(outerEnamelMat, { emissiveIntensity: 0.16, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(coreEnamelMat, { emissiveIntensity: 0.2, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(spriteMat, { opacity: 0.3, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(auraCoreSprite.scale, { x: 8.8, y: 8.8, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(pMat, { opacity: 0.42, duration: 0.82, ease: 'power2.inOut' }, 1.9);
          threeTl.to(starMat, { opacity: 0.28, duration: 0.82, ease: 'power2.inOut' }, 1.9);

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
          portalEase = Math.min(1, (performance.now() - exitBurstRef.current.startTime) / 420);
        }

        const boost = 1 + portalEase * 4.2;
        roseSculpture.rotation.y = Math.sin(t * 0.72) * 0.24 + portalEase * 1.15;
        roseSculpture.rotation.x = Math.cos(t * 0.52) * 0.08;
        ring1.rotation.z = t * 0.24 * boost;
        ring2.rotation.z = -t * 0.17 * boost;
        ring3.rotation.z = t * 0.13 * boost;
        ring3.rotation.y = Math.sin(t * 0.45) * 0.18;
        goldArc.rotation.z = t * 0.34 * boost;
        bokehPoints.rotation.y = t * 0.045 * boost;
        starPoints.rotation.y = -t * 0.03 * boost;
        if (portalEase > 0) {
          bokehPoints.scale.setScalar(1 + portalEase * 1.7);
          starPoints.scale.setScalar(1 + portalEase * 1.4);
        }

        if (Math.abs(camera.fov - camState.fov) > 0.01) {
          camera.fov = camState.fov;
          camera.updateProjectionMatrix();
        }
        renderer.toneMappingExposure = camState.exposure;

        sweepLight.position.x = Math.sin(t * 1.05) * 8.2;
        const targetZ = camState.z - portalEase * 6.5;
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
          outerEnamelMat,
          coreEnamelMat,
          spriteMat,
          auraCoreSprite.scale,
          pMat,
          starMat
        ]);
        envRT?.dispose();
        geos.forEach((g) => g.dispose());
        mats.forEach((m) => m.dispose());
        dotTex?.dispose();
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

  // 2. 4-Act GSAP Choreography (Aperture Flair -> Optical Impact -> Radial Golden Dawn -> Curtain Parting)
  useGSAP(
    () => {
      if (!isVisible) return;

      if (prefersReducedMotion()) {
        autoTimerRef.current = setTimeout(() => {
          handleDismiss();
        }, 1400);
        return () => {
          if (autoTimerRef.current) clearTimeout(autoTimerRef.current);
        };
      }

      const tl = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } });
      introTlRef.current = tl;

      // CinemaScope Aperture Opening + Frame Corner Guides
      tl.fromTo(
        '.cinema-bar-top',
        { scaleY: 1.55 },
        { scaleY: 1, duration: 0.56, ease: 'power3.out', transformOrigin: 'top center' },
        0
      )
        .fromTo(
          '.cinema-bar-bottom',
          { scaleY: 1.55 },
          { scaleY: 1, duration: 0.56, ease: 'power3.out', transformOrigin: 'bottom center' },
          0
        )
        .fromTo(
          '.cinema-frame-corners',
          { opacity: 0 },
          { opacity: 0.72, duration: 0.54, ease: 'power2.out' },
          0.18
        )
        // Act 1 (0.0s–1.56s): Anamorphic flare + volumetric light shafts + flying gold foil letters
        .fromTo(
          '.cinema-anamorphic-streak',
          { scaleX: 0.04, opacity: 0 },
          { scaleX: 1, opacity: 0.95, duration: 0.58, ease: 'expo.out' },
          0.02
        )
        .fromTo(
          '.cinema-anamorphic-core',
          { scale: 0.25, opacity: 0 },
          { scale: 1.2, opacity: 1, duration: 0.5, ease: 'power2.out' },
          0.05
        )
        .fromTo(
          '.cinema-godrays',
          { opacity: 0.15, scale: 0.96, rotation: -4 },
          { opacity: 0.65, scale: 1.06, rotation: 6, duration: 1.4, ease: 'power2.inOut' },
          0.06
        )
        .to(
          '.cinema-anamorphic-streak',
          { opacity: 0.24, scaleX: 1.32, duration: 0.65, ease: 'power2.inOut' },
          0.72
        )
        .fromTo(
          '.cinema-wordmark',
          { letterSpacing: '0.66em' },
          { letterSpacing: '0.44em', duration: 1.28, ease: 'power3.inOut' },
          0.26
        );

      const letterEls = containerRef.current?.querySelectorAll('.cinema-letter') || [];
      letterEls.forEach((el, idx) => {
        const origin = LETTER_FLIGHT_ORIGINS[idx] || LETTER_FLIGHT_ORIGINS[0];
        tl.fromTo(
          el,
          { ...origin, opacity: 0 },
          {
            x: 0,
            y: 0,
            z: 0,
            rotateX: 0,
            rotateY: 0,
            rotateZ: 0,
            scale: 1,
            opacity: 1,
            duration: 1.15,
            ease: 'power3.inOut'
          },
          0.26 + idx * 0.08
        );
      });

      const subChars = containerRef.current?.querySelectorAll('.cinema-sub-char') || [];
      subChars.forEach((el, idx) => {
        const isLeftHalf = idx < 6;
        const offset = isLeftHalf ? -135 + idx * 20 : 35 + (idx - 6) * 24;
        tl.fromTo(
          el,
          { x: offset, y: 12, opacity: 0 },
          { x: 0, y: 0, opacity: 1, duration: 0.95, ease: 'power3.inOut' },
          0.58 + Math.abs(idx - 5.5) * 0.028
        );
      });

      tl.fromTo(
        '.cinema-rule-line-left',
        { x: -160, scaleX: 0, opacity: 0 },
        { x: 0, scaleX: 1, opacity: 1, duration: 0.92, ease: 'power3.inOut' },
        0.58
      )
        .fromTo(
          '.cinema-rule-line-right',
          { x: 160, scaleX: 0, opacity: 0 },
          { x: 0, scaleX: 1, opacity: 1, duration: 0.92, ease: 'power3.inOut' },
          0.58
        )
        // Act 2 (1.56s): Magnetic Lock Impact — Flash Bloom + Dual Concentric Shockwaves + Gold Sheen Sweep
        .to(
          '.cinema-anamorphic-streak',
          { scaleX: 1.18, opacity: 0.96, duration: 0.18, ease: 'power2.out' },
          1.56
        )
        .fromTo(
          '.cinema-flash-bloom',
          { opacity: 0, scale: 0.82 },
          { opacity: 0.46, scale: 1.06, duration: 0.14, ease: 'power2.out' },
          1.56
        )
        .to(
          '.cinema-flash-bloom',
          { opacity: 0, scale: 1.24, duration: 0.48, ease: 'power2.out' },
          1.7
        )
        .fromTo(
          '.cinema-shockwave',
          { scale: 0.14, opacity: 0.95 },
          { scale: 2.9, opacity: 0, duration: 0.78, ease: 'expo.out' },
          1.56
        )
        .fromTo(
          '.cinema-shockwave-outer',
          { scale: 0.18, opacity: 0.75 },
          { scale: 3.5, opacity: 0, duration: 0.86, ease: 'expo.out' },
          1.64
        )
        .fromTo(
          '.cinema-lock-beam',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.28, ease: 'power2.out' },
          1.58
        )
        .fromTo(
          '.cinema-lockup',
          { scale: 1.036 },
          { scale: 1, duration: 0.3, ease: 'power2.out' },
          1.58
        )
        .fromTo(
          '.cinema-sheen-sweep',
          { xPercent: -120, opacity: 0 },
          { xPercent: 18, opacity: 0.95, duration: 0.26, ease: 'power2.in' },
          1.58
        )
        .to(
          '.cinema-sheen-sweep',
          { xPercent: 145, opacity: 0, duration: 0.32, ease: 'power2.out' },
          1.84
        )
        // Act 3 (1.90s): Radial Golden Dawn Sunrise -> Cashmere Silk Wallpaper & Ink Cross-Fade
        .fromTo(
          '.cinema-dawn-veil',
          { clipPath: 'circle(0% at 50% 42%)', opacity: 0 },
          { clipPath: 'circle(130% at 50% 42%)', opacity: 1, duration: 0.82, ease: 'power3.inOut' },
          1.9
        )
        .to(
          '.cinema-bar-dawn',
          { opacity: 1, duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-godrays',
          { opacity: 0, duration: 0.72, ease: 'power2.inOut' },
          1.9
        )
        .to(
          ['.cinema-anamorphic-streak', '.cinema-anamorphic-core'],
          { opacity: 0.1, duration: 0.72, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-frame-corners',
          { opacity: 0.24, duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-lock-beam',
          { scaleX: 0.44, opacity: 0.38, duration: 0.58, ease: 'power2.inOut' },
          1.95
        )
        .to(
          '.cinema-letter-gold',
          { opacity: 0, duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-letter-ink',
          { opacity: 1, duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-sub-char',
          { color: '#A82E58', duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .to(
          '.cinema-hint-text',
          { color: '#6E645B', duration: 0.78, ease: 'power2.inOut' },
          1.9
        )
        .fromTo(
          '.cinema-pillar-sep',
          { opacity: 0 },
          { opacity: 1, duration: 0.36, stagger: 0.06, ease: 'power2.out' },
          2.18
        )
        .fromTo(
          '.cinema-pillar',
          { y: 8, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.42, stagger: 0.06, ease: 'power2.out' },
          2.12
        )
        .fromTo(
          '.cinema-progress-fill',
          { scaleX: 0 },
          { scaleX: 1, duration: INTRO_DURATION_MS / 1000, ease: 'none' },
          0
        )
        .call(() => handleDismiss(), [], INTRO_DURATION_MS / 1000);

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
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 99999,
        backgroundColor: '#13090D',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'pointer'
      }}
    >
      {/* Layer 0: Noir Chiaroscuro Velvet Backdrop + Diagonal Champagne God-Rays + Vignette */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 0,
          pointerEvents: 'none',
          background: 'radial-gradient(ellipse 75% 65% at 50% 42%, #2B121D 0%, #150A0F 58%, #090406 100%)'
        }}
      >
        <div
          className="cinema-godrays"
          style={{
            position: 'absolute',
            inset: '-15%',
            background:
              'conic-gradient(from 215deg at 50% 36%, transparent 0deg, rgba(230,195,115,0.14) 22deg, transparent 48deg, rgba(240,180,200,0.08) 76deg, transparent 105deg, rgba(230,195,115,0.10) 150deg, transparent 190deg)',
            willChange: 'transform, opacity'
          }}
        />
      </div>

      {/* Layer 1: Radial Dawn Transition Backdrop — Storefront Peony Bokeh + Cashmere Silk (#F5EFE6) */}
      <div
        className="cinema-dawn-veil"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          pointerEvents: 'none',
          backgroundColor: '#F5EFE6',
          opacity: 0,
          willChange: 'clip-path, opacity'
        }}
      >
        <img
          src="/backgrounds/aura-floral-bokeh-wallpaper.jpg"
          alt=""
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            opacity: 0.72
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'radial-gradient(ellipse 80% 72% at 50% 48%, rgba(252, 248, 243, 0.86) 0%, rgba(245, 239, 230, 0.62) 55%, rgba(245, 239, 230, 0.22) 100%)'
          }}
        />
      </div>

      {/* Layer 2: Live WebGL Haute-Joaillerie 3D Rose & Golden Bokeh Motes */}
      <div
        ref={threeHostRef}
        aria-hidden="true"
        style={{ position: 'absolute', inset: 0, zIndex: 2, pointerEvents: 'none' }}
      />

      {/* Layer 3: Subtle 18K Gold CinemaScope Corner Viewfinder Brackets (Purely Graphic) */}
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
          willChange: 'opacity'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '22px',
            height: '22px',
            borderTop: '1px solid rgba(230, 195, 115, 0.65)',
            borderLeft: '1px solid rgba(230, 195, 115, 0.65)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            top: 0,
            right: 0,
            width: '22px',
            height: '22px',
            borderTop: '1px solid rgba(230, 195, 115, 0.65)',
            borderRight: '1px solid rgba(230, 195, 115, 0.65)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            width: '22px',
            height: '22px',
            borderBottom: '1px solid rgba(230, 195, 115, 0.65)',
            borderLeft: '1px solid rgba(230, 195, 115, 0.65)'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            right: 0,
            width: '22px',
            height: '22px',
            borderBottom: '1px solid rgba(230, 195, 115, 0.65)',
            borderRight: '1px solid rgba(230, 195, 115, 0.65)'
          }}
        />
      </div>

      {/* Layer 4: Anamorphic Lens Flare + Exposure Bloom + Dual Concentric Shockwave Rings */}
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
            width: '560px',
            height: '560px',
            marginTop: '-280px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,248,232,0.88) 0%, rgba(235,200,128,0.34) 36%, transparent 70%)',
            opacity: 0,
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-anamorphic-streak"
          style={{
            width: '94vw',
            height: '2px',
            background:
              'linear-gradient(90deg, transparent 0%, rgba(230,195,115,0.4) 18%, rgba(255,250,236,0.96) 50%, rgba(230,195,115,0.4) 82%, transparent 100%)',
            boxShadow: '0 0 24px 3px rgba(230, 195, 115, 0.42)',
            willChange: 'transform, opacity'
          }}
        />
        <div
          className="cinema-anamorphic-core"
          style={{
            position: 'absolute',
            width: '148px',
            height: '148px',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255,249,235,0.88) 0%, rgba(230,195,115,0.32) 38%, transparent 72%)',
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
            border: '1.5px solid rgba(230, 195, 115, 0.85)',
            boxShadow: '0 0 26px rgba(230, 195, 115, 0.45)',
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
            border: '1px solid rgba(247, 194, 214, 0.72)',
            boxShadow: '0 0 18px rgba(247, 194, 214, 0.3)',
            opacity: 0,
            willChange: 'transform, opacity'
          }}
        />
      </div>

      {/* CinemaScope 2.39:1 Upper Letterbox Curtain (Obsidian Noir -> Cashmere Silk) */}
      <div
        className="cinema-bar-top"
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: 'clamp(24px, 4.2vh, 40px)',
          backgroundColor: '#0E070A',
          borderBottom: '1px solid rgba(197, 160, 89, 0.4)',
          zIndex: 10,
          overflow: 'hidden',
          pointerEvents: 'none'
        }}
      >
        <div
          className="cinema-bar-dawn"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#F8F4ED',
            opacity: 0,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
      </div>

      {/* Coupled Lower Brand Signature & Minimalist Theater Credits */}
      <div
        className="cinema-lockup"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 'clamp(58px, 9.8vh, 92px)',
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
              'linear-gradient(90deg, transparent 0%, rgba(230,195,115,0.58) 25%, #D94E7A 50%, rgba(230,195,115,0.58) 75%, transparent 100%)',
            boxShadow: '0 0 14px 1px rgba(230, 195, 115, 0.42)'
          }}
        />

        {/* Dual-Tone Flying A U R A Wordmark + Scoped Specular Sheen Overlay */}
        <div style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
          <div
            className="cinema-wordmark"
            style={{
              position: 'relative',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '0 10px',
              letterSpacing: '0.44em',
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
                  fontSize: 'clamp(2.15rem, 4.5vw, 3.45rem)',
                  fontWeight: 700,
                  lineHeight: 1.0,
                  willChange: 'transform, opacity'
                }}
              >
                <span
                  className="cinema-letter-ink"
                  style={{
                    display: 'inline-block',
                    background: 'linear-gradient(180deg, #3D1C29 0%, #211218 58%, #592639 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    opacity: 0,
                    willChange: 'opacity'
                  }}
                >
                  {char}
                </span>
                <span
                  className="cinema-letter-gold"
                  aria-hidden="true"
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'inline-block',
                    background: 'linear-gradient(180deg, #FFF7DF 0%, #E5C170 52%, #B5873A 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    filter: 'drop-shadow(0 4px 14px rgba(230, 195, 115, 0.32))',
                    opacity: 1,
                    willChange: 'opacity'
                  }}
                >
                  {char}
                </span>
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
                  'linear-gradient(90deg, transparent 0%, rgba(255,248,224,0.85) 50%, transparent 100%)',
                opacity: 0,
                willChange: 'transform, opacity'
              }}
            />
          </div>
        </div>

        {/* Flanking Gold Hairlines + Split-Flying BEAUTY MALL */}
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
              background: 'linear-gradient(90deg, transparent, #D9B364)'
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
                  color: '#F0C6D4',
                  willChange: 'transform, opacity, color'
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
              background: 'linear-gradient(270deg, transparent, #D9B364)'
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
            color: '#5C5148'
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

      {/* CinemaScope 2.39:1 Lower Letterbox Curtain (Obsidian Noir -> Cashmere Silk) */}
      <div
        className="cinema-bar-bottom"
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          height: 'clamp(46px, 7.5vh, 68px)',
          backgroundColor: '#0E070A',
          borderTop: '1px solid rgba(197, 160, 89, 0.4)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '0 24px',
          overflow: 'hidden'
        }}
      >
        <div
          className="cinema-bar-dawn"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#F8F4ED',
            opacity: 0,
            pointerEvents: 'none',
            zIndex: 0
          }}
        />
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            width: 'min(260px, 65vw)',
            height: '2px',
            backgroundColor: 'rgba(197, 160, 89, 0.25)',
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
              background: 'linear-gradient(90deg, #D9B364, #A82E58, #E6C373)'
            }}
          />
        </div>
        <span
          className="cinema-hint-text"
          style={{
            position: 'relative',
            zIndex: 2,
            fontSize: '9.5px',
            letterSpacing: '0.26em',
            color: '#D4AF6A',
            textTransform: 'uppercase'
          }}
        >
          Nhấn bất kỳ điểm nào để bước vào Boutique
        </span>
      </div>
    </div>
  );
}
