import React, { useEffect, useState } from 'react';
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
      return <ColorDropletSvg hex={dictWord.colorHex} className={className} />;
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
