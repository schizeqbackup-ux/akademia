import React from 'react';

interface Props {
  game: 'words' | 'crossword' | 'math' | 'dictionary';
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
        <circle cx="60" cy="60" r="48" fill="#FACC15" fillOpacity="0.18" />
        {/* Horizontal word (bigger, bolder cells) */}
        <rect x="8" y="43" width="32" height="32" rx="8" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
        <text x="13" y="53" fill="#130D1E" fontSize="9" fontWeight="800">1→</text>
        <text x="24" y="67" textAnchor="middle" fill="#130D1E" fontSize="19" fontWeight="800" fontFamily="Fredoka, sans-serif">A</text>

        <rect x="44" y="43" width="32" height="32" rx="8" fill="#34D399" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="60" y="67" textAnchor="middle" fill="#130D1E" fontSize="19" fontWeight="800" fontFamily="Fredoka, sans-serif">U</text>

        <rect x="80" y="43" width="32" height="32" rx="8" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="2.5" />
        <text x="96" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Fredoka, sans-serif">T</text>

        {/* Vertical intersecting cells */}
        <rect x="44" y="7" width="32" height="32" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="49" y="17" fill="#FEF08A" fontSize="9" fontWeight="800">2↓</text>
        <text x="60" y="31" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Fredoka, sans-serif">B</text>

        <rect x="44" y="79" width="32" height="32" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="60" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Fredoka, sans-serif">S</text>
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

  // Dictionary (Picture Book + Speaker)
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="#8B5CF6" fillOpacity="0.2" />
      {/* Open Book */}
      <path d="M18 36 Q38 30 58 38 V92 Q38 84 18 90 Z" fill="#FDF2F8" stroke="#8B5CF6" strokeWidth="3" strokeLinejoin="round" />
      <path d="M102 36 Q82 30 62 38 V92 Q82 84 102 90 Z" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="3" strokeLinejoin="round" />
      <path d="M60 38 V92" stroke="#6D28D9" strokeWidth="3" />
      {/* Cute apple picture on left page */}
      <circle cx="38" cy="60" r="11" fill="#FF5CA8" />
      <path d="M38 49 Q41 44 45 46" stroke="#22C55E" strokeWidth="2.8" strokeLinecap="round" />
      {/* Clean text lines on right page */}
      <rect x="70" y="50" width="22" height="5" rx="2.5" fill="#8B5CF6" />
      <rect x="70" y="61" width="18" height="4.5" rx="2.2" fill="#C084FC" />
      <rect x="70" y="71" width="20" height="4.5" rx="2.2" fill="#C084FC" />
      {/* Sound wave badge */}
      <circle cx="92" cy="30" r="13" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M87 28 H90 L94 24 V36 L90 32 H87 Z" fill="#130D1E" />
      <path d="M97 27 Q100 30 97 33" stroke="#130D1E" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
