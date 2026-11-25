import React from 'react';
import { motion } from 'framer-motion';
import AuraBrandLogo2D, { AuraMonogramEmblem } from './AuraBrandLogo2D';

/**
 * AuraBrandLogo3D — Subtle Editorial Hover Wrapper for Parisian Botanical Rose Identity
 * Zero loud drop-shadows or plastic glow; pure haute-couture restraint.
 */
export default function AuraBrandLogo3D({
  mode = 'master',
  theme = 'dark',
  animated = false,
  compact = false,
  height,
  className = 'h-11 w-auto',
  onClick
}) {
  if (animated) {
    return (
      <motion.div
        onClick={onClick}
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
        className={`relative inline-flex items-center justify-center select-none cursor-pointer ${className}`}
      >
        <AuraMonogramEmblem theme={theme} className="w-24 h-24" />
      </motion.div>
    );
  }

  if (compact) {
    return (
      <motion.div
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.96 }}
        transition={{ type: 'spring', stiffness: 320, damping: 24 }}
        className={`inline-flex items-center justify-center cursor-pointer select-none ${className}`}
        title="Aura Beauty Mall"
      >
        <AuraMonogramEmblem theme={theme} className="w-full h-full" />
      </motion.div>
    );
  }

  return (
    <motion.div
      onClick={onClick}
      whileHover={{ opacity: 0.88 }}
      whileTap={{ scale: 0.985 }}
      transition={{ duration: 0.25, ease: 'easeOut' }}
      className={`inline-flex items-center cursor-pointer select-none ${className}`}
      title="Aura Beauty Mall — Maison de Beauté · Haute Cosmétique"
    >
      <AuraBrandLogo2D theme={theme} height={height || 44} />
    </motion.div>
  );
}
