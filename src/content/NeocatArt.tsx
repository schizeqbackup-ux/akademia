import React, { useId } from 'react';
import { CatVisualSpec, ItemFinish } from '../core/types';
import { ITEM_FINISH_BY_ID } from './itemFinishes';

interface Props {
  visual?: CatVisualSpec;
  imageUrl?: string;
  isGoldRing?: boolean;
  finish?: ItemFinish;
  className?: string;
}

const DEFAULT_VISUAL: CatVisualSpec = {
  fur: '#FFE4F0',
  furShade: '#F9A8D4',
  earInner: '#FF5CA8',
  blush: '#FF85BD',
  bg: '#2B1B45',
  pattern: 'solid',
  eyes: 'sparkle',
  mouth: 'cat',
  accessory: 'crown',
  prop: 'sparkles',
};

export const NeocatArt: React.FC<Props> = ({ visual, imageUrl, isGoldRing = false, finish = 'none', className = 'w-24 h-24' }) => {
  const uid = useId().replace(/:/g, '');
  // Optional custom asset support (e.g. files dropped into public/assets/cats/)
  if (imageUrl) {
    return (
      <img
        src={imageUrl}
        alt=""
        className={`${className} object-contain drop-shadow-md select-none`}
        draggable={false}
      />
    );
  }

  const v = visual ?? DEFAULT_VISUAL;
  const finishColors = finish !== 'none' ? ITEM_FINISH_BY_ID[finish]?.effectColors : undefined;
  const catFur = finishColors ? `url(#${uid}-fur)` : v.fur;
  const catShade = finishColors ? `url(#${uid}-shade)` : v.furShade;
  const darkFur = v.fur === '#111827' || v.fur === '#241B35' || v.fur === '#1E1B4B' || v.fur === '#312E81' || v.fur === '#1F2937' || v.fur === '#0891B2' || v.fur === '#E11D48';
  const pinkFur = v.fur === '#FB7185' || v.fur === '#F472B6' || v.fur === '#F9A8D4' || v.fur === '#E879F9';
  const ink = darkFur ? '#FDF2F8' : '#1D132E';
  const outline = darkFur ? '#8B5CF6' : '#2E1065';

  return (
    <svg viewBox="0 0 120 120" className={`${className} select-none`} fill="none" aria-hidden="true">
      {finishColors && (
        <defs>
          <linearGradient id={`${uid}-fur`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={finishColors[0]} />
            <stop offset="52%" stopColor={finishColors[1]} />
            <stop offset="100%" stopColor={finishColors[2]} />
          </linearGradient>
          <linearGradient id={`${uid}-shade`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={finishColors[1]} />
            <stop offset="100%" stopColor={finishColors[0]} />
          </linearGradient>
        </defs>
      )}
      {/* Background medallion */}
      <circle cx="60" cy="62" r="48" fill={v.bg} />
      {isGoldRing && (
        <circle cx="60" cy="62" r="46" stroke="#FACC15" strokeWidth="3" strokeDasharray="6 4" opacity="0.85" />
      )}

      {/* Background prop: Rainbow */}
      {v.prop === 'rainbow' && (
        <g opacity="0.85">
          <path d="M22 68 A38 38 0 0 1 98 68" stroke="#FF5CA8" strokeWidth="5" strokeLinecap="round" />
          <path d="M27 68 A33 33 0 0 1 93 68" stroke="#FACC15" strokeWidth="5" strokeLinecap="round" />
          <path d="M32 68 A28 28 0 0 1 88 68" stroke="#34D399" strokeWidth="5" strokeLinecap="round" />
        </g>
      )}

      {/* Optional Lion Mane */}
      {v.mane && (
        <g fill={catShade} stroke={outline} strokeWidth="2.8" strokeLinejoin="round">
          <circle cx="60" cy="36" r="16" />
          <circle cx="38" cy="44" r="16" />
          <circle cx="82" cy="44" r="16" />
          <circle cx="26" cy="64" r="16" />
          <circle cx="94" cy="64" r="16" />
          <circle cx="32" cy="84" r="15" />
          <circle cx="88" cy="84" r="15" />
          <circle cx="48" cy="96" r="15" />
          <circle cx="72" cy="96" r="15" />
          <circle cx="60" cy="98" r="14" />
        </g>
      )}
      {v.tail === 'fluffy' && (
        <path d="M88 86 Q112 76 106 54 Q100 46 92 58 Q96 72 82 78 Z" fill={catFur} stroke={outline} strokeWidth="2.8" strokeLinejoin="round" />
      )}
      {v.tail === 'star' && (
        <g>
          <path d="M88 84 Q108 74 104 54" stroke="#FDE047" strokeWidth="5" strokeLinecap="round" fill="none" />
          <path d="M104 46 L106.5 52 L113 52.5 L108 56.5 L109.5 63 L104 59.5 L98.5 63 L100 56.5 L95 52.5 L101.5 52 Z" fill="#FDE047" stroke={outline} strokeWidth="1.5" />
        </g>
      )}
      {v.ears === 'folded' ? (
        <g>
          <path d="M26 56 Q16 42 28 34 Q40 30 48 40 Q36 46 32 58 Z" fill={catFur} stroke={outline} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M94 56 Q104 42 92 34 Q80 30 72 40 Q84 46 88 58 Z" fill={catFur} stroke={outline} strokeWidth="3.2" strokeLinejoin="round" />
        </g>
      ) : (
        <g>
          <path d="M27 57 Q20 26 28 22 Q37 20 50 36 Z" fill={catFur} stroke={outline} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M30 50 Q26 32 31 29 Q37 28 45 38 Z" fill={v.earInner} />
          <path d="M93 57 Q100 26 92 22 Q83 20 70 36 Z" fill={catFur} stroke={outline} strokeWidth="3.2" strokeLinejoin="round" />
          <path d="M90 50 Q94 32 89 29 Q83 28 75 38 Z" fill={v.earInner} />
        </g>
      )}
      {v.earTufts && (
        <g fill={catShade} stroke={outline} strokeWidth="2.2" strokeLinejoin="round">
          <path d="M25 26 L20 12 L33 21 Z" />
          <path d="M95 26 L100 12 L87 21 Z" />
        </g>
      )}
      {v.cheeks === 'fluffy' && (
        <g fill={catFur} stroke={outline} strokeWidth="2.8" strokeLinejoin="round">
          <path d="M24 68 L15 72 L22 78 L16 84 L28 84 Z" />
          <path d="M96 68 L105 72 L98 78 L104 84 L92 84 Z" />
        </g>
      )}

      {/* Plump Neocat Blob Head/Body */}
      <path
        d="M23 68 C23 44 40 34 60 34 C80 34 97 44 97 68 C97 89 82 99 60 99 C38 99 23 89 23 68 Z"
        fill={catFur}
        stroke={outline}
        strokeWidth="3.4"
      />

      {/* Fur Patterns */}
      {v.pattern === 'tabby' && (
        <g stroke={catShade} strokeWidth="3.5" strokeLinecap="round" opacity="0.85">
          <path d="M52 38 V47" />
          <path d="M60 37 V49" />
          <path d="M68 38 V47" />
          <path d="M27 65 H35" />
          <path d="M28 73 H34" />
          <path d="M85 65 H93" />
          <path d="M86 73 H92" />
        </g>
      )}
      {v.pattern === 'calico' && (
        <g opacity="0.85">
          <path d="M25 58 Q36 42 50 48 Q42 62 25 65 Z" fill="#FB923C" />
          <path d="M76 42 Q94 48 95 66 Q80 62 76 42 Z" fill="#3B2559" />
        </g>
      )}
      {v.pattern === 'tuxedo' && (
        <path d="M40 97 Q60 76 80 97 Q60 100 40 97 Z" fill="#FFFFFF" opacity="0.95" />
      )}
      {v.pattern === 'galaxy' && (
        <g fill="#FDE047" opacity="0.9">
          <circle cx="38" cy="48" r="2" />
          <circle cx="80" cy="50" r="2.2" />
          <circle cx="60" cy="43" r="1.8" />
          <circle cx="34" cy="82" r="1.6" />
          <circle cx="84" cy="80" r="2" />
        </g>
      )}
      {v.pattern === 'heart' && (
        <path
          d="M60 51 C60 51 53 46 53 42 C53 39.5 55 38 57.2 38 C58.6 38 59.6 38.8 60 39.8 C60.4 38.8 61.4 38 62.8 38 C65 38 67 39.5 67 42 C67 46 60 51 60 51 Z"
          fill={catShade}
        />
      )}
      {v.pattern === 'siamese' && (
        <ellipse cx="60" cy="69" rx="22" ry="15" fill={catShade} opacity="0.55" />
      )}
      {v.pattern === 'panda' && (
        <g fill={catShade} opacity="0.88">
          <ellipse cx="45" cy="64" rx="11" ry="9" transform="rotate(-14 45 64)" />
          <ellipse cx="75" cy="64" rx="11" ry="9" transform="rotate(14 75 64)" />
        </g>
      )}
      {v.pattern === 'tiger' && (
        <g stroke={catShade} strokeWidth="3.8" strokeLinecap="round">
          <path d="M51 36 V48 M60 35 V51 M69 36 V48" />
          <path d="M24 60 L37 63 M24 70 L36 72 M27 80 L37 80" />
          <path d="M96 60 L83 63 M96 70 L84 72 M93 80 L83 80" />
          <ellipse cx="60" cy="84" rx="16" ry="10" fill="#FFFFFF" stroke="none" opacity="0.92" />
        </g>
      )}
      {v.pattern === 'cheetah' && (
        <g fill={catShade}>
          <circle cx="38" cy="48" r="3.2" />
          <circle cx="48" cy="43" r="2.8" />
          <circle cx="72" cy="43" r="2.8" />
          <circle cx="82" cy="48" r="3.2" />
          <circle cx="32" cy="60" r="2.8" />
          <circle cx="88" cy="60" r="2.8" />
          <circle cx="35" cy="83" r="3" />
          <circle cx="85" cy="83" r="3" />
          <path d="M47 71 Q46 77 49 82" stroke={catShade} strokeWidth="2.4" strokeLinecap="round" fill="none" />
          <path d="M73 71 Q74 77 71 82" stroke={catShade} strokeWidth="2.4" strokeLinecap="round" fill="none" />
        </g>
      )}
      {v.pattern === 'spots' && (
        <g fill={catShade} opacity="0.75">
          <circle cx="37" cy="52" r="5" />
          <circle cx="82" cy="55" r="6" />
          <circle cx="35" cy="82" r="4" />
        </g>
      )}

      {/* Blushes */}
      <ellipse cx="37" cy="73" rx="6.5" ry="3.8" fill={v.blush} opacity="0.7" />
      <ellipse cx="83" cy="73" rx="6.5" ry="3.8" fill={v.blush} opacity="0.7" />

      {/* Eyes */}
      {v.eyes === 'happy' && (
        <g stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none">
          <path d="M40 65 Q46 58 52 65" />
          <path d="M68 65 Q74 58 80 65" />
        </g>
      )}
      {v.eyes === 'sparkle' && (
        <g>
          <circle cx="46" cy="64" r="6" fill={ink} />
          <circle cx="44" cy="61.8" r="2.2" fill="#FFFFFF" />
          <circle cx="48.2" cy="66.2" r="1.1" fill="#FFFFFF" />
          <circle cx="74" cy="64" r="6" fill={ink} />
          <circle cx="72" cy="61.8" r="2.2" fill="#FFFFFF" />
          <circle cx="76.2" cy="66.2" r="1.1" fill="#FFFFFF" />
        </g>
      )}
      {v.eyes === 'wide' && (
        <g>
          <circle cx="46" cy="64" r="7.5" fill={ink} />
          <circle cx="43.5" cy="61" r="2.8" fill="#FFFFFF" />
          <circle cx="74" cy="64" r="7.5" fill={ink} />
          <circle cx="71.5" cy="61" r="2.8" fill="#FFFFFF" />
        </g>
      )}
      {v.eyes === 'sleepy' && (
        <g stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M40 64 Q46 69 52 64" />
          <path d="M68 64 Q74 69 80 64" />
        </g>
      )}
      {v.eyes === 'wink' && (
        <g>
          <circle cx="46" cy="64" r="5.8" fill={ink} />
          <circle cx="44" cy="61.8" r="2.1" fill="#FFFFFF" />
          <path d="M68 64 Q74 58 80 64" stroke={ink} strokeWidth="3.2" strokeLinecap="round" fill="none" />
        </g>
      )}
      {v.eyes === 'heart' && (
        <g fill="#E11D48" stroke={outline} strokeWidth="1.8" strokeLinejoin="round">
          <path d="M46 70 C46 70 39 65 39 61 C39 58.5 41 57 43 57 C44.5 57 45.5 58 46 59 C46.5 58 47.5 57 49 57 C51 57 53 58.5 53 61 C53 65 46 70 46 70 Z" />
          <path d="M74 70 C74 70 67 65 67 61 C67 58.5 69 57 71 57 C72.5 57 73.5 58 74 59 C74.5 58 75.5 57 77 57 C79 57 81 58.5 81 61 C81 65 74 70 74 70 Z" />
        </g>
      )}
      {v.eyes === 'star' && (
        <g fill="#FACC15" stroke={outline} strokeWidth="2" strokeLinejoin="round">
          <path d="M46 56 L48 61.5 L54 62 L49.5 65.5 L51 71 L46 67.8 L41 71 L42.5 65.5 L38 62 L44 61.5 Z" />
          <path d="M74 56 L76 61.5 L82 62 L77.5 65.5 L79 71 L74 67.8 L69 71 L70.5 65.5 L66 62 L72 61.5 Z" />
        </g>
      )}
      {v.eyes === 'smug' && (
        <g>
          <path d="M39 61 H53" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <circle cx="46" cy="65" r="4.5" fill={ink} />
          <path d="M67 61 H81" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <circle cx="74" cy="65" r="4.5" fill={ink} />
        </g>
      )}
      {v.eyes === 'cool' && (
        <g>
          <rect x="33" y="56" width="23" height="15" rx="5" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
          <rect x="64" y="56" width="23" height="15" rx="5" fill="#0F172A" stroke="#FACC15" strokeWidth="2.5" />
          <line x1="56" y1="62" x2="64" y2="62" stroke="#FACC15" strokeWidth="2.5" />
          <path d="M38 60 L44 60 L39 67 Z" fill="#FFFFFF" opacity="0.35" />
          <path d="M69 60 L75 60 L70 67 Z" fill="#FFFFFF" opacity="0.35" />
        </g>
      )}
      {v.eyes === 'glasses' && (
        <g>
          <circle cx="46" cy="64" r="4.8" fill={ink} />
          <circle cx="44.5" cy="62.2" r="1.6" fill="#FFFFFF" />
          <circle cx="74" cy="64" r="4.8" fill={ink} />
          <circle cx="72.5" cy="62.2" r="1.6" fill="#FFFFFF" />
          <circle cx="46" cy="64" r="9.5" stroke="#FACC15" strokeWidth="2.8" fill="#FFFFFF" fillOpacity="0.12" />
          <circle cx="74" cy="64" r="9.5" stroke="#FACC15" strokeWidth="2.8" fill="#FFFFFF" fillOpacity="0.12" />
          <path d="M55.5 64 H64.5" stroke="#FACC15" strokeWidth="2.8" />
        </g>
      )}

      {/* Nose */}
      <path d="M56.5 70.5 L63.5 70.5 L60 75.5 Z" fill={pinkFur ? "#9F1239" : "#FF5CA8"} stroke={outline} strokeWidth="1.4" strokeLinejoin="round" />

      {/* Mouth */}
      {v.mouth === 'cat' && (
        <path d="M52 78 Q56 83 60 78 Q64 83 68 78" stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
      {v.mouth === 'smile' && (
        <path d="M53 79 Q60 85 67 79" stroke={ink} strokeWidth="2.6" strokeLinecap="round" fill="none" />
      )}
      {v.mouth === 'blep' && (
        <g>
          <path d="M52 77 Q56 82 60 77 Q64 82 68 77" stroke={ink} strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <path d="M56.5 80 Q60 90 63.5 80 Z" fill="#FF5CA8" stroke={outline} strokeWidth="1.5" />
        </g>
      )}
      {v.mouth === 'open' && (
        <path d="M53 77 Q60 89 67 77 Z" fill="#FF5CA8" stroke={ink} strokeWidth="2" />
      )}
      {v.mouth === 'o' && (
        <circle cx="60" cy="81" r="3.5" fill="#FF5CA8" stroke={ink} strokeWidth="2" />
      )}

      {/* Whiskers */}
      <g stroke={outline} strokeWidth="1.8" strokeLinecap="round" opacity="0.55">
        <path d="M22 68 L13 66" />
        <path d="M22 74 L13 76" />
        <path d="M98 68 L107 66" />
        <path d="M98 74 L107 76" />
      </g>

      {/* Accessories (Headgear) */}
      {v.accessory === 'crown' && (
        <g>
          <path d="M41 37 L38 19 L50 28 L60 13 L70 28 L82 19 L79 37 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="60" cy="27" r="3.2" fill="#FF5CA8" />
        </g>
      )}
      {v.accessory === 'tiara' && (
        <g>
          <path d="M42 36 Q60 22 78 36" stroke="#F472B6" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M52 31 L60 18 L68 31 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="60" cy="27" r="2.6" fill="#FF5CA8" />
        </g>
      )}
      {v.accessory === 'bow' && (
        <g transform="translate(76 28) rotate(16)">
          <path d="M0 0 L-12 -8 L-10 8 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M0 0 L12 -8 L10 8 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="4" fill="#FACC15" />
        </g>
      )}
      {v.accessory === 'flower' && (
        <g transform="translate(80 34)">
          <circle cx="0" cy="-7" r="5" fill="#FF5CA8" />
          <circle cx="7" cy="-2" r="5" fill="#F472B6" />
          <circle cx="4" cy="6" r="5" fill="#FF5CA8" />
          <circle cx="-4" cy="6" r="5" fill="#F472B6" />
          <circle cx="-7" cy="-2" r="5" fill="#FF5CA8" />
          <circle cx="0" cy="0" r="4.5" fill="#FACC15" />
        </g>
      )}
      {v.accessory === 'witch-hat' && (
        <g>
          <ellipse cx="60" cy="36" rx="28" ry="6" fill="#4C1D95" stroke="#A78BFA" strokeWidth="2" />
          <path d="M40 35 L58 8 L78 35 Z" fill="#5B21B6" stroke="#A78BFA" strokeWidth="2" strokeLinejoin="round" />
          <path d="M44 29 H74" stroke="#FACC15" strokeWidth="4" />
        </g>
      )}
      {v.accessory === 'halo' && (
        <ellipse cx="60" cy="18" rx="22" ry="6" stroke="#FACC15" strokeWidth="4" fill="none" />
      )}
      {v.accessory === 'party-hat' && (
        <g>
          <path d="M46 35 L60 9 L74 35 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2" strokeLinejoin="round" />
          <path d="M51 26 L69 26" stroke="#FACC15" strokeWidth="3.5" />
          <circle cx="60" cy="9" r="4.5" fill="#34D399" />
        </g>
      )}
      {v.accessory === 'headphones' && (
        <g>
          <path d="M22 64 C22 26 98 26 98 64" stroke="#8B5CF6" strokeWidth="6" fill="none" strokeLinecap="round" />
          <rect x="14" y="54" width="12" height="22" rx="6" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2" />
          <rect x="94" y="54" width="12" height="22" rx="6" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2" />
        </g>
      )}
      {v.accessory === 'sleep-cap' && (
        <g>
          <path d="M36 37 Q58 12 92 26 Q86 38 78 38 Z" fill="#8B5CF6" stroke="#DDD6FE" strokeWidth="2" />
          <circle cx="94" cy="27" r="5.5" fill="#FFFFFF" />
        </g>
      )}
      {v.accessory === 'unicorn' && (
        <g>
          <path d="M54 35 L60 10 L66 35 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="1.8" strokeLinejoin="round" />
          <path d="M56 27 H64 M57.5 20 H62.5" stroke="#FF5CA8" strokeWidth="2" />
        </g>
      )}
      {v.accessory === 'berry' && (
        <g transform="translate(60 27)">
          <path d="M0 10 C-9 6 -10 -4 0 -6 C10 -4 9 6 0 10 Z" fill="#EF4444" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M-5 -5 L0 -9 L5 -5" stroke="#22C55E" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {v.accessory === 'chef-hat' && (
        <g>
          <rect x="43" y="27" width="34" height="10" rx="3" fill="#FFFFFF" stroke="#CBD5E1" strokeWidth="2" />
          <circle cx="48" cy="22" r="9" fill="#FFFFFF" />
          <circle cx="60" cy="18" r="11" fill="#FFFFFF" />
          <circle cx="72" cy="22" r="9" fill="#FFFFFF" />
        </g>
      )}
      {v.accessory === 'laurel' && (
        <g stroke="#FACC15" strokeWidth="3" fill="none" strokeLinecap="round">
          <path d="M36 34 Q46 22 58 26" />
          <path d="M84 34 Q74 22 62 26" />
          <circle cx="60" cy="24" r="4" fill="#FACC15" />
        </g>
      )}

      {v.accessory === 'pirate' && (
        <g>
          <path d="M26 52 Q60 28 94 52 L90 36 Q60 20 30 36 Z" fill="#DC2626" stroke={outline} strokeWidth="2.2" strokeLinejoin="round" />
          <circle cx="60" cy="36" r="4" fill="#FFFFFF" />
          <line x1="25" y1="56" x2="95" y2="66" stroke="#111827" strokeWidth="3" />
          <ellipse cx="46" cy="63" rx="9" ry="7.5" fill="#111827" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      )}
      {v.accessory === 'astro' && (
        <g>
          <line x1="60" y1="34" x2="60" y2="16" stroke="#94A3B8" strokeWidth="3" strokeLinecap="round" />
          <circle cx="60" cy="14" r="5" fill="#38BDF8" stroke={outline} strokeWidth="2" />
          <rect x="36" y="42" width="48" height="14" rx="7" fill="#38BDF8" fillOpacity="0.85" stroke={outline} strokeWidth="2.4" />
          <line x1="44" y1="47" x2="56" y2="47" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" />
        </g>
      )}
      {v.accessory === 'dino' && (
        <g fill="#FACC15" stroke={outline} strokeWidth="2.2" strokeLinejoin="round">
          <polygon points="44,37 49,21 56,35" />
          <polygon points="55,34 60,15 65,34" fill="#FB923C" />
          <polygon points="64,35 71,21 76,37" />
        </g>
      )}

      {/* Props (floating corner charms) */}
      {v.prop === 'sparkles' && (
        <g fill="#FACC15">
          <path d="M22 24 L24 29 L29 31 L24 33 L22 38 L20 33 L15 31 L20 29 Z" />
          <path d="M99 84 L100.5 88 L104.5 89.5 L100.5 91 L99 95 L97.5 91 L93.5 89.5 L97.5 88 Z" />
        </g>
      )}
      {v.prop === 'hearts' && (
        <g fill="#FF5CA8">
          <path d="M22 35 C22 35 16 30.5 16 27 C16 25 17.5 23.5 19.3 23.5 C20.5 23.5 21.5 24.2 22 25.1 C22.5 24.2 23.5 23.5 24.7 23.5 C26.5 23.5 28 25 28 27 C28 30.5 22 35 22 35 Z" />
          <path d="M98 92 C98 92 93 88.5 93 85.5 C93 83.8 94.3 82.5 95.8 82.5 C96.8 82.5 97.6 83.1 98 83.9 C98.4 83.1 99.2 82.5 100.2 82.5 C101.7 82.5 103 83.8 103 85.5 C103 88.5 98 92 98 92 Z" />
        </g>
      )}
      {v.prop === 'zzz' && (
        <g fill="#C4B5FD" fontFamily="Baloo 2, sans-serif" fontWeight="800">
          <text x="86" y="34" fontSize="14">z</text>
          <text x="95" y="24" fontSize="17">Z</text>
        </g>
      )}
      {v.prop === 'cupcake' && (
        <g transform="translate(88 82)">
          <path d="M-8 6 L8 6 L6 16 L-6 16 Z" fill="#F472B6" />
          <circle cx="0" cy="3" r="8" fill="#FFF5F7" />
          <circle cx="0" cy="-4" r="3" fill="#EF4444" />
        </g>
      )}
      {v.prop === 'donut' && (
        <g transform="translate(92 86)">
          <circle cx="0" cy="0" r="11" fill="#FDBA74" stroke="#7C2D12" strokeWidth="1.5" />
          <circle cx="0" cy="0" r="9" stroke="#FF5CA8" strokeWidth="4" fill="none" />
          <circle cx="0" cy="0" r="3.8" fill={v.bg} />
        </g>
      )}
      {v.prop === 'icecream' && (
        <g transform="translate(94 82)">
          <path d="M-6 4 L6 4 L0 18 Z" fill="#F59E0B" />
          <circle cx="0" cy="0" r="7" fill="#F9A8D4" />
        </g>
      )}
      {v.prop === 'wand' && (
        <g transform="translate(94 82) rotate(-25)">
          <rect x="-1.5" y="0" width="3" height="18" rx="1.5" fill="#FDE047" />
          <path d="M0 -9 L2.5 -2.5 L9 -2 L4 2 L5.5 8 L0 4.5 L-5.5 8 L-4 2 L-9 -2 L-2.5 -2.5 Z" fill="#FACC15" />
        </g>
      )}
      {v.prop === 'moon' && (
        <path d="M24 22 A11 11 0 1 0 36 34 A8.5 8.5 0 1 1 24 22 Z" fill="#FDE047" />
      )}
      {v.prop === 'yarn' && (
        <g transform="translate(92 88)">
          <circle cx="0" cy="0" r="10" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M-7 -3 Q0 3 7 -3 M-6 4 Q0 -2 6 4" stroke="#FCE7F3" strokeWidth="1.6" fill="none" />
        </g>
      )}
      {v.prop === 'teacup' && (
        <g transform="translate(90 86)">
          <path d="M-9 -4 H9 V4 A9 9 0 0 1 -9 4 Z" fill="#DDD6FE" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M9 -2 H13 A3 3 0 0 1 13 4 H9" stroke="#DDD6FE" strokeWidth="2.5" fill="none" />
        </g>
      )}
      {v.prop === 'music' && (
        <g fill="#34D399" fontFamily="Baloo 2, sans-serif" fontWeight="800" fontSize="18">
          <text x="14" y="34">♪</text>
          <text x="92" y="32">♫</text>
        </g>
      )}
      {v.prop === 'confetti' && (
        <g>
          <circle cx="20" cy="30" r="3" fill="#FF5CA8" />
          <circle cx="98" cy="32" r="3" fill="#FACC15" />
          <circle cx="22" cy="88" r="3" fill="#34D399" />
          <circle cx="98" cy="86" r="3" fill="#38BDF8" />
        </g>
      )}
      {v.prop === 'trophy' && (
        <g transform="translate(92 84)">
          <path d="M-8 -8 H8 V0 A8 8 0 0 1 -8 0 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
          <rect x="-2" y="8" width="4" height="5" fill="#FACC15" />
          <rect x="-6" y="13" width="12" height="3" rx="1.5" fill="#CA8A04" />
        </g>
      )}
      {v.prop === 'star-badge' && (
        <path
          d="M94 74 L97 81 L104 82 L99 87 L100 94 L94 90.5 L88 94 L89 87 L84 82 L91 81 Z"
          fill="#FACC15"
          stroke="#FFFFFF"
          strokeWidth="1.5"
        />
      )}
      {v.prop === 'book' && (
        <g transform="translate(92 86)">
          <rect x="-10" y="-7" width="20" height="14" rx="3" fill="#8B5CF6" stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M0 -7 V7" stroke="#FFFFFF" strokeWidth="1.5" />
        </g>
      )}
      {v.neck === 'bowtie' && (
        <g transform="translate(60 96)">
          <path d="M0 0 L-13 -7 L-11 7 Z" fill="#FF5CA8" stroke={outline} strokeWidth="2" strokeLinejoin="round" />
          <path d="M0 0 L13 -7 L11 7 Z" fill="#FF5CA8" stroke={outline} strokeWidth="2" strokeLinejoin="round" />
          <circle cx="0" cy="0" r="4" fill="#FACC15" stroke={outline} strokeWidth="1.8" />
        </g>
      )}
      {v.neck === 'scarf' && (
        <g>
          <rect x="36" y="90" width="48" height="10" rx="5" fill="#EF4444" stroke={outline} strokeWidth="2" />
          <path d="M70 96 L80 109 L68 110 L62 98 Z" fill="#DC2626" stroke={outline} strokeWidth="1.8" strokeLinejoin="round" />
        </g>
      )}
      {v.neck === 'bandana' && (
        <path d="M38 92 L82 92 L60 110 Z" fill="#F43F5E" stroke={outline} strokeWidth="2.2" strokeLinejoin="round" />
      )}
    </svg>
  );
};

