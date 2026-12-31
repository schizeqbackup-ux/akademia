import React from 'react';
import { CardTier, Locale } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';

interface CardFrameProps {
  tier: 0 | CardTier;
  locale: Locale;
  className?: string;
  children: React.ReactNode;
}

export function getTierLabel(tier: CardTier, locale: Locale): string {
  const t = UI_TEXT[locale];
  if (tier === 4) return t.tierRainbow;
  if (tier === 3) return t.tierGold;
  if (tier === 2) return t.tierFoil;
  return t.tierCommon;
}

export function getTierBadgeClasses(tier: CardTier): string {
  if (tier === 4) return 'rainbow-border text-plum-950 font-extrabold shadow';
  if (tier === 3) return 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-plum-950 font-extrabold shadow';
  if (tier === 2) return 'bg-gradient-to-r from-slate-200 via-white to-purple-200 text-plum-950 font-bold shadow';
  return 'bg-plum-700 text-purple-100 font-bold';
}

export const CardFrame: React.FC<CardFrameProps> = ({
  tier,
  className = '',
  children,
}) => {
  if (tier === 0) {
    return (
      <div
        className={`relative rounded-3xl bg-plum-950/75 border-2 border-white/10 overflow-hidden ${className}`}
      >
        {children}
      </div>
    );
  }

  if (tier === 4) {
    // Rainbow Secret Rare: animated prismatic outer border + holographic sheen
    return (
      <div className={`relative rounded-3xl p-[3px] rainbow-border shadow-xl shadow-candy-pink/25 ${className}`}>
        <div className="relative w-full h-full rounded-[21px] bg-gradient-to-b from-plum-800 via-plum-900 to-plum-950 overflow-hidden flex flex-col items-center justify-between">
          <div className="absolute inset-0 rainbow-shimmer opacity-45 pointer-events-none" />
          {children}
        </div>
      </div>
    );
  }

  if (tier === 3) {
    // Gold: metallic golden frame + warm shimmer
    return (
      <div
        className={`relative rounded-3xl bg-gradient-to-b from-amber-900/50 via-plum-900 to-plum-950 border-2 border-candy-gold shadow-xl shadow-candy-gold/25 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 gold-shimmer opacity-55 pointer-events-none" />
        {children}
      </div>
    );
  }

  if (tier === 2) {
    // Foil: silver-pearl border + diagonal metallic sheen
    return (
      <div
        className={`relative rounded-3xl bg-gradient-to-b from-slate-800/80 via-plum-900 to-plum-950 border-2 border-slate-200/80 shadow-lg shadow-purple-300/15 overflow-hidden ${className}`}
      >
        <div className="absolute inset-0 foil-shimmer opacity-60 pointer-events-none" />
        {children}
      </div>
    );
  }

  // Tier 1: Common
  return (
    <div
      className={`relative rounded-3xl bg-plum-900/90 border-2 border-candy-pink/40 shadow-lg overflow-hidden ${className}`}
    >
      {children}
    </div>
  );
};
