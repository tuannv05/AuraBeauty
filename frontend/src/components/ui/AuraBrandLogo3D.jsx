import React, { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * AuraBrandLogo3D — Logo 3D Luxury Rose Master Edition
 * Tích hợp tác phẩm 3D Master quang học thực tế kết hợp vật lý nghiêng 3D 60 FPS
 * 
 * @param {'master' | 'vector'} mode - 'master' (Tác phẩm 3D Master độ phân giải cao), 'vector' (SVG procedural vát cạnh)
 * @param {'dark' | 'light'} theme - 'dark' (chữ tối/trong suốt trên Header sáng), 'light' (phát quang trên nền tối)
 * @param {boolean} animated - Bật hiệu ứng nở hoa, tia sáng và stardust intro 5 cảnh
 * @param {boolean} compact - Chỉ hiển thị biểu tượng hoa hồng pha lê 3D (Mobile/Sidebar/Favicon)
 * @param {string} className - Class CSS tùy biến kích thước
 * @param {function} onClick - Sự kiện click điều hướng
 */
export default function AuraBrandLogo3D({
  mode = 'master',
  theme = 'dark',
  animated = false,
  compact = false,
  className = 'h-11 w-auto',
  onClick,
}) {
  const uid = useId().replace(/:/g, '');

  // =========================================================================
  // 1. CHẾ ĐỘ MASTER RENDER: Tác phẩm 3D Photorealistic Luxury Rose
  // =========================================================================
  if (mode === 'master') {
    // Trường hợp 1A: Màn hình Intro có hoạt ảnh 5 cảnh hoành tráng
    if (animated) {
      return (
        <motion.div
          onClick={onClick}
          initial={{ opacity: 0, scale: 0.82, rotateX: 20 }}
          animate={{ opacity: 1, scale: 1, rotateX: 0 }}
          transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          style={{ perspective: 1400, transformStyle: 'preserve-3d' }}
          className={`relative inline-flex flex-col items-center justify-center select-none cursor-pointer ${className}`}
        >
          {/* Lớp hào quang tia sáng phản xạ vòm 3D (Ambient Stardust Halo) */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.75, 0.4] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
            style={{
              position: 'absolute',
              inset: '-20%',
              background: 'radial-gradient(circle, rgba(255, 171, 185, 0.45) 0%, rgba(200, 75, 107, 0.25) 45%, transparent 70%)',
              filter: 'blur(35px)',
              pointerEvents: 'none',
              zIndex: 0
            }}
          />

          {/* Tác phẩm 3D Master Artwork trong suốt hoàn hảo vô cực (Zero-Box Floating Hologram) */}
          <motion.div
            whileHover={{ rotateY: 10, rotateX: -6, scale: 1.03 }}
            transition={{ type: 'spring', stiffness: 280, damping: 20 }}
            style={{ transformStyle: 'preserve-3d', zIndex: 1 }}
            className="relative flex items-center justify-center p-1"
          >
            <img
              src="/brand/aura-logo-3d-full-transparent.png"
              alt="Aura Beauty Mall 3D Master Logo"
              className="w-full max-w-[480px] h-auto object-contain drop-shadow-[0_20px_60px_rgba(244,63,94,0.45)]"
            />

            {/* Ngôi sao lấp lánh phản quang 4-point Rose Sparkle Overlay */}
            <motion.div
              animate={{ rotate: 360, scale: [0.9, 1.25, 0.9] }}
              transition={{ repeat: Infinity, duration: 6, ease: 'linear' }}
              style={{
                position: 'absolute',
                top: '16%',
                right: '16%',
                color: '#FFE4EC',
                fontSize: '24px',
                filter: 'drop-shadow(0 0 10px #FFABB9)',
                pointerEvents: 'none'
              }}
            >
              ✦
            </motion.div>
          </motion.div>
        </motion.div>
      );
    }

    // Trường hợp 1B: Chế độ Compact (chỉ hoa hồng pha lê 3D) cho Mobile/Favicon/Sidebar
    if (compact) {
      return (
        <motion.div
          onClick={onClick}
          style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
          whileHover={{ rotateY: 14, rotateX: -8, scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          transition={{ type: 'spring', stiffness: 350, damping: 18 }}
          className={`inline-flex items-center justify-center cursor-pointer select-none group ${className}`}
          title="Aura Beauty Mall — Biểu Tượng Hoa Hồng Pha Lê 3D"
        >
          <img
            src="/brand/aura-logo-3d-symbol-transparent.png"
            alt="Aura 3D Crystal Rose"
            className="h-full w-auto object-contain drop-shadow-[0_6px_14px_rgba(200,75,107,0.35)] group-hover:drop-shadow-[0_8px_20px_rgba(200,75,107,0.55)] transition-all duration-300"
          />
        </motion.div>
      );
    }

    // Trường hợp 1C: Chế độ Full Header Lockup (Biểu tượng 3D + Chữ AURA 3D Rose-Gold)
    return (
      <motion.div
        onClick={onClick}
        style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
        whileHover={{ rotateY: 8, rotateX: -4, scale: 1.03 }}
        whileTap={{ scale: 0.97 }}
        transition={{ type: 'spring', stiffness: 320, damping: 20 }}
        className={`inline-flex items-center gap-2.5 cursor-pointer select-none group ${className}`}
        title="Aura Beauty Mall — Sàn TMĐT Mỹ Phẩm Phái Đẹp"
      >
        {/* Biểu tượng Hoa hồng pha lê 3D trong suốt */}
        <div className="relative flex-shrink-0 flex items-center justify-center">
          <img
            src="/brand/aura-logo-3d-symbol-transparent.png"
            alt="Aura 3D Rose Symbol"
            className="h-10 sm:h-11 w-auto object-contain group-hover:scale-105 transition-transform duration-300 drop-shadow-[0_4px_12px_rgba(200,75,107,0.4)]"
          />
          {/* Hạt bụi sáng lấp lánh khi hover */}
          <span className="absolute -top-1 -right-1 text-[11px] text-[#FF8DA1] opacity-0 group-hover:opacity-100 transition-opacity duration-300 animate-pulse">
            ✦
          </span>
        </div>

        {/* Khối chữ thương hiệu AURA BEAUTY MALL 3D vát cạnh Rose-Gold */}
        <div className="flex flex-col justify-center leading-none">
          <div className="flex items-center gap-1">
            <span
              className="text-[21px] sm:text-[23px] font-black tracking-[0.14em] uppercase"
              style={{
                fontFamily: "'Playfair Display', Georgia, 'Cinzel', serif",
                background:
                  theme === 'light'
                    ? 'linear-gradient(135deg, #FFFFFF 0%, #FFE4EC 40%, #FFABB9 80%, #D4AF37 100%)'
                    : 'linear-gradient(135deg, #1C1116 0%, #3B1423 35%, #C84B6B 75%, #D4AF37 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                filter: theme === 'light'
                  ? 'drop-shadow(0 2px 8px rgba(255,171,185,0.4))'
                  : 'drop-shadow(0 1px 2px rgba(200,75,107,0.15))'
              }}
            >
              AURA
            </span>
            {/* Ngôi sao 8 cánh lấp lánh trong bụng chữ */}
            <span
              className="text-xs transition-transform duration-300 group-hover:rotate-45"
              style={{ color: '#FF8DA1' }}
            >
              ✦
            </span>
          </div>
          <span
            className="text-[8px] sm:text-[8.5px] font-extrabold tracking-[0.28em] uppercase mt-0.5"
            style={{
              color: theme === 'light' ? '#FFABB9' : '#C84B6B',
              letterSpacing: '0.28em'
            }}
          >
            BEAUTY MALL
          </span>
        </div>
      </motion.div>
    );
  }

  // =========================================================================
  // 2. CHẾ ĐỘ VECTOR SVG: Khối vát kim cương hồng 3D procedural SVG
  // =========================================================================
  const maskId = `aura-3d-mask-${uid}`;
  const mainPinkGrad = `aura-pink-3d-${uid}`;
  const bevelGrad = `aura-bevel-3d-${uid}`;
  const petalGlow = `aura-petal-glow-${uid}`;
  const dropShadow3D = `aura-shadow-3d-${uid}`;

  const ellipses = [
    { cx: 6, cy: -64, rx: 150, ry: 150, delay: 0.45 },
    { cx: 138, cy: -80, rx: 150, ry: 150, delay: 0.62 },
    { cx: 190, cy: 15, rx: 150, ry: 150, delay: 0.78 },
  ];

  const circles = [
    { cx: 87, cy: 61.2, r: 9, delay: 0.85 },
    { cx: 41, cy: 35, r: 6, delay: 0.95 },
    { cx: 53, cy: 78, r: 7, delay: 1.05 },
  ];

  const wordPaths = [
    {
      id: 'a1',
      d: 'M158.5,34.0 L169.5,34.0 L187.5,78.0 L176.2,78.0 L172.2,67.5 L155.8,67.5 L151.8,78.0 L140.5,78.0 Z M169.0,58.5 L164.0,44.8 L159.0,58.5 Z',
    },
    {
      id: 'u',
      d: 'M201.0,34.0 L211.5,34.0 L211.5,59.5 C211.5,66.2 215.2,69.8 221.5,69.8 C227.8,69.8 231.5,66.2 231.5,59.5 L231.5,34.0 L242.0,34.0 L242.0,59.8 C242.0,71.8 234.2,78.8 221.5,78.8 C208.8,78.8 201.0,71.8 201.0,59.8 Z',
    },
    {
      id: 'r',
      d: 'M258.0,34.0 L277.5,34.0 C287.8,34.0 294.0,39.2 294.0,47.8 C294.0,54.0 290.2,58.6 284.0,60.4 L295.5,78.0 L283.5,78.0 L273.5,61.6 L268.5,61.6 L268.5,78.0 L258.0,78.0 Z M276.5,53.2 C281.2,53.2 283.8,51.0 283.8,47.8 C283.8,44.6 281.2,42.4 276.5,42.4 L268.5,42.4 L268.5,53.2 Z',
    },
    {
      id: 'a2',
      d: 'M322.5,34.0 L333.5,34.0 L351.5,78.0 L340.2,78.0 L336.2,67.5 L319.8,67.5 L315.8,78.0 L304.5,78.0 Z M333.0,58.5 L328.0,44.8 L323.0,58.5 Z',
    },
  ];

  return (
    <motion.div
      onClick={onClick}
      style={{ perspective: 1200, transformStyle: 'preserve-3d' }}
      whileHover={{ rotateY: 10, rotateX: -6, scale: 1.04 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      className={`inline-flex items-center select-none cursor-pointer group ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMinYMin meet"
        viewBox={compact ? '0 0 125 125' : '0 0 400 125'}
        className="w-full h-full overflow-visible"
      >
        <defs>
          <linearGradient id={mainPinkGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE4EC" />
            <stop offset="35%" stopColor="#FFABB9" />
            <stop offset="75%" stopColor="#E86F88" />
            <stop offset="100%" stopColor="#B83B5E" />
          </linearGradient>

          <linearGradient id={bevelGrad} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#FFF0F5" />
            <stop offset="100%" stopColor="#FF8DA1" />
          </linearGradient>

          <radialGradient id={petalGlow} cx="30%" cy="25%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#FFABB9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#B83B5E" stopOpacity="0" />
          </radialGradient>

          <filter id={dropShadow3D} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#C84B6B" floodOpacity="0.45" />
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#FFABB9" floodOpacity="0.6" />
          </filter>

          <mask id={maskId} x="0" y="0" width="100%" height="100%">
            <rect width="93.237" height="93.237" x="13.4" y="13.678" fill="#FFFFFF" />
            {circles.map((c, idx) => (
              <circle key={idx} fill="#000000" cx={c.cx} cy={c.cy} r={c.r} />
            ))}
            {ellipses.map((el, idx) => (
              <ellipse key={idx} fill="none" stroke="#000000" strokeWidth="2.4" cx={el.cx} cy={el.cy} rx={el.rx} ry={el.ry} />
            ))}
          </mask>
        </defs>

        <rect
          width="93.237"
          height="93.237"
          x="16.5"
          y="18.5"
          rx="15"
          ry="15"
          fill="#8E244D"
          opacity="0.45"
          transform="rotate(-45 60 60)"
          style={{ filter: 'blur(3px)' }}
        />

        <g filter={`url(#${dropShadow3D})`}>
          <rect
            id="iso"
            width="93.237"
            height="93.237"
            x="13.4"
            y="13.678"
            rx="15"
            ry="15"
            fill={`url(#${mainPinkGrad})`}
            stroke={`url(#${bevelGrad})`}
            strokeWidth="2.2"
            mask={`url(#${maskId})`}
            transform="rotate(-45 60 60)"
          />
          <rect
            width="93.237"
            height="93.237"
            x="13.4"
            y="13.678"
            rx="15"
            ry="15"
            fill={`url(#${petalGlow})`}
            mask={`url(#${maskId})`}
            transform="rotate(-45 60 60)"
            style={{ pointerEvents: 'none' }}
          />
          <path
            d="M60,36 C68,48 74,56 74,65 C74,73 67.8,79 60,79 C52.2,79 46,73 46,65 C46,56 52,48 60,36 Z"
            fill={`url(#${bevelGrad})`}
            opacity="0.35"
          />
        </g>

        {!compact && (
          <g>
            {wordPaths.map((item) => (
              <g key={item.id}>
                <path d={item.d} fill="#C84B6B" opacity="0.35" transform="translate(1.8, 2.2)" />
                <path
                  d={item.d}
                  fill={theme === 'light' ? `url(#${mainPinkGrad})` : '#1F161A'}
                  stroke={`url(#${bevelGrad})`}
                  strokeWidth="0.6"
                />
              </g>
            ))}
            <path
              d="M364.0,25.0 Q364.0,34.0 373.0,34.0 Q364.0,34.0 364.0,43.0 Q364.0,34.0 355.0,34.0 Q364.0,34.0 364.0,25.0 Z"
              fill={`url(#${mainPinkGrad})`}
              filter={`url(#${dropShadow3D})`}
            />
            <text
              x="142"
              y="98"
              fill={theme === 'light' ? '#FFABB9' : '#C84B6B'}
              fontFamily="Inter, system-ui, sans-serif"
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="5.2"
            >
              LUXURY ROSE • BEAUTY MALL
            </text>
          </g>
        )}
      </svg>
    </motion.div>
  );
}
