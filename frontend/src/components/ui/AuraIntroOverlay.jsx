// frontend/src/components/ui/AuraIntroOverlay.jsx
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles, ShieldCheck, Dna } from 'lucide-react';

/**
 * AuraIntroOverlay — E-Commerce Morphing Motion Intro (TikTok @arif.bahauddin Style)
 * 
 * Choreography (4.2s Master Timeline):
 * - Phase 1 (0.0s - 1.0s): Speeding Shopping Cart (Xe đẩy hàng mỹ phẩm) với vệt tốc độ
 * - Phase 2 (1.0s - 2.1s): Delivery Van Morph (Xe tải Aura Express 2H) tăng tốc giao hàng
 * - Phase 3 (2.1s - 3.1s): Squash-and-Stretch into Luxury Shopping Bag -> Lotus Diamond Star Bloom
 * - Phase 4 (3.1s - 4.2s): Staggered Typography "AURA BEAUTY MALL" + Shimmer Sparkle + 3 Trust Badges
 * - Phase 5 (4.2s+): Curtain Iris Reveal vào trang chủ Aura Beauty Mall
 * 
 * Controls:
 * - Skip button / Click anywhere / Press Escape
 * - Cached in sessionStorage('aura_intro_shown')
 */

const INTRO_DURATION_MS = 4200;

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
      sessionStorage.setItem('aura_intro_shown', 'true');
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
    }, INTRO_DURATION_MS + 400);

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

  // Determine current active phase based on progress percentage
  // Phase 1: Cart (0% - 24%)
  // Phase 2: Truck (24% - 50%)
  // Phase 3: Bag & Lotus Star Bloom (50% - 74%)
  // Phase 4: Full Brand Typography (74% - 100%)
  const isCartPhase = progress < 24;
  const isTruckPhase = progress >= 24 && progress < 50;
  const isBagPhase = progress >= 50 && progress < 74;
  const isBrandPhase = progress >= 74;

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
            transition: { duration: 0.55, ease: [0.76, 0, 0.24, 1] }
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
            background: 'radial-gradient(circle at 50% 45%, #FCFAF6 0%, #F8F4ED 50%, #F5EFE6 100%)', color: '#1C1815',
            overflow: 'hidden',
            userSelect: 'none',
            cursor: 'pointer'
          }}
        >
          {/* Subtle Ambient Stardust & Golden Halo Glow */}
          <div
            style={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              width: '480px',
              height: '480px',
              background: 'radial-gradient(circle, rgba(229, 107, 133, 0.12) 0%, rgba(212, 175, 55, 0.08) 45%, transparent 70%)',
              filter: 'blur(40px)',
              pointerEvents: 'none'
            }}
          />

          {/* Top Bar: Skip Button (Bỏ qua Intro) */}
          <div
            style={{
              position: 'absolute',
              top: '24px',
              right: '28px',
              zIndex: 30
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
                padding: '8px 18px',
                background: 'rgba(255, 255, 255, 0.85)',
                backdropFilter: 'blur(16px)',
                border: '1px solid rgba(229, 107, 133, 0.25)',
                borderRadius: '9999px',
                color: '#141416',
                fontSize: '12px',
                fontWeight: 700,
                letterSpacing: '0.04em',
                cursor: 'pointer',
                transition: 'all 0.25s ease',
                boxShadow: '0 4px 20px rgba(0, 0, 0, 0.04)'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#FFFFFF';
                e.currentTarget.style.borderColor = '#E56B85';
                e.currentTarget.style.transform = 'scale(1.04)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
                e.currentTarget.style.borderColor = 'rgba(229, 107, 133, 0.25)';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              <span>Bỏ qua</span>
              <ArrowRight size={13} style={{ color: '#E56B85' }} />
            </button>
          </div>

          {/* =========================================================================
              CHÍNH DIỆN: CHUYỂN ĐỘNG BIẾN HÌNH (MORPHING STAGE)
              Xe đẩy hàng -> Xe tải 2H -> Túi hàng hiệu -> Hoa Sen Kim Cương & Chữ
             ========================================================================= */}
          <div
            style={{
              position: 'relative',
              zIndex: 10,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              maxWidth: '640px',
              minHeight: '280px',
              padding: '20px'
            }}
          >
            {/* -------------------------------------------------------------
                PHASE 1: SHOPPING CART (0% - 24%)
                Xe đẩy hàng lướt nhanh với các vệt tốc độ
               ------------------------------------------------------------- */}
            {isCartPhase && (
              <motion.div
                key="stage-cart"
                initial={{ opacity: 0, x: -70, scale: 0.85 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: 40, scale: 0.95 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center relative"
              >
                {/* Speed Lines trailing behind */}
                <div className="absolute -left-16 top-1/2 -translate-y-1/2 flex flex-col gap-1.5 opacity-70">
                  <motion.div
                    animate={{ width: [32, 12, 32], opacity: [0.4, 0.9, 0.4] }}
                    transition={{ repeat: Infinity, duration: 0.3, ease: 'easeInOut' }}
                    style={{ height: '2.5px', background: '#E56B85', borderRadius: '4px' }}
                  />
                  <motion.div
                    animate={{ width: [48, 20, 48], opacity: [0.3, 0.8, 0.3] }}
                    transition={{ repeat: Infinity, duration: 0.35, ease: 'easeInOut', delay: 0.05 }}
                    style={{ height: '2px', background: '#D4AF37', borderRadius: '4px' }}
                  />
                  <motion.div
                    animate={{ width: [24, 8, 24], opacity: [0.5, 1, 0.5] }}
                    transition={{ repeat: Infinity, duration: 0.25, ease: 'easeInOut', delay: 0.1 }}
                    style={{ height: '2.5px', background: '#E56B85', borderRadius: '4px' }}
                  />
                </div>

                {/* Shopping Cart SVG Icon */}
                <motion.div
                  animate={{ y: [0, -3, 0, -2, 0], rotate: [0, -1.5, 1.5, 0] }}
                  transition={{ repeat: Infinity, duration: 0.45, ease: 'linear' }}
                >
                  <svg width="100" height="90" viewBox="0 0 100 90" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Items inside cart: Lipstick & Serum silhouette */}
                    <rect x="36" y="16" width="10" height="24" rx="2" fill="#E56B85" opacity="0.9" transform="rotate(-8 36 16)" />
                    <rect x="52" y="12" width="12" height="28" rx="3" fill="#D4AF37" opacity="0.85" transform="rotate(6 52 12)" />
                    
                    {/* Cart Basket Outline */}
                    <path
                      d="M14 18 H24 L36 56 H76 L86 28 H28"
                      stroke="#E56B85"
                      strokeWidth="5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    {/* Cart Wire Grid */}
                    <path d="M38 34 H82 M40 44 H78" stroke="#E56B85" strokeWidth="2" strokeOpacity="0.45" strokeLinecap="round" />
                    <path d="M48 28 V54 M62 28 V54 M74 28 V52" stroke="#E56B85" strokeWidth="2" strokeOpacity="0.45" strokeLinecap="round" />
                    
                    {/* Wheels */}
                    <circle cx="42" cy="68" r="8" fill="#141416" />
                    <circle cx="42" cy="68" r="3" fill="#FFFFFF" />
                    <circle cx="70" cy="68" r="8" fill="#141416" />
                    <circle cx="70" cy="68" r="3" fill="#FFFFFF" />
                  </svg>
                </motion.div>

                {/* Subtitle */}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.15 }}
                  className="mt-3 text-[12px] font-bold tracking-[0.2em] uppercase text-[#E56B85]"
                >
                  Khám Phá & Chọn Mỹ Phẩm
                </motion.span>
              </motion.div>
            )}

            {/* -------------------------------------------------------------
                PHASE 2: DELIVERY TRUCK (24% - 50%)
                Biến hình thành xe tải Aura Express 2H lướt gió
               ------------------------------------------------------------- */}
            {isTruckPhase && (
              <motion.div
                key="stage-truck"
                initial={{ opacity: 0, x: -60, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center relative"
              >
                {/* Wind trails */}
                <div className="absolute -left-20 top-1/2 -translate-y-1/2 flex flex-col gap-2 opacity-80">
                  <motion.div
                    animate={{ width: [55, 18, 55], opacity: [0.3, 0.9, 0.3] }}
                    transition={{ repeat: Infinity, duration: 0.28, ease: 'easeInOut' }}
                    style={{ height: '3px', background: '#D4AF37', borderRadius: '4px' }}
                  />
                  <motion.div
                    animate={{ width: [70, 30, 70], opacity: [0.4, 0.8, 0.4] }}
                    transition={{ repeat: Infinity, duration: 0.32, ease: 'easeInOut', delay: 0.05 }}
                    style={{ height: '2.5px', background: '#E56B85', borderRadius: '4px' }}
                  />
                  <motion.div
                    animate={{ width: [40, 15, 40], opacity: [0.6, 1, 0.6] }}
                    transition={{ repeat: Infinity, duration: 0.24, ease: 'easeInOut', delay: 0.1 }}
                    style={{ height: '3px', background: '#D4AF37', borderRadius: '4px' }}
                  />
                </div>

                {/* Delivery Truck SVG */}
                <motion.div
                  animate={{ y: [0, -2.5, 0, -2, 0], rotate: [0, -1, 1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.35, ease: 'linear' }}
                >
                  <svg width="128" height="84" viewBox="0 0 128 84" fill="none" xmlns="http://www.w3.org/2000/svg">
                    {/* Cargo Container Body */}
                    <rect x="14" y="16" width="72" height="44" rx="6" fill="#E56B85" />
                    {/* Cabin Front */}
                    <path
                      d="M86 28 H106 L118 44 V60 H86 V28 Z"
                      fill="#D4AF37"
                    />
                    {/* Cabin Window */}
                    <path
                      d="M89 32 H103 L112 43 H89 V32 Z"
                      fill="#FFFFFF"
                      opacity="0.85"
                    />
                    {/* Headlight beam */}
                    <polygon points="118,50 128,47 128,57" fill="#F7D560" opacity="0.8" />
                    
                    {/* Express Badge on Cargo */}
                    <rect x="24" y="26" width="52" height="14" rx="4" fill="#FFFFFF" opacity="0.92" />
                    <text x="50" y="36.5" fill="#141416" fontSize="8" fontWeight="800" fontFamily="sans-serif" textAnchor="middle" letterSpacing="0.08em">
                      AURA 2H ⚡
                    </text>
                    <line x1="20" y1="48" x2="80" y2="48" stroke="#FFFFFF" strokeWidth="1.5" strokeOpacity="0.5" strokeDasharray="3 3" />

                    {/* Wheels */}
                    <circle cx="34" cy="62" r="9" fill="#141416" />
                    <circle cx="34" cy="62" r="4" fill="#D4AF37" />
                    <circle cx="98" cy="62" r="9" fill="#141416" />
                    <circle cx="98" cy="62" r="4" fill="#D4AF37" />
                  </svg>
                </motion.div>

                {/* Subtitle */}
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.1 }}
                  className="mt-3 text-[12px] font-bold tracking-[0.2em] uppercase text-[#D4AF37]"
                >
                  Vận Chuyển Hỏa Tốc 2H
                </motion.span>
              </motion.div>
            )}

            {/* -------------------------------------------------------------
                PHASE 3: LUXURY SHOPPING BAG & LOTUS STAR BLOOM (50% - 74%)
                Nén lực nảy biến hình thành Túi hàng hiệu -> Bung nở Hoa Sen Kim Cương
               ------------------------------------------------------------- */}
            {isBagPhase && (
              <motion.div
                key="stage-bag-lotus"
                initial={{ scale: 0.6, rotate: -8, opacity: 0 }}
                animate={{ scale: [0.6, 1.15, 1], rotate: [-8, 4, 0], opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center relative"
              >
                {/* Radial Glow Burst */}
                <motion.div
                  initial={{ scale: 0.4, opacity: 0 }}
                  animate={{ scale: [0.8, 1.4, 1.1], opacity: [0.2, 0.6, 0.3] }}
                  transition={{ duration: 0.7, ease: 'easeOut' }}
                  style={{
                    position: 'absolute',
                    width: '180px',
                    height: '180px',
                    background: 'radial-gradient(circle, rgba(212, 175, 55, 0.4) 0%, rgba(229, 107, 133, 0.2) 50%, transparent 70%)',
                    borderRadius: '50%',
                    pointerEvents: 'none'
                  }}
                />

                {/* The Sacred Lotus Star Symbol (Brand Asset) */}
                <motion.div
                  animate={{ scale: [1, 1.06, 1] }}
                  transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
                  className="relative z-10"
                >
                  <img
                    src="/aura-logo-lotus-star.png"
                    alt="Aura Sacred Lotus Star"
                    className="h-24 sm:h-28 w-auto object-contain drop-shadow-[0_8px_24px_rgba(212,175,55,0.4)]"
                  />
                </motion.div>

                {/* Subtitle */}
                <motion.span
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="mt-4 text-[12.5px] font-bold tracking-[0.24em] uppercase text-[#141416]"
                >
                  Trao Gửi Tuyệt Tác Làm Đẹp
                </motion.span>
              </motion.div>
            )}

            {/* -------------------------------------------------------------
                PHASE 4: FULL BRAND TYPOGRAPHY DRAW-IN (74% - 100%)
                Chữ AURA BEAUTY MALL bung nở từng nét kèm 3 cam kết chuẩn
               ------------------------------------------------------------- */}
            {isBrandPhase && (
              <motion.div
                key="stage-brand"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                className="flex flex-col items-center justify-center text-center"
              >
                {/* Floating Lotus Star Icon */}
                <motion.div
                  initial={{ scale: 0.85 }}
                  animate={{ scale: 1 }}
                  transition={{ duration: 0.4, ease: 'easeOut' }}
                  className="mb-2"
                >
                  <img
                    src="/aura-logo-lotus-star.png"
                    alt="Aura Logo"
                    className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_6px_20px_rgba(212,175,55,0.35)]"
                  />
                </motion.div>

                {/* Staggered Serif Wordmark: A U R A */}
                <div className="flex items-center justify-center gap-2 sm:gap-3 my-1">
                  {auraLetters.map((char, idx) => (
                    <motion.span
                      key={idx}
                      initial={{ opacity: 0, y: 18, scale: 0.8 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{
                        duration: 0.35,
                        delay: idx * 0.06,
                        ease: [0.16, 1, 0.3, 1]
                      }}
                      style={{
                        fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
                        fontSize: 'clamp(32px, 5vw, 44px)',
                        fontWeight: 700,
                        letterSpacing: '0.18em',
                        color: '#141416'
                      }}
                    >
                      {char}
                    </motion.span>
                  ))}
                  {/* Shimmer Sparkle */}
                  <motion.span
                    initial={{ rotate: 0, scale: 0 }}
                    animate={{ rotate: 180, scale: [0, 1.3, 1] }}
                    transition={{ duration: 0.5, delay: 0.28 }}
                    style={{ color: '#D4AF37', fontSize: '20px', marginLeft: '4px' }}
                  >
                    ✦
                  </motion.span>
                </div>

                {/* Sub-brand Descriptor: B E A U T Y   M A L L */}
                <motion.div
                  initial={{ opacity: 0, letterSpacing: '0.15em' }}
                  animate={{ opacity: 1, letterSpacing: '0.36em' }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  style={{
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                    fontSize: 'clamp(10px, 1.4vw, 12px)',
                    fontWeight: 750,
                    color: '#8A7968',
                    textTransform: 'uppercase',
                    marginTop: '2px',
                    marginBottom: '20px'
                  }}
                >
                  BEAUTY MALL
                </motion.div>

                {/* 3 Quality Badges (AR, AI Da Liễu, 100% Chính Hãng CBMP) */}
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.4 }}
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '10px'
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.25)', borderRadius: '9999px', fontSize: '11px', color: '#1C1815',
                      fontWeight: 650,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                    }}
                  >
                    <Sparkles size={13} style={{ color: '#E56B85' }} />
                    <span>Gương AR VTO 60 FPS</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.25)', borderRadius: '9999px', fontSize: '11px', color: '#1C1815',
                      fontWeight: 650,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                    }}
                  >
                    <Dna size={13} style={{ color: '#D4AF37' }} />
                    <span>Soi Da AI & Chu Trình INCI</span>
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      background: '#FCFAF6', border: '1px solid rgba(197, 160, 89, 0.25)', borderRadius: '9999px', fontSize: '11px', color: '#1C1815',
                      fontWeight: 650,
                      boxShadow: '0 2px 10px rgba(0,0,0,0.03)'
                    }}
                  >
                    <ShieldCheck size={13} style={{ color: '#16A34A' }} />
                    <span>100% Chính Hãng CBMP</span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>

          {/* Bottom Progress Line */}
          <div
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '3.5px',
              background: 'rgba(229, 107, 133, 0.15)'
            }}
          >
            <div
              style={{
                width: `${progress}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #E56B85 0%, #D4AF37 50%, #141416 100%)',
                boxShadow: '0 0 10px rgba(229, 107, 133, 0.4)',
                transition: 'width 0.08s linear'
              }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
