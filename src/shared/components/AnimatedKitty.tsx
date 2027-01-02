import React, { useId } from 'react';
import { CardTier, EquippedOutfit, ItemFinish } from '../../core/types';
import { CAT_CARD_BY_ID } from '../../content/catAlbum';
import { DRESS_ITEM_BY_ID } from '../../content/fashionCatalog';
import { ITEM_FINISHES } from '../../content/itemFinishes';

interface Props {
  outfit: EquippedOutfit;
  catTier?: CardTier;
  className?: string;
  showScene?: boolean;
  headOnly?: boolean;
  animate?: boolean;
  itemFinishes?: Record<string, ItemFinish>;
  viewBoxOverride?: string;
  disableScale?: boolean;
  sceneOnly?: boolean;
}

const FINISH_COLORS = Object.fromEntries(
  ITEM_FINISHES.filter((finish) => finish.id !== 'none' && finish.effectColors)
    .map((finish) => [finish.id, finish.effectColors!])
) as Record<Exclude<ItemFinish, 'none'>, [string, string, string]>;

const SceneBackground: React.FC<{ sceneId: string; uid: string }> = ({ sceneId, uid }) => {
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
          <linearGradient id={`${uid}-cosBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0F172A" />
            <stop offset="60%" stopColor="#312E81" />
            <stop offset="100%" stopColor="#4C1D95" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-cosBg)`} />
        <g transform="translate(192 50) rotate(-18)">
          <ellipse cx="0" cy="0" rx="28" ry="8" fill="none" stroke="#F472B6" strokeWidth="3.5" />
          <circle cx="0" cy="0" r="16" fill="#FACC15" />
        </g>
        <path d="M44 30 A16 16 0 1 0 58 52 A13 13 0 1 1 44 30 Z" fill="#FEF08A" />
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
          <linearGradient id={`${uid}-iceBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0C4A6E" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-iceBg)`} />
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
          <linearGradient id={`${uid}-clBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F472B6" />
            <stop offset="50%" stopColor="#C084FC" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-clBg)`} />
        <path d="M20 180 A100 100 0 0 1 220 180" stroke="#FF5CA8" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M30 180 A90 90 0 0 1 210 180" stroke="#FACC15" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M40 180 A80 80 0 0 1 200 180" stroke="#34D399" strokeWidth="10" fill="none" opacity="0.6" />
        <path d="M50 180 A70 70 0 0 1 190 180" stroke="#38BDF8" strokeWidth="10" fill="none" opacity="0.6" />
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
  if (sceneId === 'scene-room') {
    return (
      <g>
        <rect width="240" height="196" fill="#FCE7F3" />
        <rect y="196" width="240" height="64" fill="#FDE68A" />
        {/* Window */}
        <rect x="20" y="34" width="64" height="68" rx="8" fill="#BAE6FD" stroke="#FFFFFF" strokeWidth="5" />
        <path d="M52 34 V102 M20 68 H84" stroke="#FFFFFF" strokeWidth="4" />
        {/* Wall shelf & picture */}
        <rect x="164" y="42" width="54" height="44" rx="6" fill="#FFFFFF" stroke="#F472B6" strokeWidth="3" />
        <circle cx="191" cy="64" r="10" fill="#FF5CA8" />
        {/* Cozy rug */}
        <ellipse cx="120" cy="228" rx="84" ry="20" fill="#F472B6" opacity="0.7" />
        <ellipse cx="120" cy="228" rx="64" ry="13" fill="#FBCFE8" opacity="0.8" />
      </g>
    );
  }
  if (sceneId === 'scene-cafe') {
    return (
      <g>
        <rect width="240" height="198" fill="#FFF1F2" />
        <rect y="198" width="240" height="62" fill="#FDBA74" />
        {/* Striped awning */}
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={i} x={i * 30} y="0" width="30" height="44" fill={i % 2 === 0 ? '#FF5CA8' : '#FFFFFF'} />
        ))}
        {/* Cafe table & cupcake */}
        <rect x="168" y="168" width="62" height="10" rx="5" fill="#92400E" />
        <rect x="194" y="178" width="10" height="44" fill="#78350F" />
        <path d="M186 154 H210 L206 168 H190 Z" fill="#F472B6" />
        <circle cx="198" cy="150" r="10" fill="#FCE7F3" />
        <circle cx="198" cy="140" r="3.5" fill="#EF4444" />
      </g>
    );
  }
  if (sceneId === 'scene-stage') {
    return (
      <g>
        <rect width="240" height="260" fill="#1E1033" />
        {/* Spotlights */}
        <polygon points="40,0 0,210 110,210" fill="#FACC15" opacity="0.18" />
        <polygon points="200,0 130,210 240,210" fill="#FF5CA8" opacity="0.2" />
        {/* Velvet curtains */}
        <path d="M0 0 H52 Q36 105 24 205 H0 Z" fill="#BE185D" />
        <path d="M240 0 H188 Q204 105 216 205 H240 Z" fill="#BE185D" />
        {/* Stage floor */}
        <rect y="202" width="240" height="58" fill="#4C1D95" />
        <ellipse cx="120" cy="224" rx="88" ry="18" fill="#FACC15" opacity="0.22" />
      </g>
    );
  }
  if (sceneId === 'scene-library') {
    return (
      <g>
        <rect width="240" height="205" fill="#78350F" />
        <rect y="205" width="240" height="55" fill="#92400E" />
        {/* Bookshelves */}
        {[46, 102, 158].map((y) => (
          <g key={y}>
            <rect x="10" y={y} width="220" height="8" fill="#451A03" />
            {[16, 36, 56, 76, 154, 174, 194, 210].map((x, idx) => (
              <rect
                key={x}
                x={x}
                y={y - 34}
                width="14"
                height="34"
                rx="2"
                fill={['#EF4444', '#38BDF8', '#22C55E', '#FACC15', '#A855F7', '#FF5CA8', '#FB923C', '#14B8A6'][idx]}
              />
            ))}
          </g>
        ))}
      </g>
    );
  }
  if (sceneId === 'scene-picnic') {
    return (
      <g>
        <rect width="240" height="170" fill="#7DD3FC" />
        <circle cx="46" cy="40" r="18" fill="#FDE047" />
        <path d="M0 158 Q120 140 240 158 V260 H0 Z" fill="#4ADE80" />
        {/* Checkered picnic blanket */}
        <polygon points="34,200 206,200 232,260 8,260" fill="#FFFFFF" />
        <polygon points="56,200 94,200 84,260 36,260" fill="#EF4444" opacity="0.7" />
        <polygon points="146,200 184,200 204,260 156,260" fill="#EF4444" opacity="0.7" />
        <rect x="20" y="220" width="200" height="14" fill="#EF4444" opacity="0.45" />
        {/* Picnic basket */}
        <rect x="178" y="168" width="40" height="28" rx="6" fill="#D97706" stroke="#78350F" strokeWidth="2.5" />
        <path d="M186 168 A12 12 0 0 1 210 168" stroke="#78350F" strokeWidth="3.5" fill="none" />
      </g>
    );
  }
  if (sceneId === 'scene-fair') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-fairBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#312E81" />
            <stop offset="65%" stopColor="#9333EA" />
            <stop offset="100%" stopColor="#F472B6" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-fairBg)`} />
        {/* Ferris wheel */}
        <g stroke="#FDE047" strokeWidth="2.5" fill="none">
          <circle cx="182" cy="96" r="46" />
          <line x1="182" y1="50" x2="182" y2="142" />
          <line x1="136" y1="96" x2="228" y2="96" />
          <line x1="150" y1="64" x2="214" y2="128" />
          <line x1="214" y1="64" x2="150" y2="128" />
          <path d="M182 96 L158 205 M182 96 L206 205" strokeWidth="4" />
        </g>
        {/* Festive bunting */}
        <path d="M0 32 Q60 56 120 32 Q180 56 240 32" stroke="#FFFFFF" strokeWidth="2" fill="none" />
        {[24, 60, 96, 144, 180, 216].map((x, i) => (
          <circle key={x} cx={x} cy={i % 2 === 0 ? 40 : 44} r="4.5" fill={['#FACC15', '#FF5CA8', '#34D399'][i % 3]} />
        ))}
        <rect y="204" width="240" height="56" fill="#4C1D95" />
      </g>
    );
  }
  if (sceneId === 'scene-autumn') {
    return (
      <g>
        <rect width="240" height="200" fill="#FED7AA" />
        <path d="M0 194 Q120 178 240 196 V260 H0 Z" fill="#D97706" />
        {/* Autumn trees */}
        <rect x="28" y="110" width="14" height="90" fill="#78350F" />
        <circle cx="35" cy="92" r="34" fill="#EA580C" />
        <circle cx="18" cy="108" r="24" fill="#F59E0B" />
        <rect x="198" y="114" width="14" height="86" fill="#78350F" />
        <circle cx="205" cy="96" r="32" fill="#DC2626" />
        <circle cx="220" cy="112" r="22" fill="#F97316" />
        {/* Falling leaves */}
        <ellipse cx="90" cy="52" rx="6" ry="3.5" fill="#EA580C" transform="rotate(24 90 52)" />
        <ellipse cx="152" cy="74" rx="6" ry="3.5" fill="#DC2626" transform="rotate(-20 152 74)" />
        <ellipse cx="70" cy="148" rx="5" ry="3" fill="#F59E0B" transform="rotate(15 70 148)" />
      </g>
    );
  }
  if (sceneId === 'scene-snowman') {
    return (
      <g>
        <rect width="240" height="200" fill="#38BDF8" />
        <path d="M0 192 Q120 176 240 192 V260 H0 Z" fill="#F8FAFC" />
        {/* Cute Snowman on right */}
        <circle cx="196" cy="186" r="24" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
        <circle cx="196" cy="150" r="17" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2.5" />
        <rect x="180" y="128" width="32" height="5" fill="#1E293B" />
        <rect x="186" y="112" width="20" height="16" fill="#1E293B" />
        <polygon points="196,150 212,153 196,156" fill="#F97316" />
        <rect x="182" y="164" width="28" height="6" rx="3" fill="#EF4444" />
        {/* Snowflakes */}
        <circle cx="38" cy="44" r="4" fill="#FFFFFF" />
        <circle cx="96" cy="30" r="3" fill="#FFFFFF" />
        <circle cx="154" cy="52" r="4" fill="#FFFFFF" />
        <circle cx="52" cy="108" r="3.5" fill="#FFFFFF" />
      </g>
    );
  }
  if (sceneId === 'scene-lavender') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-lavSky`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DDD6FE" />
            <stop offset="100%" stopColor="#FBCFE8" />
          </linearGradient>
        </defs>
        <rect width="240" height="176" fill={`url(#${uid}-lavSky)`} />
        <circle cx="194" cy="46" r="20" fill="#FEF08A" />
        <rect y="170" width="240" height="90" fill="#7C3AED" />
        <path d="M0 184 Q120 168 240 184 V260 H0 Z" fill="#8B5CF6" />
        <path d="M0 206 Q120 190 240 206 V260 H0 Z" fill="#A855F7" />
        <path d="M0 228 Q120 214 240 228 V260 H0 Z" fill="#C084FC" />
      </g>
    );
  }
  if (sceneId === 'scene-sunflowers') {
    return (
      <g>
        <rect width="240" height="186" fill="#7DD3FC" />
        <path d="M0 184 Q120 172 240 184 V260 H0 Z" fill="#22C55E" />
        {[30, 210].map((cx) => (
          <g key={cx}>
            <rect x={cx - 4} y="114" width="8" height="96" fill="#15803D" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <ellipse key={deg} cx={cx} cy="86" rx="7" ry="18" fill="#FACC15" transform={`rotate(${deg} ${cx} 106)`} />
            ))}
            <circle cx={cx} cy="106" r="14" fill="#78350F" />
          </g>
        ))}
      </g>
    );
  }
  if (sceneId === 'scene-island') {
    return (
      <g>
        <rect width="240" height="156" fill="#67E8F9" />
        <circle cx="50" cy="46" r="20" fill="#FDE047" />
        <rect y="150" width="240" height="110" fill="#06B6D4" />
        <ellipse cx="120" cy="226" rx="108" ry="34" fill="#FDE68A" />
        <path d="M196 206 Q188 148 176 100" stroke="#92400E" strokeWidth="9" strokeLinecap="round" fill="none" />
        <path d="M176 100 Q206 86 222 104" stroke="#16A34A" strokeWidth="8" strokeLinecap="round" fill="none" />
        <path d="M176 100 Q148 86 138 106" stroke="#22C55E" strokeWidth="8" strokeLinecap="round" fill="none" />
      </g>
    );
  }
  if (sceneId === 'scene-sunset') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-sunBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#7C2D12" />
            <stop offset="45%" stopColor="#F97316" />
            <stop offset="72%" stopColor="#FDE047" />
            <stop offset="100%" stopColor="#EC4899" />
          </linearGradient>
        </defs>
        <rect width="240" height="175" fill={`url(#${uid}-sunBg)`} />
        <circle cx="120" cy="158" r="46" fill="#FEF08A" opacity="0.92" />
        <rect y="172" width="240" height="88" fill="#BE185D" />
        <rect x="76" y="186" width="88" height="6" rx="3" fill="#FDE047" opacity="0.7" />
        <rect x="92" y="204" width="56" height="5" rx="2.5" fill="#FDE047" opacity="0.55" />
      </g>
    );
  }
  if (sceneId === 'scene-reef') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-reefBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="100%" stopColor="#0F172A" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-reefBg)`} />
        <path d="M0 210 Q120 194 240 212 V260 H0 Z" fill="#FDE68A" />
        {/* Corals */}
        <path d="M26 226 V168 M26 196 L12 182 M26 184 L42 170" stroke="#FB7185" strokeWidth="9" strokeLinecap="round" />
        <path d="M210 226 V166 M210 194 L194 178 M210 182 L226 168" stroke="#A855F7" strokeWidth="9" strokeLinecap="round" />
        {/* Bubbles & fish */}
        <circle cx="48" cy="70" r="6" fill="none" stroke="#BAE6FD" strokeWidth="2" />
        <circle cx="62" cy="48" r="4" fill="none" stroke="#BAE6FD" strokeWidth="2" />
        <ellipse cx="192" cy="68" rx="14" ry="8" fill="#FACC15" />
        <polygon points="205,68 218,60 218,76" fill="#F97316" />
      </g>
    );
  }
  if (sceneId === 'scene-woods') {
    return (
      <g>
        <rect width="240" height="260" fill="#064E3B" />
        <path d="M0 196 Q120 182 240 196 V260 H0 Z" fill="#10B981" />
        {/* Glowing mushrooms */}
        <rect x="28" y="180" width="12" height="28" rx="4" fill="#FEF3C7" />
        <path d="M12 184 C12 158 56 158 56 184 Z" fill="#EF4444" />
        <circle cx="28" cy="172" r="4" fill="#FFFFFF" />
        <circle cx="42" cy="176" r="3.5" fill="#FFFFFF" />
        <rect x="196" y="186" width="10" height="24" rx="4" fill="#FEF3C7" />
        <path d="M182 190 C182 168 220 168 220 190 Z" fill="#EC4899" />
        <circle cx="198" cy="180" r="3.5" fill="#FFFFFF" />
        {/* Fireflies */}
        <circle cx="44" cy="64" r="4" fill="#FDE047" />
        <circle cx="196" cy="54" r="4.5" fill="#FDE047" />
        <circle cx="154" cy="96" r="3" fill="#6EE7B7" />
      </g>
    );
  }
  if (sceneId === 'scene-skycastle') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-skyC`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#60A5FA" />
            <stop offset="100%" stopColor="#FBCFE8" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-skyC)`} />
        {/* Castle towers in clouds */}
        <rect x="26" y="94" width="26" height="90" fill="#FDF2F8" />
        <polygon points="22,94 39,60 56,94" fill="#FF5CA8" />
        <rect x="188" y="94" width="26" height="90" fill="#FDF2F8" />
        <polygon points="184,94 201,60 218,94" fill="#FF5CA8" />
        <g fill="#FFFFFF">
          <circle cx="32" cy="218" r="38" />
          <circle cx="90" cy="224" r="42" />
          <circle cx="152" cy="222" r="42" />
          <circle cx="210" cy="218" r="38" />
        </g>
      </g>
    );
  }
  if (sceneId === 'scene-candy') {
    return (
      <g>
        <rect width="240" height="260" fill="#FBCFE8" />
        <path d="M0 192 Q60 166 120 190 Q180 212 240 184 V260 H0 Z" fill="#FF5CA8" />
        <path d="M0 216 Q120 198 240 218 V260 H0 Z" fill="#F472B6" />
        {/* Giant lollipops */}
        <rect x="34" y="128" width="6" height="72" fill="#FFFFFF" />
        <circle cx="37" cy="112" r="22" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="37" cy="112" r="10" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
        <rect x="200" y="134" width="6" height="66" fill="#FFFFFF" />
        <circle cx="203" cy="118" r="20" fill="#FACC15" stroke="#FFFFFF" strokeWidth="4" />
        <circle cx="203" cy="118" r="9" fill="none" stroke="#FF5CA8" strokeWidth="3.5" />
      </g>
    );
  }
  if (sceneId === 'scene-waterfall') {
    return (
      <g>
        <rect width="240" height="260" fill="#38BDF8" />
        <rect x="0" y="110" width="70" height="150" fill="#15803D" />
        <rect x="170" y="110" width="70" height="150" fill="#15803D" />
        {/* Cascading waterfall */}
        <rect x="64" y="110" width="112" height="114" fill="#BAE6FD" />
        <line x1="88" y1="114" x2="88" y2="218" stroke="#FFFFFF" strokeWidth="5" opacity="0.7" />
        <line x1="120" y1="114" x2="120" y2="218" stroke="#FFFFFF" strokeWidth="6" opacity="0.75" />
        <line x1="152" y1="114" x2="152" y2="218" stroke="#FFFFFF" strokeWidth="5" opacity="0.7" />
        <rect y="216" width="240" height="44" fill="#0284C7" />
        <path d="M40 220 A80 60 0 0 1 200 220" stroke="#FF5CA8" strokeWidth="6" fill="none" opacity="0.65" />
        <path d="M50 220 A70 50 0 0 1 190 220" stroke="#FACC15" strokeWidth="6" fill="none" opacity="0.65" />
      </g>
    );
  }
  if (sceneId === 'scene-station') {
    return (
      <g>
        <rect width="240" height="260" fill="#0F172A" />
        {/* Spacecraft viewport */}
        <rect x="18" y="20" width="204" height="162" rx="28" fill="#1E1B4B" stroke="#64748B" strokeWidth="8" />
        <circle cx="172" cy="74" r="24" fill="#38BDF8" />
        <ellipse cx="172" cy="74" rx="40" ry="10" fill="none" stroke="#FACC15" strokeWidth="4" transform="rotate(-15 172 74)" />
        <circle cx="56" cy="52" r="2.5" fill="#FFFFFF" />
        <circle cx="94" cy="40" r="2" fill="#FDE047" />
        <circle cx="72" cy="118" r="2.5" fill="#F472B6" />
        {/* Metallic floor */}
        <rect y="196" width="240" height="64" fill="#334155" />
        <line x1="0" y1="214" x2="240" y2="214" stroke="#22D3EE" strokeWidth="3" />
      </g>
    );
  }
  if (sceneId === 'scene_snow_peaks') {
    return (
      <g>
        <defs>
          <linearGradient id={`${uid}-spBg`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>
        <rect width="240" height="260" fill={`url(#${uid}-spBg)`} />
        <polygon points="0,200 68,94 136,200" fill="#94A3B8" />
        <polygon points="48,124 68,94 88,124 76,118 68,128 60,118" fill="#FFFFFF" />
        <polygon points="104,200 178,86 240,200" fill="#64748B" />
        <polygon points="156,118 178,86 200,118 188,112 178,122 168,112" fill="#FFFFFF" />
        <ellipse cx="120" cy="232" rx="145" ry="44" fill="#F8FAFC" />
      </g>
    );
  }
  if (sceneId === 'scene_rainbow_sky') {
    return (
      <g>
        <rect width="240" height="260" fill="#7DD3FC" />
        <path d="M8 210 A112 112 0 0 1 232 210" stroke="#FF5CA8" strokeWidth="11" fill="none" />
        <path d="M19 210 A101 101 0 0 1 221 210" stroke="#FB923C" strokeWidth="11" fill="none" />
        <path d="M30 210 A90 90 0 0 1 210 210" stroke="#FACC15" strokeWidth="11" fill="none" />
        <path d="M41 210 A79 79 0 0 1 199 210" stroke="#34D399" strokeWidth="11" fill="none" />
        <path d="M52 210 A68 68 0 0 1 188 210" stroke="#8B5CF6" strokeWidth="11" fill="none" />
        <g fill="#FFFFFF">
          <circle cx="34" cy="226" r="32" />
          <circle cx="94" cy="232" r="36" />
          <circle cx="156" cy="232" r="36" />
          <circle cx="212" cy="226" r="32" />
        </g>
      </g>
    );
  }
  if (sceneId === 'scene_castle_night') {
    return (
      <g>
        <rect width="240" height="260" fill="#0F172A" />
        <circle cx="186" cy="48" r="24" fill="#FEF08A" />
        <circle cx="40" cy="36" r="2.5" fill="#FFFFFF" />
        <circle cx="96" cy="26" r="2" fill="#FDE047" />
        <g fill="#312E81">
          <rect x="24" y="106" width="34" height="104" />
          <polygon points="18,106 41,66 64,106" />
          <rect x="182" y="106" width="34" height="104" />
          <polygon points="176,106 199,66 222,106" />
          <rect x="58" y="138" width="124" height="72" />
        </g>
        <rect x="36" y="126" width="10" height="16" rx="5" fill="#FDE047" />
        <rect x="194" y="126" width="10" height="16" rx="5" fill="#FDE047" />
        <rect y="208" width="240" height="52" fill="#1E1B4B" />
      </g>
    );
  }
  if (sceneId === 'scene_sakura_park') {
    return (
      <g>
        <rect width="240" height="200" fill="#FCE7F3" />
        <path d="M0 194 Q120 178 240 196 V260 H0 Z" fill="#86EFAC" />
        {/* Sakura branches */}
        <path d="M0 64 Q58 58 92 88" stroke="#78350F" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="34" cy="54" r="24" fill="#FDA4AF" />
        <circle cx="68" cy="64" r="20" fill="#F9A8D4" />
        <path d="M240 72 Q186 64 156 92" stroke="#78350F" strokeWidth="8" strokeLinecap="round" fill="none" />
        <circle cx="206" cy="58" r="24" fill="#FDA4AF" />
        <circle cx="174" cy="70" r="18" fill="#F9A8D4" />
        {/* Falling petals */}
        <ellipse cx="110" cy="46" rx="5" ry="3" fill="#FF5CA8" transform="rotate(20 110 46)" />
        <ellipse cx="140" cy="128" rx="5" ry="3" fill="#FB7185" transform="rotate(-15 140 128)" />
      </g>
    );
  }
  if (sceneId === 'scene_aurora_camp') {
    return (
      <g>
        <rect width="240" height="260" fill="#0F172A" />
        {/* Aurora ribbons */}
        <path d="M0 78 Q60 28 120 68 Q180 108 240 44" stroke="#2DD4BF" strokeWidth="18" fill="none" opacity="0.55" />
        <path d="M0 102 Q70 54 130 88 Q190 120 240 66" stroke="#A855F7" strokeWidth="14" fill="none" opacity="0.45" />
        {/* Snow ground & tent */}
        <path d="M0 202 Q120 186 240 202 V260 H0 Z" fill="#1E293B" />
        <polygon points="164,206 196,156 228,206" fill="#F59E0B" />
        <polygon points="186,206 196,174 206,206" fill="#78350F" />
      </g>
    );
  }

  if ([
    'scene-flower-garden', 'scene-moon-garden', 'scene-pink-castle', 'scene-jellyfish-bay',
    'scene-autumn-cabin', 'scene-berry-picnic', 'scene-cloud-castle', 'scene-dino-valley',
  ].includes(sceneId)) {
    const garden = sceneId === 'scene-flower-garden';
    const moon = sceneId === 'scene-moon-garden';
    const castle = sceneId === 'scene-pink-castle' || sceneId === 'scene-cloud-castle';
    const underwater = sceneId === 'scene-jellyfish-bay';
    const autumn = sceneId === 'scene-autumn-cabin';
    const picnic = sceneId === 'scene-berry-picnic';
    const dino = sceneId === 'scene-dino-valley';
    const sky = sceneId === 'scene-cloud-castle';
    const skyColor = underwater ? '#38BDF8' : moon ? '#312E81' : autumn ? '#FDBA74' : dino ? '#7DD3FC' : '#FBCFE8';
    const groundColor = underwater ? '#0E7490' : autumn ? '#C2410C' : dino ? '#16A34A' : garden || picnic ? '#4ADE80' : sky ? '#C4B5FD' : '#F9A8D4';
    return (
      <g>
        <rect width="240" height="260" fill={skyColor} />
        {moon ? <><circle cx="184" cy="48" r="24" fill="#FEF08A" /><circle cx="194" cy="39" r="22" fill={skyColor} /></> : <circle cx="194" cy="42" r="20" fill={underwater ? '#BAE6FD' : '#FDE047'} />}
        {moon && <g fill="#FFFFFF"><circle cx="42" cy="48" r="2" /><circle cx="82" cy="84" r="2.5" /><circle cx="146" cy="30" r="2" /></g>}
        {castle && <g fill={sky ? '#F8FAFC' : '#F472B6'} stroke="#7C3AED" strokeWidth="3"><rect x="55" y="126" width="130" height="82" rx="8" /><rect x="36" y="104" width="42" height="104" rx="8" /><rect x="162" y="104" width="42" height="104" rx="8" /><path d="M34 106 L57 68 L80 106 Z M160 106 L183 68 L206 106 Z M82 128 L120 78 L158 128 Z" /></g>}
        {underwater && <g fill="#C4B5FD" stroke="#F0ABFC" strokeWidth="3" opacity="0.92"><path d="M55 120 C44 90 82 90 72 120 Q70 140 64 148 M110 92 C98 62 138 62 126 92 Q124 112 118 120 M170 132 C158 102 198 102 186 132 Q184 150 178 158" /></g>}
        {autumn && <g><path d="M0 192 Q120 170 240 192 V260 H0Z" fill="#C2410C" /><path d="M70 176 L120 128 L170 176 Z" fill="#92400E" stroke="#78350F" strokeWidth="4" /><rect x="82" y="176" width="76" height="48" fill="#FDE68A" stroke="#78350F" strokeWidth="4" /><rect x="111" y="190" width="18" height="34" fill="#78350F" /></g>}
        {dino && <g fill="#15803D" stroke="#166534" strokeWidth="3"><path d="M18 184 L65 102 L112 184 Z" /><path d="M128 184 L178 86 L228 184 Z" /><path d="M0 190 Q80 170 140 190 Q194 168 240 188 V260 H0Z" fill="#4ADE80" /></g>}
        {(garden || picnic) && <g><path d="M0 194 Q120 178 240 194 V260 H0Z" fill={groundColor} />{[32,76,164,208].map((x) => <g key={x}><path d={`M${x} 208 v-42`} stroke="#15803D" strokeWidth="4" /><circle cx={x} cy="158" r="12" fill="#F472B6" /><circle cx={x + 9} cy="158" r="7" fill="#FDE047" /></g>)}</g>}
        {sky && <g fill="#FFFFFF" opacity="0.9"><circle cx="30" cy="194" r="23" /><circle cx="56" cy="190" r="29" /><circle cx="210" cy="202" r="24" /></g>}
        {!castle && !autumn && !dino && !garden && !picnic && !underwater && <path d="M0 198 Q120 178 240 198 V260 H0Z" fill={groundColor} />}
        {picnic && <g><path d="M82 220 L158 220 L148 240 L92 240 Z" fill="#B45309" stroke="#78350F" strokeWidth="3" /><path d="M88 218 Q120 188 152 218" fill="#F9A8D4" stroke="#78350F" strokeWidth="3" /><circle cx="108" cy="208" r="5" fill="#E11D48" /><circle cx="132" cy="207" r="5" fill="#E11D48" /></g>}
        {underwater && <path d="M0 214 Q60 200 120 214 Q180 228 240 212 V260 H0Z" fill="#0E7490" />}
      </g>
    );
  }

  // Default: Palace
  return (
    <g>
      <defs>
        <linearGradient id={`${uid}-palBg`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#4C1D95" />
          <stop offset="65%" stopColor="#701A75" />
          <stop offset="100%" stopColor="#3B0764" />
        </linearGradient>
      </defs>
      <rect width="240" height="260" fill={`url(#${uid}-palBg)`} />
      <g fill="#581C87" opacity="0.65">
        <rect x="20" y="110" width="32" height="100" />
        <path d="M16 110 L36 74 L56 110 Z" />
        <rect x="188" y="110" width="32" height="100" />
        <path d="M184 110 L204 74 L224 110 Z" />
        <rect x="52" y="142" width="136" height="68" />
      </g>
      <path d="M0 206 H240 V260 H0 Z" fill="#2E1065" />
      <path d="M84 206 L156 206 L180 260 L60 260 Z" fill="#EC4899" opacity="0.6" />
      <circle cx="38" cy="40" r="3" fill="#FACC15" opacity="0.8" />
      <circle cx="204" cy="44" r="3" fill="#F9A8D4" opacity="0.8" />
    </g>
  );
};

export const AnimatedKitty: React.FC<Props> = ({
  outfit,
  catTier = 1,
  className = 'w-full h-full',
  showScene = true,
  headOnly = false,
  animate = true,
  itemFinishes = {},
  viewBoxOverride,
  disableScale = false,
  sceneOnly = false,
}) => {
  const uid = useId().replace(/:/g, '');
  const cat = CAT_CARD_BY_ID[outfit.catId] ?? CAT_CARD_BY_ID['cat-royal-1'];
  const { fur: baseFur, furShade, earInner, blush, pattern, ears, cheeks, tail, mane, earTufts } = cat.visual;
  const effectiveTier: CardTier = outfit.catTierOverride ?? catTier;
  const catFinish = itemFinishes[outfit.catId] ?? 'none';

  const fur = catFinish !== 'none'
    ? `url(#${uid}-finish-${catFinish})`
    : effectiveTier === 4
      ? `url(#${uid}-fur-rainbow)`
      : effectiveTier === 3
      ? `url(#${uid}-fur-gold)`
      : effectiveTier === 2
      ? `url(#${uid}-fur-foil)`
      : baseFur;

  const isDarkFur =
    effectiveTier === 1 &&
    (baseFur === '#111827' || baseFur === '#312E81' || baseFur === '#1E1B4B' || baseFur === '#0891B2' || baseFur === '#E11D48');
  const isPinkFur =
    effectiveTier === 1 &&
    (baseFur === '#FB7185' || baseFur === '#F472B6' || baseFur === '#F9A8D4' || baseFur === '#E879F9');
  const ink = isDarkFur ? '#FDF2F8' : '#1E1033';
  const stroke = '#2E1065';

  const getFinish = (id: string | undefined): ItemFinish =>
    (id && itemFinishes[id]) || 'none';

  const getFill = (id: string | undefined, fallback: string): string => {
    const finish = getFinish(id);
    if (finish && finish !== 'none') {
      return `url(#${uid}-finish-${finish})`;
    }
    return (id && DRESS_ITEM_BY_ID[id]?.color) || fallback;
  };

  const sceneFinish = getFinish(outfit.scene);
  const viewBox = viewBoxOverride ?? (headOnly ? '44 20 152 140' : '0 0 240 260');

  return (
    <svg data-contrast-backdrop="true" viewBox={viewBox} className={`${className} select-none`} fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        {/* Cat Card Tier Fur Gradients */}
        <linearGradient id={`${uid}-fur-foil`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F8FAFC" />
          <stop offset="45%" stopColor={baseFur} />
          <stop offset="75%" stopColor="#E2E8F0" />
          <stop offset="100%" stopColor="#C4B5FD" />
        </linearGradient>
        <linearGradient id={`${uid}-fur-gold`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FEF9C3" />
          <stop offset="45%" stopColor="#FACC15" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>
        <linearGradient id={`${uid}-fur-rainbow`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF9AD5" />
          <stop offset="28%" stopColor="#FDE047" />
          <stop offset="56%" stopColor="#6EE7B7" />
          <stop offset="80%" stopColor="#7DD3FC" />
          <stop offset="100%" stopColor="#C084FC" />
        </linearGradient>

        {/* Rainbow generic gradient for rainbow items */}
        <linearGradient id={`${uid}-rbFull`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF5CA8" />
          <stop offset="33%" stopColor="#FACC15" />
          <stop offset="66%" stopColor="#34D399" />
          <stop offset="100%" stopColor="#8B5CF6" />
        </linearGradient>

        {/* 12 Booster Item Finish Gradients */}
        {Object.entries(FINISH_COLORS).map(([finish, colors]) => (
          <linearGradient key={finish} id={`${uid}-finish-${finish}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={colors[0]} />
            <stop offset="50%" stopColor={colors[1]} />
            <stop offset="100%" stopColor={colors[2]} />
          </linearGradient>
        ))}

        <pattern id={`${uid}-sparkles`} width="26" height="26" patternUnits="userSpaceOnUse">
          <path d="M6 2 L7.5 6.5 L12 8 L7.5 9.5 L6 14 L4.5 9.5 L0 8 L4.5 6.5 Z" fill="#FFFFFF" />
          <circle cx="19" cy="19" r="1.8" fill="#FEF08A" />
        </pattern>
        <mask id={`${uid}-hood-mask`}>
          <rect x="0" y="0" width="240" height="260" fill="#FFFFFF" />
          <ellipse cx="120" cy="105" rx="46" ry="37" fill="#000000" />
        </mask>
      </defs>

      {/* 1. SCENE BACKGROUND */}
      {showScene && !headOnly && <SceneBackground sceneId={outfit.scene} uid={uid} />}
      {showScene && !headOnly && sceneFinish !== 'none' && (
        <g pointerEvents="none">
          <rect width="240" height="260" fill={`url(#${uid}-finish-${sceneFinish})`} opacity="0.26" />
          <rect width="240" height="260" fill={`url(#${uid}-sparkles)`} opacity="0.45" />
        </g>
      )}
      {headOnly && <circle cx="120" cy="96" r="70" fill={cat.visual.bg} />}

      {/* CHARACTER SCALE WRAPPER (~76% anchored at feet so scene & tall hoods shine) */}
      {!sceneOnly && (
      <g transform={!headOnly && !disableScale ? 'translate(120 242) scale(0.76) translate(-120 -242)' : undefined}>
      {/* 2. WINGS BEHIND BODY */}
      {!headOnly && outfit.wings === 'wings-butterfly' && (
        <g>
          <g className={animate ? 'kitty-wing-l' : ''}>
            <path d="M104 156 C56 106 16 124 38 164 C50 184 82 178 104 168 Z" fill={getFill(outfit.wings, '#F472B6')} stroke="#FFF" strokeWidth="3" />
            <circle cx="56" cy="148" r="9" fill="#FACC15" opacity="0.85" />
            <path d="M104 168 C68 176 46 204 66 218 C82 226 98 202 104 182 Z" fill={getFill(outfit.wings, '#C084FC')} stroke="#FFF" strokeWidth="2.5" />
          </g>
          <g className={animate ? 'kitty-wing-r' : ''}>
            <path d="M136 156 C184 106 224 124 202 164 C190 184 158 178 136 168 Z" fill={getFill(outfit.wings, '#F472B6')} stroke="#FFF" strokeWidth="3" />
            <circle cx="184" cy="148" r="9" fill="#FACC15" opacity="0.85" />
            <path d="M136 168 C172 176 194 204 174 218 C158 226 142 202 136 182 Z" fill={getFill(outfit.wings, '#C084FC')} stroke="#FFF" strokeWidth="2.5" />
          </g>
        </g>
      )}
      {!headOnly && outfit.wings === 'wings-angel' && (
        <g>
          <path className={animate ? 'kitty-wing-l' : ''} d="M104 154 C60 112 24 134 36 172 C46 196 80 192 104 174 Z" fill={getFill(outfit.wings, '#FFFFFF')} stroke="#475569" strokeWidth="3.5" />
          <path className={animate ? 'kitty-wing-r' : ''} d="M136 154 C180 112 216 134 204 172 C194 196 160 192 136 174 Z" fill={getFill(outfit.wings, '#FFFFFF')} stroke="#475569" strokeWidth="3.5" />
        </g>
      )}
      {!headOnly && outfit.wings === 'wings-fairy' && (
        <g opacity="0.9">
          <path className={animate ? 'kitty-wing-l' : ''} d="M104 156 C52 114 26 142 46 174 C60 192 86 180 104 170 Z" fill={getFill(outfit.wings, '#67E8F9')} stroke="#1E293B" strokeWidth="3.2" />
          <path className={animate ? 'kitty-wing-r' : ''} d="M136 156 C188 114 214 142 194 174 C180 192 154 180 136 170 Z" fill={getFill(outfit.wings, '#67E8F9')} stroke="#1E293B" strokeWidth="3.2" />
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
            fill={outfit.wings === 'wings_prism' && getFinish(outfit.wings) === 'none' ? `url(#${uid}-rbFull)` : getFill(outfit.wings, '#F472B6')}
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
            fill={outfit.wings === 'wings_prism' && getFinish(outfit.wings) === 'none' ? `url(#${uid}-rbFull)` : getFill(outfit.wings, '#F472B6')}
            stroke="#1E1033"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
        </g>
      )}

      {/* 3. ANIMATED WAG TAIL */}
      {!headOnly && (
        <g className={animate ? 'kitty-tail' : ''}>
          {tail === 'fluffy' ? (
            <g>
              <path d="M148 196 Q198 186 196 146 Q194 128 176 134 Q166 144 172 162 Q162 178 148 184 Z" fill={fur} stroke={stroke} strokeWidth="4.2" strokeLinejoin="round" />
              <path d="M180 144 Q188 140 188 152" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.65" />
            </g>
          ) : (
            <g>
              <path d="M148 194 Q188 184 186 154 Q185 142 176 142" stroke={stroke} strokeWidth="21" strokeLinecap="round" fill="none" />
              <path d="M148 194 Q188 184 186 154 Q185 142 176 142" stroke={fur} strokeWidth="14" strokeLinecap="round" fill="none" />
              {tail === 'star' && (
                <path d="M178 128 L182 138 L193 139 L184 146 L187 156 L178 150 L169 156 L172 146 L163 139 L174 138 Z" fill="#FDE047" stroke={stroke} strokeWidth="2" />
              )}
            </g>
          )}
        </g>
      )}

      {/* 4. BREATHING BODY + LEGS + ARMS + HEAD GROUP */}
      <g className={animate && !headOnly ? 'kitty-breathe' : ''}>
        {!headOnly && (
          <g>
            {/* LEGS */}
            <rect x="94" y="196" width="18" height="32" rx="9" fill={fur} stroke={stroke} strokeWidth="4.2" />
            <rect x="128" y="196" width="18" height="32" rx="9" fill={fur} stroke={stroke} strokeWidth="4.2" />

            {/* DISTINCT SHOES */}
            {outfit.shoes === 'shoes-ballet' && (
              <g>
                <path d="M96 208 L110 218 M110 208 L96 218" stroke="#FF5CA8" strokeWidth="2.2" />
                <path d="M130 208 L144 218 M144 208 L130 218" stroke="#FF5CA8" strokeWidth="2.2" />
                <ellipse cx="103" cy="226" rx="13" ry="7.5" fill={getFill(outfit.shoes, '#FF5CA8')} stroke="#FCE7F3" strokeWidth="2" />
                <ellipse cx="137" cy="226" rx="13" ry="7.5" fill={getFill(outfit.shoes, '#FF5CA8')} stroke="#FCE7F3" strokeWidth="2" />
              </g>
            )}
            {outfit.shoes === 'shoes-sneakers' && (
              <g>
                <rect x="89" y="217" width="26" height="15" rx="7" fill={getFill(outfit.shoes, '#38BDF8')} stroke="#1E1033" strokeWidth="2.2" />
                <rect x="90" y="227" width="24" height="5" rx="2.5" fill="#FFFFFF" />
                <line x1="97" y1="220" x2="107" y2="220" stroke="#FFFFFF" strokeWidth="2" />
                <rect x="125" y="217" width="26" height="15" rx="7" fill={getFill(outfit.shoes, '#38BDF8')} stroke="#1E1033" strokeWidth="2.2" />
                <rect x="126" y="227" width="24" height="5" rx="2.5" fill="#FFFFFF" />
                <line x1="133" y1="220" x2="143" y2="220" stroke="#FFFFFF" strokeWidth="2" />
              </g>
            )}
            {outfit.shoes === 'shoes-boots' && (
              <g>
                <rect x="91" y="204" width="23" height="28" rx="8" fill={getFill(outfit.shoes, '#8B5CF6')} stroke="#1E1033" strokeWidth="2.4" />
                <rect x="93" y="213" width="19" height="4" fill="#FACC15" />
                <rect x="126" y="204" width="23" height="28" rx="8" fill={getFill(outfit.shoes, '#8B5CF6')} stroke="#1E1033" strokeWidth="2.4" />
                <rect x="128" y="213" width="19" height="4" fill="#FACC15" />
              </g>
            )}
            {outfit.shoes === 'shoes-slippers' && (
              <g>
                <path d="M93 220 L95 212 L101 218 Z M113 220 L111 212 L105 218 Z" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="1.5" />
                <ellipse cx="103" cy="226" rx="14" ry="8.5" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="2" />
                <circle cx="103" cy="227" r="3" fill="#FF5CA8" />
                <path d="M127 220 L129 212 L135 218 Z M147 220 L145 212 L139 218 Z" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="1.5" />
                <ellipse cx="137" cy="226" rx="14" ry="8.5" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="2" />
                <circle cx="137" cy="227" r="3" fill="#FF5CA8" />
              </g>
            )}
            {outfit.shoes === 'shoes_boots_snow' && (
              <g>
                <rect x="90" y="206" width="25" height="26" rx="8" fill={getFill(outfit.shoes, '#93C5FD')} stroke="#1E1033" strokeWidth="2.4" />
                <rect x="88" y="203" width="29" height="8" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
                <rect x="125" y="206" width="25" height="26" rx="8" fill={getFill(outfit.shoes, '#93C5FD')} stroke="#1E1033" strokeWidth="2.4" />
                <rect x="123" y="203" width="29" height="8" rx="4" fill="#FFFFFF" stroke="#94A3B8" strokeWidth="1.5" />
              </g>
            )}
            {outfit.shoes === 'shoes_heels_gold' && (
              <g>
                <path d="M90 220 Q103 216 115 224 L112 232 H90 Z" fill={getFill(outfit.shoes, '#FACC15')} stroke="#1E1033" strokeWidth="2.2" />
                <circle cx="103" cy="221" r="3.5" fill="#FF5CA8" />
                <path d="M125 224 Q137 216 150 220 L150 232 H128 Z" fill={getFill(outfit.shoes, '#FACC15')} stroke="#1E1033" strokeWidth="2.2" />
                <circle cx="137" cy="221" r="3.5" fill="#FF5CA8" />
              </g>
            )}
            {outfit.shoes === 'shoes_roller_mint' && (
              <g>
                <rect x="89" y="210" width="25" height="17" rx="6" fill={getFill(outfit.shoes, '#34D399')} stroke="#1E1033" strokeWidth="2.2" />
                <circle cx="95" cy="232" r="4.5" fill="#FF5CA8" stroke="#1E1033" strokeWidth="1.8" />
                <circle cx="108" cy="232" r="4.5" fill="#FF5CA8" stroke="#1E1033" strokeWidth="1.8" />
                <rect x="126" y="210" width="25" height="17" rx="6" fill={getFill(outfit.shoes, '#34D399')} stroke="#1E1033" strokeWidth="2.2" />
                <circle cx="132" cy="232" r="4.5" fill="#FF5CA8" stroke="#1E1033" strokeWidth="1.8" />
                <circle cx="145" cy="232" r="4.5" fill="#FF5CA8" stroke="#1E1033" strokeWidth="1.8" />
              </g>
            )}
            {outfit.shoes === 'shoes_loafers_plum' && (
              <g>
                <ellipse cx="103" cy="226" rx="13" ry="7.5" fill={getFill(outfit.shoes, '#A855F7')} stroke="#1E1033" strokeWidth="2.2" />
                <rect x="98" y="222" width="10" height="4" rx="1.5" fill="#FACC15" />
                <ellipse cx="137" cy="226" rx="13" ry="7.5" fill={getFill(outfit.shoes, '#A855F7')} stroke="#1E1033" strokeWidth="2.2" />
                <rect x="132" y="222" width="10" height="4" rx="1.5" fill="#FACC15" />
              </g>
            )}
            {outfit.shoes === 'shoes_sandals_sun' && (
              <g>
                <rect x="90" y="226" width="25" height="6" rx="3" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="2" />
                <path d="M94 226 Q103 216 111 226" stroke="#FF5CA8" strokeWidth="3.5" fill="none" />
                <rect x="125" y="226" width="25" height="6" rx="3" fill={getFill(outfit.shoes, '#FDE047')} stroke="#CA8A04" strokeWidth="2" />
                <path d="M129 226 Q137 216 146 226" stroke="#FF5CA8" strokeWidth="3.5" fill="none" />
              </g>
            )}
            {outfit.shoes === 'shoes_glow_neon' && (
              <g>
                <rect x="89" y="216" width="26" height="16" rx="7" fill={getFill(outfit.shoes, '#1E1B4B')} stroke="#22D3EE" strokeWidth="2.5" />
                <rect x="89" y="227" width="26" height="5" rx="2.5" fill="#A3E635" />
                <rect x="125" y="216" width="26" height="16" rx="7" fill={getFill(outfit.shoes, '#1E1B4B')} stroke="#22D3EE" strokeWidth="2.5" />
                <rect x="125" y="227" width="26" height="5" rx="2.5" fill="#A3E635" />
              </g>
            )}

            {/* TORSO */}
            <rect x="90" y="140" width="60" height="66" rx="26" fill={fur} stroke={stroke} strokeWidth="4.2" />

            {/* BOTTOMS */}
            {!outfit.dress && outfit.bottom === 'bot-tutu' && (
              <path d="M72 192 Q90 176 108 190 Q120 176 132 190 Q150 176 168 192 Q146 214 120 210 Q94 214 72 192 Z" fill={getFill(outfit.bottom, '#F9A8D4')} stroke="#FFFFFF" strokeWidth="2.5" />
            )}
            {!outfit.dress && outfit.bottom === 'bot-jeans' && (
              <path d="M90 182 H150 V206 H124 V196 H116 V206 H90 Z" fill={getFill(outfit.bottom, '#3B82F6')} stroke="#DBEAFE" strokeWidth="2.5" strokeLinejoin="round" />
            )}
            {!outfit.dress && outfit.bottom === 'bot-star-skirt' && (
              <g>
                <path d="M88 180 H152 L166 210 Q120 218 74 210 Z" fill={getFill(outfit.bottom, '#8B5CF6')} stroke="#FACC15" strokeWidth="2.5" />
                <circle cx="104" cy="198" r="3" fill="#FDE047" />
                <circle cx="136" cy="200" r="3" fill="#FDE047" />
              </g>
            )}
            {!outfit.dress && outfit.bottom === 'bot-rainbow-skirt' && (
              <path d="M88 180 H152 L166 210 Q120 218 74 210 Z" fill={getFinish(outfit.bottom) !== 'none' ? getFill(outfit.bottom, '#FF5CA8') : `url(#${uid}-rbFull)`} stroke="#FFFFFF" strokeWidth="2.5" />
            )}
            {!outfit.dress && outfit.bottom === 'bot_skirt_plaid' && (
              <g>
                <path d="M86 180 H154 L168 210 Q120 218 72 210 Z" fill={getFill(outfit.bottom, '#F43F5E')} stroke="#1E1033" strokeWidth="2.4" />
                <path d="M102 182 L94 212 M120 182 V214 M138 182 L146 212 M82 198 H158" stroke="#FFFFFF" strokeWidth="2" opacity="0.7" />
              </g>
            )}
            {!outfit.dress && outfit.bottom === 'bot_shorts_mint' && (
              <path d="M90 182 H150 V206 H124 V196 H116 V206 H90 Z" fill={getFill(outfit.bottom, '#5EEAD4')} stroke="#1E1033" strokeWidth="2.4" strokeLinejoin="round" />
            )}
            {!outfit.dress && (outfit.bottom === 'bot_leggings_neon' || outfit.bottom === 'bot_snow_pants') && (
              <path d="M90 182 H150 V220 H126 V198 H114 V220 H90 Z" fill={getFill(outfit.bottom, '#A3E635')} stroke="#1E1033" strokeWidth="2.4" strokeLinejoin="round" />
            )}

            {/* TOPS */}
            {!outfit.dress && outfit.top === 'top-heart-tee' && (
              <g>
                <rect x="88" y="144" width="64" height="42" rx="16" fill={getFill(outfit.top, '#FF5CA8')} stroke="#FCE7F3" strokeWidth="2.5" />
                <path d="M120 174 C120 174 111 167 111 162 C111 159 114 157 117 159 L120 162 L123 159 C126 157 129 159 129 162 C129 167 120 174 120 174 Z" fill="#FACC15" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-mint-hoodie' && (
              <g>
                <rect x="86" y="144" width="68" height="44" rx="16" fill={getFill(outfit.top, '#34D399')} stroke="#D1FAE5" strokeWidth="2.5" />
                <rect x="104" y="170" width="32" height="12" rx="6" fill="#10B981" />
                <line x1="112" y1="146" x2="112" y2="162" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
                <line x1="128" y1="146" x2="128" y2="162" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-star-sweater' && (
              <g>
                <rect x="86" y="144" width="68" height="44" rx="16" fill={getFill(outfit.top, '#7C3AED')} stroke="#DDD6FE" strokeWidth="2.5" />
                <path d="M120 154 L123 162 L131 163 L125 168 L127 176 L120 171 L113 176 L115 168 L109 163 L117 162 Z" fill="#FACC15" />
              </g>
            )}
            {!outfit.dress && outfit.top === 'top-royal-vest' && (
              <g>
                <rect x="88" y="144" width="64" height="42" rx="14" fill={getFill(outfit.top, '#F43F5E')} stroke="#FACC15" strokeWidth="2.5" />
                <path d="M120 144 V186" stroke="#FACC15" strokeWidth="2.5" />
                <circle cx="114" cy="158" r="2.2" fill="#FACC15" />
                <circle cx="114" cy="170" r="2.2" fill="#FACC15" />
              </g>
            )}
            {!outfit.dress && outfit.top && outfit.top.startsWith('top_') && (
              <g>
                {outfit.top.includes('cape') && (
                  <path d="M84 148 L64 212 Q120 222 176 212 L156 148 Z" fill={getFill(outfit.top, '#EAB308')} stroke="#1E1033" strokeWidth="2.8" />
                )}
                <rect x="88" y="144" width="64" height="42" rx="16" fill={getFill(outfit.top, '#34D399')} stroke="#1E1033" strokeWidth="2.6" />
                {outfit.top.includes('jacket') && <line x1="120" y1="144" x2="120" y2="186" stroke="#FFFFFF" strokeWidth="2.8" />}
                {outfit.top.includes('sweater') && (
                  <path d="M92 162 Q106 154 120 162 Q134 170 148 162" stroke="#D97706" strokeWidth="3" fill="none" />
                )}
                {outfit.top.includes('vest') && (
                  <path d="M108 144 L120 166 L132 144" fill="#FFFFFF" opacity="0.85" />
                )}
                {outfit.top.includes('tee') && <circle cx="120" cy="165" r="7" fill="#FEF08A" />}
              </g>
            )}

            {/* FULL DRESSES */}
            {outfit.dress === 'dress-pink-ball' && (
              <g>
                <path d="M88 144 H152 L176 216 Q120 228 64 216 Z" fill={getFill(outfit.dress, '#FF5CA8')} stroke="#FCE7F3" strokeWidth="3" strokeLinejoin="round" />
                <path d="M94 146 Q120 162 146 146" stroke="#FACC15" strokeWidth="3.5" fill="none" />
              </g>
            )}
            {outfit.dress === 'dress-purple-cape' && (
              <g>
                <path d="M80 144 H160 L180 218 Q120 226 60 218 Z" fill={getFill(outfit.dress, '#7C3AED')} stroke="#DDD6FE" strokeWidth="3" />
                <path d="M96 146 H144 L154 216 H86 Z" fill="#C084FC" opacity="0.7" />
                <circle cx="120" cy="152" r="6" fill="#FACC15" />
              </g>
            )}
            {outfit.dress === 'dress-ice' && (
              <g>
                <path d="M88 144 H152 L178 218 Q120 230 62 218 Z" fill={getFill(outfit.dress, '#38BDF8')} stroke="#E0F2FE" strokeWidth="3" />
                <path d="M100 166 L120 198 L140 166" stroke="#FFFFFF" strokeWidth="3" fill="none" />
              </g>
            )}
            {outfit.dress === 'dress-mermaid' && (
              <g>
                <rect x="90" y="144" width="60" height="36" rx="14" fill="#F472B6" stroke="#FCE7F3" strokeWidth="2.5" />
                <path d="M90 176 H150 L142 222 Q120 232 98 222 Z" fill={getFill(outfit.dress, '#2DD4BF')} stroke="#CCFBF1" strokeWidth="2.8" />
                <path d="M98 220 L74 238 Q106 238 120 226 Q134 238 166 238 L142 220 Z" fill={getFill(outfit.dress, '#14B8A6')} stroke="#CCFBF1" strokeWidth="2.5" />
              </g>
            )}
            {outfit.dress === 'dress-rainbow' && (
              <path d="M88 144 H152 L176 216 Q120 228 64 216 Z" fill={getFinish(outfit.dress) !== 'none' ? getFill(outfit.dress, '#F472B6') : `url(#${uid}-rbFull)`} stroke="#FFFFFF" strokeWidth="3" />
            )}
            {outfit.dress === 'dress-gold-queen' && (
              <g>
                <path d="M88 144 H152 L178 218 Q120 230 62 218 Z" fill={getFill(outfit.dress, '#FACC15')} stroke="#FEF9C3" strokeWidth="3" />
                <circle cx="120" cy="164" r="7" fill="#FF5CA8" />
              </g>
            )}
            {outfit.dress === 'dress-pajama' && (
              <g>
                <rect x="86" y="144" width="68" height="66" rx="18" fill={getFill(outfit.dress, '#818CF8')} stroke="#E0E7FF" strokeWidth="2.8" />
                <circle cx="106" cy="168" r="4" fill="#FDE047" />
                <circle cx="136" cy="186" r="4.5" fill="#FDE047" />
                <circle cx="114" cy="196" r="3.5" fill="#FDE047" />
              </g>
            )}
            {outfit.dress && outfit.dress.startsWith('dress_') && (
              <g>
                {outfit.dress.includes('mermaid') ? (
                  <path d="M92 146 H148 L154 206 L172 224 Q120 214 68 224 L86 206 Z" fill={getFill(outfit.dress, '#C084FC')} stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
                ) : outfit.dress.includes('_suit') ? (
                  <g>
                    <path d="M92 145 Q120 155 148 145 L160 210 Q145 228 120 228 Q95 228 80 210 Z" fill={getFill(outfit.dress, '#F472B6')} stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
                    <path d="M93 211 Q120 220 147 211" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.8" />
                  </g>
                ) : (
                  <path d="M92 145 H148 L168 216 Q120 228 72 216 Z" fill={getFill(outfit.dress, '#F472B6')} stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
                )}
                {outfit.dress === 'dress_dino_suit' && <g fill="#059669" stroke="#064E3B" strokeWidth="1.5"><path d="M91 150 L101 137 L109 151 Z" /><path d="M110 149 L120 134 L130 149 Z" /><path d="M131 151 L141 137 L150 153 Z" /><path d="M91 174 Q120 188 149 174" fill="none" stroke="#A7F3D0" strokeWidth="4" /></g>}
                {outfit.dress === 'dress_bee_suit' && <g stroke="#1E1033" strokeWidth="4"><path d="M94 174 Q120 184 146 174" fill="none" /><path d="M88 195 Q120 206 152 195" fill="none" /></g>}
                {outfit.dress === 'dress_fox_suit' && <><path d="M99 171 Q120 184 141 171 L134 210 Q120 218 106 210 Z" fill="#FFF7ED" opacity="0.92" /><path d="M77 209 Q67 220 78 231 Q91 233 100 219" fill="none" stroke="#FB923C" strokeWidth="9" strokeLinecap="round" /><path d="M76 227 L78 236" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" /></>}
                {outfit.dress === 'dress_panda_suit' && <><path d="M96 166 Q108 158 115 170 Q115 183 102 185 Q93 180 96 166 Z M125 170 Q132 158 144 166 Q147 180 138 185 Q125 183 125 170 Z" fill="#1E293B" /><path d="M104 198 Q120 206 136 198" stroke="#1E293B" strokeWidth="5" fill="none" strokeLinecap="round" /></>}
                {outfit.dress === 'dress_owl_suit' && <g fill="#FDE68A" stroke="#7C2D12" strokeWidth="2"><path d="M100 168 L110 178 L100 188 L90 178 Z M140 168 L150 178 L140 188 L130 178 Z" /><circle cx="110" cy="202" r="3" /><circle cx="120" cy="207" r="3" /><circle cx="130" cy="202" r="3" /></g>}
                {outfit.dress === 'dress_lamb_suit' && <g fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="1.5"><circle cx="100" cy="172" r="9" /><circle cx="117" cy="166" r="10" /><circle cx="135" cy="173" r="9" /><circle cx="104" cy="195" r="9" /><circle cx="124" cy="197" r="10" /><circle cx="141" cy="194" r="8" /></g>}
                {outfit.dress === 'dress_dragon_suit' && <g fill="#34D399" stroke="#065F46" strokeWidth="2"><path d="M100 174 L108 161 L116 176 Z M116 175 L124 158 L132 176 Z M132 176 L140 162 L148 179 Z" /><path d="M96 201 Q120 210 144 201" fill="none" stroke="#FDE68A" strokeWidth="5" /></g>}
                {outfit.dress === 'dress_unicorn_suit' && <g fill="none" strokeWidth="4"><path d="M95 177 H145" stroke="#F472B6" /><path d="M90 190 H150" stroke="#FDE047" /><path d="M87 203 H153" stroke="#38BDF8" /></g>}
                {/* Distinct dress patterns */}
                {outfit.dress === 'dress_polka' && (
                  <g fill="#FFFFFF" opacity="0.9">
                    <circle cx="104" cy="178" r="5" />
                    <circle cx="132" cy="182" r="5" />
                    <circle cx="118" cy="204" r="5.5" />
                    <circle cx="92" cy="206" r="4.5" />
                    <circle cx="146" cy="206" r="4.5" />
                  </g>
                )}
                {(outfit.dress === 'dress_starlight' || outfit.dress === 'dress_galaxy') && (
                  <g fill="#FDE047">
                    <circle cx="106" cy="174" r="3" />
                    <circle cx="136" cy="184" r="3.5" />
                    <circle cx="118" cy="202" r="3" />
                    <circle cx="94" cy="204" r="2.5" />
                    <circle cx="146" cy="204" r="2.5" />
                  </g>
                )}
                {outfit.dress === 'dress_sakura' && (
                  <g fill="#FFFFFF">
                    <circle cx="106" cy="184" r="4.5" />
                    <circle cx="134" cy="192" r="4.5" />
                    <circle cx="118" cy="206" r="4.5" />
                  </g>
                )}
                {outfit.dress === 'dress_cloud' && (
                  <g fill="#FFFFFF" opacity="0.92">
                    <circle cx="96" cy="212" r="10" />
                    <circle cx="112" cy="215" r="12" />
                    <circle cx="128" cy="215" r="12" />
                    <circle cx="144" cy="212" r="10" />
                  </g>
                )}
                {outfit.dress === 'dress_velvet_red' && (
                  <path d="M96 174 Q120 184 144 174" stroke="#FACC15" strokeWidth="4" strokeLinecap="round" fill="none" />
                )}
                {outfit.dress === 'dress_fairy_mint' && (
                  <path d="M74 212 L94 198 L108 216 L120 198 L132 216 L146 198 L166 212" stroke="#FFFFFF" strokeWidth="2.8" fill="none" />
                )}
                {(outfit.dress === 'dress_autumn' || outfit.dress === 'dress_lemon') && (
                  <path d="M96 174 Q120 184 144 174" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" fill="none" opacity="0.85" />
                )}
              </g>
            )}

            {/* NECK ACCESSORY */}
            {outfit.neck === 'neck-bowtie' && (
              <g transform="translate(120 146)">
                <path d="M0 0 L-16 -9 L-14 9 Z" fill={getFill(outfit.neck, '#FF5CA8')} stroke="#FFF" strokeWidth="1.8" />
                <path d="M0 0 L16 -9 L14 9 Z" fill={getFill(outfit.neck, '#FF5CA8')} stroke="#FFF" strokeWidth="1.8" />
                <circle cx="0" cy="0" r="4.5" fill="#FACC15" />
              </g>
            )}
            {outfit.neck === 'neck-pearls' && (
              <g fill={getFill(outfit.neck, '#FFFFFF')} stroke="#CBD5E1" strokeWidth="1">
                <circle cx="102" cy="146" r="4" />
                <circle cx="111" cy="150" r="4" />
                <circle cx="120" cy="152" r="4.5" />
                <circle cx="129" cy="150" r="4" />
                <circle cx="138" cy="146" r="4" />
              </g>
            )}
            {outfit.neck === 'neck-scarf' && (
              <g>
                <rect x="92" y="140" width="56" height="14" rx="7" fill={getFill(outfit.neck, '#F43F5E')} stroke="#FFE4E6" strokeWidth="2" />
                <rect x="130" y="148" width="14" height="28" rx="6" fill={getFill(outfit.neck, '#F43F5E')} stroke="#FFE4E6" strokeWidth="2" />
              </g>
            )}
            {outfit.neck === 'neck-bell' && (
              <g transform="translate(120 151)"><path d="M-24 -6 Q0 -24 24 -6" stroke="#FDE047" strokeWidth="5" fill="none" /><path d="M-10 -5 Q0 -14 10 -5 L8 9 Q0 16 -8 9 Z" fill={getFill(outfit.neck, '#FACC15')} stroke="#92400E" strokeWidth="2" /><circle cx="0" cy="10" r="2" fill="#92400E" /></g>
            )}

            {/* ARMS */}
            <path d="M90 156 Q66 164 68 182" stroke={stroke} strokeWidth="22" strokeLinecap="round" fill="none" />
            <path d="M90 156 Q66 164 68 182" stroke={fur} strokeWidth="15" strokeLinecap="round" fill="none" />
            <path d="M150 156 Q174 164 172 182" stroke={stroke} strokeWidth="22" strokeLinecap="round" fill="none" />
            <path d="M150 156 Q174 164 172 182" stroke={fur} strokeWidth="15" strokeLinecap="round" fill="none" />

            {/* HANDHELD */}
            {outfit.handheld === 'hand-wand' && (
              <g transform="translate(178 176) rotate(-18)">
                <rect x="-2.5" y="-6" width="5" height="44" rx="2.5" fill={getFill(outfit.handheld, '#FDE047')} stroke="#CA8A04" strokeWidth="1.5" />
                <path d="M0 -22 L4 -11 L16 -10 L6 -3 L9 8 L0 1 L-9 8 L-6 -3 L-16 -10 L-4 -11 Z" fill={getFill(outfit.handheld, '#FACC15')} stroke="#FFF" strokeWidth="1.8" />
              </g>
            )}
            {outfit.handheld === 'hand-bag' && (
              <g transform="translate(174 186)">
                <path d="M-8 -4 A8 8 0 0 1 8 -4" stroke="#FACC15" strokeWidth="3" fill="none" />
                <rect x="-14" y="-4" width="28" height="22" rx="6" fill={getFill(outfit.handheld, '#FF5CA8')} stroke="#FCE7F3" strokeWidth="2" />
                <circle cx="0" cy="6" r="3.5" fill="#FACC15" />
              </g>
            )}
            {outfit.handheld === 'hand-icecream' && (
              <g transform="translate(178 178)">
                <path d="M-9 2 L9 2 L0 24 Z" fill="#FDBA74" stroke="#B45309" strokeWidth="1.8" />
                <circle cx="0" cy="-4" r="11" fill={getFill(outfit.handheld, '#F9A8D4')} stroke="#FFF" strokeWidth="1.8" />
                <circle cx="0" cy="-14" r="3.5" fill="#EF4444" />
              </g>
            )}
            {outfit.handheld === 'hand-teddy' && (
              <g transform="translate(178 182)">
                <circle cx="-8" cy="-12" r="5" fill="#B45309" />
                <circle cx="8" cy="-12" r="5" fill="#B45309" />
                <circle cx="0" cy="-4" r="11" fill={getFill(outfit.handheld, '#D97706')} stroke="#78350F" strokeWidth="1.5" />
                <ellipse cx="0" cy="11" rx="10" ry="11" fill={getFill(outfit.handheld, '#D97706')} stroke="#78350F" strokeWidth="1.5" />
                <circle cx="-3.5" cy="-5" r="1.6" fill="#1E1033" />
                <circle cx="3.5" cy="-5" r="1.6" fill="#1E1033" />
              </g>
            )}
            {outfit.handheld === 'hand-guitar' && (
              <g transform="translate(174 182) rotate(22)">
                <rect x="-3" y="-34" width="6" height="28" rx="2" fill="#92400E" />
                <circle cx="0" cy="4" r="14" fill={getFill(outfit.handheld, '#FF5CA8')} stroke="#FFF" strokeWidth="2" />
                <circle cx="0" cy="4" r="4.5" fill="#1E1033" />
              </g>
            )}
            {outfit.handheld === 'prop_mic' && (
              <g transform="translate(178 178) rotate(-20)">
                <rect x="-3" y="0" width="6" height="26" rx="3" fill="#334155" stroke="#1E1033" strokeWidth="1.8" />
                <circle cx="0" cy="-7" r="9.5" fill={getFill(outfit.handheld, '#A855F7')} stroke="#1E1033" strokeWidth="2" />
                <line x1="-8" y1="-7" x2="8" y2="-7" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.7" />
              </g>
            )}
            {outfit.handheld === 'prop_bouquet' && (
              <g transform="translate(178 180) rotate(12)">
                <polygon points="-10,2 10,2 0,24" fill="#FDE68A" stroke="#D97706" strokeWidth="1.8" />
                <circle cx="-7" cy="-3" r="6.5" fill={getFill(outfit.handheld, '#FB7185')} stroke="#FFF" strokeWidth="1.5" />
                <circle cx="7" cy="-3" r="6.5" fill="#C084FC" stroke="#FFF" strokeWidth="1.5" />
                <circle cx="0" cy="-9" r="7" fill="#FF5CA8" stroke="#FFF" strokeWidth="1.5" />
                <circle cx="0" cy="-9" r="2.5" fill="#FACC15" />
              </g>
            )}
            {outfit.handheld === 'prop_cupcake' && (
              <g transform="translate(178 180)">
                <polygon points="-10,2 10,2 7,17 -7,17" fill="#F472B6" stroke="#1E1033" strokeWidth="1.8" />
                <path d="M-12 2 C-12 -10 12 -10 12 2 Z" fill={getFill(outfit.handheld, '#FFF5F7')} stroke="#1E1033" strokeWidth="1.8" />
                <circle cx="0" cy="-9" r="3.8" fill="#EF4444" stroke="#1E1033" strokeWidth="1.2" />
              </g>
            )}
            {outfit.handheld === 'hand-bubble-wand' && (
              <g transform="translate(178 176) rotate(-18)"><path d="M0 4 V35" stroke="#38BDF8" strokeWidth="4" strokeLinecap="round" /><circle cx="0" cy="-4" r="14" fill="none" stroke="#BAE6FD" strokeWidth="4" /><circle cx="-18" cy="-24" r="4" fill="#FFFFFF" /><circle cx="18" cy="-30" r="3" fill="#FBCFE8" /></g>
            )}
            {outfit.handheld === 'hand-flower-basket' && (
              <g transform="translate(178 184)"><path d="M-18 0 Q0 -24 18 0" fill="none" stroke="#92400E" strokeWidth="3" /><path d="M-19 0 H19 L14 19 H-14 Z" fill={getFill(outfit.handheld, '#F9A8D4')} stroke="#92400E" strokeWidth="2" />{[-9,0,9].map((x) => <circle key={x} cx={x} cy="-5" r="5" fill={x === 0 ? '#FACC15' : '#F472B6'} />)}</g>
            )}
          </g>
        )}
        {(outfit.handheld === 'hand-mouse' || outfit.handheld === 'prop_donut' || outfit.handheld === 'prop_trophy' || outfit.handheld === 'hand-yarn' || outfit.handheld === 'hand-teacup' || outfit.handheld === 'hand-book') && (
          <g transform="translate(176 196)">
            {outfit.handheld === 'hand-mouse' && <><ellipse cx="0" cy="4" rx="13" ry="10" fill={getFill(outfit.handheld, '#CBD5E1')} stroke="#1E1033" strokeWidth="2" /><circle cx="-8" cy="-5" r="5" fill="#CBD5E1" stroke="#1E1033" strokeWidth="1.5" /><circle cx="8" cy="-5" r="5" fill="#CBD5E1" stroke="#1E1033" strokeWidth="1.5" /><circle cx="-4" cy="2" r="1.5" fill="#1E1033" /><circle cx="4" cy="2" r="1.5" fill="#1E1033" /><path d="M12 5 Q23 8 18 15" fill="none" stroke="#F9A8D4" strokeWidth="2" /></>}
            {outfit.handheld === 'prop_donut' && <><circle cx="0" cy="3" r="13" fill={getFill(outfit.handheld, '#F472B6')} stroke="#7C2D12" strokeWidth="2" /><circle cx="0" cy="3" r="5" fill="#FDE68A" stroke="#7C2D12" strokeWidth="1.5" /><path d="M-8 -4 L-6 -2 M5 -7 L6 -5 M8 8 L6 9 M-7 9 L-8 7" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" /></>}
            {outfit.handheld === 'prop_trophy' && <><path d="M-8 -10 H8 L6 4 Q0 10 -6 4 Z" fill={getFill(outfit.handheld, '#FACC15')} stroke="#92400E" strokeWidth="2" /><path d="M-8 -7 H-13 Q-14 3 -5 3 M8 -7 H13 Q14 3 5 3 M0 7 V12 M-6 13 H6" fill="none" stroke="#92400E" strokeWidth="2.5" strokeLinecap="round" /></>}
            {outfit.handheld === 'hand-yarn' && <><circle cx="0" cy="2" r="13" fill={getFill(outfit.handheld, '#F472B6')} stroke="#7C2D12" strokeWidth="1.8" /><path d="M-8 -7 Q3 1 -7 10 M-2 -10 Q-10 2 4 12 M6 -9 Q-5 2 9 8 M-11 0 Q0 -5 10 1" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" /><path d="M11 4 Q20 10 15 16" fill="none" stroke="#F9A8D4" strokeWidth="2" /></>}
            {outfit.handheld === 'hand-teacup' && <><path d="M-12 -7 H8 L6 11 H-9 Z" fill={getFill(outfit.handheld, '#F8FAFC')} stroke="#1E1033" strokeWidth="2" /><path d="M8 -3 H12 Q18 -3 15 4 Q13 7 7 6" fill="none" stroke="#1E1033" strokeWidth="2.5" /><path d="M-5 -12 Q-9 -17 -5 -21 M3 -12 Q-1 -17 3 -21" fill="none" stroke="#CBD5E1" strokeWidth="2" strokeLinecap="round" /><ellipse cx="-2" cy="14" rx="13" ry="3" fill="#FACC15" /></>}
            {outfit.handheld === 'hand-book' && <><path d="M-15 -12 Q-4 -15 0 -8 V14 Q-7 8 -15 11 Z" fill={getFill(outfit.handheld, '#38BDF8')} stroke="#1E1033" strokeWidth="2" /><path d="M15 -12 Q4 -15 0 -8 V14 Q7 8 15 11 Z" fill="#FDF2F8" stroke="#1E1033" strokeWidth="2" /><path d="M0 -8 V14 M-10 -5 L-4 -4 M5 -4 L11 -5" stroke="#FFFFFF" strokeWidth="1.7" /></>}
          </g>
        )}

        {/* LION MANE (Leon) */}
        {mane && (
          <g fill={furShade} stroke={stroke} strokeWidth="4" strokeLinejoin="round">
            <circle cx="120" cy="58" r="22" />
            <circle cx="84" cy="68" r="22" />
            <circle cx="156" cy="68" r="22" />
            <circle cx="64" cy="96" r="22" />
            <circle cx="176" cy="96" r="22" />
            <circle cx="72" cy="126" r="21" />
            <circle cx="168" cy="126" r="21" />
            <circle cx="98" cy="142" r="20" />
            <circle cx="142" cy="142" r="20" />
            <circle cx="120" cy="145" r="19" />
          </g>
        )}

        {/* EARS (normal or Scottish Fold) */}
        {ears === 'folded' ? (
          <g>
            <path d="M70 92 Q52 72 68 60 Q86 54 102 68 Q84 78 78 96 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
            <path d="M170 92 Q188 72 172 60 Q154 54 138 68 Q156 78 162 96 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
          </g>
        ) : (
          <g>
            <path d="M72 92 L60 44 L106 68 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
            <path d="M76 84 L69 56 L96 70 Z" fill={earInner} />
            <path d="M168 92 L180 44 L134 68 Z" fill={fur} stroke={stroke} strokeWidth="4.4" strokeLinejoin="round" />
            <path d="M164 84 L171 56 L144 70 Z" fill={earInner} />
          </g>
        )}

        {/* LYNX EAR TUFTS */}
        {earTufts && (
          <g fill={furShade} stroke={stroke} strokeWidth="3" strokeLinejoin="round">
            <path d="M58 48 L50 26 L70 42 Z" />
            <path d="M182 48 L190 26 L170 42 Z" />
          </g>
        )}

        {/* FLUFFY CHEEKS */}
        {cheeks === 'fluffy' && (
          <g fill={fur} stroke={stroke} strokeWidth="3.8" strokeLinejoin="round">
            <path d="M68 102 L52 108 L64 116 L54 126 L74 126 Z" />
            <path d="M172 102 L188 108 L176 116 L186 126 L166 126 Z" />
          </g>
        )}

        {/* HEAD */}
        <ellipse cx="120" cy="102" rx="54" ry="44" fill={fur} stroke={stroke} strokeWidth="4.4" />

        {/* CAT FUR PATTERNS */}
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
        {pattern === 'panda' && (
          <g fill={furShade} opacity="0.72">
            <ellipse cx="96" cy="100" rx="16" ry="13" transform="rotate(-14 96 100)" />
            <ellipse cx="144" cy="100" rx="16" ry="13" transform="rotate(14 144 100)" />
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
        {pattern === 'tuxedo' && (
          <path d="M90 142 Q120 112 150 142 Q120 148 90 142 Z" fill="#FFFFFF" opacity="0.92" />
        )}
        {pattern === 'siamese' && (
          <ellipse cx="120" cy="108" rx="32" ry="22" fill={furShade} opacity="0.45" />
        )}
        {pattern === 'tiger' && (
          <g>
            <g stroke={furShade} strokeWidth="4.8" strokeLinecap="round">
              <path d="M108 61 V75 M120 59 V78 M132 61 V75" />
              <path d="M68 94 L86 98 M68 106 L84 109 M72 118 L86 118" />
              <path d="M172 94 L154 98 M172 106 L156 109 M168 118 L154 118" />
            </g>
            <ellipse cx="120" cy="126" rx="22" ry="13" fill="#FFFFFF" opacity="0.9" />
          </g>
        )}
        {pattern === 'cheetah' && (
          <g fill={furShade}>
            <circle cx="88" cy="78" r="4.2" />
            <circle cx="104" cy="70" r="3.6" />
            <circle cx="136" cy="70" r="3.6" />
            <circle cx="152" cy="78" r="4.2" />
            <circle cx="78" cy="96" r="3.6" />
            <circle cx="162" cy="96" r="3.6" />
            <circle cx="84" cy="126" r="4" />
            <circle cx="156" cy="126" r="4" />
            <path d="M101 108 Q99 116 104 123" stroke={furShade} strokeWidth="3" strokeLinecap="round" fill="none" />
            <path d="M139 108 Q141 116 136 123" stroke={furShade} strokeWidth="3" strokeLinecap="round" fill="none" />
          </g>
        )}

        {/* TIER FUR SPARKLES (Tier 3 Gold & Tier 4 Rainbow) */}
        {effectiveTier >= 3 && (
          <g fill="#FFFFFF" opacity="0.85" pointerEvents="none">
            <path d="M84 74 L86 79 L91 81 L86 83 L84 88 L82 83 L77 81 L82 79 Z" />
            <path d="M156 76 L157.5 80 L161.5 81.5 L157.5 83 L156 87 L154.5 83 L150.5 81.5 L154.5 80 Z" fill="#FEF08A" />
          </g>
        )}

        {/* BLUSHES */}
        <ellipse cx="84" cy="112" rx="9" ry="5" fill={blush} opacity={outfit.eyes === 'eyes-shy' ? '0.92' : '0.65'} />
        <ellipse cx="156" cy="112" rx="9" ry="5" fill={blush} opacity={outfit.eyes === 'eyes-shy' ? '0.92' : '0.65'} />

        {/* EYES (20 variants!) */}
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
            <g fill="#E11D48" stroke={stroke} strokeWidth="2" strokeLinejoin="round">
              <path d="M98 108 C98 108 88 100 88 95 C88 91 92 89 95 92 L98 95 L101 92 C104 89 108 91 108 95 C108 100 98 108 98 108 Z" />
              <path d="M142 108 C142 108 132 100 132 95 C132 91 136 89 139 92 L142 95 L145 92 C148 89 152 91 152 95 C152 100 142 108 142 108 Z" />
            </g>
          )}
          {outfit.eyes === 'eyes-star' && (
            <g fill="#FACC15" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round">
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
          {/* +6 NEW EYES */}
          {outfit.eyes === 'eyes-grumpy' && (
            <g>
              <circle cx="98" cy="102" r="7.5" fill={ink} />
              <circle cx="96" cy="100" r="2.2" fill="#FFF" />
              <path d="M86 90 L108 97" stroke={ink} strokeWidth="4" strokeLinecap="round" />
              <circle cx="142" cy="102" r="7.5" fill={ink} />
              <circle cx="140" cy="100" r="2.2" fill="#FFF" />
              <path d="M154 90 L132 97" stroke={ink} strokeWidth="4" strokeLinecap="round" />
            </g>
          )}
          {outfit.eyes === 'eyes-lashes' && (
            <g>
              <circle cx="98" cy="100" r="8.5" fill={ink} />
              <circle cx="95.5" cy="97" r="3" fill="#FFF" />
              <path d="M90 94 L84 89 M95 92 L92 86" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
              <circle cx="142" cy="100" r="8.5" fill={ink} />
              <circle cx="139.5" cy="97" r="3" fill="#FFF" />
              <path d="M150 94 L156 89 M145 92 L148 86" stroke={ink} strokeWidth="2.8" strokeLinecap="round" />
            </g>
          )}
          {outfit.eyes === 'eyes-uwu-sparkle' && (
            <g>
              <circle cx="98" cy="100" r="10.5" fill={ink} />
              <circle cx="94" cy="96" r="4.2" fill="#FFF" />
              <circle cx="102" cy="103" r="2.4" fill="#BAE6FD" />
              <circle cx="142" cy="100" r="10.5" fill={ink} />
              <circle cx="138" cy="96" r="4.2" fill="#FFF" />
              <circle cx="146" cy="103" r="2.4" fill="#BAE6FD" />
            </g>
          )}
          {outfit.eyes === 'eyes-rainbow' && (
            <g>
              <circle cx="98" cy="100" r="9.5" fill={`url(#${uid}-rbFull)`} stroke={ink} strokeWidth="2.2" />
              <circle cx="98" cy="100" r="4.2" fill={ink} />
              <circle cx="95" cy="96.5" r="2.5" fill="#FFF" />
              <circle cx="142" cy="100" r="9.5" fill={`url(#${uid}-rbFull)`} stroke={ink} strokeWidth="2.2" />
              <circle cx="142" cy="100" r="4.2" fill={ink} />
              <circle cx="139" cy="96.5" r="2.5" fill="#FFF" />
            </g>
          )}
          {outfit.eyes === 'eyes-shy' && (
            <g>
              <circle cx="98" cy="100" r="8.5" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
              <circle cx="101" cy="101" r="5" fill={ink} />
              <circle cx="102.5" cy="99" r="1.8" fill="#FFF" />
              <circle cx="142" cy="100" r="8.5" fill="#FFFFFF" stroke={ink} strokeWidth="2.2" />
              <circle cx="145" cy="101" r="5" fill={ink} />
              <circle cx="146.5" cy="99" r="1.8" fill="#FFF" />
            </g>
          )}
          {outfit.eyes === 'eyes-wink-star' && (
            <g>
              <path d="M98 90 L101 97 L108 98 L102 103 L104 110 L98 106 L92 110 L94 103 L88 98 L95 97 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.2" />
              <path d="M132 102 Q142 92 152 102" stroke={ink} strokeWidth="4" strokeLinecap="round" fill="none" />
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

        {/* DISTINCT GLASSES */}
        {outfit.glasses === 'glass-round' && (
          <g stroke={getFill(outfit.glasses, '#FACC15')} strokeWidth="3.2" fill="#FFFFFF" fillOpacity="0.16">
            <circle cx="98" cy="100" r="14" />
            <circle cx="142" cy="100" r="14" />
            <path d="M112 100 H128" />
          </g>
        )}
        {outfit.glasses === 'glass-hearts' && (
          <g stroke={getFill(outfit.glasses, '#FF5CA8')} strokeWidth="3" fill={getFill(outfit.glasses, '#FF5CA8')} fillOpacity="0.28">
            <path d="M98 114 C98 114 82 103 82 94 C82 88 87 85 92 88 L98 93 L104 88 C109 85 114 88 114 94 C114 103 98 114 98 114 Z" />
            <path d="M142 114 C142 114 126 103 126 94 C126 88 131 85 136 88 L142 93 L148 88 C153 85 158 88 158 94 C158 103 142 114 142 114 Z" />
            <path d="M114 96 H126" fill="none" />
          </g>
        )}
        {outfit.glasses === 'glass-stars' && (
          <g stroke={getFill(outfit.glasses, '#FACC15')} strokeWidth="2.8" fill="#0F172A" fillOpacity="0.55" strokeLinejoin="round">
            <path d="M98 84 L103 94 L114 95 L106 103 L108 114 L98 108 L88 114 L90 103 L82 95 L93 94 Z" />
            <path d="M142 84 L147 94 L158 95 L150 103 L152 114 L142 108 L132 114 L134 103 L126 95 L137 94 Z" />
            <path d="M114 97 H126" fill="none" />
          </g>
        )}
        {(outfit.glasses === 'glass-cat' || outfit.glasses === 'glass-sun') && (
          <g stroke={getFill(outfit.glasses, outfit.glasses === 'glass-cat' ? '#C084FC' : '#38BDF8')} strokeWidth="3" fill={getFill(outfit.glasses, '#C084FC')} fillOpacity="0.25">
            <path d="M78 90 L82 82 L89 88 Q98 84 107 90 L107 104 Q100 112 92 104 L90 95 L86 104 Q78 112 72 104 Z" />
            <path d="M133 90 Q142 84 151 88 L158 82 L162 90 L168 104 Q162 112 154 104 L150 95 L148 104 Q140 112 133 104 Z" />
            <path d="M107 96 Q120 90 133 96" fill="none" />
            {outfit.glasses === 'glass-sun' && <><path d="M78 92 L106 92 M134 92 L162 92" stroke="#0F172A" strokeWidth="7" opacity="0.65" /><path d="M88 96 L98 101 M144 96 L154 101" stroke="#FFFFFF" strokeWidth="2" /></>}
          </g>
        )}

        {/* NOSE & MOUTH (18 variants!) */}
        <path d="M113.5 109.5 L126.5 109.5 L120 117.5 Z" fill={isPinkFur ? "#9F1239" : "#FF5CA8"} stroke={stroke} strokeWidth="1.6" strokeLinejoin="round" />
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
        {/* +6 NEW MOUTHS */}
        {outfit.mouth === 'mouth-pout' && (
          <path d="M111 129 Q120 121 129 129" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        )}
        {outfit.mouth === 'mouth-bubble' && (
          <g>
            <circle cx="120" cy="125" r="3" fill={ink} />
            <circle cx="131" cy="129" r="12" fill="#FF5CA8" fillOpacity="0.65" stroke="#FFFFFF" strokeWidth="2" />
            <circle cx="127" cy="124" r="3" fill="#FFFFFF" opacity="0.8" />
          </g>
        )}
        {outfit.mouth === 'mouth-lollipop' && (
          <g>
            <path d="M112 124 Q120 129 128 124" stroke={ink} strokeWidth="2.8" strokeLinecap="round" fill="none" />
            <line x1="126" y1="126" x2="146" y2="138" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            <circle cx="148" cy="139" r="8" fill="#FF5CA8" stroke="#FDE047" strokeWidth="2.5" />
          </g>
        )}
        {outfit.mouth === 'mouth-sing' && (
          <g>
            <ellipse cx="120" cy="126" rx="6" ry="7.5" fill="#FF5CA8" stroke={ink} strokeWidth="2.4" />
            <text x="134" y="122" fontSize="14" fill="#FACC15" fontWeight="800">♫</text>
          </g>
        )}
        {outfit.mouth === 'mouth-mustache' && (
          <g>
            <path d="M120 121 C112 117 104 121 98 127 C106 128 114 126 120 124 C126 126 134 128 142 127 C136 121 128 117 120 121 Z" fill="#451A03" stroke="#1E1033" strokeWidth="1.5" />
          </g>
        )}
        {outfit.mouth === 'mouth-oops' && (
          <g>
            <rect x="108" y="121" width="24" height="10" rx="5" fill="#FFFFFF" stroke={ink} strokeWidth="2.5" />
            <line x1="115" y1="121" x2="115" y2="131" stroke={ink} strokeWidth="1.8" />
            <line x1="125" y1="121" x2="125" y2="131" stroke={ink} strokeWidth="1.8" />
          </g>
        )}
        {(outfit.mouth === 'mouth-cat' || !outfit.mouth) && (
          <path d="M108 122 Q114 128 120 122 Q126 128 132 122" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />
        )}

        {/* HEADGEAR: Labubu Plush Hoods (crisp face cutout!) */}
        {outfit.head && outfit.head.startsWith('head-labubu-') && (() => {
          const hoodFill =
            outfit.head === 'head-labubu-rainbow' && getFinish(outfit.head) === 'none'
              ? `url(#${uid}-rbFull)`
              : getFill(outfit.head, '#F472B6');
          return (
            <g pointerEvents="none">
              <ellipse cx="90" cy="36" rx="14" ry="30" transform="rotate(-14 90 36)" fill={hoodFill} stroke="#1E1033" strokeWidth="3.5" />
              <ellipse cx="90" cy="38" rx="6" ry="18" transform="rotate(-14 90 38)" fill="#FFE4F0" />
              <ellipse cx="150" cy="36" rx="14" ry="30" transform="rotate(14 150 36)" fill={hoodFill} stroke="#1E1033" strokeWidth="3.5" />
              <ellipse cx="150" cy="38" rx="6" ry="18" transform="rotate(14 150 38)" fill="#FFE4F0" />
              <ellipse cx="120" cy="102" rx="64" ry="54" fill={hoodFill} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
              <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3.2" />
              <path d="M98 140 L103 148 L108 140 M115 142 L120 150 L125 142 M132 140 L137 148 L142 140" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2" strokeLinejoin="round" />
            </g>
          );
        })()}

        {/* HEADGEAR: 8 Labubu-style Animal Hoods */}
        {(outfit.head === 'hood-sheep' || outfit.head === 'hood-lamb') && (
          <g pointerEvents="none">
            {/* Droopy sheep ears */}
            <ellipse cx="52" cy="104" rx="14" ry="22" transform="rotate(24 52 104)" fill="#FDE68A" stroke="#1E1033" strokeWidth="3.2" />
            <ellipse cx="188" cy="104" rx="14" ry="22" transform="rotate(-24 188 104)" fill="#FDE68A" stroke="#1E1033" strokeWidth="3.2" />
            {/* Fluffy wool cloud ring around face */}
            <g fill={getFill(outfit.head, '#FFFBEB')} stroke="#1E1033" strokeWidth="3.2" mask={`url(#${uid}-hood-mask)`}>
              <circle cx="120" cy="54" r="22" />
              <circle cx="88" cy="62" r="21" />
              <circle cx="152" cy="62" r="21" />
              <circle cx="64" cy="88" r="21" />
              <circle cx="176" cy="88" r="21" />
              <circle cx="66" cy="120" r="20" />
              <circle cx="174" cy="120" r="20" />
              <circle cx="92" cy="142" r="19" />
              <circle cx="148" cy="142" r="19" />
              <circle cx="120" cy="146" r="18" />
            </g>
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-frog' && (
          <g pointerEvents="none">
            {/* Frog hood frame */}
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#4ADE80')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
            {/* Big frog eyes on top */}
            <circle cx="88" cy="52" r="18" fill={getFill(outfit.head, '#4ADE80')} stroke="#1E1033" strokeWidth="3.4" />
            <circle cx="88" cy="52" r="11" fill="#FFFFFF" />
            <circle cx="88" cy="52" r="5.5" fill="#1E1033" />
            <circle cx="85" cy="49" r="2.2" fill="#FFFFFF" />
            <circle cx="152" cy="52" r="18" fill={getFill(outfit.head, '#4ADE80')} stroke="#1E1033" strokeWidth="3.4" />
            <circle cx="152" cy="52" r="11" fill="#FFFFFF" />
            <circle cx="152" cy="52" r="5.5" fill="#1E1033" />
            <circle cx="149" cy="49" r="2.2" fill="#FFFFFF" />
          </g>
        )}

        {outfit.head === 'hood-bear' && (
          <g pointerEvents="none">
            <circle cx="74" cy="56" r="18" fill={getFill(outfit.head, '#B45309')} stroke="#1E1033" strokeWidth="3.5" />
            <circle cx="74" cy="56" r="9" fill="#FDE68A" />
            <circle cx="166" cy="56" r="18" fill={getFill(outfit.head, '#B45309')} stroke="#1E1033" strokeWidth="3.5" />
            <circle cx="166" cy="56" r="9" fill="#FDE68A" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#B45309')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-panda' && (
          <g pointerEvents="none">
            <circle cx="74" cy="56" r="18" fill="#1E293B" stroke="#1E1033" strokeWidth="3.5" />
            <circle cx="166" cy="56" r="18" fill="#1E293B" stroke="#1E1033" strokeWidth="3.5" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#F8FAFC')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-dino' && (
          <g pointerEvents="none">
            {/* Dino spikes */}
            <polygon points="88,54 96,26 110,48" fill="#FACC15" stroke="#1E1033" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="108,48 120,18 132,48" fill="#FB923C" stroke="#1E1033" strokeWidth="3" strokeLinejoin="round" />
            <polygon points="130,48 144,26 152,54" fill="#FACC15" stroke="#1E1033" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#34D399')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-bee' && (
          <g pointerEvents="none">
            <path d="M98 50 Q86 24 76 26" stroke="#1E1033" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="74" cy="26" r="7" fill="#FACC15" stroke="#1E1033" strokeWidth="2.8" />
            <path d="M142 50 Q154 24 164 26" stroke="#1E1033" strokeWidth="4.5" strokeLinecap="round" fill="none" />
            <circle cx="166" cy="26" r="7" fill="#FACC15" stroke="#1E1033" strokeWidth="2.8" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#FACC15')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <path d="M62 84 H178 M62 120 H178" stroke="#1E1033" strokeWidth="7" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-fox' && (
          <g pointerEvents="none">
            <polygon points="64,78 52,24 102,54" fill={getFill(outfit.head, '#FB923C')} stroke="#1E1033" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="56,42 52,24 68,36" fill="#FFFFFF" />
            <polygon points="176,78 188,24 138,54" fill={getFill(outfit.head, '#FB923C')} stroke="#1E1033" strokeWidth="3.5" strokeLinejoin="round" />
            <polygon points="184,42 188,24 172,36" fill="#FFFFFF" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#FB923C')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-owl' && (
          <g pointerEvents="none">
            <path d="M77 67 L72 25 L105 49 M163 67 L168 25 L135 49" fill={getFill(outfit.head, '#A78BFA')} stroke="#1E1033" strokeWidth="3.5" strokeLinejoin="round" />
            <circle cx="74" cy="26" r="7" fill="#FDE047" /><circle cx="166" cy="26" r="7" fill="#FDE047" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#A78BFA')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}
        {outfit.head === 'hood-dragon' && (
          <g pointerEvents="none">
            <path d="M83 64 L68 39 L101 48 M157 64 L172 39 L139 48" fill="#FDE68A" stroke="#1E1033" strokeWidth="3.5" strokeLinejoin="round" />
            <path d="M92 52 L102 25 L114 49 M110 49 L120 14 L130 49 M128 49 L140 25 L150 52" fill="#34D399" stroke="#1E1033" strokeWidth="3" strokeLinejoin="round" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#FB7185')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
          </g>
        )}

        {outfit.head === 'hood-unicorn' && (
          <g pointerEvents="none">
            <polygon points="70,74 62,32 100,56" fill={getFill(outfit.head, '#F9A8D4')} stroke="#1E1033" strokeWidth="3.2" strokeLinejoin="round" />
            <polygon points="170,74 178,32 140,56" fill={getFill(outfit.head, '#F9A8D4')} stroke="#1E1033" strokeWidth="3.2" strokeLinejoin="round" />
            <ellipse cx="120" cy="102" rx="64" ry="54" fill={getFill(outfit.head, '#F9A8D4')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            <ellipse cx="120" cy="105" rx="46" ry="37" fill="none" stroke="#1E1033" strokeWidth="3" />
            {/* Unicorn Horn & pastel tuft */}
            <polygon points="110,54 120,10 130,54" fill="#FACC15" stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
            <path d="M113 42 H127 M115 31 H125" stroke="#FF5CA8" strokeWidth="2.4" />
            <circle cx="106" cy="54" r="9" fill="#38BDF8" stroke="#1E1033" strokeWidth="2" />
            <circle cx="134" cy="54" r="9" fill="#C084FC" stroke="#1E1033" strokeWidth="2" />
          </g>
        )}

        {/* Distinct Crowns & Tiaras */}
        {outfit.head === 'head-crown' && (
          <g>
            <path d="M90 64 L84 32 L104 48 L120 22 L136 48 L156 32 L150 64 Z" fill={getFill(outfit.head, '#FACC15')} stroke="#CA8A04" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="120" cy="48" r="5" fill="#FF5CA8" />
            <circle cx="98" cy="52" r="3" fill="#38BDF8" />
            <circle cx="142" cy="52" r="3" fill="#38BDF8" />
          </g>
        )}
        {outfit.head === 'head-tiara' && (
          <g>
            <path d="M88 62 Q120 38 152 62" stroke={getFill(outfit.head, '#E2E8F0')} strokeWidth="4.5" fill="none" strokeLinecap="round" />
            <path d="M108 52 L120 28 L132 52 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
          </g>
        )}
        {outfit.head === 'crown_rose' && (
          <g>
            <path d="M86 64 Q120 48 154 64" stroke="#FACC15" strokeWidth="5" fill="none" strokeLinecap="round" />
            <circle cx="100" cy="56" r="8" fill={getFill(outfit.head, '#FB7185')} stroke="#FFF" strokeWidth="1.8" />
            <circle cx="120" cy="50" r="10" fill={getFill(outfit.head, '#F43F5E')} stroke="#FFF" strokeWidth="1.8" />
            <circle cx="140" cy="56" r="8" fill={getFill(outfit.head, '#FB7185')} stroke="#FFF" strokeWidth="1.8" />
          </g>
        )}
        {outfit.head === 'crown_ice' && (
          <g>
            <polygon points="88,64 96,38 106,54 120,16 134,54 144,38 152,64" fill={getFill(outfit.head, '#7DD3FC')} stroke="#E0F2FE" strokeWidth="2.6" strokeLinejoin="round" />
            <polygon points="114,52 120,30 126,52" fill="#FFFFFF" opacity="0.8" />
          </g>
        )}
        {outfit.head === 'crown_violet' && (
          <g>
            <path d="M88 62 Q120 30 152 62 Z" fill="#7C3AED" />
            <path d="M86 64 L92 36 L108 50 L120 26 L132 50 L148 36 L154 64 Z" fill={getFill(outfit.head, '#A855F7')} stroke="#FACC15" strokeWidth="3" strokeLinejoin="round" />
            <circle cx="120" cy="24" r="4.5" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'tiara_star' && (
          <g>
            <path d="M88 64 Q120 44 152 64" stroke="#FDE047" strokeWidth="4" fill="none" strokeLinecap="round" />
            <path d="M120 22 L124 34 L137 35 L127 42 L130 54 L120 47 L110 54 L113 42 L103 35 L116 34 Z" fill={getFill(outfit.head, '#FDE047')} stroke="#CA8A04" strokeWidth="2" />
          </g>
        )}

        {/* Other Base & Extra Headgear */}
        {outfit.head === 'head-bow' && (
          <g transform="translate(154 54) rotate(18)">
            <path d="M0 0 L-18 -12 L-15 12 Z" fill={getFill(outfit.head, '#FF5CA8')} stroke="#FFFFFF" strokeWidth="2.2" />
            <path d="M0 0 L18 -12 L15 12 Z" fill={getFill(outfit.head, '#FF5CA8')} stroke="#FFFFFF" strokeWidth="2.2" />
            <circle cx="0" cy="0" r="6" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'head-flower' && (
          <g transform="translate(156 60)">
            <circle cx="0" cy="-10" r="7.5" fill={getFill(outfit.head, '#FF5CA8')} />
            <circle cx="10" cy="-3" r="7.5" fill={getFill(outfit.head, '#F472B6')} />
            <circle cx="6" cy="9" r="7.5" fill={getFill(outfit.head, '#FF5CA8')} />
            <circle cx="-6" cy="9" r="7.5" fill={getFill(outfit.head, '#F472B6')} />
            <circle cx="-10" cy="-3" r="7.5" fill={getFill(outfit.head, '#FF5CA8')} />
            <circle cx="0" cy="0" r="6.5" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'head-witch' && (
          <g>
            <ellipse cx="120" cy="62" rx="44" ry="9" fill={getFill(outfit.head, '#4C1D95')} stroke="#A78BFA" strokeWidth="2.5" />
            <path d="M88 61 L118 14 L152 61 Z" fill={getFill(outfit.head, '#5B21B6')} stroke="#A78BFA" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M94 51 H146" stroke="#FACC15" strokeWidth="5" />
          </g>
        )}
        {outfit.head === 'head-unicorn' && (
          <g>
            <path d="M110 62 L120 18 L130 62 Z" fill={getFill(outfit.head, '#FACC15')} stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M113 48 H127 M115 36 H125" stroke="#FF5CA8" strokeWidth="2.5" />
          </g>
        )}
        {outfit.head === 'head-halo' && (
          <ellipse cx="120" cy="36" rx="28" ry="8" stroke={getFill(outfit.head, '#FDE047')} strokeWidth="5" fill="none" />
        )}
        {outfit.head === 'head-beret' && (
          <g>
            <ellipse cx="120" cy="54" rx="42" ry="16" fill={getFill(outfit.head, '#F43F5E')} stroke="#FFE4E6" strokeWidth="2.5" />
            <path d="M120 38 V30" stroke={getFill(outfit.head, '#F43F5E')} strokeWidth="4" strokeLinecap="round" />
          </g>
        )}
        {outfit.head === 'head-headphones' && (
          <g>
            <path d="M64 102 A56 56 0 0 1 176 102" stroke={getFill(outfit.head, '#38BDF8')} strokeWidth="7" fill="none" />
            <rect x="56" y="88" width="14" height="28" rx="7" fill="#FF5CA8" stroke="#FFF" strokeWidth="2" />
            <rect x="170" y="88" width="14" height="28" rx="7" fill="#FF5CA8" stroke="#FFF" strokeWidth="2" />
          </g>
        )}
        {outfit.head === 'head-party' && (
          <g>
            <path d="M98 62 L120 16 L142 62 Z" fill={getFill(outfit.head, '#34D399')} stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
            <circle cx="120" cy="14" r="7" fill="#FACC15" />
          </g>
        )}
        {outfit.head === 'head-chef' && (
          <g>
            <path d="M84 62 C76 57 80 46 90 45 C88 31 105 27 112 39 C117 26 135 28 136 40 C149 34 162 44 156 56 C164 57 166 62 162 68 H82 Z" fill={getFill(outfit.head, '#FFFFFF')} stroke="#1E1033" strokeWidth="2.8" strokeLinejoin="round" />
            <rect x="82" y="60" width="76" height="12" rx="5" fill={getFill(outfit.head, '#F8FAFC')} stroke="#1E1033" strokeWidth="2.5" />
          </g>
        )}
        {outfit.head === 'hood-sunflower' && (
          <g>
            <ellipse cx="120" cy="104" rx="64" ry="54" fill={getFill(outfit.head, '#FACC15')} stroke="#1E1033" strokeWidth="3.8" mask={`url(#${uid}-hood-mask)`} />
            {[0, 60, 120, 180, 240, 300].map((angle) => <ellipse key={angle} cx="120" cy="47" rx="12" ry="24" transform={`rotate(${angle} 120 62)`} fill="#FACC15" stroke="#92400E" strokeWidth="1.8" />)}
            <circle cx="120" cy="62" r="14" fill="#92400E" stroke="#FDE68A" strokeWidth="2" />
            <circle cx="115" cy="60" r="2" fill="#FFFFFF" /><circle cx="125" cy="60" r="2" fill="#FFFFFF" />
          </g>
        )}
        {(outfit.head === 'head-berry' || outfit.head === 'head-laurel' || outfit.head === 'head-pirate' || outfit.head === 'head-astro' || outfit.head === 'head-sleep-cap' || outfit.head === 'head-flower-crown' || outfit.head === 'head-rainbow-bow') && (
          <g>
            {outfit.head === 'head-berry' && <><path d="M80 66 Q120 36 160 66" fill="none" stroke="#7C3AED" strokeWidth="7" strokeLinecap="round" /><circle cx="120" cy="49" r="10" fill="#2563EB" stroke="#FFFFFF" strokeWidth="2" /><circle cx="108" cy="56" r="7" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.5" /><circle cx="132" cy="56" r="7" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="1.5" /><path d="M116 39 Q120 31 126 36" stroke="#34D399" strokeWidth="3" /></>}
            {outfit.head === 'head-laurel' && <g fill="none" stroke={getFill(outfit.head, '#34D399')} strokeWidth="4" strokeLinecap="round"><path d="M78 68 Q90 42 116 48 M162 68 Q150 42 124 48" /><path d="M86 58 L80 48 M96 53 L94 41 M106 49 L108 37 M154 58 L160 48 M144 53 L146 41 M134 49 L132 37" /></g>}
            {outfit.head === 'head-pirate' && <><path d="M76 68 Q82 34 120 34 Q158 34 164 68 Z" fill={getFill(outfit.head, '#1E293B')} stroke="#FACC15" strokeWidth="3" /><path d="M87 52 Q120 62 153 52" stroke="#FFFFFF" strokeWidth="3" /><circle cx="120" cy="52" r="7" fill="#FFFFFF" /><path d="M117 49 L123 55 M123 49 L117 55" stroke="#1E293B" strokeWidth="2" /></>}
            {outfit.head === 'head-astro' && <><path d="M76 66 A44 44 0 0 1 164 66" fill="#CBD5E1" fillOpacity="0.8" stroke="#1E293B" strokeWidth="4" /><path d="M82 66 Q120 80 158 66" fill="#38BDF8" fillOpacity="0.55" stroke="#1E293B" strokeWidth="3" /><circle cx="88" cy="60" r="4" fill="#FACC15" /><circle cx="152" cy="60" r="4" fill="#FACC15" /></>}
            {outfit.head === 'head-sleep-cap' && <><path d="M78 64 Q92 42 120 42 Q148 42 162 64 L154 70 H86 Z" fill={getFill(outfit.head, '#818CF8')} stroke="#1E1033" strokeWidth="3" /><path d="M120 43 Q142 24 158 34 Q153 45 142 47" fill="#A78BFA" stroke="#1E1033" strokeWidth="2.5" /><circle cx="158" cy="33" r="6" fill="#FDE047" /></>}
            {outfit.head === 'head-flower-crown' && <g fill="#F9A8D4" stroke="#FFFFFF" strokeWidth="1.5"><path d="M82 66 Q120 36 158 66" fill="none" stroke="#34D399" strokeWidth="5" /><circle cx="94" cy="59" r="7" /><circle cx="108" cy="52" r="8" /><circle cx="122" cy="49" r="7" /><circle cx="136" cy="53" r="8" /><circle cx="150" cy="60" r="7" /></g>}
            {outfit.head === 'head-rainbow-bow' && <g><path d="M80 66 Q120 38 160 66" fill="none" stroke="#EC4899" strokeWidth="7" strokeLinecap="round" /><path d="M120 55 Q91 35 94 60 Q105 73 120 60 Q135 73 146 60 Q149 35 120 55 Z" fill={`url(#${uid}-rbFull)`} stroke="#FFFFFF" strokeWidth="2.5" /><circle cx="120" cy="58" r="5" fill="#FDE047" /></g>}
          </g>
        )}
        {outfit.head === 'hat_snow' && (
          <g>
            <path d="M78 66 C78 30 162 30 162 66 Z" fill={getFill(outfit.head, '#BAE6FD')} stroke="#1E1033" strokeWidth="2.8" />
            <rect x="74" y="58" width="92" height="14" rx="7" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2.4" />
            <circle cx="120" cy="28" r="10" fill="#FFFFFF" stroke="#1E1033" strokeWidth="2.2" />
          </g>
        )}
        {outfit.head === 'ears_bunny' && (
          <g>
            <ellipse cx="96" cy="34" rx="11" ry="28" transform="rotate(-12 96 34)" fill={getFill(outfit.head, '#F9A8D4')} stroke="#1E1033" strokeWidth="2.8" />
            <ellipse cx="96" cy="36" rx="5" ry="18" transform="rotate(-12 96 36)" fill="#FFFFFF" />
            <ellipse cx="144" cy="34" rx="11" ry="28" transform="rotate(14 144 34)" fill={getFill(outfit.head, '#F9A8D4')} stroke="#1E1033" strokeWidth="2.8" />
            <ellipse cx="144" cy="36" rx="5" ry="18" transform="rotate(14 144 36)" fill="#FFFFFF" />
          </g>
        )}
        {(outfit.head === 'ears_cat_pink' || outfit.head === 'ears_cat_mint') && (
          <g>
            <path d="M76 70 Q120 44 164 70" fill="none" stroke={getFill(outfit.head, '#FF5CA8')} strokeWidth="6" strokeLinecap="round" />
            <polygon points="82,60 88,36 106,54" fill={getFill(outfit.head, '#FF5CA8')} stroke="#1E1033" strokeWidth="2.4" strokeLinejoin="round" />
            <polygon points="158,60 152,36 134,54" fill={getFill(outfit.head, '#FF5CA8')} stroke="#1E1033" strokeWidth="2.4" strokeLinejoin="round" />
          </g>
        )}
        {outfit.head === 'visor_cyber' && (
          <g>
            <path d="M74 72 Q120 50 166 72" fill="none" stroke="#1E1033" strokeWidth="8" strokeLinecap="round" />
            <path d="M74 72 Q120 84 166 72 L158 84 Q120 94 82 84 Z" fill={getFill(outfit.head, '#22D3EE')} fillOpacity="0.72" stroke="#1E1033" strokeWidth="2.4" />
          </g>
        )}
        {(outfit.head === 'band_berry' || outfit.head === 'band_galaxy') && (
          <g>
            <path d="M74 72 Q120 42 166 72" fill="none" stroke={getFill(outfit.head, '#DB2777')} strokeWidth="8" strokeLinecap="round" />
            <circle cx="120" cy="54" r="9" fill={outfit.head === 'band_galaxy' ? '#FDE047' : '#EF4444'} stroke="#FFFFFF" strokeWidth="2" />
            {outfit.head === 'band_galaxy' && (
              <ellipse cx="120" cy="54" rx="16" ry="5" fill="none" stroke="#38BDF8" strokeWidth="2.2" transform="rotate(-16 120 54)" />
            )}
          </g>
        )}
      </g>

      {/* 5. AURA EFFECTS */}
      {!headOnly && outfit.aura === 'aura-sparkles' && (
        <g fill={getFill(outfit.aura, '#FACC15')} className={animate ? 'kitty-float' : ''}>
          <path d="M36 66 L39 74 L47 77 L39 80 L36 88 L33 80 L25 77 L33 74 Z" />
          <path d="M204 82 L206 88 L212 90 L206 92 L204 98 L202 92 L196 90 L202 88 Z" fill="#F9A8D4" />
        </g>
      )}
      {!headOnly && outfit.aura === 'aura-hearts' && (
        <g fill={getFill(outfit.aura, '#FF5CA8')} className={animate ? 'kitty-float' : ''}>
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
      {!headOnly && outfit.aura === 'aura-moon' && (
        <g fill="#FDE68A" className={animate ? 'kitty-float' : ''}>
          <path d="M40 68 A14 14 0 1 0 55 88 A12 12 0 1 1 40 68 Z" />
          <path d="M198 82 L201 90 L209 93 L201 96 L198 104 L195 96 L187 93 L195 90 Z" />
          <circle cx="52" cy="112" r="3" /><circle cx="187" cy="55" r="2.5" />
        </g>
      )}
      {!headOnly && outfit.aura === 'aura-fireflies' && (
        <g fill="#FDE047" className={animate ? 'kitty-float' : ''}><circle cx="39" cy="90" r="4" /><circle cx="54" cy="132" r="3" /><circle cx="201" cy="76" r="4" /><circle cx="188" cy="126" r="3.5" /><path d="M104 60 L106 66 L112 68 L106 70 L104 76 L102 70 L96 68 L102 66 Z" /></g>
      )}
      </g>
      )}
    </svg>
  );
};
