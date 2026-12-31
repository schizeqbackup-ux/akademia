import React from 'react';

interface Props {
  game: 'words' | 'crossword' | 'math' | 'rebus';
  className?: string;
}

export const GameTileArtwork: React.FC<Props> = ({ game, className = 'w-24 h-24' }) => {
  if (game === 'words') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        {/* Soft glow circle */}
        <circle cx="60" cy="48" r="36" fill="#FF5CA8" fillOpacity="0.18" />
        {/* Cute mini cat */}
        <path d="M40 42 L37 22 L53 31 Z" fill="#FFE4F0" />
        <path d="M41 39 L39 27 L50 32 Z" fill="#FF5CA8" />
        <path d="M80 42 L83 22 L67 31 Z" fill="#FFE4F0" />
        <path d="M79 39 L81 27 L70 32 Z" fill="#FF5CA8" />
        <ellipse cx="60" cy="49" rx="22" ry="18" fill="#FFE4F0" />
        <circle cx="52" cy="47" r="3" fill="#1D132E" />
        <circle cx="68" cy="47" r="3" fill="#1D132E" />
        <ellipse cx="46" cy="52" rx="3.5" ry="2" fill="#FF94C6" />
        <ellipse cx="74" cy="52" rx="3.5" ry="2" fill="#FF94C6" />
        <path d="M58 51 L62 51 L60 54 Z" fill="#FF5CA8" />
        {/* 3 Letter Blocks: A B C */}
        <rect x="14" y="74" width="28" height="30" rx="8" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="2" />
        <text x="28" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Fredoka, sans-serif">K</text>
        <rect x="46" y="70" width="28" height="30" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
        <text x="60" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Fredoka, sans-serif">O</text>
        <rect x="78" y="74" width="28" height="30" rx="8" fill="#34D399" stroke="#D1FAE5" strokeWidth="2" />
        <text x="92" y="95" textAnchor="middle" fill="#130D1E" fontSize="18" fontWeight="800" fontFamily="Fredoka, sans-serif">T</text>
      </svg>
    );
  }

  if (game === 'crossword') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="#FACC15" fillOpacity="0.14" />
        {/* Horizontal word */}
        <rect x="16" y="42" width="26" height="26" rx="6" fill="#FACC15" stroke="#FEF08A" strokeWidth="2" />
        <text x="21" y="51" fill="#130D1E" fontSize="8" fontWeight="800">1</text>
        <text x="29" y="61" textAnchor="middle" fill="#130D1E" fontSize="15" fontWeight="800">A</text>

        <rect x="46" y="42" width="26" height="26" rx="6" fill="#34D399" stroke="#FFFFFF" strokeWidth="2" />
        <text x="51" y="51" fill="#130D1E" fontSize="8" fontWeight="800">2</text>
        <text x="59" y="61" textAnchor="middle" fill="#130D1E" fontSize="15" fontWeight="800">U</text>

        <rect x="76" y="42" width="26" height="26" rx="6" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="2" />
        <text x="89" y="61" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800">T</text>

        {/* Vertical intersecting cells */}
        <rect x="46" y="12" width="26" height="26" rx="6" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
        <text x="59" y="31" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800">B</text>

        <rect x="46" y="72" width="26" height="26" rx="6" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
        <text x="59" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800">S</text>
      </svg>
    );
  }

  if (game === 'math') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="#FF5CA8" fillOpacity="0.16" />
        {/* Two cute apples on left */}
        <circle cx="28" cy="46" r="13" fill="#EF4444" />
        <path d="M28 33 Q31 27 36 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="46" r="13" fill="#EF4444" />
        <path d="M46 33 Q49 27 54 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        {/* Plus sign */}
        <path d="M68 46 H80 M74 40 V52" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        {/* One apple on right */}
        <circle cx="96" cy="46" r="13" fill="#EF4444" />
        <path d="M96 33 Q99 27 104 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        {/* Bottom equation pills */}
        <rect x="18" y="74" width="84" height="30" rx="12" fill="#2B1B45" stroke="#FF5CA8" strokeWidth="2.5" />
        <text x="60" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily="Fredoka, sans-serif">2 + 1 = 3</text>
      </svg>
    );
  }

  // Rebus
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="#8B5CF6" fillOpacity="0.2" />
      {/* Sun icon */}
      <circle cx="32" cy="52" r="15" fill="#FACC15" />
      <path d="M32 29 V33 M32 71 V75 M9 52 H13 M51 52 H55 M16 36 L19 39 M45 65 L48 68 M48 36 L45 39 M19 65 L16 68" stroke="#FACC15" strokeWidth="3" strokeLinecap="round" />
      {/* Plus */}
      <path d="M58 52 H68 M63 47 V57" stroke="#FF5CA8" strokeWidth="4" strokeLinecap="round" />
      {/* Syllable pill */}
      <rect x="74" y="36" width="34" height="32" rx="10" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
      <text x="91" y="58" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="800" fontFamily="Fredoka, sans-serif">EK</text>
      {/* Sparkle badge */}
      <rect x="34" y="80" width="52" height="22" rx="11" fill="#34D399" />
      <text x="60" y="96" textAnchor="middle" fill="#130D1E" fontSize="14" fontWeight="800" fontFamily="Fredoka, sans-serif">= ? ✨</text>
    </svg>
  );
};
