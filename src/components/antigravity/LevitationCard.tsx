import { ReactNode } from 'react';
import { motion } from 'framer-motion';

interface LevitationCardProps {
  children: ReactNode;
  className?: string;
  variant?: 'default' | 'gold';
  floatDelay?: number;
  floatDistance?: number;
  floatDuration?: number;
  disableFloat?: boolean;
}

/**
 * Card glassmorphism cu bordură gradient subtilă și levitație continuă
 * foarte lentă (exclusiv transform GPU pentru 60fps pe mobile).
 */
export default function LevitationCard({
  children,
  className = '',
  variant = 'default',
  floatDelay = 0,
  floatDistance = 4,
  floatDuration = 8.5,
  disableFloat = false,
}: LevitationCardProps) {
  const surfaceClass = variant === 'gold' ? 'frost-glass-gold' : 'frost-glass';

  if (disableFloat) {
    return (
      <div className={`${surfaceClass} frost-hairline-top ${className}`}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      animate={{ y: [-floatDistance, floatDistance, -floatDistance] }}
      transition={{
        duration: floatDuration,
        repeat: Infinity,
        ease: 'easeInOut',
        delay: floatDelay,
      }}
      className={`${surfaceClass} frost-hairline-top gpu-layer ${className}`}
    >
      {children}
    </motion.div>
  );
}
