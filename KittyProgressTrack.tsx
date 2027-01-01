import React from 'react';
import { motion } from 'framer-motion';

interface KittyProgressTrackProps {
  current: number;
  total: number;
  className?: string;
}

export const KittyProgressTrack: React.FC<KittyProgressTrackProps> = ({
  current,
  total,
  className = '',
}) => {
  const safeTotal = Math.max(1, total);
  const clamped = Math.max(0, Math.min(current, safeTotal));
  const pct = Math.round((clamped / safeTotal) * 100);

  return (
    <div
      className={`flex items-center gap-2.5 bg-plum-900/95 border-2 border-white/25 rounded-2xl px-3 py-1.5 shadow-lg min-w-[170px] sm:min-w-[230px] max-w-[300px] ${className}`}
      aria-label={`${clamped} / ${safeTotal}`}
    >
      {/* Track */}
      <div className="relative flex-1 h-7 flex items-center">
        {/* Background dotted rail */}
        <div className="w-full h-2.5 rounded-full bg-plum-950/90 border border-white/15 overflow-hidden relative">
          {/* Filled trail */}
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-candy-pink via-candy-purple to-candy-mint"
            initial={false}
            animate={{ width: `${pct}%` }}
            transition={{ type: 'spring', stiffness: 220, damping: 24 }}
          />
        </div>

        {/* Paw step markers */}
        <div className="absolute inset-x-1 top-1/2 -translate-y-1/2 flex items-center justify-between pointer-events-none">
          {Array.from({ length: safeTotal }).map((_, i) => {
            const done = i < clamped;
            return (
              <span
                key={i}
                className={`text-[9px] leading-none transition-all duration-300 ${
                  done ? 'opacity-100 scale-110' : 'opacity-35 scale-90'
                }`}
              >
                🐾
              </span>
            );
          })}
        </div>

        {/* Walking Kitty Marker */}
        <motion.div
          className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 z-10 pointer-events-none select-none"
          initial={false}
          animate={{ left: `${Math.min(96, Math.max(4, pct))}%` }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-white shadow-md border-2 border-candy-pink text-sm leading-none">
            🐱
          </span>
        </motion.div>
      </div>

      {/* Finish goal + counter */}
      <div className="flex items-center gap-1 shrink-0">
        <span className="text-base leading-none">{clamped >= safeTotal ? '🎉' : '⭐'}</span>
        <span className="text-xs font-extrabold text-pink-100 tabular-nums">
          {clamped}/{safeTotal}
        </span>
      </div>
    </div>
  );
};
