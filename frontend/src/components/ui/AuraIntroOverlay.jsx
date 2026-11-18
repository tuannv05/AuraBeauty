// frontend/src/components/ui/AuraIntroOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ShieldCheck, Sparkles, Dna } from 'lucide-react';
import AuraBrandLogo3D from './AuraBrandLogo3D';

/**
 * AuraIntroOverlay — 5-Scene Master Timeline Intro
 * 
 * Luxury Feminine Rose & Champagne Peony Theme:
 * - Radiant feminine champagne rose & blush silk atmosphere
 * - Precise 5-scene SVG mask cutting choreography
 * - Flawless letter tracking without horizontal clipping
 * - Escape key & Skip button support
 * - Caches in sessionStorage('aura_intro_seen_v3')
 */

const INTRO_DURATION_MS = 3100; // Nhanh hơn 0.5s (từ 3.6s -> 3.1s) theo yêu cầu người dùng

export default function AuraIntroOverlay({ isOpen = true, onComplete }) {
  const [isVisible, setIsVisible] = useState(isOpen);
  const [progress, setProgress] = useState(0);
  const startTimeRef = useRef(null);
  const animFrameRef = useRef(null);

  useEffect(() => {
    setIsVisible(isOpen);
    if (isOpen) {
      startTimeRef.current = null;
      setProgress(0);
    }
  }, [isOpen]);

  const handleDismiss = () => {
    try {
      sessionStorage.setItem('aura_intro_seen_v3', 'true');
    } catch (e) {}
    setIsVisible(false);
    if (onComplete) onComplete();
  };

  // Keyboard shortcut: Escape to dismiss instantly
  useEffect(() => {
    if (!isVisible) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') handleDismiss();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isVisible]);

  // Master timeline driver with safety fallback
  useEffect(() => {
    if (!isVisible) return;

    const fallbackTimer = setTimeout(() => {
      handleDismiss();
    }, INTRO_DURATION_MS + 350);

    const tick = (timestamp) => {
      if (!startTimeRef.current) startTimeRef.current = timestamp;
      const elapsed = timestamp - startTimeRef.current;
      const pct = Math.min(100, (elapsed / INTRO_DURATION_MS) * 100);
      setProgress(pct);

      if (elapsed < INTRO_DURATION_MS) {
        animFrameRef.current = requestAnimationFrame(tick);
      } else {
        handleDismiss();
      }
    };

    animFrameRef.current = requestAnimationFrame(tick);

    return () => {
      clearTimeout(fallbackTimer);
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [isVisible]);

  const auraLetters = ['A', 'U', 'R', 'A'];
  const beautyLetters = ['B', 'E', 'A', 'U', 'T', 'Y'];
  const mallLetters = ['M', 'A', 'L', 'L'];

  return (
    <AnimatePresence onExitComplete={onComplete}>
      {isVisible && (
        <motion.div
          key="aura-master-intro-curtain"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{
            y: '-100%',
            opacity: 0,
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] }
          }}
          onClick={handleDismiss}
          style={{
            position: 'fixed',
            inset: 0,
            zIndex: 99999,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            // Radiant, feminine luxury champagne rose & silk blush
            background: 'radial-gradient(circle at 50% 45%, #FFFFFF 0%, #FFF1F4 28%, #FFE1E8 60%, #FFB6C6 100%)',
            color: '#1E1B22',
            overflow: 'hidden',
            userSelect: 'none',
            cursor: 'pointer'
          }}
        >
          {/* 1. Luminous Rose Bloom & Soft Petal Aura Glows */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              background: 'radial-gradient(circle at 50% 45%, rgba(255, 255, 255, 0.7) 0%, rgba(255, 182, 193, 0.35) 45%, rgba(244, 63, 94, 0.15) 85%)',
              pointerEvents: 'none'
            }}
          />

          {/* Floating Soft Silk Highlights */}
          <div
            style={{
              position: 'absolute',
              top: '-15%',
              left: '-10%',
              width: '55vw',
              height: '55vw',
              background: 'radial-gradient(circle, rgba(255, 192, 203, 0.45) 0%, transparent 65%)',
              pointerEvents: 'none',
              filter: 'blur(50px)'
            }}
          />
          <div
            style={{
              position: 'absolute',
              bottom: '-15%',
              right: '-10%',
              width: '55vw',
              height: '55vw',
              background: 'radial-gradient(circle, rgba(244, 63, 94, 0.25) 0%, transparent 65%)',
              pointerEvents: 'none',
              filter: 'blur(50px)'
            }}
          />

          {/* Top Bar: Skip Button with Pink Luxury Glassmorphism */}
          <div
            style={{
              position: 'absolute',
              top: '24px',
              right: '28px',
              zIndex: 20
            }}
          >
            <button
              onClick={(e) => {
                e.stopPropagation();
                handleDismiss();
              }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '9px 20px',
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(12px)',
                border: '1px solid rgba(255, 182, 193, 0.8)',
                borderRadius: '9999px',
                color: '#BE123C',
                fontSize: '12.5px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                boxShadow: '0 4px 16px rgba(244, 63, 94, 0.12)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = '#F43F5E';
                e.currentTarget.style.boxShadow = '0 6px 22px rgba(244, 63, 94, 0.24)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
                e.currentTarget.style.borderColor = 'rgba(255, 182, 193, 0.8)';
                e.currentTarget.style.boxShadow = '0 4px 16px rgba(244, 63, 94, 0.12)';
              }}
            >
              <span>Bỏ qua</span>
              <ArrowRight size={13} />
            </button>
          </div>

          {/* 2. Main Stage: The 5-Scene SVG Mask Choreography */}
          <div
            style={{
              position: 'relative',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              maxWidth: '94vw',
              padding: '20px'
            }}
          >
            <div
              style={{
                perspective: 1200,
                transformStyle: 'preserve-3d',
                width: '100%',
                maxWidth: '680px',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center'
              }}
            >
              <AuraBrandLogo3D
                theme="dark"
                animated={true}
                className="w-full h-auto drop-shadow-2xl"
              />
            </div>

            {/* 3. Three Quality Guarantee Badges in White & Rose Glassmorphism */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 1.95 }}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '12px',
                marginTop: '28px'
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 18px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(255, 182, 193, 0.8)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  color: '#4C1D2F',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(244, 63, 94, 0.12)'
                }}
              >
                <Sparkles size={14} style={{ color: '#F43F5E' }} />
                <span>AR Try-On 60 FPS PBR</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 18px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(255, 182, 193, 0.8)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  color: '#4C1D2F',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(244, 63, 94, 0.12)'
                }}
              >
                <Dna size={14} style={{ color: '#DB2777' }} />
                <span>AI Da Liễu Phân Tích INCI</span>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '7px 18px',
                  background: 'rgba(255, 255, 255, 0.9)',
                  border: '1px solid rgba(255, 182, 193, 0.8)',
                  backdropFilter: 'blur(10px)',
                  borderRadius: '9999px',
                  fontSize: '12px',
                  color: '#4C1D2F',
                  fontWeight: 700,
                  boxShadow: '0 4px 16px rgba(244, 63, 94, 0.12)'
                }}
              >
                <ShieldCheck size={14} style={{ color: '#E11D48' }} />
                <span>100% Chính Hãng Bộ Y Tế</span>
              </div>
            </motion.div>
          </div>

          {/* 4. Bottom Progress Line with Radiant Rose Ombre */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '4px',
              background: 'rgba(255, 182, 193, 0.3)'
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #FDA4AF, #F43F5E, #E11D48, #9F1239)',
                boxShadow: '0 0 14px rgba(244, 63, 94, 0.7)',
                transition: 'width 0.08s linear'
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
