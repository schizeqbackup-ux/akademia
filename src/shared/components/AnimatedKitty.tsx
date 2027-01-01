import React from 'react';
import { EquippedOutfit, ItemFinish } from '../../core/types';
import { CAT_CARD_BY_ID } from '../../content/catAlbum';
import { DRESS_ITEM_BY_ID } from '../../content/fashionCatalog';

interface Props {
  outfit: EquippedOutfit;
  className?: string;
  showScene?: boolean;
  headOnly?: boolean;
  animate?: boolean;
  itemFinishes?: Record<string, ItemFinish>;
}

const FINISH_COLORS: Record<Exclude<ItemFinish, 'none'>, [string, string, string]> = {
  foil: ['#E2E8F0', '#F9A8D4', '#67E8F9'],
  glitter: ['#F472B6', '#FDE047', '#C084FC'],
  gold: ['#FDE68A', '#FACC15', '#B45309'],
  neon: ['#E879F9', '#22D3EE', '#A3E635'],
  rainbow: ['#FB7185', '#FDE047', '#38BDF8'],
  crystal: ['#E0F2FE', '#67E8F9', '#818CF8'],
  pearl: ['#FFF1F2', '#E9D5FF', '#BAE6FD'],
  galaxy: ['#312E81', '#C084FC', '#EC4899'],
  bubbles: ['#7DD3FC', '#FBCFE8', '#5EEAD4'],
  candy: ['#F9A8D4', '#FFFFFF', '#FB7185'],
  hearts: ['#FB7185', '#E879F9', '#F43F5E'],
  sunset: ['#FBBF24', '#FB923C', '#F43F5E'],
};

const FINISH_REGIONS = {
  head: { x: 65, y: 8, width: 110, height: 110, rx: 42 },
  eyes: { x: 72, y: 78, width: 96, height: 42, rx: 18 },
  mouth: { x: 91, y: 111, width: 58, height: 32, rx: 14 },
  top: { x: 67, y: 136, width: 106, height: 70, rx: 22 },
  bottom: { x: 65, y: 165, width: 110, height: 60, rx: 20 },
  dress: { x: 63, y: 132, width: 114, height: 96, rx: 24 },
  shoes: { x: 80, y: 202, width: 80, height: 36, rx: 16 },
  glasses: { x: 72, y: 78, width: 96, height: 42, rx: 18 },
  wings: { x: 28, y: 112, width: 184, height: 112, rx: 48 },
  handheld: { x: 145, y: 120, width: 78, height: 100, rx: 28 },
  neck: { x: 82, y: 128, width: 76, height: 38, rx: 16 },
  aura: { x: 18, y: 34, width: 204, height: 194, rx: 54 },
  scene: { x: 0, y: 0, width: 240, height: 260, rx: 0 },
} as const;

const SceneBackground: React.FC<{ sceneId: string }> = ({ sceneId }) => {
  if (sceneId === 'scene-meadow') {
    return (
      <g>
        <rect width="240" height="260" fill="#38BDF8" />
        <circle cx="44" cy="44" r="22" fill="#FDE047" />
        <g fill="#FFFFFF" opacity="0.9" className="kitty-float">
          <circle cx="170" cy="42" r="14" />
          <circle cx="186" cy="40" r="17" />
          <circle cx="204" cy="44" r="13" />
        </g>
        <path d="M0 195 Q60 175 120 192 Q180 208 240 188 V260 H0 Z" fill="#4ADE80" />
        <path d="M0 212 Q120 198 240 214 V260 H0 Z" fill="#22C55E" />
        {/* Tiny meadow flowers */}
        <circle cx="34" cy="224" r="5" fill="#FF5CA8" />
        <circle cx="34" cy="224" r="2" fill="#FACC15" />
        <circle cx="206" cy="222" r="5.5" fill="#F472B6" />
        <circle cx="206" cy="222" r="2.2" fill="#FACC15" />
        <circle cx="62" cy="238" r="4.5" fill="#FFFFFF" />
        <circle cx="62" cy="238" r="2" fill="#FACC15" />
      </g>
    );
  }
  if (sceneId === 'scene-cosmos') {
    return (
      <g>
        <defs>
          <linearGradient id="cosBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="60%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill="url(#cosBg)" />
        {/* Ringed planet */}
        <g transform="translate(192 50) rotate(-18)">
          <ellipse cx="0" cy="0" rx="28" ry="8" fill="none" stroke="#F472B6" strokeWidth="3.5" />
          <circle cx="0" cy="0" r="16" fill="#FACC15" />
        </g>
        {/* Crescent moon */}
        <path d="M44 30 A16 16 0 1 0 58 52 A13 13 0 1 1 44 30 Z" fill="#FEF08A" />
        {/* Stars */}
        <circle cx="88" cy="30" r="2.5" fill="#FFF" />
        <circle cx="140" cy="24" r="2" fill="#FDE047" />
        <circle cx="30" cy="112" r="2.5" fill="#38BDF8" />
        <circle cx="214" cy="128" r="2.5" fill="#F9A8D4" />
        <ellipse cx="120" cy="246" rx="115" ry="24" fill="#1E1B4B" />
      </g>
    );
  }
  if (sceneId === 'scene-beach') {
    return (
      <g>
        <rect width="240" height="165" fill="#7DD3FC" />
        <circle cx="196" cy="44" r="20" fill="#FACC15" />
        <rect y="160" width="240" height="44" fill="#0EA5E9" />
        <path d="M0 198 Q120 184 240 198 V260 H0 Z" fill="#FDE68A" />
        {/* Palm tree left */}
        <path d="M22 210 Q32 145 42 96" stroke="#92400E" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M42 96 Q14 82 4 102" stroke="#22C55E" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M42 96 Q68 80 80 100" stroke="#22C55E" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M42 96 Q38 66 58 64" stroke="#4ADE80" strokeWidth="7" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (sceneId === 'scene-ice') {
    return (
      <g>
        <defs>
          <linearGradient id="iceBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C4A6E" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill="url(#iceBg)" />
        <path d="M0 200 L44 126 L88 200 Z" fill="#BAE6FD" opacity="0.7" />
        <path d="M156 200 L204 118 L244 200 Z" fill="#BAE6FD" opacity="0.7" />
        <path d="M0 204 Q120 190 240 204 V260 H0 Z" fill="#F0F9FF" />
        <circle cx="42" cy="46" r="4" fill="#FFF" opacity="0.85" />
        <circle cx="192" cy="64" r="5" fill="#FFF" opacity="0.85" />
        <circle cx="122" cy="30" r="3.5" fill="#FFF" opacity="0.85" />
      </g>
    );
  }
  if (sceneId === 'scene-clouds') {
    return (
      <g>
        <defs>
          <linearGradient id="clBg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="50%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill="url(#clBg)" />
        {/* Soft Rainbow */}
        <path d="M20 180 A100 100 0 0 1 220 180" stroke="#FF5CA8" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M30 180 A90 90 0 0 1 210 180" stroke="#FACC15" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M40 180 A80 80 0 0 1 200 180" stroke="#34D399" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M50 180 A70 70 0 0 1 190 180" stroke="#38BDF8" strokeWidth="10" fill="none" opacity="0.6" />
        {/* Fluffy Cloud Floor */}
        <g fill="#FFFFFF" opacity="0.95">
          <circle cx="30" cy="238" r="34" />
          <circle cx="80" cy="232" r="38" />
          <circle cx="136" cy="236" r="40" />
          <circle cx="194" cy="232" r="36" />
          <circle cx="234" cy="240" r="30" />
        </g>
      </g>
    );
  }
  // Dynamic v0.8.4 scenes (scene_*)
  if (sceneId && sceneId.startsWith('scene_')) {
    const scColor = DRESS_ITEM_BY_ID[sceneId]?.color ?? '#F472B6';
    const isNight = sceneId.includes('night') || sceneId.includes('aurora');
    const isSnow = sceneId.includes('snow');
    return (
      <g>
        <defs>
          <linearGradient id={`dyn-sc-${sceneId}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={isNight ? '#1E1B4B' : scColor} />
            <stop offset="100%" stopColor={isNight ? '#312E81' : isSnow ? '#E0F2FE' : '#FDF2F8'} />
          </linearGradient>
        </defs>
        <rect x="0" y="0" width="240" height="260" fill={`url(#dyn-sc-${sceneId})`} />
        {isSnow && (
          <>
            <polygon points="0,195 65,105 130,195" fill="#CBD5E1" stroke="#64748B" strokeWidth="2" />
            <polygon points="48,128 65,105 82,128 72,124 65,130 58,124" fill="#FFFFFF" />
            <polygon points="105,195 178,96 240,195" fill="#94A3B8" stroke="#475569" strokeWidth="2" />
            <polygon points="158,122 178,96 198,122 187,118 178,124 169,118" fill="#FFFFFF" />
            <ellipse cx="120" cy="232" rx="145" ry="44" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="2" />
          </>
        )}
        {!isSnow && (
          <>
            <circle cx="48" cy="48" r="22" fill={isNight ? '#FDE047' : '#FFFFFF'} opacity={isNight ? '0.9' : '0.45'} />
            <circle cx="195" cy="60" r="14" fill="#FFFFFF" opacity="0.35" />
            <ellipse cx="120" cy="232" rx="145" ry="42" fill={scColor} opacity="0.55" />
            <ellipse cx="120" cy="238" rx="135" ry="34" fill="#FFFFFF" opacity="0.28" />
          </>
        )}
      </g>
    );
  }

  // Default: Palace
  return (
    <g>
      <defs>
        <linearGradient id="palBg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C1D95" />
          <stop offset="65%" stopColor="#701A75" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>
      <rect width="240" height="260" fill="url(#palBg)" />
      {/* Castle silhouettes */}
      <g fill="#581C87" opacity="0.65">
        <rect x="20" y="110" width="32" height="100" />
        <path d="M16 110 L36 74 L56 110 Z" />
        <rect x="188" y="110" width="32" height="100" />
        <path d="M184 110 L204 74 L224 110 Z" />
        <rect x="52" y="142" width="136" height="68" />
      </g>
      {/* Royal carpet floor */}
      <path d="M0 206 H240 V260 H0 Z" fill="#2E1065" />
      <path d="M84 206 L156 206 L180 260 L60 260 Z" fill="#EC4899" opacity="0.6" />
      <circle cx="38" cy="40" r="3" fill="#FACC15" opacity="0.8" />
      <circle cx="204" cy="44" r="3" fill="#F9A8D4" opacity="0.8" />
    </g>
  );
};

export const AnimatedKitty: React.FC<Props> = ({
  outfit,
  className = 'w-full h-full',
  showScene = true,
  headOnly = false,
  animate = true,
  itemFinishes = {},
}) => {
  const cat = CAT_CARD_BY_ID[outfit.catId] ?? CAT_CARD_BY_ID['cat-royal-1'];
  const { fur, furShade, earInner, blush, pattern } = cat.visual;
  const isDarkFur = fur === '#312E81' || fur === '#1E1B4B';
  const ink = isDarkFur ? '#FDF2F8' : '#1E1033';
  const stroke = '#2E1065';

  const getDynColor = (id: string | undefined, fallback: string) =>
    (id && DRESS_ITEM_BY_ID[id]?.color) || fallback;

  const activeFinishes = Object.entries(outfit).flatMap(([itemId]) => {
    const finish = itemFinishes[itemId];
    const slot = DRESS_ITEM_BY_ID[itemId]?.slot;
    return finish && finish !== 'none' && slot ? [{ slot, finish }] : [];
  });

  const viewBox = headOnly ? '44 20 152 140' : '0 0 240 260';

  return (
    <svg data-contrast-backdrop="true" viewBox={viewBox} className={`${className} select-none`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {Object.entries(FINISH_COLORS).map(([finish, colors]) => (
          <linearGradient key={finish} id={`item-finish-${finish}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="52%" stopColor={colors[1]} />
            <stop offset="100%" stopColor={colors[2]} />
          </linearGradient>
        ))}
        <pattern id="item-finish-sparkles" width="22" height="22" patternUnits="userSpaceOnUse">
          <path d="M5 2 L6.5 6.5 L11 8 L6.5 9.5 L5 14 L3.5 9.5 L-1 8 L3.5 6.5 Z" fill="#FFFFFF" />
          <circle cx="16" cy="17" r="1.5" fill="#FFFFFF" />
        </pattern>
        {Object.entries(FINISH_REGIONS).map(([slot, region]) => (
          <clipPath key={slot} id={`item-finish-clip-${slot}`}>
            <rect {...region} />
          </clipPath>
        ))}
      </defs>
      {/* 1. SCENE BACKGROUND */}
      {showScene && !headOnly && <SceneBackground sceneId={outfit.scene} />}
      {headOnly && <circle cx="120" cy="96" r="70" fill={cat.visual.bg} />}

      {/* 2. WINGS BEHIND BODY */}
      {!headOnly && outfit.wings === 'wings-butterfly' && (
        <g>
          <g className={animate ? 'kitty-wing-l' : ''}>
            <path d="M104 156 C56 106 16 124 38 164 C50 184 82 178 104 168 Z" fill="#F472B6" stroke="#FFF" strokeWidth="3" />
            <circle cx="56" cy="148" r="9" fill="#FACC15" opacity="0.85" />
            <path d="M104 168 C68 176 46 204 66 218 C82 226 98 202 104 182 Z" fill="#C084FC" stroke="#FFF" strokeWidth="2.5" />
          </g>
          <g className={animate ? 'kitty-wing-r' : ''}>
            <path d="M136 156 C184 106 224 124 202 164 C190 184 158 178 136 168 Z" fill="#F472B6" stroke="#FFF" strokeWidth="3" />
            <circle cx="184" cy="148" r="9" fill="#FACC15" opacity="0.85" />
            <path d="M136 168 C172 176 194 204 174 218 C158 226 142 202 136 182 Z" fill="#C084FC" stroke="#FFF" strokeWidth="2.5" />
          </g>
        </g>
      )}
      {!headOnly && outfit.wings === 'wings-angel' && (
        <g>
          <path className={animate ? 'kitty-wing-l' : ''} d="M104 154 C60 112 24 134 36 172 C46 196 80 192 104 174 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="3.5" />
          <path className={animate ? 'kitty-wing-r' : ''} d="M136 154 C180 112 216 134 204 172 C194 196 160 192 136 174 Z" fill="#FFFFFF" stroke="#475569" strokeWidth="3.5" />
        </g>
      )}
      {!headOnly && outfit.wings === 'wings-fairy' && (
        <g opacity="0.88">
          <path className={animate ? 'kitty-wing-l' : ''} d="M104 156 C52 114 26 142 46 174 C60 192 86 180 104 170 Z" fill="#67E8F9" stroke="#1E293B" strokeWidth="3.2" />
          <path className={animate ? 'kitty-wing-r' : ''} d="M136 156 C188 114 214 142 194 174 C180 192 154 180 136 170 Z" fill="#67E8F9" stroke="#1E293B" strokeWidth="3.2" />
        </g>
      )}

      {!headOnly && outfit.wings && outfit.wings.startsWith('wings_') && (
        <g>
          <path
            className={animate ? 'kitty-wing-l' : ''}
            d={
              outfit.wings.includes('dragon')
                ? 'M104 156 L36 116 L44 152 L28 172 L64 176 L104 174 Z'
                : 'M104 154 C54 108 20 130 38 170 C50 194 82 188 104 172 Z'
            }
            fill={getDynColor(outfit.wings, '#F472B6')}
            stroke="#1E1033"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path
            className={animate ? 'kitty-wing-r' : ''}
            d={
              outfit.wings.includes('dragon')
                ? 'M136 156 L204 116 L196 152 L212 172 L176 176 L136 174 Z'
                : 'M136 154 C186 108 220 130 202 170 C190 194 158 188 136 172 Z'
            }
            fill={getDynColor(outfit.wings, '#F472B6')}
            stroke="#1E1033"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 3. ANIMATED WAG TAIL */}
      {!headOnly && (
        <g className={animate ? 'kitty-tail' : ''}>
          <path
            d="M148 194 Q188 184 186 154 Q185 142 176 142"
            stroke={stroke}
            strokeWidth="21"
            strokeLinecap="round"
            fill="none"
          />
          <path
            d="M148 194 Q188 184 186 154 Q185 142 176 142"
            stroke={fur}
            strokeWidth="14"
            strokeLinecap="round"
            fill="none"
          />
        </g>
      )}

      {/* 4. BREATHING BODY + LEGS + ARMS + HEAD GROUP */}
      <g className={animate && !headOnly ? 'kitty-breathe' : ''}>
        {!headOnly && (
          <g>
            {/* LEGS / FEET */}
            <rect x="94" y="196" width="18" height="32" rx="9" fill={fur} stroke={stroke} strokeWidth="4.2" />
            <rect x="128" y="196" width="18" height="32" rx="9" fill={fur} stroke={stroke} strokeWidth="4.2" />

            {/* SHOES */}
            {outfit.shoes === 'shoes-ballet' && (
              <g>
                <ellipse cx="103" cy="226" rx="12" ry="7" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="2" />
                <ellipse cx="137" cy="226" rx="12" ry="7" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="2" />
              </g>
            )}
            {outfit.shoes === 'shoes-sneakers' && (
              <g>
                <rect x="90" y="218" width="24" height="14" rx="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.2" />
                <rect x="126" y="218" width="24" height="14" rx="7" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.2" />
              </g>
            )}
            {outfit.shoes === 'shoes-boots' && (
              <g>
                <rect x="92" y="206" width="22" height="26" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.2" />
                <rect x="126" y="206" width="22" height="26" rx="8" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2.2" />
              </g>
            )}
            {outfit.shoes === 'shoes-slippers' && (
              <g>
                <ellipse cx="103" cy="226" rx="13" ry="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
                <ellipse cx="137" cy="226" rx="13" ry="8" fill="#FDE047" stroke="#CA8A04" strokeWidth="2" />
              </g>
            )}

            {outfit.shoes && outfit.shoes.startsWith('shoes_') && (
              <g>
                {outfit.shoes.includes('boots') ? (
                  <>
                    <rect x="91" y="205" width="23" height="27" rx="8" fill={getDynColor(outfit.shoes, '#8B5CF6')} stroke="#1E1033" strokeWidth="2.6" />
                    <rect x="126" y="205" width="23" height="27" rx="8" fill={getDynColor(outfit.shoes, '#8B5CF6')} stroke="#1E1033" strokeWidth="2.6" />
                  </>
                ) : (
                  <>
                    <rect x="89" y="217" width="25" height="15" rx="7.5" fill={getDynColor(outfit.shoes, '#FF5CA8')} stroke="#1E1033" strokeWidth="2.6" />
                    <rect x="126" y="217" width="25" height="15" rx="7.5" fill={getDynColor(outfit.shoes, '#FF5CA8')} stroke="#1E1033" strokeWidth="2.6" />
                  </>
                )}
              </g>
            )}

            {/* TORSO */}
            <rect x="90" y="140" width="60" height="66" rx="26" fill={fur} stroke={stroke} strokeWidth="4.2" />

            {/* BOTTOMS (only if no full dress) */}
            {!outfit.dress && outfit.bottom === 'bot-tutu' && (
              <path d="M72 192 Q90 176 108 190 Q120 176 132 190 Q150 176 168 192 Q146 214 120 210 Q94 214 72 192 Z" fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="2.5" />
            )}
            {!outfit.dress && outfit.bottom === 'bot-jeans' && (
              <path d="M90 182 H150 V206 H124 V196 H116 V206 H90 Z" fill="#3B82F6" stroke="#DBEAFE" strokeWidth="2.5" strokeLinejoin="round" />
            )}
            {!outfit.dress && outfit.bottom === 'bot-star-skirt' && (
              <path d="M88 180 H152 L166 210 Q120 218 74 210 Z" fill="#8B5CF6" stroke="#FACC15" strokeWidth="2.5" />
            )}
            {!outfit.dress && outfit.bottom === 'bot-rainbow-skirt' && (
              <g>
                <defs>
                  <linearGradient id="rbSkirt" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="#FF5CA8" />
                    <stop offset="35%" stopColor="#FACC15" />
                    <stop offset="70%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#38BDF8" />
                  </linearGradient>
                </defs>
                <path d="M88 180 H152 L166 210 Q120 218 74 210 Z" fill="url(#rbSkirt)" stroke="#FFFFFF" strokeWidth="2.5" />
              </g>
            )}

            {!outfit.dress && outfit.bottom && outfit.bottom.startsWith('bot_') && (
              outfit.bottom.includes('tutu') || outfit.bottom.includes('skirt') ? (
                <path
                  d="M74 192 Q92 178 108 190 Q120 178 132 190 Q148 178 166 192 Q146 213 120 209 Q94 213 74 192 Z"
                  fill={getDynColor(outfit.bottom, '#F9A8D4')}
                  stroke="#1E1033"
                  strokeWidth="2.6"
                />
              ) : (
                <path
                  d="M90 182 H150 V208 H124 V196 H116 V208 H90 Z"
                  fill={getDynColor(outfit.bottom, '#60A5FA')}
                  stroke="#1E1033"
                  strokeWidth="2.6"
                  strokeLinejoin="round"
                />
              )
            )}

            {/* TOPS (only if no full dress) */}
            {!outfit.dress && outfit.top === 'top-heart-tee' && (
              <g>
                <rect x="88" y="144" width="64" height="42" rx="16" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="2.5" />
                <circle cx="120" cy="166" r="7" fill="#FACC15" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-mint-hoodie' && (
              <g>
                <rect x="86" y="144" width="68" height="44" rx="16" fill="#34D399" stroke="#D1FAE5" strokeWidth="2.5" />
                <rect x="104" y="170" width="32" height="12" rx="6" fill="#10B981" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-star-sweater' && (
              <g>
                <rect x="86" y="144" width="68" height="44" rx="16" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="2.5" />
                <path d="M120 154 L123 162 L131 163 L125 168 L127 176 L120 171 L113 176 L115 168 L109 163 L117 162 Z" fill="#FACC15" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-royal-vest' && (
              <g>
                <rect x="88" y="144" width="64" height="42" rx="14" fill="#F43F5E" stroke="#FACC15" strokeWidth="2.5" />
                <path d="M120 144 V186" stroke="#FACC15" strokeWidth="2.5" />
              </g>
            )}

            {!outfit.dress && outfit.top && outfit.top.startsWith('top_') && (
              <g>
                {outfit.top.includes('cape') && (
                  <path d="M84 148 L64 212 Q120 222 176 212 L156 148 Z" fill={getDynColor(outfit.top, '#EAB308')} stroke="#1E1033" strokeWidth="2.8" />
                )}
                <rect x="88" y="144" width="64" height="42" rx="18" fill={getDynColor(outfit.top, '#34D399')} stroke="#1E1033" strokeWidth="2.8" />
                <circle cx="120" cy="165" r="6" fill="#FFFFFF" opacity="0.75" />
              </g>
            )}

            {/* FULL DRESSES */}
            {outfit.dress === 'dress-pink-ball' && (
              <g>
                <path d="M88 144 H152 L176 216 Q120 228 64 216 Z" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="3" strokeLinejoin="round" />
                <path d="M94 146 Q120 162 146 146" stroke="#FACC15" strokeWidth="3.5" fill="none" />
              </g>
            )}
            {outfit.dress === 'dress-purple-cape' && (
              <g>
                <path d="M80 144 H160 L180 218 Q120 226 60 218 Z" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="3" />
                <path d="M96 146 H144 L154 216 H86 Z" fill="#C084FC" />
                <circle cx="120" cy="152" r="6" fill="#FACC15" />
              </g>
            )}
            {outfit.dress === 'dress-ice' && (
              <g>
                <path d="M88 144 H152 L178 218 Q120 230 62 218 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3" />
                <path d="M100 166 L120 198 L140 166" stroke="#FFFFFF" strokeWidth="3" fill="none" />
              </g>
            )}
            {outfit.dress === 'dress-mermaid' && (
              <g>
                <rect x="90" y="144" width="60" height="36" rx="14" fill="#F472B6" stroke="#FCE7F3" strokeWidth="2.5" />
                <path d="M90 176 H150 L142 222 Q120 232 98 222 Z" fill="#2DD4BF" stroke="#CCFBF1" strokeWidth="2.8" />
                <path d="M98 220 L74 238 Q106 238 120 226 Q134 238 166 238 L142 220 Z" fill="#14B8A6" stroke="#CCFBF1" strokeWidth="2.5" />
              </g>
            )}
            {outfit.dress === 'dress-rainbow' && (
              <g>
                <defs>
                  <linearGradient id="rbFull" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#FF5CA8" />
                    <stop offset="33%" stopColor="#FACC15" />
                    <stop offset="66%" stopColor="#34D399" />
                    <stop offset="100%" stopColor="#8B5CF6" />
                  </linearGradient>
                </defs>
                <path d="M88 144 H152 L176 216 Q120 228 64 216 Z" fill="url(#rbFull)" stroke="#FFFFFF" strokeWidth="3" />
              </g>
            )}
            {outfit.dress === 'dress-gold-queen' && (
              <g>
                <path d="M88 144 H152 L178 218 Q120 230 62 218 Z" fill="#FACC15" stroke="#FEF9C3" strokeWidth="3" />
                <circle cx="120" cy="164" r="7" fill="#FF5CA8" />
              </g>
            )}
            {outfit.dress === 'dress-pajama' && (
              <g>
                <rect x="86" y="144" width="68" height="66" rx="18" fill="#818CF8" stroke="#E0E7FF" strokeWidth="2.8" />
                <circle cx="106" cy="168" r="4" fill="#FDE047" />
                <circle cx="136" cy="186" r="4.5" fill="#FDE047" />
                <circle cx="114" cy="196" r="3.5" fill="#FDE047" />
              </g>
            )}

            {outfit.dress && outfit.dress.startsWith('dress_') && (
              <g>
                {outfit.dress.includes('mermaid') ? (
                  <path
                    d="M92 146 H148 L154 206 L172 224 Q120 214 68 224 L86 206 Z"
                    fill={getDynColor(outfit.dress, '#2DD4BF')}
                    stroke="#1E1033"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                ) : (
                  <path
                    d="M92 145 H148 L168 216 Q120 228 72 216 Z"
                    fill={getDynColor(outfit.dress, '#F472B6')}
                    stroke="#1E1033"
                    strokeWidth="2.8"
                    strokeLinejoin="round"
                  />
                )}
                <path d="M96 174 Q120 184 144 174" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.85" />
                <circle cx="120" cy="160" r="5" fill="#FDE047" stroke="#1E1033" strokeWidth="1.5" />
              </g>
            )}

            {/* NECK ACCESSORY */}
            {outfit.neck === 'neck-bowtie' && (
              <g transform="translate(120 146)">
                <path d="M0 0 L-16 -9 L-14 9 Z" fill="#FF5CA8" stroke="#FFF" strokeWidth="1.8" />
                <path d="M0 0 L16 -9 L14 9 Z" fill="#FF5CA8" stroke="#FFF" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="4.5" fill="#FACC15" />
              </g>
            )}
            {outfit.neck === 'neck-pearls' && (
              <g fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1">
                <circle cx="102" cy="146" r="4" />
                <circle cx="111" cy="150" r="4" />
                <circle cx="120" cy="152" r="4.5" />
                <circle cx="129" cy="150" r="4" />
                <circle cx="138" cy="146" r="4" />
              </g>
            )}
            {outfit.neck === 'neck-scarf' && (
              <g>
                <rect x="92" y="140" width="56" height="14" rx="7" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="2" />
                <rect x="130" y="148" width="14" height="28" rx="6" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="2" />
              </g>
            )}

            {/* LEFT & RIGHT ARMS / PAWS! */}
            <path d="M90 156 Q66 164 68 182" stroke={stroke} strokeWidth="22" strokeLinecap="round" fill="none" />
            <path d="M90 156 Q66 164 68 182" stroke={fur} strokeWidth="15" strokeLinecap="round" fill="none" />
            <path d="M150 156 Q174 164 172 182" stroke={stroke} strokeWidth="22" strokeLinecap="round" fill="none" />
            <path d="M150 156 Q174 164 172 182" stroke={fur} strokeWidth="15" strokeLinecap="round" fill="none" />

            {/* HANDHELD ITEM IN RIGHT PAW */}
            {outfit.handheld === 'hand-wand' && (
              <g transform="translate(178 176) rotate(-18)">
                <rect x="-2.5" y="-6" width="5" height="44" rx="2.5" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
                <path d="M0 -22 L4 -11 L16 -10 L6 -3 L9 8 L0 1 L-9 8 L-6 -3 L-16 -10 L-4 -11 Z" fill="#FACC15" stroke="#FFF" strokeWidth="1.8" />
              </g>
            )}
            {outfit.handheld === 'hand-bag' && (
              <g transform="translate(174 186)">
                <path d="M-8 -4 A8 8 0 0 1 8 -4" stroke="#FACC15" strokeWidth="3" fill="none" />
                <rect x="-14" y="-4" width="28" height="22" rx="6" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="2" />
                <circle cx="0" cy="6" r="3.5" fill="#FACC15" />
              </g>
            )}
            {outfit.handheld === 'hand-icecream' && (
              <g transform="translate(178 178)">
                <path d="M-9 2 L9 2 L0 24 Z" fill="#FDBA74" stroke="#B45309" strokeWidth="1.8" />
                <circle cx="0" cy="-4" r="11" fill="#F9A8D4" stroke="#FFF" strokeWidth="1.8" />
                <circle cx="0" cy="-14" r="3.5" fill="#EF4444" />
              </g>
            )}
            {outfit.handheld === 'hand-teddy' && (
              <g transform="translate(178 182)">
                <circle cx="-8" cy="-12" r="5" fill="#B45309" />
                <circle cx="8" cy="-12" r="5" fill="#B45309" />
                <circle cx="0" cy="-4" r="11" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
                <ellipse cx="0" cy="11" rx="10" ry="11" fill="#D97706" stroke="#78350F" strokeWidth="1.5" />
                <circle cx="-3.5" cy="-5" r="1.6" fill="#1E1033" />
                <circle cx="3.5" cy="-5" r="1.6" fill="#1E1033" />
              </g>
            )}
            {outfit.handheld === 'hand-guitar' && (
              <g transform="translate(174 182) rotate(22)">
                <rect x="-3" y="-34" width="6" height="28" rx="2" fill="#92400E" />
                <circle cx="0" cy="4" r="14" fill="#FF5CA8" stroke="#FFF" strokeWidth="2" />
                <circle cx="0" cy="4" r="4.5" fill="#1E1033" />
              </g>
            )}
            {outfit.handheld && outfit.handheld.startsWith('prop_') && (
              <g transform="translate(178 178)">
                {outfit.handheld.includes('wand') ? (
                  <g transform="rotate(-18)">
                    <rect x="-2.5" y="-6" width="5" height="44" rx="2.5" fill={getDynColor(outfit.handheld, '#FDE047')} stroke="#1E1033" strokeWidth="1.8" />
                    <path d="M0 -22 L4 -11 L16 -10 L6 -3 L9 8 L0 1 L-9 8 L-6 -3 L-16 -10 L-4 -11 Z" fill={getDynColor(outfit.handheld, '#FACC15')} stroke="#1E1033" strokeWidth="1.8" />
                  </g>
                ) : outfit.handheld.includes('mic') ? (
                  <g transform="rotate(-20)">
                    <rect x="-3" y="0" width="6" height="24" rx="3" fill="#334155" stroke="#1E1033" strokeWidth="1.8" />
                    <circle cx="0" cy="-6" r="9" fill={getDynColor(outfit.handheld, '#A855F7')} stroke="#1E1033" strokeWidth="2" />
                  </g>
                ) : (
                  <g>
                    <circle cx="0" cy="0" r="12" fill={getDynColor(outfit.handheld, '#F472B6')} stroke="#1E1033" strokeWidth="2.2" />
                    <circle cx="0" cy="-10" r="4" fill="#FDE047" stroke="#1E1033" strokeWidth="1.4" />
                  </g>
                )}
              </g>
            )}
          </g>
        )}

        {/* EARS */}
        <path d="M72 92 L60 44 L106 68 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
        <path d="M76 84 L69 56 L96 70 Z" fill={earInner} />
        <path d="M168 92 L180 44 L134 68 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
        <path d="M164 84 L171 56 L144 70 Z" fill={earInner} />

        {/* HEAD */}
        <ellipse cx="120" cy="102" rx="54" ry="44" fill={fur} stroke={stroke} strokeWidth="4.4" />

        {/* CAT FUR PATTERNS FROM ALBUM */}
        {pattern === 'tabby' && (
          <g stroke={furShade} strokeWidth="4" strokeLinecap="round" opacity="0.75">
            <path d="M120 62 V74" />
            <path d="M108 64 L111 74" />
            <path d="M132 64 L129 74" />
          </g>
        )}
        {pattern === 'heart' && (
          <path d="M120 80 C120 80 110 72 110 67 C110 64 113 62 116 64 C118 65 120 67 120 67 C120 67 122 65 124 64 C127 62 130 64 130 67 C130 72 120 80 120 80 Z" fill={furShade} opacity="0.85" />
        )}
        {pattern === 'spots' && (
          <g fill={furShade} opacity="0.6">
            <circle cx="84" cy="86" r="7" />
            <circle cx="154" cy="88" r="6" />
            <circle cx="120" cy="68" r="5" />
          </g>
        )}
        {pattern === 'galaxy' && (
          <g fill="#FDE047" opacity="0.85">
            <circle cx="94" cy="74" r="2.2" />
            <circle cx="146" cy="78" r="2.5" />
            <circle cx="120" cy="68" r="2" />
          </g>
        )}
        {pattern === 'calico' && (
          <g opacity="0.75">
            <ellipse cx="82" cy="84" rx="14" ry="12" fill={furShade} />
            <ellipse cx="156" cy="86" rx="12" ry="10" fill="#1E1033" />
          </g>
        )}

        {/* BLUSHES */}
        <ellipse cx="84" cy="112" rx="9" ry="5" fill={blush} opacity="0.65" />
        <ellipse cx="156" cy="112" rx="9" ry="5" fill={blush} opacity="0.65" />

        {/* EYES (animated blink!) */}
        <g className={animate && outfit.eyes !== 'eyes-sleepy' ? 'kitty-blink' : ''}>
          {outfit.eyes === 'eyes-happy' && (
            <g stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none">
              <path d="M88 102 Q98 92 108 102" />
              <path d="M132 102 Q142 92 152 102" />
            </g>
          )}
          {outfit.eyes === 'eyes-wink' && (
            <g>
              <circle cx="98" cy="100" r="8" fill={ink} />
              <circle cx="95.5" cy="97" r="2.8" fill="#FFF" />
              <path d="M132 102 Q142 92 152 102" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
            </g>
          )}
          {outfit.eyes === 'eyes-sleepy' && (
            <g stroke={ink} strokeWidth="3.5" strokeLinecap="round" fill="none">
              <path d="M88 100 Q98 106 108 100" />
              <path d="M132 100 Q142 106 152 100" />
            </g>
          )}
          {outfit.eyes === 'eyes-heart' && (
            <g fill="#FF5CA8">
              <path d="M98 108 C98 108 88 100 88 95 C88 91 92 89 95 92 L98 95 L101 92 C104 89 108 91 108 95 C108 100 98 108 98 108 Z" />
              <path d="M142 108 C142 108 132 100 132 95 C132 91 136 89 139 92 L142 95 L145 92 C148 89 152 91 152 95 C152 100 142 108 142 108 Z" />
            </g>
          )}
          {outfit.eyes === 'eyes-star' && (
            <g fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2">
              <path d="M98 90 L101 97 L108 98 L102 103 L104 110 L98 106 L92 110 L94 103 L88 98 L95 97 Z" />
              <path d="M142 90 L145 97 L152 98 L146 103 L148 110 L142 106 L136 110 L138 103 L132 98 L139 97 Z" />
            </g>
          )}
          {outfit.eyes === 'eyes-giggle' && (
            <g stroke={ink} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" fill="none">
              <path d="M88 94 L104 100 L88 106" />
              <path d="M152 94 L136 100 L152 106" />
            </g>
          )}
          {outfit.eyes === 'eyes-anime' && (
            <g>
              <circle cx="98" cy="100" r="10.5" fill={ink} />
              <circle cx="94.5" cy="95.5" r="4" fill="#FFF" />
              <circle cx="102" cy="104" r="2.2" fill="#FFF" />
              <circle cx="98" cy="105.5" r="1.2" fill="#FF94C6" />
              <circle cx="142" cy="100" r="10.5" fill={ink} />
              <circle cx="138.5" cy="95.5" r="4" fill="#FFF" />
              <circle cx="146" cy="104" r="2.2" fill="#FFF" />
              <circle cx="142" cy="105.5" r="1.2" fill="#FF94C6" />
            </g>
          )}
          {outfit.eyes === 'eyes-cat-slit' && (
            <g>
              <ellipse cx="98" cy="100" rx="9" ry="8" fill="#34D399" stroke={ink} strokeWidth="2.5" />
              <ellipse cx="98" cy="100" rx="2.6" ry="6.5" fill={ink} />
              <circle cx="95.5" cy="97" r="1.8" fill="#FFF" />
              <ellipse cx="142" cy="100" rx="9" ry="8" fill="#34D399" stroke={ink} strokeWidth="2.5" />
              <ellipse cx="142" cy="100" rx="2.6" ry="6.5" fill={ink} />
              <circle cx="139.5" cy="97" r="1.8" fill="#FFF" />
            </g>
          )}
          {outfit.eyes === 'eyes-dizzy' && (
            <g stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none">
              <path d="M98 100 m-1 0 a1 1 0 1 0 2 0 a3.5 3.5 0 1 0 -7 0 a6 6 0 1 0 12 0 a8.5 8.5 0 1 0 -17 0" />
              <path d="M142 100 m-1 0 a1 1 0 1 0 2 0 a3.5 3.5 0 1 0 -7 0 a6 6 0 1 0 12 0 a8.5 8.5 0 1 0 -17 0" />
            </g>
          )}
          {outfit.eyes === 'eyes-cool' && (
            <g>
              <path d="M88 96 H108" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M90 96 A8 8 0 0 0 106 96 Z" fill={ink} />
              <circle cx="96" cy="99" r="2" fill="#FFF" />
              <path d="M132 96 H152" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
              <path d="M134 96 A8 8 0 0 0 150 96 Z" fill={ink} />
              <circle cx="140" cy="99" r="2" fill="#FFF" />
            </g>
          )}
          {outfit.eyes === 'eyes-joy' && (
            <g>
              <path d="M88 101 Q98 92 108 101" stroke={ink} strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <path d="M132 101 Q142 92 152 101" stroke={ink} strokeWidth="3.8" strokeLinecap="round" fill="none" />
              <path d="M85 104 Q81 112 86 114 Q91 112 85 104 Z" fill="#38BDF8" />
              <path d="M155 104 Q159 112 154 114 Q149 112 155 104 Z" fill="#38BDF8" />
            </g>
          )}
          {outfit.eyes === 'eyes-dreamy' && (
            <g>
              <ellipse cx="98" cy="100" rx="8.5" ry="7.5" fill="#A855F7" stroke={ink} strokeWidth="2.2" />
              <circle cx="95" cy="97" r="2.8" fill="#FFF" />
              <circle cx="101" cy="102" r="1.4" fill="#FDE047" />
              <ellipse cx="142" cy="100" rx="8.5" ry="7.5" fill="#A855F7" stroke={ink} strokeWidth="2.2" />
              <circle cx="139" cy="97" r="2.8" fill="#FFF" />
              <circle cx="145" cy="102" r="1.4" fill="#FDE047" />
            </g>
          )}
          {outfit.eyes === 'eyes-curious' && (
            <g>
              <circle cx="98" cy="100" r="10" fill={ink} />
              <circle cx="95" cy="96.5" r="3.5" fill="#FFF" />
              <circle cx="142" cy="101" r="6.5" fill={ink} />
              <circle cx="140" cy="99" r="2.2" fill="#FFF" />
            </g>
          )}
          {(outfit.eyes === 'eyes-sparkle' || !outfit.eyes) && (
            <g>
              <circle cx="98" cy="100" r="8.5" fill={ink} />
              <circle cx="95.5" cy="97" r="3" fill="#FFF" />
              <circle cx="101" cy="103" r="1.4" fill="#FFF" />
              <circle cx="142" cy="100" r="8.5" fill={ink} />
              <circle cx="139.5" cy="97" r="3" fill="#FFF" />
              <circle cx="145" cy="103" r="1.4" fill="#FFF" />
            </g>
          )}
        </g>

        {/* GLASSES */}
        {outfit.glasses === 'glass-round' && (
          <g stroke="#FACC15" strokeWidth="3.2" fill="#FFFFFF" fillOpacity="0.16">
            <circle cx="98" cy="100" r="14" />
            <circle cx="142" cy="100" r="14" />
            <path d="M112 100 H128" />
          </g>
        )}
        {outfit.glasses === 'glass-hearts' && (
          <g stroke="#FF5CA8" strokeWidth="3" fill="#FF5CA8" fillOpacity="0.22">
            <circle cx="98" cy="100" r="14" />
            <circle cx="142" cy="100" r="14" />
            <path d="M112 100 H128" />
          </g>
        )}
        {outfit.glasses === 'glass-stars' && (
          <g stroke="#38BDF8" strokeWidth="3" fill="#0F172A" fillOpacity="0.65">
            <rect x="83" y="90" width="30" height="20" rx="8" />
            <rect x="127" y="90" width="30" height="20" rx="8" />
            <path d="M113 98 H127" />
          </g>
        )}

        {outfit.glasses && outfit.glasses.startsWith('glasses_') && (
          <g stroke="#1E1033" strokeWidth="2.5">
            <rect x="78" y="90" width="32" height="20" rx="9" fill={getDynColor(outfit.glasses, '#FF5CA8')} fillOpacity="0.6" />
            <rect x="130" y="90" width="32" height="20" rx="9" fill={getDynColor(outfit.glasses, '#FF5CA8')} fillOpacity="0.6" />
            <line x1="110" y1="99" x2="130" y2="99" strokeWidth="3" />
          </g>
        )}

        {/* NOSE & MOUTH */}
        <path d="M114 110 L126 110 L120 117 Z" fill="#FF5CA8" />
        {outfit.mouth === 'mouth-smile' && (
          <path d="M108 122 Q120 132 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        )}
        {outfit.mouth === 'mouth-blep' && (
          <g>
            <path d="M108 122 Q114 128 120 122 Q126 128 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M115 124 Q120 135 125 124 Z" fill="#FF5CA8" />
          </g>
        )}
        {outfit.mouth === 'mouth-o' && (
          <circle cx="120" cy="126" r="5" fill="#FF5CA8" stroke={ink} strokeWidth="2.5" />
        )}
        {outfit.mouth === 'mouth-grin' && (
          <g>
            <path d="M106 120 Q120 137 134 120 Z" fill="#FF5CA8" stroke={ink} strokeWidth="2.6" strokeLinejoin="round" />
            <path d="M111 122 H129" stroke="#FFFFFF" strokeWidth="3.2" strokeLinecap="round" />
          </g>
        )}
        {outfit.mouth === 'mouth-fang' && (
          <g>
            <path d="M108 122 Q114 128 120 122 Q126 128 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M124 124 L128 131 L130 123 Z" fill="#FFFFFF" stroke={ink} strokeWidth="1.6" strokeLinejoin="round" />
          </g>
        )}
        {outfit.mouth === 'mouth-kiss' && (
          <path d="M116 120 Q124 122 118 125 Q124 128 116 130" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        )}
        {outfit.mouth === 'mouth-yum' && (
          <g>
            <path d="M108 122 Q120 132 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M124 125 Q134 134 134 123 Z" fill="#FF5CA8" stroke={ink} strokeWidth="1.8" />
          </g>
        )}
        {outfit.mouth === 'mouth-smirk' && (
          <path d="M110 126 Q124 127 133 119" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        )}
        {outfit.mouth === 'mouth-whistle' && (
          <g>
            <circle cx="122" cy="125" r="4" fill="#FF5CA8" stroke={ink} strokeWidth="2.4" />
            <text x="132" y="124" fontSize="11" fill="#FACC15">♪</text>
          </g>
        )}
        {outfit.mouth === 'mouth-yawn' && (
          <ellipse cx="120" cy="127" rx="7" ry="9" fill="#FF5CA8" stroke={ink} strokeWidth="2.6" />
        )}
        {outfit.mouth === 'mouth-uwu' && (
          <path d="M106 121 Q113 130 120 121 Q127 130 134 121" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        )}
        {(outfit.mouth === 'mouth-cat' || !outfit.mouth) && (
          <path d="M108 122 Q114 128 120 122 Q126 128 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        )}

        {/* HEADGEAR */}

        {outfit.head && outfit.head.startsWith('head-labubu-') && (
          <g pointerEvents="none">
            <path
              d="M70 86 L46 28 L98 64 Z"
              fill={getDynColor(outfit.head, '#F472B6')}
              stroke="#1E1033"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M170 86 L194 28 L142 64 Z"
              fill={getDynColor(outfit.head, '#F472B6')}
              stroke="#1E1033"
              strokeWidth="3.5"
              strokeLinejoin="round"
            />
            <path
              d="M54 102 C54 58 186 58 186 102 C186 138 164 156 120 156 C76 156 54 138 54 102 Z"
              fill={getDynColor(outfit.head, '#F472B6')}
              fillOpacity="0.42"
              stroke="#1E1033"
              strokeWidth="3.5"
            />
            <path d="M98 134 L103 142 L108 134" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2" strokeLinejoin="round" />
            <path d="M132 134 L137 142 L142 134" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2" strokeLinejoin="round" />
          </g>
        )}

        {outfit.head === 'head-crown' && (
          <g>
            <path d="M90 64 L84 32 L104 48 L120 22 L136 48 L156 32 L150 64 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="120" cy="48" r="5" fill="#FF5CA8" />
          </g>
        )}
        {outfit.head === 'head-tiara' && (
          <g>
            <path d="M88 62 Q120 38 152 62" stroke="#F472B6" strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M108 52 L120 28 L132 52 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        )}
        {outfit.head === 'head-bow' && (
          <g transform="translate(154 54) rotate(18)">
            <path d="M0 0 L-18 -12 L-15 12 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M0 0 L18 -12 L15 12 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="6" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'head-flower' && (
          <g transform="translate(156 60)">
            <circle cx="0" cy="-10" r="7.5" fill="#FF5CA8" />
            <circle cx="10" cy="-3" r="7.5" fill="#F472B6" />
            <circle cx="6" cy="9" r="7.5" fill="#FF5CA8" />
            <circle cx="-6" cy="9" r="7.5" fill="#F472B6" />
            <circle cx="-10" cy="-3" r="7.5" fill="#FF5CA8" />
            <circle cx="0" cy="0" r="6.5" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'head-witch' && (
          <g>
            <ellipse cx="120" cy="62" rx="44" ry="9" fill="#4C1D95" stroke="#A78BFA" strokeWidth="2.5" />
            <path d="M88 61 L118 14 L152 61 Z" fill="#5B21B6" stroke="#A78BFA" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M94 51 H146" stroke="#FACC15" strokeWidth="5" />
          </g>
        )}
        {outfit.head === 'head-unicorn' && (
          <g>
            <path d="M110 62 L120 18 L130 62 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M113 48 H127 M115 36 H125" stroke="#FF5CA8" strokeWidth="2.5" />
          </g>
        )}
        {outfit.head === 'head-halo' && (
          <ellipse cx="120" cy="36" rx="28" ry="8" stroke="#FDE047" strokeWidth="5" fill="none" />
        )}
        {outfit.head === 'head-beret' && (
          <g>
            <ellipse cx="120" cy="54" rx="42" ry="16" fill="#F43F5E" stroke="#FFE4E6" strokeWidth="2.5" />
            <path d="M120 38 V30" stroke="#F43F5E" strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {outfit.head === 'head-headphones' && (
          <g>
            <path d="M64 102 A56 56 0 0 1 176 102" stroke="#38BDF8" strokeWidth="7" fill="none" />
            <rect x="56" y="88" width="14" height="28" rx="7" fill="#FF5CA8" stroke="#FFF" strokeWidth="2" />
            <rect x="170" y="88" width="14" height="28" rx="7" fill="#FF5CA8" stroke="#FFF" strokeWidth="2" />
          </g>
        )}
        {outfit.head === 'head-party' && (
          <g>
            <path d="M98 62 L120 16 L142 62 Z" fill="#34D399" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="120" cy="14" r="7" fill="#FACC15" />
          </g>
        )}
      </g>

        {outfit.head && !outfit.head.startsWith('head-') && (
          <g>
            {(outfit.head.startsWith('crown_') || outfit.head.startsWith('tiara_')) && (
              <path
                d="M90 62 L98 34 L112 50 L120 28 L128 50 L142 34 L150 62 Z"
                fill={getDynColor(outfit.head, '#FACC15')}
                stroke="#1E1033"
                strokeWidth="3"
                strokeLinejoin="round"
              />
            )}
            {outfit.head.startsWith('hat_') && (
              <g>
                <ellipse cx="120" cy="60" rx="46" ry="10" fill={getDynColor(outfit.head, '#7C3AED')} stroke="#1E1033" strokeWidth="2.8" />
                <path d="M92 58 L116 14 L148 58 Z" fill={getDynColor(outfit.head, '#7C3AED')} stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
              </g>
            )}
            {outfit.head.startsWith('bow_') && (
              <g transform="translate(120 56)">
                <path d="M0 0 L-24 -14 L-22 14 Z" fill={getDynColor(outfit.head, '#EC4899')} stroke="#1E1033" strokeWidth="2.5" strokeLinejoin="round" />
                <path d="M0 0 L24 -14 L22 14 Z" fill={getDynColor(outfit.head, '#EC4899')} stroke="#1E1033" strokeWidth="2.5" strokeLinejoin="round" />
                <circle cx="0" cy="0" r="7" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2.5" />
              </g>
            )}
            {outfit.head.startsWith('halo_') && (
              <ellipse cx="120" cy="36" rx="30" ry="8" fill="none" stroke={getDynColor(outfit.head, '#FBBF24')} strokeWidth="6" />
            )}
            {(outfit.head.startsWith('ears_') || outfit.head.startsWith('band_') || outfit.head.startsWith('visor_')) && (
              <g>
                <path d="M74 74 Q120 40 166 74" fill="none" stroke={getDynColor(outfit.head, '#FF5CA8')} strokeWidth="8" strokeLinecap="round" />
                <circle cx="120" cy="54" r="8" fill={getDynColor(outfit.head, '#FF5CA8')} stroke="#1E1033" strokeWidth="2.4" />
              </g>
            )}
          </g>
        )}

      {/* 5. AURA EFFECTS */}
      {!headOnly && outfit.aura === 'aura-sparkles' && (
        <g fill="#FACC15" className={animate ? 'kitty-float' : ''}>
          <path d="M36 66 L39 74 L47 77 L39 80 L36 88 L33 80 L25 77 L33 74 Z" />
          <path d="M204 82 L206 88 L212 90 L206 92 L204 98 L202 92 L196 90 L202 88 Z" fill="#F9A8D4" />
        </g>
      )}
      {!headOnly && outfit.aura === 'aura-hearts' && (
        <g fill="#FF5CA8" className={animate ? 'kitty-float' : ''}>
          <text x="24" y="84" fontSize="22">💖</text>
          <text x="192" y="96" fontSize="20">💕</text>
        </g>
      )}
      {!headOnly && outfit.aura === 'aura-rainbow' && (
        <g className={animate ? 'kitty-float' : ''}>
          <text x="22" y="76" fontSize="24">🌈</text>
          <text x="192" y="78" fontSize="22">✨</text>
        </g>
      )}

      {!headOnly && activeFinishes.map(({ slot, finish }, index) => {
        const region = FINISH_REGIONS[slot];
        if (!region) return null;
        const gradientId = `item-finish-${finish}`;
        const clipId = `item-finish-clip-${slot}`;
        return (
          <g key={`${slot}-${finish}-${index}`} clipPath={`url(#${clipId})`} pointerEvents="none">
            <rect {...region} fill={`url(#${gradientId})`} opacity={finish === 'galaxy' ? 0.46 : 0.62} />
            <rect {...region} fill="url(#item-finish-sparkles)" opacity={finish === 'glitter' ? 0.86 : 0.56} />
          </g>
        );
      })}
    </svg>
  );
};
