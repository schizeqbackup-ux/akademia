import React, { useEffect, useId, useState } from 'react';
import { Icon, addCollection } from '@iconify/react';
import { icons as fluentEmojiFlat } from '@iconify-json/fluent-emoji-flat';
import { DICTIONARY_BY_ID } from './dictionary';

// Register Microsoft Fluent Emoji Flat collection once for 100% offline fallback & print
addCollection(fluentEmojiFlat);

const failed3DUrls = new Set<string>();

function emojiToFluent3DUrl(emoji: string): string {
  const codepoints = Array.from(emoji)
    .map((ch) => ch.codePointAt(0)!.toString(16))
    .filter((cp) => cp !== 'fe0f');
  return `https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/${codepoints.join('-')}.webp`;
}

interface IllustrationProps {
  id: string;
  className?: string;
  forceOffline?: boolean;
}

const ColorBrushSvg: React.FC<{ hex: string; className: string }> = ({ hex, className }) => {
  const uid = useId().replace(/:/g, '');
  const upper = hex.toUpperCase();
  const isWhite = upper === '#F8FAFC';
  const isBlack = upper === '#1F2937';
  const isGold = upper === '#F59E0B';
  const strokeCol = isWhite ? '#64748B' : isBlack ? '#CBD5E1' : '#FFFFFF';
  const fillPaint = isGold ? `url(#${uid}-gold)` : hex;

  return (
    <svg viewBox="0 0 120 120" className={className} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {isGold && (
          <linearGradient id={`${uid}-gold`} x1="12" y1="60" x2="108" y2="96" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FEF08A" />
            <stop offset="45%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
        )}
      </defs>

      {/* Bold paint brushstroke swoosh */}
      <path
        d="M14 82 C26 56 58 50 86 58 C100 62 110 72 104 84 C98 98 68 104 38 102 C22 101 8 95 14 82 Z"
        fill={fillPaint}
        stroke={strokeCol}
        strokeWidth="3.5"
        strokeLinejoin="round"
      />
      {/* Brush bristle streaks & shine inside the paint */}
      <path
        d="M28 84 Q56 70 90 76"
        stroke={isWhite ? '#CBD5E1' : '#FFFFFF'}
        strokeWidth="3.5"
        strokeLinecap="round"
        opacity={isBlack ? 0.35 : 0.5}
      />
      {/* Little paint splatters */}
      <circle cx="20" cy="60" r="4.5" fill={fillPaint} stroke={strokeCol} strokeWidth="1.8" />
      <circle cx="102" cy="54" r="3.8" fill={fillPaint} stroke={strokeCol} strokeWidth="1.8" />

      {/* Sparkles for Gold */}
      {isGold && (
        <g fill="#FFFFFF">
          <path d="M36 74 L38.5 79.5 L44 82 L38.5 84.5 L36 90 L33.5 84.5 L28 82 L33.5 79.5 Z" />
          <path d="M88 64 L89.5 68 L93.5 69.5 L89.5 71 L88 75 L86.5 71 L82.5 69.5 L86.5 68 Z" />
        </g>
      )}

      {/* Tilted Artist Paintbrush dipped in the paint */}
      <g transform="rotate(34 68 48)">
        {/* Wooden handle */}
        <path
          d="M62 8 C62 4 74 4 74 8 L72 48 H64 Z"
          fill="#D97706"
          stroke="#1E1033"
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <path d="M66 11 L65.5 44" stroke="#FDE68A" strokeWidth="2" strokeLinecap="round" opacity="0.65" />
        {/* Silver ferrule */}
        <rect x="62.5" y="47" width="11" height="11" rx="2" fill="#E2E8F0" stroke="#1E1033" strokeWidth="2.8" />
        {/* Brush bristles dipped in the exact paint color */}
        <path
          d="M62.5 58 H73.5 C75 68 72 78 68 82 C64 78 61 68 62.5 58 Z"
          fill={fillPaint}
          stroke="#1E1033"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
      </g>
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

const FluentEmoji3DWithFallback: React.FC<{
  emoji: string;
  fluentIcon: string;
  className: string;
  forceOffline?: boolean;
}> = ({ emoji, fluentIcon, className, forceOffline }) => {
  const url3d = emojiToFluent3DUrl(emoji);
  const [useFallback, setUseFallback] = useState(
    () => Boolean(forceOffline) || failed3DUrls.has(url3d)
  );

  useEffect(() => {
    setUseFallback(Boolean(forceOffline) || failed3DUrls.has(url3d));
  }, [url3d, forceOffline]);

  if (!useFallback) {
    return (
      <img
        src={url3d}
        alt=""
        loading="lazy"
        draggable={false}
        onError={() => {
          failed3DUrls.add(url3d);
          setUseFallback(true);
        }}
        className={`${className} object-contain drop-shadow-md select-none`}
      />
    );
  }

  const availableIcons = fluentEmojiFlat.icons as Record<string, unknown>;
  if (fluentIcon && availableIcons && fluentIcon in availableIcons) {
    return (
      <div className={`${className} flex items-center justify-center`}>
        <Icon
          icon={`fluent-emoji-flat:${fluentIcon}`}
          className="w-full h-full drop-shadow-md"
        />
      </div>
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center text-4xl sm:text-5xl select-none`}
      aria-hidden="true"
    >
      {emoji}
    </div>
  );
};

export const Illustration: React.FC<IllustrationProps> = ({
  id,
  className = 'w-32 h-32',
  forceOffline = false,
}) => {
  const dictWord = DICTIONARY_BY_ID[id];
  if (dictWord) {
    if (dictWord.fluentIcon === 'custom-skirt') {
      return <CustomSkirtSvg className={className} />;
    }
    if (dictWord.fluentIcon === 'color-swatch' && dictWord.colorHex) {
      return <ColorBrushSvg hex={dictWord.colorHex} className={className} />;
    }
    return (
      <FluentEmoji3DWithFallback
        emoji={dictWord.emoji}
        fluentIcon={dictWord.fluentIcon}
        className={className}
        forceOffline={forceOffline}
      />
    );
  }

  // Fallback Cute Heart SVG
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
};
