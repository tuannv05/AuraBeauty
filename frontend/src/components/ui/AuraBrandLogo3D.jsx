import React, { useId } from 'react';
import { motion } from 'framer-motion';

/**
 * AuraBrandLogo3D - Logo 3D Luxury Rose chủ đạo màu hồng dành cho phái đẹp
 * Tích hợp đổ bóng/chiếu sáng 3D đa tầng SVG và hiệu ứng nghiêng phối cảnh 3D Framer Motion 60 FPS
 * @param {'dark' | 'light'} theme - 'dark' (chữ tối trên Header sáng), 'light' (chữ trắng hồng trên nền Intro tối)
 * @param {boolean} animated - Bật hiệu ứng Intro 3D 5 cảnh hoành tráng
 * @param {boolean} compact - Chỉ hiển thị biểu tượng 3D (dùng cho Mobile/Favicon/Sidebar)
 * @param {string} className - Class CSS tùy biến kích thước
 * @param {function} onClick - Sự kiện click điều hướng
 */
export default function AuraBrandLogo3D({
  theme = 'dark',
  animated = false,
  compact = false,
  className = 'h-12 w-auto',
  onClick,
}) {
  const uid = useId().replace(/:/g, '');
  const maskId = `aura-3d-mask-${uid}`;
  const mainPinkGrad = `aura-pink-3d-${uid}`;
  const bevelGrad = `aura-bevel-3d-${uid}`;
  const petalGlow = `aura-petal-glow-${uid}`;
  const dropShadow3D = `aura-shadow-3d-${uid}`;

  // Kịch bản 3 đường quỹ đạo 3D cắt qua mặt nạ (Scene 3)
  const ellipses = [
    { cx: 6, cy: -64, rx: 150, ry: 150, delay: 0.45 },
    { cx: 138, cy: -80, rx: 150, ry: 150, delay: 0.62 },
    { cx: 190, cy: 15, rx: 150, ry: 150, delay: 0.78 },
  ];

  // 3 Hạt nhân tinh chất (Scene 4)
  const circles = [
    { cx: 87, cy: 61.2, r: 9, delay: 0.85 },
    { cx: 41, cy: 35, r: 6, delay: 0.95 },
    { cx: 53, cy: 78, r: 7, delay: 1.05 },
  ];

  // Cụm chữ A - U - R - A vector (Scene 5)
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
      whileHover={
        !animated
          ? { rotateY: 10, rotateX: -6, scale: 1.04 }
          : undefined
      }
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
          {/* 1. Gradient Khối 3D Hồng Chủ Đạo (Rose Quartz -> Deep Berry Pink) */}
          <linearGradient id={mainPinkGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFE4EC" />
            <stop offset="35%" stopColor="#FFABB9" />
            <stop offset="75%" stopColor="#E86F88" />
            <stop offset="100%" stopColor="#B83B5E" />
          </linearGradient>

          {/* 2. Gradient Viền Vát Kim Loại 3D (3D Rose-Gold Bevel Rim) */}
          <linearGradient id={bevelGrad} x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#D4AF37" />
            <stop offset="50%" stopColor="#FFF0F5" />
            <stop offset="100%" stopColor="#FF8DA1" />
          </linearGradient>

          {/* 3. Ánh sáng phản xạ vòm 3D (Specular Highlight trên cánh hoa) */}
          <radialGradient id={petalGlow} cx="30%" cy="25%" r="65%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.9" />
            <stop offset="45%" stopColor="#FFABB9" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#B83B5E" stopOpacity="0" />
          </radialGradient>

          {/* 4. Bộ lọc Đổ bóng 3D Đa Tầng (3D Extrusion & Pink Glow Filter) */}
          <filter id={dropShadow3D} x="-25%" y="-25%" width="150%" height="150%">
            <feDropShadow dx="0" dy="6" stdDeviation="6" floodColor="#C84B6B" floodOpacity="0.45" />
            <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#FFABB9" floodOpacity="0.6" />
          </filter>

          {/* 5. Mặt nạ cắt 5 cảnh chuẩn file intro_logo */}
          <mask id={maskId} x="0" y="0" width="100%" height="100%">
            <rect width="93.237" height="93.237" x="13.4" y="13.678" fill="#FFFFFF" />

            {circles.map((c, idx) => (
              <motion.circle
                key={idx}
                fill="#000000"
                cx={c.cx}
                cy={c.cy}
                r={c.r}
                initial={animated ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 1 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.4, delay: animated ? c.delay : 0, ease: [0.65, 0, 0.35, 1] }}
                style={{ transformOrigin: `${c.cx}px ${c.cy}px` }}
              />
            ))}

            {ellipses.map((el, idx) => (
              <motion.ellipse
                key={idx}
                fill="none"
                stroke="#000000"
                strokeMiterlimit="10"
                initial={
                  animated
                    ? { cx: 100, cy: 150, rx: 180, ry: 180, strokeWidth: 60, opacity: 0 }
                    : { cx: el.cx, cy: el.cy, rx: el.rx, ry: el.ry, strokeWidth: 2.4, opacity: 1 }
                }
                animate={{
                  cx: el.cx,
                  cy: el.cy,
                  rx: el.rx,
                  ry: el.ry,
                  strokeWidth: 2.4,
                  opacity: 1,
                }}
                transition={{ duration: 0.48, delay: animated ? el.delay : 0, ease: 'easeOut' }}
              />
            ))}
          </mask>
        </defs>

        {/* LỚP ĐẾ 3D EXTRUSION (Tạo độ dày khối pha lê hồng phía sau) */}
        <motion.rect
          width="93.237"
          height="93.237"
          x="16.5"
          y="18.5"
          rx="15"
          ry="15"
          fill="#8E244D"
          opacity="0.45"
          initial={
            animated
              ? { scale: 0, rotate: 90, rx: 50, ry: 50, opacity: 0 }
              : { scale: 1, rotate: -45, rx: 15, ry: 15, opacity: 0.45 }
          }
          animate={{ scale: 1, rotate: -45, rx: 15, ry: 15, opacity: 0.45 }}
          transition={{ duration: 0.6, delay: animated ? 0.38 : 0, ease: 'easeOut' }}
          style={{ transformOrigin: '63px 65px', filter: 'blur(3px)' }}
        />

        {/* KHỐI KIM CƯƠNG HỒNG 3D CHÍNH (#iso) + MẶT NẠ QUỸ ĐẠO */}
        <motion.g
          filter={`url(#${dropShadow3D})`}
          initial={
            animated
              ? { scale: 0, rotate: 90, opacity: 0 }
              : { scale: 1, rotate: 0, opacity: 1 }
          }
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ duration: 0.55, ease: 'easeOut' }}
          style={{ transformOrigin: '60.018px 60.296px' }}
        >
          <motion.rect
            id="iso"
            width="93.237"
            height="93.237"
            x="13.4"
            y="13.678"
            fill={`url(#${mainPinkGrad})`}
            stroke={`url(#${bevelGrad})`}
            strokeWidth="2.2"
            mask={`url(#${maskId})`}
            initial={
              animated
                ? { rotate: 90, rx: 50, ry: 50 }
                : { rotate: -45, rx: 15, ry: 15 }
            }
            animate={{ rotate: -45, rx: 15, ry: 15 }}
            transition={{ duration: 0.55, delay: animated ? 0.42 : 0, ease: 'easeOut' }}
            style={{ transformOrigin: '60.018px 60.296px' }}
          />

          {/* Lớp phủ vòm sáng 3D Specular Highlight & Cánh hoa hồng */}
          <motion.rect
            width="93.237"
            height="93.237"
            x="13.4"
            y="13.678"
            rx="15"
            ry="15"
            fill={`url(#${petalGlow})`}
            mask={`url(#${maskId})`}
            initial={{ rotate: -45 }}
            animate={{ rotate: -45 }}
            style={{ transformOrigin: '60.018px 60.296px', pointerEvents: 'none' }}
          />

          {/* Biểu tượng Nụ Hồng / Giọt Tinh Chất 3D ở tâm viên kim cương */}
          <motion.path
            d="M60,36 C68,48 74,56 74,65 C74,73 67.8,79 60,79 C52.2,79 46,73 46,65 C46,56 52,48 60,36 Z"
            fill={`url(#${bevelGrad})`}
            opacity="0.35"
            initial={animated ? { scale: 0, opacity: 0 } : { scale: 1, opacity: 0.35 }}
            animate={{ scale: 1, opacity: 0.35 }}
            transition={{ duration: 0.5, delay: animated ? 0.9 : 0 }}
            style={{ transformOrigin: '60px 60px' }}
          />
        </motion.g>

        {/* CỤM CHỮ THƯƠNG HIỆU 3D: A - U - R - A + NGÔI SAO LẤP LÁNH */}
        {!compact && (
          <g>
            {wordPaths.map((item, index) => (
              <g key={item.id}>
                {/* Lớp bóng 3D của chữ */}
                <motion.path
                  d={item.d}
                  fill="#C84B6B"
                  opacity="0.35"
                  transform="translate(1.8, 2.2)"
                  initial={animated ? { opacity: 0, scale: 0.8, x: -20 } : { opacity: 0.35, scale: 1, x: 0 }}
                  animate={{ opacity: 0.35, scale: 1, x: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 12,
                    delay: animated ? 0.95 + index * 0.06 : 0,
                  }}
                />
                {/* Lớp mặt chữ chính ánh hồng 3D */}
                <motion.path
                  d={item.d}
                  fill={theme === 'light' ? `url(#${mainPinkGrad})` : '#1F161A'}
                  stroke={`url(#${bevelGrad})`}
                  strokeWidth="0.6"
                  initial={animated ? { opacity: 0, scale: 0.8, x: -20 } : { opacity: 1, scale: 1, x: 0 }}
                  animate={{ opacity: 1, scale: 1, x: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 12,
                    delay: animated ? 0.95 + index * 0.06 : 0,
                  }}
                  style={{ transformOrigin: 'left center' }}
                />
              </g>
            ))}

            {/* Ngôi sao 4 cánh 3D Rose Sparkle */}
            <motion.path
              d="M364.0,25.0 Q364.0,34.0 373.0,34.0 Q364.0,34.0 364.0,43.0 Q364.0,34.0 355.0,34.0 Q364.0,34.0 364.0,25.0 Z"
              fill={`url(#${mainPinkGrad})`}
              filter={`url(#${dropShadow3D})`}
              initial={animated ? { scale: 0, rotate: -90 } : { scale: 1, rotate: 0 }}
              animate={{ scale: [1, 1.2, 1], rotate: 0 }}
              transition={{
                scale: { repeat: Infinity, duration: 2.8, ease: 'easeInOut' },
                rotate: { duration: 0.6, delay: animated ? 1.25 : 0 },
              }}
              style={{ transformOrigin: '364px 34px' }}
            />

            {/* Dòng chữ phụ nữ tính: LUXURY ROSE • BEAUTY MALL */}
            <motion.text
              x="142"
              y="98"
              fill={theme === 'light' ? '#FFABB9' : '#C84B6B'}
              fontFamily="Inter, system-ui, sans-serif"
              fontSize="8.5"
              fontWeight="700"
              letterSpacing="5.2"
              initial={animated ? { opacity: 0, y: 8 } : { opacity: 1, y: 0 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: animated ? 1.3 : 0 }}
            >
              LUXURY ROSE • BEAUTY MALL
            </motion.text>
          </g>
        )}
      </svg>
    </motion.div>
  );
}
