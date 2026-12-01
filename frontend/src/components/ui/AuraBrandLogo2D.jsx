import React from 'react';

export const OUTER_PETALS = [
  'M 119.9 35.4 C 149.5 32.8, 185 25.9, 208.5 50.1 C 230.1 72.5, 232.3 106.6, 230.9 133.4 A 16 16 0 0 1 198.9 131.7 C 199.9 112, 195.5 91.3, 181.2 76.6 C 165.7 60.5, 144.2 50.3, 121.4 52.3 A 8.5 8.5 0 0 1 119.9 35.4 Z',
  'M 212.3 167.3 C 199.7 194.2, 187.9 228.5, 155.2 236.7 C 125 244.2, 94.4 229, 71.9 214.4 A 16 16 0 0 1 89.3 187.5 C 105.9 198.3, 126 204.8, 146 199.8 C 167.6 194.4, 187.2 180.9, 196.9 160.1 A 8.5 8.5 0 0 1 212.3 167.3 Z',
  'M 51.8 181.3 C 34.8 157, 11 129.7, 20.3 97.2 C 28.9 67.3, 57.3 48.4, 81.2 36.2 A 16 16 0 0 1 95.8 64.7 C 78.2 73.7, 62.5 87.9, 56.9 107.7 C 50.7 129.1, 52.6 152.8, 65.7 171.6 A 8.5 8.5 0 0 1 51.8 181.3 Z'
];

export const MID_PETALS = [
  'M 174.7 95.3 C 184.8 109.8, 196.8 126.2, 191.8 145 C 187.2 162.3, 170.6 173, 157.1 180.5 A 12 12 0 0 1 145.5 159.5 C 154 154.7, 163 148.3, 165.7 138 C 168.6 126.9, 169.5 114.1, 162.4 103.9 A 7.5 7.5 0 0 1 174.7 95.3 Z',
  'M 133 184.8 C 115.4 186.3, 95.2 188.5, 81.4 174.7 C 68.7 162.1, 67.7 142.4, 68 127 A 12 12 0 0 1 92 127.4 C 91.8 137.2, 93 148.1, 100.5 155.6 C 108.6 163.7, 119.3 170.9, 131.7 169.8 A 7.5 7.5 0 0 1 133 184.8 Z',
  'M 76.3 103.9 C 83.8 87.9, 92 69.3, 110.8 64.3 C 128.1 59.6, 145.6 68.6, 158.9 76.6 A 12 12 0 0 1 146.5 97.1 C 138.2 92.1, 128.1 87.6, 117.9 90.3 C 106.7 93.3, 95.2 99, 89.9 110.3 A 7.5 7.5 0 0 1 76.3 103.9 Z'
];

export const CORE_BUD =
  'M 109.1 126.3 C 110.6 108.3, 133.5 98, 145.9 114.4 C 157.2 129.2, 141.1 144.5, 128 144.5 A 5.8 5.8 0 0 1 128 133 C 132.1 133, 137.1 128.4, 133.6 123.8 C 129.7 118.7, 120.2 119.5, 119.5 127.3 A 5.3 5.3 0 0 1 109.1 126.3 Z';

/**
 * AuraMonogramEmblem — "La Rose Géométrique" (Built per logo-design-skill)
 * - Sculpted 3-tier Fibonacci spiral rose constructed from exact circular arcs & polar Béziers
 * - Solid filled geometry with clean negative-space channels (verified crisp from 16px to 256px)
 * - Optical irradiation compensation (`scale(0.97)`) on dark surfaces
 */
export function AuraMonogramEmblem({
  theme = 'dark', // 'dark' (on light canvas) | 'light' (on dark canvas)
  size,
  className = '',
  style = {}
}) {
  const isLight = theme === 'light';
  const petalFill = isLight ? '#F0C0D0' : '#A82E58';
  const coreFill = isLight ? '#FADCE6' : '#C94B76';

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 256 256"
      fill="none"
      width={size}
      height={size}
      className={className}
      style={{ display: 'block', flexShrink: 0, ...style }}
      role="img"
      aria-label="Aura Rose Emblem"
    >
      <g transform={isLight ? 'translate(128 128) scale(0.97) translate(-128 -128)' : undefined}>
        {OUTER_PETALS.map((d, idx) => (
          <path key={`outer-${idx}`} className="aura-rose-outer" d={d} fill={petalFill} />
        ))}
        {MID_PETALS.map((d, idx) => (
          <path key={`mid-${idx}`} className="aura-rose-mid" d={d} fill={petalFill} />
        ))}
        <path className="aura-rose-core" d={CORE_BUD} fill={coreFill} />
      </g>
    </svg>
  );
}

/**
 * AuraBrandLogo2D — Parisian Maison Editorial Brand Lockup
 * Sculptural Geometric Rose mark + refined Cormorant Garamond wordmark.
 */
export default function AuraBrandLogo2D({
  theme = 'dark', // 'dark' (on light canvas) | 'light' (on dark canvas)
  size = 'md',    // 'sm' | 'md' | 'lg' | 'xl'
  compact = false,
  height,
  showTagline = true,
  className = '',
  onClick
}) {
  const isLight = theme === 'light';

  let pixelHeight = 46;
  if (typeof height === 'number') {
    pixelHeight = height;
  } else if (size === 'sm') {
    pixelHeight = 36;
  } else if (size === 'lg') {
    pixelHeight = 56;
  } else if (size === 'xl') {
    pixelHeight = 68;
  }

  if (compact) {
    return (
      <div
        onClick={onClick}
        className={`inline-flex items-center justify-center cursor-pointer select-none transition-transform duration-300 hover:scale-105 ${className}`}
        title="AURA BEAUTY MALL"
      >
        <AuraMonogramEmblem theme={theme} size={pixelHeight} />
      </div>
    );
  }

  const wordmarkColor = isLight ? '#FAF5F7' : '#211218';
  const subtitleColor = isLight ? '#E8B6C7' : '#A82E58';
  const dividerColor = isLight ? 'rgba(240, 192, 208, 0.32)' : 'rgba(168, 46, 88, 0.28)';

  return (
    <div
      onClick={onClick}
      className={`inline-flex items-center cursor-pointer select-none transition-opacity duration-300 hover:opacity-90 ${className}`}
      style={{ whiteSpace: 'nowrap', lineHeight: 1 }}
      title="AURA BEAUTY MALL — Maison de Beauté · Haute Cosmétique"
      role="img"
      aria-label="AURA BEAUTY MALL"
    >
      <AuraMonogramEmblem theme={theme} size={pixelHeight} />

      <span
        aria-hidden="true"
        style={{
          width: '1px',
          height: `${Math.round(pixelHeight * 0.56)}px`,
          backgroundColor: dividerColor,
          margin: '0 13px 0 11px',
          flexShrink: 0
        }}
      />

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          whiteSpace: 'nowrap'
        }}
      >
        <span
          style={{
            fontFamily: "'Cormorant Garamond', 'Playfair Display', Georgia, serif",
            fontSize: `${Math.round(pixelHeight * 0.54)}px`,
            fontWeight: 600,
            letterSpacing: '0.28em',
            lineHeight: 1,
            color: wordmarkColor,
            paddingRight: '0.06em'
          }}
        >
          AURA
        </span>

        {showTagline && (
          <span
            style={{
              fontFamily: "'Plus Jakarta Sans', 'Inter', sans-serif",
              fontSize: `${Math.max(7.5, Math.round(pixelHeight * 0.185))}px`,
              fontWeight: 600,
              letterSpacing: '0.36em',
              lineHeight: 1.1,
              textTransform: 'uppercase',
              color: subtitleColor,
              marginTop: `${Math.max(3, Math.round(pixelHeight * 0.085))}px`
            }}
          >
            BEAUTY MALL
          </span>
        )}
      </div>
    </div>
  );
}
