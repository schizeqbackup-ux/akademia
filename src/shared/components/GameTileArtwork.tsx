import React from 'react';
import { Locale } from '../../core/types';

interface Props {
  game: 'words' | 'reading' | 'dictation' | 'crossword' | 'word-builder' | 'math' | 'memo' | 'paw-crown' | 'tetris' | 'arkanoid' | 'dictionary' | 'coloring' | 'dressup' | 'pet' | 'dolls' | 'gallery' | 'settings';
  className?: string;
  locale?: Locale;
}

export const GameTileArtwork: React.FC<Props> = ({ game, className = 'w-24 h-24', locale = 'pl' }) => {
  const writingExample = locale === 'en' ? 'CAT' : locale === 'nl' ? 'KAT' : 'KOT';
  const crosswordAcross = writingExample;
  const crosswordDown = locale === 'en' ? 'BAT' : locale === 'nl' ? 'MAT' : 'LOT';
  if (game === 'words') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="48" r="36" fill="#FF5CA8" fillOpacity="0.18" />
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
        <rect x="14" y="74" width="28" height="30" rx="8" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="2" />
        <text x="28" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Baloo 2, sans-serif">{writingExample[0]}</text>
        <rect x="46" y="70" width="28" height="30" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
        <text x="60" y="91" textAnchor="middle" fill="#FFFFFF" fontSize="18" fontWeight="800" fontFamily="Baloo 2, sans-serif">{writingExample[1]}</text>
        <rect x="78" y="74" width="28" height="30" rx="8" fill="#34D399" stroke="#D1FAE5" strokeWidth="2" />
        <text x="92" y="95" textAnchor="middle" fill="#130D1E" fontSize="18" fontWeight="800" fontFamily="Baloo 2, sans-serif">{writingExample[2]}</text>
      </svg>
    );
  }

  if (game === 'dictation') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <rect x="26" y="12" width="64" height="88" rx="10" fill="#FDF2F8" stroke="#F9A8D4" strokeWidth="4" />
        <path d="M40 37 H76 M40 50 H76 M40 63 H65" stroke="#8B5CF6" strokeWidth="5" strokeLinecap="round" />
        <path d="M69 84 L91 62 L101 72 L79 94 L66 98 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="3" strokeLinejoin="round" />
        <path d="M66 98 L69 84 L79 94 Z" fill="#FACC15" />
      </svg>
    );
  }

  if (game === 'reading') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="47" fill="#34D399" fillOpacity="0.18" />
        <path d="M16 33 Q37 27 58 37 V94 Q37 84 16 91 Z" fill="#FFF7ED" stroke="#34D399" strokeWidth="3" strokeLinejoin="round" />
        <path d="M104 33 Q83 27 62 37 V94 Q83 84 104 91 Z" fill="#FDF2F8" stroke="#34D399" strokeWidth="3" strokeLinejoin="round" />
        <path d="M60 37 V94" stroke="#0F766E" strokeWidth="3" />
        <path d="M26 48 H48 M26 58 H48 M26 68 H44 M72 48 H94 M72 58 H94 M72 68 H90" stroke="#8B5CF6" strokeWidth="3" strokeLinecap="round" />
        <path d="M44 79 L55 90 L79 66" stroke="#FF5CA8" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (game === 'crossword') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="48" fill="#FACC15" fillOpacity="0.18" />
        <rect x="8" y="43" width="32" height="32" rx="8" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" />
        <text x="13" y="53" fill="#130D1E" fontSize="9" fontWeight="800">1→</text>
        <text x="24" y="67" textAnchor="middle" fill="#130D1E" fontSize="19" fontWeight="800" fontFamily="Baloo 2, sans-serif">{crosswordAcross[0]}</text>

        <rect x="44" y="43" width="32" height="32" rx="8" fill="#34D399" stroke="#FFFFFF" strokeWidth="2.5" />
        <text x="60" y="67" textAnchor="middle" fill="#130D1E" fontSize="19" fontWeight="800" fontFamily="Baloo 2, sans-serif">{crosswordAcross[1]}</text>

        <rect x="80" y="43" width="32" height="32" rx="8" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="2.5" />
        <text x="96" y="67" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Baloo 2, sans-serif">{crosswordAcross[2]}</text>

        <rect x="44" y="7" width="32" height="32" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="49" y="17" fill="#FEF08A" fontSize="9" fontWeight="800">2↓</text>
        <text x="60" y="31" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Baloo 2, sans-serif">{crosswordDown[0]}</text>

        <rect x="44" y="79" width="32" height="32" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="60" y="103" textAnchor="middle" fill="#FFFFFF" fontSize="19" fontWeight="800" fontFamily="Baloo 2, sans-serif">{crosswordDown[2]}</text>
      </svg>
    );
  }

  if (game === 'math') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="44" fill="#FF5CA8" fillOpacity="0.16" />
        <circle cx="28" cy="46" r="13" fill="#EF4444" />
        <path d="M28 33 Q31 27 36 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        <circle cx="46" cy="46" r="13" fill="#EF4444" />
        <path d="M46 33 Q49 27 54 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        <path d="M68 46 H80 M74 40 V52" stroke="#FACC15" strokeWidth="4.5" strokeLinecap="round" />
        <circle cx="96" cy="46" r="13" fill="#EF4444" />
        <path d="M96 33 Q99 27 104 29" stroke="#22C55E" strokeWidth="3" strokeLinecap="round" />
        <rect x="18" y="74" width="84" height="30" rx="12" fill="#2B1B45" stroke="#FF5CA8" strokeWidth="2.5" />
        <text x="60" y="95" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="800" fontFamily="Baloo 2, sans-serif">2 + 1 = 3</text>
      </svg>
    );
  }

  if (game === 'arkanoid') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="47" fill="#F472B6" fillOpacity="0.16" />
        <rect x="16" y="18" width="26" height="12" rx="4" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="46" y="18" width="26" height="12" rx="4" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="76" y="18" width="26" height="12" rx="4" fill="#34D399" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="16" y="35" width="26" height="12" rx="4" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="46" y="35" width="26" height="12" rx="4" fill="#A78BFA" stroke="#FFFFFF" strokeWidth="2" />
        <rect x="76" y="35" width="26" height="12" rx="4" fill="#FB923C" stroke="#FFFFFF" strokeWidth="2" />
        <circle cx="82" cy="67" r="7" fill="#FDE047" stroke="#FFFFFF" strokeWidth="2" />
        <path d="M22 89 Q60 77 98 89" stroke="#FF5CA8" strokeWidth="11" strokeLinecap="round" />
        <path d="M38 100 L42 106 L50 107 L44 112 L46 119 L38 115 L31 119 L32 112 L27 107 L34 106 Z" fill="#FACC15" />
      </svg>
    );
  }

  if (game === 'tetris') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="47" fill="#34D399" fillOpacity="0.16" />
        <rect x="26" y="12" width="19" height="19" rx="4" fill="#22D3EE" stroke="#E0F2FE" strokeWidth="2" />
        <rect x="45" y="12" width="19" height="19" rx="4" fill="#A78BFA" stroke="#F5F3FF" strokeWidth="2" />
        <rect x="64" y="12" width="19" height="19" rx="4" fill="#F472B6" stroke="#FCE7F3" strokeWidth="2" />
        <rect x="64" y="31" width="19" height="19" rx="4" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2" />
        <rect x="45" y="50" width="19" height="19" rx="4" fill="#34D399" stroke="#D1FAE5" strokeWidth="2" />
        <rect x="64" y="50" width="19" height="19" rx="4" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="2" />
        <rect x="83" y="50" width="19" height="19" rx="4" fill="#FB923C" stroke="#FFEDD5" strokeWidth="2" />
        <rect x="26" y="69" width="19" height="19" rx="4" fill="#F472B6" stroke="#FCE7F3" strokeWidth="2" />
        <rect x="45" y="69" width="19" height="19" rx="4" fill="#A78BFA" stroke="#F5F3FF" strokeWidth="2" />
        <rect x="64" y="69" width="19" height="19" rx="4" fill="#34D399" stroke="#D1FAE5" strokeWidth="2" />
        <rect x="83" y="69" width="19" height="19" rx="4" fill="#FACC15" stroke="#FEF9C3" strokeWidth="2" />
        <path d="M42 102 Q60 88 78 102" stroke="#FF5CA8" strokeWidth="5" strokeLinecap="round" />
      </svg>
    );
  }

  if (game === 'paw-crown') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="47" fill="#FACC15" fillOpacity="0.16" />
        <rect x="20" y="20" width="80" height="80" rx="13" fill="#2B1B45" stroke="#FACC15" strokeWidth="3" />
        <path d="M46.5 20 V100 M73.5 20 V100 M20 46.5 H100 M20 73.5 H100" stroke="#C4B5FD" strokeWidth="3" />
        <text x="33" y="42" textAnchor="middle" fill="#FF5CA8" fontSize="21">🐾</text>
        <text x="60" y="69" textAnchor="middle" fill="#FACC15" fontSize="21">👑</text>
        <text x="87" y="96" textAnchor="middle" fill="#FF5CA8" fontSize="21">🐾</text>
      </svg>
    );
  }

  if (game === 'memo') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="48" fill="#8B5CF6" fillOpacity="0.2" />
        <rect x="17" y="20" width="37" height="42" rx="9" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="3" transform="rotate(-8 17 20)" />
        <rect x="66" y="18" width="37" height="42" rx="9" fill="#34D399" stroke="#D1FAE5" strokeWidth="3" transform="rotate(7 66 18)" />
        <rect x="39" y="62" width="42" height="42" rx="10" fill="#FACC15" stroke="#FEF08A" strokeWidth="3" />
        <text x="35" y="52" textAnchor="middle" fill="#FFFFFF" fontSize="22">🐱</text>
        <text x="84" y="50" textAnchor="middle" fill="#FFFFFF" fontSize="22">🐾</text>
        <text x="60" y="91" textAnchor="middle" fill="#2B1638" fontSize="23" fontWeight="900">?</text>
      </svg>
    );
  }

  if (game === 'coloring') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#FF5CA8" fillOpacity="0.16" />
        {/* Artist Palette */}
        <path
          d="M60 20 C34 20 16 38 16 62 C16 84 34 100 56 100 C65 100 70 94 70 88 C70 84 68 81 71 78 C74 75 79 77 85 77 C97 77 104 68 104 56 C104 35 84 20 60 20 Z"
          fill="#FDF2F8"
          stroke="#FF5CA8"
          strokeWidth="3.5"
        />
        <circle cx="42" cy="46" r="8" fill="#FF5CA8" />
        <circle cx="64" cy="37" r="8" fill="#FACC15" />
        <circle cx="84" cy="48" r="8" fill="#34D399" />
        <circle cx="38" cy="68" r="8" fill="#38BDF8" />
        <circle cx="56" cy="82" r="7" fill="#8B5CF6" />
        {/* Brush */}
        <path d="M74 96 L98 72" stroke="#F59E0B" strokeWidth="7" strokeLinecap="round" />
        <path d="M98 72 L106 64 C109 61 112 64 109 68 L101 76 Z" fill="#FF5CA8" />
      </svg>
    );
  }

  if (game === 'dressup') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#FACC15" fillOpacity="0.16" />
        {/* Crown */}
        <path d="M40 34 L45 18 L54 27 L60 14 L66 27 L75 18 L80 34 Z" fill="#FACC15" stroke="#FEF08A" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Cute Dress */}
        <path d="M44 42 H76 L92 98 Q60 108 28 98 Z" fill="#FF5CA8" stroke="#FBCFE8" strokeWidth="3" strokeLinejoin="round" />
        <path d="M46 66 Q60 74 74 66" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="60" cy="54" r="5" fill="#FACC15" />
        {/* Sparkles */}
        <path d="M22 46 L25 52 L31 55 L25 58 L22 64 L19 58 L13 55 L19 52 Z" fill="#38BDF8" />
        <path d="M98 40 L100 45 L105 47 L100 49 L98 54 L96 49 L91 47 L96 45 Z" fill="#FACC15" />
      </svg>
    );
  }

  if (game === 'gallery') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#38BDF8" fillOpacity="0.16" />
        {/* Back tilted polaroid */}
        <g transform="rotate(-8 54 60)">
          <rect x="20" y="22" width="60" height="72" rx="10" fill="#FDF2F8" stroke="#C084FC" strokeWidth="2.8" />
          <rect x="27" y="29" width="46" height="44" rx="6" fill="#38BDF8" />
          <circle cx="40" cy="42" r="6" fill="#FACC15" />
          <path d="M27 73 L44 54 L58 66 L66 58 L73 73 Z" fill="#34D399" />
        </g>
        {/* Front tilted polaroid with kitty */}
        <g transform="rotate(7 72 64)">
          <rect x="42" y="26" width="60" height="72" rx="10" fill="#FFFFFF" stroke="#FF5CA8" strokeWidth="3" />
          <rect x="49" y="33" width="46" height="44" rx="6" fill="#FCE7F3" />
          <path d="M60 50 L58 38 L68 44 Z" fill="#FF5CA8" />
          <path d="M84 50 L86 38 L76 44 Z" fill="#FF5CA8" />
          <ellipse cx="72" cy="56" rx="14" ry="11" fill="#FFFFFF" stroke="#1D132E" strokeWidth="2" />
          <circle cx="67" cy="55" r="2" fill="#1D132E" />
          <circle cx="77" cy="55" r="2" fill="#1D132E" />
          <path d="M70 59 L74 59 L72 61 Z" fill="#FF5CA8" />
        </g>
      </svg>
    );
  }

  if (game === 'word-builder') {
    const letters = locale === 'pl' ? ['K', 'O', 'T'] : locale === 'nl' ? ['K', 'A', 'T'] : ['C', 'A', 'T'];
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#F472B6" fillOpacity="0.18" />
        <g transform="translate(18 46) rotate(-10)">
          <rect width="28" height="28" rx="8" fill="#FF5CA8" stroke="#FFF1F2" strokeWidth="2.5" />
          <text x="14" y="20" textAnchor="middle" fill="#FFFFFF" fontSize="16" fontWeight="900">{letters[0]}</text>
        </g>
        <g transform="translate(46 34) rotate(5)">
          <rect width="30" height="30" rx="8" fill="#A855F7" stroke="#F5F3FF" strokeWidth="2.5" />
          <text x="15" y="21" textAnchor="middle" fill="#FFFFFF" fontSize="17" fontWeight="900">{letters[1]}</text>
        </g>
        <g transform="translate(74 48) rotate(11)">
          <rect width="28" height="28" rx="8" fill="#34D399" stroke="#ECFDF5" strokeWidth="2.5" />
          <text x="14" y="20" textAnchor="middle" fill="#130D1E" fontSize="16" fontWeight="900">{letters[2]}</text>
        </g>
        <rect x="24" y="82" width="72" height="14" rx="7" fill="#1D132E" stroke="#FACC15" strokeWidth="2.5" />
        <circle cx="42" cy="89" r="3" fill="#FF5CA8" />
        <circle cx="60" cy="89" r="3" fill="#A855F7" />
        <circle cx="78" cy="89" r="3" fill="#34D399" />
        <path d="M94 22 L97 29 L104 30 L98 35 L100 42 L94 38 L88 42 L90 35 L84 30 L91 29 Z" fill="#FACC15" />
      </svg>
    );
  }

  if (game === 'pet') {
    return (
      <div className={`relative flex items-center justify-center ${className}`} aria-hidden="true">
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-pink-400/35 via-purple-400/30 to-amber-300/35 blur-[1px]" />
        <img
          src="/pet/kicia.png"
          alt=""
          draggable={false}
          className="relative w-[86%] h-[86%] object-contain drop-shadow-[0_4px_6px_rgba(0,0,0,0.45)]"
        />
      </div>
    );
  }

  if (game === 'dolls') {
    return (
      <div className={`relative flex items-center justify-center ${className}`} aria-hidden="true">
        <div className="absolute inset-1 rounded-full bg-gradient-to-br from-pink-400/35 via-sky-300/30 to-violet-400/35 blur-[1px]" />
        <img
          src="/dolls/oliwia.png"
          alt=""
          draggable={false}
          className="relative w-[56%] h-[82%] object-contain -mr-3 drop-shadow-[0_4px_5px_rgba(0,0,0,0.4)]"
        />
        <img
          src="/dolls/kruszynka.png"
          alt=""
          draggable={false}
          className="relative w-[56%] h-[82%] object-contain -ml-3 drop-shadow-[0_4px_5px_rgba(0,0,0,0.4)]"
        />
      </div>
    );
  }

  if (game === 'settings') {
    return (
      <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
        <circle cx="60" cy="60" r="46" fill="#8B5CF6" fillOpacity="0.18" />
        {/* Friendly pastel gear */}
        <g transform="translate(60 60)">
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <rect
              key={deg}
              x="-7"
              y="-36"
              width="14"
              height="16"
              rx="4"
              fill="#C084FC"
              stroke="#F5F3FF"
              strokeWidth="2"
              transform={`rotate(${deg})`}
            />
          ))}
          <circle cx="0" cy="0" r="24" fill="#8B5CF6" stroke="#F5F3FF" strokeWidth="3" />
          <circle cx="0" cy="0" r="10" fill="#1D132E" stroke="#FACC15" strokeWidth="3" />
        </g>
      </svg>
    );
  }

  // Dictionary (Picture Book + Speaker)
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" aria-hidden="true">
      <circle cx="60" cy="60" r="44" fill="#8B5CF6" fillOpacity="0.2" />
      <path d="M18 36 Q38 30 58 38 V92 Q38 84 18 90 Z" fill="#FDF2F8" stroke="#8B5CF6" strokeWidth="3" strokeLinejoin="round" />
      <path d="M102 36 Q82 30 62 38 V92 Q82 84 102 90 Z" fill="#F5F3FF" stroke="#8B5CF6" strokeWidth="3" strokeLinejoin="round" />
      <path d="M60 38 V92" stroke="#6D28D9" strokeWidth="3" />
      <circle cx="38" cy="60" r="11" fill="#FF5CA8" />
      <path d="M38 49 Q41 44 45 46" stroke="#22C55E" strokeWidth="2.8" strokeLinecap="round" />
      <rect x="70" y="50" width="22" height="5" rx="2.5" fill="#8B5CF6" />
      <rect x="70" y="61" width="18" height="4.5" rx="2.2" fill="#C084FC" />
      <rect x="70" y="71" width="20" height="4.5" rx="2.2" fill="#C084FC" />
      <circle cx="92" cy="30" r="13" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2" />
      <path d="M87 28 H90 L94 24 V36 L90 32 H87 Z" fill="#130D1E" />
      <path d="M97 27 Q100 30 97 33" stroke="#130D1E" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
};
