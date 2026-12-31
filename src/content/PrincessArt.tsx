import React, { useMemo } from 'react';
import { createAvatar } from '@dicebear/core';
import { lorelei, adventurer, avataaars, bigSmile } from '@dicebear/collection';
import { DiceBearStyleId, PrincessCardDef } from '../core/types';
import { PRINCESS_SERIES_BY_ID } from './princessCatalog';

const avatarUriCache = new Map<string, string>();

function getDiceBearDataUri(style: DiceBearStyleId, seed: string): string {
  const key = `${style}:${seed}`;
  const cached = avatarUriCache.get(key);
  if (cached) return cached;

  let uri: string;
  if (style === 'lorelei') {
    uri = createAvatar(lorelei, { seed, size: 160 }).toDataUri();
  } else if (style === 'adventurer') {
    uri = createAvatar(adventurer, { seed, size: 160 }).toDataUri();
  } else if (style === 'avataaars') {
    uri = createAvatar(avataaars, { seed, size: 160 }).toDataUri();
  } else {
    uri = createAvatar(bigSmile, { seed, size: 160 }).toDataUri();
  }

  avatarUriCache.set(key, uri);
  return uri;
}

const CrownBadge: React.FC<{ type: PrincessCardDef['crownType'] }> = ({ type }) => {
  if (type === 'crown') {
    return (
      <svg viewBox="0 0 40 26" className="w-8 h-5 drop-shadow" fill="none" aria-hidden="true">
        <path d="M4 22 L2 7 L12 14 L20 3 L28 14 L38 7 L36 22 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2" strokeLinejoin="round" />
        <circle cx="20" cy="14" r="2.6" fill="#FF5CA8" />
      </svg>
    );
  }
  if (type === 'tiara') {
    return (
      <svg viewBox="0 0 40 24" className="w-8 h-5 drop-shadow" fill="none" aria-hidden="true">
        <path d="M5 20 Q20 7 35 20" stroke="#F472B6" strokeWidth="3" strokeLinecap="round" />
        <path d="M13 15 L20 4 L27 15 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.4" />
      </svg>
    );
  }
  if (type === 'flower') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow" fill="none" aria-hidden="true">
        <circle cx="14" cy="7" r="4.5" fill="#FF5CA8" />
        <circle cx="20" cy="12" r="4.5" fill="#F472B6" />
        <circle cx="18" cy="19" r="4.5" fill="#FF5CA8" />
        <circle cx="10" cy="19" r="4.5" fill="#F472B6" />
        <circle cx="8" cy="12" r="4.5" fill="#FF5CA8" />
        <circle cx="14" cy="14" r="4" fill="#FACC15" />
      </svg>
    );
  }
  if (type === 'moon') {
    return (
      <svg viewBox="0 0 28 28" className="w-6 h-6 drop-shadow" fill="none" aria-hidden="true">
        <path d="M17 4 A10 10 0 1 0 24 19 A8 8 0 1 1 17 4 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.2" />
      </svg>
    );
  }
  // shell
  return (
    <svg viewBox="0 0 32 26" className="w-7 h-6 drop-shadow" fill="none" aria-hidden="true">
      <path d="M4 18 C4 9 10 4 16 4 C22 4 28 9 28 18 L22 22 H10 L4 18 Z" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="1.8" />
      <path d="M16 4 V22 M10 7 L13 22 M22 7 L19 22" stroke="#DB2777" strokeWidth="1.3" opacity="0.6" />
    </svg>
  );
};

interface Props {
  card: PrincessCardDef;
  className?: string;
  hideCrown?: boolean;
}

export const PrincessArt: React.FC<Props> = ({ card, className = 'w-24 h-24', hideCrown = false }) => {
  const seriesMeta = PRINCESS_SERIES_BY_ID[card.series];
  const dataUri = useMemo(() => {
    if (card.imageUrl) return card.imageUrl;
    return getDiceBearDataUri(seriesMeta.style, card.seed);
  }, [card.imageUrl, seriesMeta.style, card.seed]);

  return (
    <div className={`${className} relative rounded-full bg-gradient-to-b ${card.bgGradient} border-2 border-white/25 overflow-visible flex items-center justify-center shadow-inner select-none`}>
      <div className="w-full h-full rounded-full overflow-hidden flex items-end justify-center">
        <img
          src={dataUri}
          alt=""
          className="w-[92%] h-[92%] object-contain drop-shadow"
          draggable={false}
        />
      </div>
      {!hideCrown && (
        <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 pointer-events-none">
          <CrownBadge type={card.crownType} />
        </div>
      )}
    </div>
  );
};
