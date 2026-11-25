import React from 'react';
import AuraBrandLogo2D from './AuraBrandLogo2D';

/**
 * AuraBrandLogo — Delegates to AuraBrandLogo2D (Emerald & Champagne Couture Vector Identity)
 */
export default function AuraBrandLogo({
  variant = 'dark', // 'dark' | 'light' | 'compact' | 'gold' | 'rose'
  size = 'md',
  showTagline = true,
  className = '',
  onClick
}) {
  const isLight = variant === 'light' || variant === 'gold';
  const isCompact = variant === 'compact';

  return (
    <AuraBrandLogo2D
      theme={isLight ? 'light' : 'dark'}
      size={size}
      compact={isCompact}
      showTagline={showTagline}
      className={className}
      onClick={onClick}
    />
  );
}
