import React from 'react';
import { motion } from 'framer-motion';

type Variant = 'pink' | 'purple' | 'gold' | 'mint' | 'dark';

interface GameButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: Variant;
  disabled?: boolean;
  className?: string;
  type?: 'button' | 'submit';
  title?: string;
  'aria-label'?: string;
}

const STYLES: Record<Variant, string> = {
  pink: 'bg-candy-pink text-white border-b-4 border-candy-pinkDark shadow-lg shadow-candy-pink/25',
  purple: 'bg-candy-purple text-white border-b-4 border-candy-purpleDark shadow-lg shadow-candy-purple/25',
  gold: 'bg-candy-gold text-plum-950 border-b-4 border-candy-goldDark shadow-lg shadow-candy-gold/25',
  mint: 'bg-candy-mint text-plum-950 border-b-4 border-candy-mintDark shadow-lg shadow-candy-mint/25',
  dark: 'bg-plum-800 text-white border-b-4 border-plum-950 border-t border-white/10',
};

export const GameButton: React.FC<GameButtonProps> = ({
  children,
  onClick,
  variant = 'pink',
  disabled = false,
  className = '',
  type = 'button',
  title,
  'aria-label': ariaLabel,
}) => {
  return (
    <motion.button
      type={type}
      title={title}
      aria-label={ariaLabel}
      whileTap={disabled ? undefined : { scale: 0.94, y: 2 }}
      transition={{ type: 'spring', stiffness: 500, damping: 25 }}
      disabled={disabled}
      onClick={onClick}
      className={`rounded-2xl font-bold tracking-wide flex items-center justify-center gap-2 transition-opacity ${
        STYLES[variant]
      } ${disabled ? 'opacity-40 pointer-events-none' : 'cursor-pointer active:border-b-0'} ${className}`}
    >
      {children}
    </motion.button>
  );
};
