import React from 'react';
import { Icon, addCollection } from '@iconify/react';
import { icons as fluentEmojiFlat } from '@iconify-json/fluent-emoji-flat';
import { DICTIONARY_BY_ID } from './dictionary';

// Register Microsoft Fluent Emoji Flat collection once for 100% offline rendering
addCollection(fluentEmojiFlat);

interface IllustrationProps {
  id: string;
  className?: string;
}

const ColorDropletSvg: React.FC<{ hex: string; className: string }> = ({ hex, className }) => {
  const isLight = hex.toUpperCase() === '#F8FAFC';
  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id={`gloss-${hex.replace('#', '')}`} cx="35%" cy="30%" r="65%">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.65" />
          <stop offset="45%" stopColor={hex} stopOpacity="1" />
          <stop offset="100%" stopColor={hex} stopOpacity="1" />
        </radialGradient>
      </defs>
      {/* Cute glossy paint splash / heart-drop */}
      <circle cx="24" cy="30" r="9" fill={hex} stroke={isLight ? '#94A3B8' : '#FFFFFF'} strokeWidth="2.5" />
      <circle cx="98" cy="36" r="7" fill={hex} stroke={isLight ? '#94A3B8' : '#FFFFFF'} strokeWidth="2.5" />
      <circle cx="94" cy="92" r="8" fill={hex} stroke={isLight ? '#94A3B8' : '#FFFFFF'} strokeWidth="2.5" />
      <path
        d="M60 16 C60 16 94 52 94 74 C94 93 79 106 60 106 C41 106 26 93 26 74 C26 52 60 16 60 16 Z"
        fill={`url(#gloss-${hex.replace('#', '')})`}
        stroke={isLight ? '#94A3B8' : '#FFFFFF'}
        strokeWidth="4"
      />
      <ellipse cx="47" cy="64" rx="7" ry="13" transform="rotate(-18 47 64)" fill="#FFFFFF" fillOpacity="0.5" />
      <circle cx="44" cy="83" r="3.5" fill="#FFFFFF" fillOpacity="0.55" />
    </svg>
  );
};


const CustomSkirtSvg: React.FC<{ className: string }> = ({ className }) => (
  <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="38" y="22" width="44" height="12" rx="6" fill="#DB2777" stroke="#FCE7F3" strokeWidth="2.5" />
    <path
      d="M40 34 L80 34 L100 94 Q60 104 20 94 Z"
      fill="#FF5CA8"
      stroke="#FCE7F3"
      strokeWidth="3"
      strokeLinejoin="round"
    />
    <path d="M50 35 L40 95" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
    <path d="M60 35 L60 97" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
    <path d="M70 35 L80 95" stroke="#BE185D" strokeWidth="2.5" strokeLinecap="round" opacity="0.65" />
    <circle cx="60" cy="28" r="3.5" fill="#FACC15" />
  </svg>
);

export const Illustration: React.FC<IllustrationProps> = ({ id, className = 'w-32 h-32' }) => {
  // 1. Dictionary words (100 words) -> Glossy Color Swatch OR Microsoft Fluent Emoji Flat (offline)
  const dictWord = DICTIONARY_BY_ID[id];
  if (dictWord) {
    if (dictWord.fluentIcon === 'custom-skirt') {
      return <CustomSkirtSvg className={className} />;
    }
    if (dictWord.fluentIcon === 'color-swatch' && dictWord.colorHex) {
      return <ColorDropletSvg hex={dictWord.colorHex} className={className} />;
    }
    const availableIcons = fluentEmojiFlat.icons as Record<string, unknown>;
    if (dictWord.fluentIcon && availableIcons && dictWord.fluentIcon in availableIcons) {
      return (
        <div className={`${className} flex items-center justify-center`}>
          <Icon
            icon={`fluent-emoji-flat:${dictWord.fluentIcon}`}
            className="w-full h-full drop-shadow-md"
          />
        </div>
      );
    }
    // Safe fallback to native emoji if a slug is ever unavailable
    return (
      <div
        className={`${className} flex items-center justify-center text-5xl sm:text-6xl select-none`}
        aria-hidden="true"
      >
        {dictWord.emoji}
      </div>
    );
  }

  // 2. Collectible Cards & Custom SVGs
  switch (id) {
    case 'cat':
    case 'card-kitty-princess':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="64" r="46" fill="#2B1B45" />
          <path d="M26 54 L20 22 L48 36 Z" fill="#FFE4F0" />
          <path d="M28 49 L25 30 L42 38 Z" fill="#FF5CA8" />
          <path d="M94 54 L100 22 L72 36 Z" fill="#FFE4F0" />
          <path d="M92 49 L95 30 L78 38 Z" fill="#FF5CA8" />
          <ellipse cx="60" cy="68" rx="34" ry="29" fill="#FFE4F0" />
          {/* Crown */}
          <path d="M42 38 L39 21 L51 29 L60 15 L69 29 L81 21 L78 38 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="round" />
          <circle cx="60" cy="28" r="3" fill="#FF5CA8" />
          {/* Face */}
          <circle cx="47" cy="66" r="5" fill="#1D132E" />
          <circle cx="45.5" cy="64.5" r="1.8" fill="#FFF" />
          <circle cx="73" cy="66" r="5" fill="#1D132E" />
          <circle cx="71.5" cy="64.5" r="1.8" fill="#FFF" />
          <ellipse cx="38" cy="74" rx="5" ry="3" fill="#FF94C6" opacity="0.8" />
          <ellipse cx="82" cy="74" rx="5" ry="3" fill="#FF94C6" opacity="0.8" />
          <path d="M56 72 L64 72 L60 77 Z" fill="#FF5CA8" />
          <path d="M54 80 Q60 85 66 80" stroke="#1D132E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'dog':
    case 'card-puppy-knight':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="64" r="46" fill="#2B1B45" />
          <ellipse cx="26" cy="66" rx="13" ry="24" transform="rotate(14 26 66)" fill="#A16207" />
          <ellipse cx="94" cy="66" rx="13" ry="24" transform="rotate(-14 94 66)" fill="#A16207" />
          <ellipse cx="60" cy="66" rx="33" ry="30" fill="#FDE68A" />
          <ellipse cx="47" cy="62" rx="10" ry="11" fill="#D97706" opacity="0.45" />
          <circle cx="47" cy="62" r="5" fill="#1D132E" />
          <circle cx="45.5" cy="60.5" r="1.8" fill="#FFF" />
          <circle cx="73" cy="62" r="5" fill="#1D132E" />
          <circle cx="71.5" cy="60.5" r="1.8" fill="#FFF" />
          <ellipse cx="60" cy="73" rx="7" ry="5" fill="#1D132E" />
          <path d="M53 81 Q60 87 67 81" stroke="#1D132E" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M57 83 Q60 92 63 83" fill="#FF5CA8" />
        </svg>
      );

    case 'frog':
    case 'card-frog-prince':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="64" r="46" fill="#2B1B45" />
          <circle cx="40" cy="44" r="14" fill="#4ADE80" />
          <circle cx="80" cy="44" r="14" fill="#4ADE80" />
          <circle cx="40" cy="44" r="8" fill="#FFF" />
          <circle cx="80" cy="44" r="8" fill="#FFF" />
          <circle cx="41" cy="44" r="4.5" fill="#1D132E" />
          <circle cx="79" cy="44" r="4.5" fill="#1D132E" />
          <ellipse cx="60" cy="70" rx="36" ry="26" fill="#4ADE80" />
          <ellipse cx="60" cy="77" rx="25" ry="15" fill="#BBF7D0" />
          <ellipse cx="36" cy="71" rx="6" ry="3.5" fill="#FF5CA8" opacity="0.6" />
          <ellipse cx="84" cy="71" rx="6" ry="3.5" fill="#FF5CA8" opacity="0.6" />
          <path d="M47 72 Q60 83 73 72" stroke="#14532D" strokeWidth="3" strokeLinecap="round" />
          <path d="M51 34 L50 23 L56 28 L60 19 L64 28 L70 23 L69 34 Z" fill="#FACC15" />
        </svg>
      );

    case 'rabbit':
    case 'card-sylvanian-bunny':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="66" r="44" fill="#2B1B45" />
          <ellipse cx="45" cy="34" rx="10" ry="25" transform="rotate(-8 45 34)" fill="#FFF5F7" />
          <ellipse cx="45" cy="36" rx="5" ry="17" transform="rotate(-8 45 36)" fill="#F9A8D4" />
          <ellipse cx="75" cy="34" rx="10" ry="25" transform="rotate(8 75 34)" fill="#FFF5F7" />
          <ellipse cx="75" cy="36" rx="5" ry="17" transform="rotate(8 75 36)" fill="#F9A8D4" />
          <ellipse cx="60" cy="72" rx="32" ry="27" fill="#FFF5F7" />
          {/* Cute bow */}
          <path d="M72 48 L84 42 L82 55 Z" fill="#FF5CA8" />
          <path d="M72 48 L64 40 L63 52 Z" fill="#FF5CA8" />
          <circle cx="72" cy="48" r="3.5" fill="#FACC15" />
          <circle cx="48" cy="70" r="4.5" fill="#1D132E" />
          <circle cx="72" cy="70" r="4.5" fill="#1D132E" />
          <ellipse cx="39" cy="77" rx="5" ry="3" fill="#F9A8D4" />
          <ellipse cx="81" cy="77" rx="5" ry="3" fill="#F9A8D4" />
          <ellipse cx="60" cy="75" rx="4" ry="3" fill="#FF5CA8" />
          <path d="M55 82 Q60 86 65 82" stroke="#1D132E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'bear':
    case 'card-teddy-royal':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="64" r="46" fill="#2B1B45" />
          <circle cx="34" cy="40" r="14" fill="#B45309" />
          <circle cx="34" cy="40" r="7" fill="#FDE68A" />
          <circle cx="86" cy="40" r="14" fill="#B45309" />
          <circle cx="86" cy="40" r="7" fill="#FDE68A" />
          <circle cx="60" cy="66" r="33" fill="#B45309" />
          <ellipse cx="60" cy="75" rx="16" ry="13" fill="#FDE68A" />
          <circle cx="47" cy="60" r="4.5" fill="#1D132E" />
          <circle cx="73" cy="60" r="4.5" fill="#1D132E" />
          <ellipse cx="60" cy="70" rx="5.5" ry="4" fill="#1D132E" />
          <path d="M54 78 Q60 83 66 78" stroke="#1D132E" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );

    case 'crown':
    case 'card-magic-tiara':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="46" fill="#2B1B45" />
          <path
            d="M24 82 L18 42 L43 58 L60 28 L77 58 L102 42 L96 82 Z"
            fill="#FACC15"
            stroke="#FEF08A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <rect x="24" y="80" width="72" height="10" rx="5" fill="#CA8A04" />
          <circle cx="60" cy="60" r="7" fill="#FF5CA8" />
          <circle cx="38" cy="68" r="5" fill="#8B5CF6" />
          <circle cx="82" cy="68" r="5" fill="#8B5CF6" />
          <circle cx="60" cy="24" r="4" fill="#FEF08A" />
        </svg>
      );

    case 'castle':
    case 'card-purple-castle':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="46" fill="#2B1B45" />
          <rect x="34" y="54" width="52" height="40" rx="4" fill="#C4B5FD" />
          <rect x="24" y="46" width="18" height="48" rx="3" fill="#A78BFA" />
          <rect x="78" y="46" width="18" height="48" rx="3" fill="#A78BFA" />
          <rect x="49" y="34" width="22" height="30" rx="3" fill="#DDD6FE" />
          <path d="M21 48 L33 26 L45 48 Z" fill="#FF5CA8" />
          <path d="M75 48 L87 26 L99 48 Z" fill="#FF5CA8" />
          <path d="M46 36 L60 14 L74 36 Z" fill="#EC4899" />
          <path d="M51 94 V74 A9 9 0 0 1 69 74 V94 Z" fill="#4C1D95" />
          <circle cx="60" cy="48" r="4" fill="#FACC15" />
        </svg>
      );

    case 'star':
    case 'card-star-fairy':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="46" fill="#2B1B45" />
          <path
            d="M60 18 L72 44 L100 48 L79 68 L84 96 L60 83 L36 96 L41 68 L20 48 L48 44 Z"
            fill="#FACC15"
            stroke="#FEF08A"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="51" cy="59" r="4" fill="#1D132E" />
          <circle cx="69" cy="59" r="4" fill="#1D132E" />
          <path d="M54 69 Q60 74 66 69" stroke="#1D132E" strokeWidth="2.8" strokeLinecap="round" />
          <ellipse cx="43" cy="65" rx="4" ry="2.5" fill="#FF5CA8" opacity="0.7" />
          <ellipse cx="77" cy="65" rx="4" ry="2.5" fill="#FF5CA8" opacity="0.7" />
        </svg>
      );

    case 'flower':
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="46" fill="#2B1B45" />
          <rect x="57" y="64" width="6" height="32" rx="3" fill="#34D399" />
          <ellipse cx="46" cy="82" rx="10" ry="5" transform="rotate(-25 46 82)" fill="#34D399" />
          <circle cx="60" cy="34" r="14" fill="#FF5CA8" />
          <circle cx="80" cy="48" r="14" fill="#F472B6" />
          <circle cx="72" cy="70" r="14" fill="#FF5CA8" />
          <circle cx="48" cy="70" r="14" fill="#F472B6" />
          <circle cx="40" cy="48" r="14" fill="#FF5CA8" />
          <circle cx="60" cy="54" r="15" fill="#FACC15" />
          <circle cx="55" cy="52" r="2.8" fill="#1D132E" />
          <circle cx="65" cy="52" r="2.8" fill="#1D132E" />
          <path d="M56 59 Q60 62 64 59" stroke="#1D132E" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );

    case 'heart':
    case 'card-princess-luna':
    default:
      return (
        <svg viewBox="0 0 120 120" className={className} fill="none">
          <circle cx="60" cy="60" r="46" fill="#2B1B45" />
          <path
            d="M60 94 C60 94 22 70 22 45 C22 31 33 22 45 22 C52 22 57 26 60 31 C63 26 68 22 75 22 C87 22 98 31 98 45 C98 70 60 94 60 94 Z"
            fill="#FF5CA8"
            stroke="#FBCFE8"
            strokeWidth="3"
          />
          <circle cx="49" cy="52" r="4" fill="#1D132E" />
          <circle cx="71" cy="52" r="4" fill="#1D132E" />
          <path d="M54 62 Q60 67 66 62" stroke="#1D132E" strokeWidth="2.8" strokeLinecap="round" />
        </svg>
      );
  }
};
