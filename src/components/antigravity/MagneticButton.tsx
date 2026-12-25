import { ReactNode, useRef } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

interface MagneticButtonProps {
  children: ReactNode;
  onClick?: () => void;
  type?: 'button' | 'submit' | 'reset';
  className?: string;
  ariaLabel?: string;
  ariaPressed?: boolean;
  ariaCurrent?: 'page' | undefined;
  ariaChecked?: boolean;
  role?: string;
  title?: string;
  disabled?: boolean;
  strength?: number;
}

/**
 * Buton cu micro-interacțiune "magnetic hover" (exclusiv transform GPU)
 * și feedback fluid la atingere pe mobile (tap scale).
 */
export default function MagneticButton({
  children,
  onClick,
  type = 'button',
  className = '',
  ariaLabel,
  ariaPressed,
  ariaCurrent,
  ariaChecked,
  role,
  title,
  disabled = false,
  strength = 0.18,
}: MagneticButtonProps) {
  const ref = useRef<HTMLButtonElement | null>(null);
  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const x = useSpring(rawX, { stiffness: 320, damping: 24, mass: 0.5 });
  const y = useSpring(rawY, { stiffness: 320, damping: 24, mass: 0.5 });

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (disabled || e.pointerType === 'touch' || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const relX = e.clientX - (rect.left + rect.width / 2);
    const relY = e.clientY - (rect.top + rect.height / 2);
    rawX.set(Math.max(-6, Math.min(6, relX * strength)));
    rawY.set(Math.max(-5, Math.min(5, relY * strength)));
  };

  const handlePointerLeave = () => {
    rawX.set(0);
    rawY.set(0);
  };

  return (
    <motion.button
      ref={ref}
      type={type}
      role={role}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={ariaPressed}
      aria-current={ariaCurrent}
      aria-checked={ariaChecked}
      title={title}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      style={{ x, y }}
      whileTap={disabled ? undefined : { scale: 0.96 }}
      whileHover={disabled ? undefined : { scale: 1.02 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className={className}
    >
      {children}
    </motion.button>
  );
}
