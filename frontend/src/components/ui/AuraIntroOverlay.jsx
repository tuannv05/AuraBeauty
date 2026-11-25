// frontend/src/components/ui/AuraIntroOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';
import * as THREE from 'three';
import { ArrowRight } from 'lucide-react';
import { gsap, useGSAP, prefersReducedMotion } from '../../lib/gsapStudio';
import { AuraMonogramEmblem } from './AuraBrandLogo2D';

/**
 * AuraIntroOverlay — Kinetic Golden-Spiral Rose Awakening (2.7s)
 * - Derived directly from the "La Rose Géométrique" brand system (`logo-design-skill` Principle #10)
 * - Fibonacci phyllotaxis choreography: center rosebud heart -> 3 middle petals -> 3 outer petals
 *   unfurl along their spiral trajectories inside a calm Warm Ivory-Blush editorial canvas
 * - Restrained Three.js champagne-rosewood micro-dust + effortless silk dissolve exit
 */

const INTRO_DURATION_MS = 2700;
const INTRO_STORAGE_KEY = 'aura_cinema_intro_v10';

export default function AuraIntroOverlay({ isOpen = true, onComplete }) {
  const [isVisible, setIsVisible] = useState(isOpen);

  const containerRef = useRef(null);
  const threeHostRef = useRef(null);
  const dismissedRef = useRef(false);
  const autoTimerRef = useRef(null);

  useEffect(() => {
    setIsVisible(isOpen);
    if (isOpen) dismissedRef.current = false;
  }, [isOpen]);

  const handleDismiss = () => {
    if (dismissedRef.current) return;
    dismissedRef.current = true;
    if (autoTimerRef.current) clearTimeout(autoTimerRef.current);

    try {
      sessionStorage.setItem(INTRO_STORAGE_KEY, 'true');
    } catch (e) {}

    const root = containerRef.current;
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
        root.querySelectorAll('.intro-stage, .intro-skip, .intro-footer'),
        {
          y: -16,
          opacity: 0,
          duration: 0.44,
          ease: 'power3.inOut'
        },
        0
      )
      .to(
        root.querySelector('.intro-veil'),
        {
          opacity: 0,
          duration: 0.62,
          ease: 'power3.inOut'
        },
        0.08
      );
  };

  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleDismiss();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  // 1. Restrained Three.js Atmospheric Champagne-Rosewood Micro-Dust
  useEffect(() => {
    if (!isVisible || prefersReducedMotion()) return;
    const host = threeHostRef.current;
    if (!host) return;

    let renderer;
    let rafId;
    let dustGeo;
    let dustMat;
    let texture;

    try {
      const w = window.innerWidth;
      const h = window.innerHeight;

      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(45, w / h, 0.1, 100);
      camera.position.z = 14;

      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(w, h);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
      host.appendChild(renderer.domElement);

      const texCanvas = document.createElement('canvas');
      texCanvas.width = 64;
      texCanvas.height = 64;
      const tCtx = texCanvas.getContext('2d');
      const grad = tCtx.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.92)');
      grad.addColorStop(0.35, 'rgba(218, 174, 188, 0.42)');
      grad.addColorStop(1, 'rgba(197, 160, 89, 0)');
      tCtx.fillStyle = grad;
      tCtx.fillRect(0, 0, 64, 64);
      texture = new THREE.CanvasTexture(texCanvas);

      const dustCount = 42;
      const dustPos = new Float32Array(dustCount * 3);
      const dustCol = new Float32Array(dustCount * 3);
      const c1 = new THREE.Color('#C99AA8');
      const c2 = new THREE.Color('#D5B895');
      const c3 = new THREE.Color('#EED6DE');

      for (let i = 0; i < dustCount; i++) {
        dustPos[i * 3] = (Math.random() - 0.5) * 22;
        dustPos[i * 3 + 1] = (Math.random() - 0.5) * 13;
        dustPos[i * 3 + 2] = (Math.random() - 0.5) * 8;
        const c = i % 3 === 0 ? c1 : i % 3 === 1 ? c2 : c3;
        dustCol[i * 3] = c.r;
        dustCol[i * 3 + 1] = c.g;
        dustCol[i * 3 + 2] = c.b;
      }

      dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dustPos, 3));
      dustGeo.setAttribute('color', new THREE.BufferAttribute(dustCol, 3));

      dustMat = new THREE.PointsMaterial({
        size: 0.34,
        map: texture,
        vertexColors: true,
        transparent: true,
        opacity: 0.45,
        depthWrite: false
      });

      const dust = new THREE.Points(dustGeo, dustMat);
      scene.add(dust);

      const pointer = { x: 0, y: 0 };
      const onPointerMove = (e) => {
        pointer.x = (e.clientX / window.innerWidth - 0.5) * 0.65;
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

      const clock = new THREE.Clock();
      const tick = () => {
        rafId = requestAnimationFrame(tick);
        const t = clock.getElapsedTime();
        dust.rotation.y = t * 0.022;
        dust.position.y = Math.sin(t * 0.5) * 0.16;

        camera.position.x += (pointer.x - camera.position.x) * 0.035;
        camera.position.y += (-pointer.y - camera.position.y) * 0.035;
        camera.lookAt(0, 0, 0);
        renderer.render(scene, camera);
      };
      rafId = requestAnimationFrame(tick);

      return () => {
        window.removeEventListener('pointermove', onPointerMove);
        window.removeEventListener('resize', onResize);
        if (rafId) cancelAnimationFrame(rafId);
        dustGeo?.dispose();
        dustMat?.dispose();
        texture?.dispose();
        renderer?.dispose();
        if (renderer?.domElement && renderer.domElement.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      };
    } catch (e) {
      return undefined;
    }
  }, [isVisible]);

  // 2. Fibonacci Spiral Rose Bloom Kinetic Choreography
  useGSAP(
    () => {
      if (!isVisible) return;

      autoTimerRef.current = setTimeout(() => {
        handleDismiss();
      }, INTRO_DURATION_MS);

      if (prefersReducedMotion()) return;

      const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

      tl.fromTo(
        '.intro-rose-canvas .aura-rose-core',
        { scale: 0.15, rotation: -40, opacity: 0, transformOrigin: '128px 128px' },
        { scale: 1, rotation: 0, opacity: 1, duration: 0.58, ease: 'back.out(1.4)' },
        0.04
      )
        .fromTo(
          '.intro-rose-canvas .aura-rose-mid',
          { scale: 0.35, rotation: -45, opacity: 0, transformOrigin: '128px 128px' },
          { scale: 1, rotation: 0, opacity: 1, duration: 0.68, stagger: 0.08, ease: 'expo.out' },
          0.16
        )
        .fromTo(
          '.intro-rose-canvas .aura-rose-outer',
          { scale: 0.55, rotation: 34, opacity: 0, transformOrigin: '128px 128px' },
          { scale: 1, rotation: 0, opacity: 1, duration: 0.78, stagger: 0.09, ease: 'expo.out' },
          0.32
        )
        .fromTo(
          '.intro-rose-aura-ring',
          { scale: 0.65, opacity: 0.65 },
          { scale: 1.55, opacity: 0, duration: 1.15, ease: 'power2.out' },
          0.42
        )
        .fromTo(
          '.intro-letter',
          { yPercent: 105, opacity: 0 },
          { yPercent: 0, opacity: 1, duration: 0.6, stagger: 0.055, ease: 'power4.out' },
          0.48
        )
        .fromTo(
          '.intro-rule-side',
          { scaleX: 0, opacity: 0 },
          { scaleX: 1, opacity: 1, duration: 0.56, ease: 'expo.out' },
          0.74
        )
        .fromTo(
          '.intro-subtitle',
          { opacity: 0, letterSpacing: '0.26em' },
          { opacity: 1, letterSpacing: '0.42em', duration: 0.58 },
          0.72
        )
        .fromTo('.intro-poetic', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.52 }, 0.92)
        .fromTo('.intro-progress-bar', { scaleX: 0 }, { scaleX: 1, duration: INTRO_DURATION_MS / 1000, ease: 'none' }, 0);

      return () => {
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
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        userSelect: 'none',
        cursor: 'pointer'
      }}
    >
      {/* CALM WARM IVORY-BLUSH EDITORIAL BACKDROP */}
      <div
        className="intro-veil"
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          zIndex: 1,
          background: 'linear-gradient(160deg, #FDF8FA 0%, #F7EAEE 54%, #F2E2E7 100%)'
        }}
      >
        <div
          style={{
            position: 'absolute',
            top: '46%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: 'min(76vw, 620px)',
            height: 'min(76vw, 620px)',
            borderRadius: '50%',
            background:
              'radial-gradient(circle, rgba(255, 255, 255, 0.85) 0%, rgba(246, 224, 231, 0.34) 48%, transparent 74%)',
            filter: 'blur(28px)'
          }}
        />

        {/* Restrained Micro-Dust WebGL Canvas */}
        <div ref={threeHostRef} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }} />

        {/* Whisper-Thin Rosewood Gallery Frame */}
        <div
          style={{
            position: 'absolute',
            inset: 'clamp(16px, 2.4vw, 30px)',
            borderRadius: '2px',
            border: '1px solid rgba(168, 46, 88, 0.14)'
          }}
        />
      </div>

      {/* TOP-RIGHT MINIMALIST ENTER CTA */}
      <div
        className="intro-skip"
        style={{
          position: 'absolute',
          top: 'clamp(28px, 3.6vh, 42px)',
          right: 'clamp(28px, 3.8vw, 48px)',
          zIndex: 30
        }}
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleDismiss();
          }}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '8px 18px',
            background: 'rgba(255, 253, 253, 0.84)',
            backdropFilter: 'blur(12px)',
            border: '1px solid rgba(168, 46, 88, 0.24)',
            borderRadius: '9999px',
            color: '#211218',
            fontSize: '11px',
            fontWeight: 600,
            letterSpacing: '0.16em',
            textTransform: 'uppercase',
            cursor: 'pointer',
            transition: 'all 200ms ease'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#A82E58';
            e.currentTarget.style.borderColor = '#A82E58';
            e.currentTarget.style.color = '#FAF5F7';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(255, 253, 253, 0.84)';
            e.currentTarget.style.borderColor = 'rgba(168, 46, 88, 0.24)';
            e.currentTarget.style.color = '#211218';
          }}
        >
          <span>Khám Phá</span>
          <ArrowRight size={13} />
        </button>
      </div>

      {/* =================================================================
          KINETIC GOLDEN-SPIRAL ROSE + OBSIDIAN SERIF WORDMARK
         ================================================================= */}
      <div
        className="intro-stage"
        style={{
          position: 'relative',
          zIndex: 15,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          textAlign: 'center',
          width: '100%',
          maxWidth: '720px',
          padding: '0 24px'
        }}
      >
        {/* Kinetic Sculptural Rose Mark + Whisper-Thin Expanding Aura Ring */}
        <div
          style={{
            position: 'relative',
            width: 'clamp(112px, 13.5vw, 152px)',
            height: 'clamp(112px, 13.5vw, 152px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 'clamp(20px, 3vh, 30px)'
          }}
        >
          <div
            className="intro-rose-aura-ring"
            aria-hidden="true"
            style={{
              position: 'absolute',
              inset: '4%',
              borderRadius: '50%',
              border: '1px solid rgba(168, 46, 88, 0.36)',
              pointerEvents: 'none'
            }}
          />
          <div
            className="intro-rose-canvas"
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center'
            }}
          >
            <AuraMonogramEmblem theme="dark" className="w-full h-full" />
          </div>
        </div>

        {/* Sculptural Obsidian Plum Serif Wordmark: A U R A */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 'clamp(16px, 3vw, 36px)',
            overflow: 'hidden',
            padding: '2px 16px'
          }}
        >
          {auraLetters.map((char, idx) => (
            <span
              key={char + idx}
              className="intro-letter"
              style={{
                fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                fontSize: 'clamp(50px, 8.6vw, 102px)',
                fontWeight: 500,
                lineHeight: 0.94,
                color: '#211218',
                display: 'inline-block'
              }}
            >
              {char}
            </span>
          ))}
        </div>

        {/* BEAUTY MALL flanked by fine Rosewood Hairlines */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '16px',
            marginTop: '12px',
            width: 'min(74vw, 380px)'
          }}
        >
          <span
            className="intro-rule-side"
            style={{
              flex: 1,
              height: '1px',
              transformOrigin: 'right center',
              background: 'linear-gradient(90deg, transparent 0%, rgba(168, 46, 88, 0.42) 100%)'
            }}
          />
          <span
            className="intro-subtitle"
            style={{
              fontFamily: "'Plus Jakarta Sans', sans-serif",
              fontSize: 'clamp(10.5px, 1.15vw, 13px)',
              fontWeight: 600,
              color: '#A82E58',
              textTransform: 'uppercase',
              whiteSpace: 'nowrap',
              paddingLeft: '0.42em'
            }}
          >
            BEAUTY MALL
          </span>
          <span
            className="intro-rule-side"
            style={{
              flex: 1,
              height: '1px',
              transformOrigin: 'left center',
              background: 'linear-gradient(90deg, rgba(168, 46, 88, 0.42) 0%, transparent 100%)'
            }}
          />
        </div>

        <p
          className="intro-poetic"
          style={{
            margin: 'clamp(14px, 2.2vh, 22px) 0 0',
            fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            fontStyle: 'italic',
            fontSize: 'clamp(15px, 1.6vw, 19px)',
            fontWeight: 500,
            color: '#6C4A56',
            letterSpacing: '0.04em'
          }}
        >
          Maison de Beauté · Haute Cosmétique
        </p>
      </div>

      {/* RAZOR-THIN ROSEWOOD PROGRESS HAIRLINE */}
      <div
        className="intro-footer"
        style={{
          position: 'absolute',
          bottom: 'clamp(28px, 3.8vh, 44px)',
          left: 0,
          right: 0,
          zIndex: 30,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '8px',
          pointerEvents: 'none'
        }}
      >
        <div
          style={{
            width: 'min(32vw, 190px)',
            height: '1.5px',
            background: 'rgba(168, 46, 88, 0.16)',
            borderRadius: '9999px',
            overflow: 'hidden'
          }}
        >
          <div
            className="intro-progress-bar"
            style={{
              width: '100%',
              height: '100%',
              transformOrigin: 'left center',
              background: '#A82E58'
            }}
          />
        </div>
      </div>
    </div>
  );
}
