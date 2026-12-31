import React, { useId } from 'react';
import { EquippedOutfit } from '../../core/types';
import { CAT_CARD_BY_ID } from '../../content/catAlbum';
import { DRESS_ITEMS } from '../../content/fashionCatalog';

interface Props {
  outfit: EquippedOutfit;
  className?: string;
  showScene?: boolean;
  headOnly?: boolean;
  animate?: boolean;
}

const Star: React.FC<{ x: number; y: number; r?: number; color?: string }> = ({ x, y, r = 9, color = '#fff2b0' }) => (
  <path d={`M${x} ${y-r} Q${x+2} ${y-2} ${x+r} ${y} Q${x+2} ${y+2} ${x} ${y+r} Q${x-2} ${y+2} ${x-r} ${y} Q${x-2} ${y-2} ${x} ${y-r}`} fill={color} />
);

export const AnimatedKitty: React.FC<Props> = ({ outfit, className = 'w-full h-full', showScene = true, headOnly = false, animate = true }) => {
  const uid = useId().replace(/:/g, '');
  const cat = CAT_CARD_BY_ID[outfit.catId] ?? CAT_CARD_BY_ID['cat-royal-1'];
  const { fur, furShade, earInner, blush, pattern } = cat.visual;
  const ink = '#292035';
  const outline = '#4d315e';
  const garment = DRESS_ITEMS.find(item => item.id === (outfit.dress || outfit.top || outfit.bottom));
  const dressColor = garment?.color ?? (garment?.series === 'magic' ? '#9a76df' : garment?.series === 'royal' ? '#e66fa6' : '#7963ad');
  const sceneId = outfit.scene || 'scene-palace';
  const fullBox = '0 0 360 480';
  const viewBox = headOnly ? '56 38 248 230' : fullBox;
  const strokeProps = { stroke: outline, strokeWidth: 3, strokeLinejoin: 'round' as const };

  return (
    <svg data-contrast-backdrop="true" viewBox={viewBox} className={`${className} select-none`} fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Księżniczka-kotka w wybranym stroju">
      <defs>
        <linearGradient id={`${uid}-fur`} x1="100" y1="70" x2="260" y2="380" gradientUnits="userSpaceOnUse"><stop stopColor={fur} /><stop offset="1" stopColor={furShade} /></linearGradient>
        <linearGradient id={`${uid}-dress`} x1="120" y1="250" x2="250" y2="430" gradientUnits="userSpaceOnUse"><stop stopColor={dressColor} /><stop offset="1" stopColor={furShade === '#F472B6' ? '#8f4da4' : '#3f2a58'} /></linearGradient>
        <linearGradient id={`${uid}-gold`} x1="0" y1="0" x2="1" y2="1"><stop stopColor="#fff0ad" /><stop offset=".48" stopColor="#dca94d" /><stop offset="1" stopColor="#fff1bb" /></linearGradient>
        <linearGradient id={`${uid}-scene`} x1="180" y1="0" x2="180" y2="480" gradientUnits="userSpaceOnUse"><stop stopColor={sceneId === 'scene-cosmos' ? '#20213f' : sceneId === 'scene-ice' ? '#8bb2d0' : sceneId === 'scene-meadow' ? '#89a9a0' : '#47345b'} /><stop offset="1" stopColor={sceneId === 'scene-cosmos' ? '#563d70' : sceneId === 'scene-ice' ? '#e5c4db' : sceneId === 'scene-meadow' ? '#d5b9c9' : '#c284a9'} /></linearGradient>
        <radialGradient id={`${uid}-glow`} cx="0" cy="0" r="1" gradientTransform="matrix(0 240 -190 0 180 130)" gradientUnits="userSpaceOnUse"><stop stopColor="#f6c6e8" stopOpacity=".48" /><stop offset="1" stopColor="#f6c6e8" stopOpacity="0" /></radialGradient>
        <filter id={`${uid}-shadow`} x="-40%" y="-30%" width="180%" height="190%"><feGaussianBlur stdDeviation="8" /></filter>
      </defs>

      {!headOnly && showScene && <g>
        <rect width="360" height="480" fill={`url(#${uid}-scene)`} />
        <rect width="360" height="480" fill={`url(#${uid}-glow)`} />
        {sceneId === 'scene-palace' && <g opacity=".55" fill="#342640"><path d="M22 257V149h44v108h-9v-53H31v53zM12 149l32-52 32 52zM286 257V149h44v108h-9v-53h-26v53zM276 149l32-52 32 52z" /><path d="M64 258V199q0-42 45-42h142q45 0 45 42v59z" /><path d="M51 201h258v10H51z" opacity=".55" /></g>}
        {sceneId === 'scene-cosmos' && <g><circle cx="289" cy="94" r="27" fill="#f7d8f1" opacity=".8" /><ellipse cx="289" cy="94" rx="48" ry="13" stroke="#e9b5da" strokeWidth="3" transform="rotate(-19 289 94)" /><Star x={69} y={112} r={8} /><Star x={286} y={186} r={5} /><Star x={90} y={232} r={4} /></g>}
        {sceneId === 'scene-ice' && <g fill="#f4dff2" opacity=".45"><path d="m0 296 70-128 67 128z" /><path d="m206 290 80-156 74 156z" /></g>}
        {sceneId === 'scene-meadow' && <g fill="#c5a5bb" opacity=".75"><path d="M0 308q81-63 176 0t184-5v177H0z" /><circle cx="55" cy="296" r="9" fill="#f5cbde" /><circle cx="298" cy="304" r="9" fill="#efd29d" /></g>}
        {sceneId === 'scene-beach' && <g><path d="M0 310q100-26 180 0t180 0v170H0z" fill="#d5bbbd" /><path d="M0 330q87-26 180 0t180 0" stroke="#b6c8cf" strokeWidth="10" opacity=".7" /></g>}
        {sceneId === 'scene-clouds' && <g fill="#f7e1ef" opacity=".72"><path d="M0 333q46-52 88 0 51-76 99-2 42-49 90 1 43-62 83 1v147H0z" /></g>}
        <path d="M0 420q88-20 180 0t180 0v60H0z" fill="#2a2033" opacity=".38" />
        <path d="M155 420h50l22 60h-94z" fill="#e9afca" opacity=".37" />
        <ellipse cx="180" cy="423" rx="108" ry="20" fill="#1c1623" opacity=".28" filter={`url(#${uid}-shadow)`} />
      </g>}

      {/* Wings, tail and silhouette sit behind clothing. */}
      {!headOnly && outfit.wings && <g opacity=".88" {...strokeProps}>
        <path d="M123 256q-69-83-99-31-16 29 38 61 39 22 62 3z" fill={outfit.wings === 'wings-angel' ? '#fff7ed' : '#d8b8ec'} />
        <path d="M237 256q69-83 99-31 16 29-38 61-39 22-62 3z" fill={outfit.wings === 'wings-angel' ? '#fff7ed' : '#d8b8ec'} />
        <path d="M125 264q-49-33-71 7 28 31 70 17zM235 264q49-33 71 7-28 31-70 17z" fill="#e8b7d9" />
      </g>}
      {!headOnly && <path d="M248 350q64 18 70-27 4-25-19-33" {...strokeProps} stroke={`url(#${uid}-fur)`} strokeWidth="24" strokeLinecap="round" className={animate ? 'royal-kitty-tail' : ''} />}

      {/* Body, paws and shoes. */}
      {!headOnly && <g className={animate ? 'royal-kitty-breathe' : ''}>
        {/* A short neck bridge keeps the head connected to the shoulders. */}
        <path d="M146 220q34 24 68 0l11 66q-45 26-90 0z" fill={`url(#${uid}-fur)`} stroke={outline} strokeWidth="3" strokeLinejoin="round" />
        <path d="M132 274q48-23 96 0 31 28 34 87l-7 58H105l-7-58q3-59 34-87z" fill={`url(#${uid}-fur)`} {...strokeProps} />
        <path d="M125 374q-15 17-11 60 2 22 25 22 19 0 20-20v-54zM210 382v54q1 20 20 20 23 0 25-22 4-43-11-60z" fill={`url(#${uid}-fur)`} {...strokeProps} />
        <ellipse cx="137" cy="451" rx="24" ry="13" fill={outfit.shoes ? dressColor : '#f6e5ec'} stroke={outline} strokeWidth="3" />
        <ellipse cx="223" cy="451" rx="24" ry="13" fill={outfit.shoes ? dressColor : '#f6e5ec'} stroke={outline} strokeWidth="3" />
        {outfit.shoes && <g fill="none" stroke="#fff0f5" strokeWidth="2.3"><path d="M119 450q18 8 36 0M205 450q18 8 36 0" /></g>}

        {/* Dress / top / skirt. */}
        {outfit.dress ? <g>
          {outfit.dress.includes('mermaid') ? <><path d="M130 270q50 14 100 0l-7 91q-4 38-42 49-38-11-42-49z" fill={`url(#${uid}-dress)`} {...strokeProps} /><path d="M139 408q-11 19-30 23 27 16 72-3 45 19 72 3-19-4-30-23" fill={dressColor} {...strokeProps} /></> : <path d="M130 270q50 14 100 0l8 69q25 22 43 76-71 30-152 0 18-54 43-76z" fill={`url(#${uid}-dress)`} {...strokeProps} />}
          <path d="M136 276q44 17 88 0" stroke="#fff5f1" strokeWidth="4" opacity=".88" />
          <path d="M130 414q50 16 100 0" stroke="#fff1f6" strokeWidth="4" opacity=".85" />
          <path d="M180 292v35" stroke={`url(#${uid}-gold)`} strokeWidth="3" opacity=".9" />
          <path d="M180 313l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z" fill={`url(#${uid}-gold)`} />
        </g> : <g>
          {outfit.bottom && <path d="M113 345h134l24 58q-91 28-182 0z" fill={dressColor} {...strokeProps} />}
          {outfit.top && <path d="M132 274q48-19 96 0l12 69q-60 19-120 0z" fill={`url(#${uid}-dress)`} {...strokeProps} />}
          {outfit.top && <path d="M145 284q35 13 70 0" stroke="#fff4f6" strokeWidth="4" />}
        </g>}
        {outfit.neck && <g transform="translate(180 276)"><path d="M0 0q-20-19-30 0l30 11zM0 0q20-19 30 0L0 11z" fill={outfit.neck.includes('pearls') ? '#fff3d4' : '#f3a5cb'} stroke={outline} strokeWidth="2" /><circle cy="4" r="5" fill={`url(#${uid}-gold)`} /></g>}
        {/* Arms rest visibly above the outfit. */}
        <path d="M130 286q-23 12-30 39-5 20 8 28 11 7 19-4 5-7 1-17l16-25M230 286q23 12 30 39 5 20-8 28-11 7-19-4-5-7-1-17l-16-25" fill={`url(#${uid}-fur)`} {...strokeProps} />
        <ellipse cx="111" cy="350" rx="14" ry="12" fill={fur} stroke={outline} strokeWidth="2.5" />
        <ellipse cx="249" cy="350" rx="14" ry="12" fill={fur} stroke={outline} strokeWidth="2.5" />
        {outfit.handheld?.includes('wand') && <g transform="translate(273 340) rotate(18)"><path d="M0 0v60" stroke={`url(#${uid}-gold)`} strokeWidth="5" strokeLinecap="round" /><path d="m0-16 4 11 12 1-9 7 3 12-10-7-10 7 3-12-9-7 12-1z" fill="#ffe6a2" stroke="#fff2c4" strokeWidth="2" /></g>}
        {outfit.handheld && !outfit.handheld.includes('wand') && <g transform="translate(274 352)"><path d="M-16-3q0-17 16-17t16 17v24h-32z" fill="#d992b9" stroke={outline} strokeWidth="2.5" /><path d="M-9-10q0-12 9-12t9 12" stroke="#f8e4ed" strokeWidth="3" /></g>}
      </g>}

      {/* Ears and face. */}
      <g className={animate ? 'royal-kitty-head' : ''}>
        <path d="M89 133 72 53q-3-16 13-7l65 49zM271 133l17-80q3-16-13-7l-65 49z" fill={`url(#${uid}-fur)`} {...strokeProps} />
        <path d="m104 112-10-45 38 30zM256 112l10-45-38 30z" fill={earInner} opacity=".92" />
        <path d="M91 141q0-71 89-78 89 7 89 78 0 98-89 103-89-5-89-103z" fill={`url(#${uid}-fur)`} {...strokeProps} />
        {pattern === 'tabby' && <g stroke={furShade} strokeWidth="5" strokeLinecap="round"><path d="M165 79l-6 15M180 76v18M195 79l6 15" /></g>}
        {pattern === 'calico' && <g fill={furShade} opacity=".82"><path d="M105 115q12-30 42-24-8 32-37 37z" /><path d="M232 91q30 10 34 39-22 1-36-17z" /></g>}
        {pattern === 'galaxy' && <g><Star x={126} y={120} r={5} color="#fff0b0" /><Star x={232} y={130} r={4} color="#fff0b0" /></g>}
        <ellipse cx="132" cy="166" rx="16" ry="8" fill={blush} opacity=".55" /><ellipse cx="228" cy="166" rx="16" ry="8" fill={blush} opacity=".55" />
        {outfit.eyes === 'eyes-happy' ? <g stroke={ink} strokeWidth="5" strokeLinecap="round"><path d="M130 149q15-16 30 0M200 149q15-16 30 0" /></g> : outfit.eyes === 'eyes-heart' ? <g fill="#cc4f87"><path d="M145 157q-19-14-14-24 5-10 14-1 9-9 14 1 5 10-14 24zM215 157q-19-14-14-24 5-10 14-1 9-9 14 1 5 10-14 24z" /></g> : <g fill={ink}><ellipse cx="146" cy="147" rx="10" ry="15" /><ellipse cx="214" cy="147" rx="10" ry="15" /><ellipse cx="143" cy="141" rx="3" ry="4" fill="#fff" /><ellipse cx="211" cy="141" rx="3" ry="4" fill="#fff" /></g>}
        <path d="M172 163h16l-8 8z" fill="#bd638b" />
        <path d="M180 171q-7 11-16 4M180 171q7 11 16 4" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        <path d="M116 174l-32-5M117 181l-34 5M244 174l32-5M243 181l34 5" stroke={outline} strokeWidth="2" strokeLinecap="round" opacity=".7" />
        {outfit.glasses && <g fill="#fff" fillOpacity=".08" stroke={outfit.glasses.includes('star') ? '#262130' : `url(#${uid}-gold)`} strokeWidth="3"><circle cx="145" cy="148" r="21" /><circle cx="215" cy="148" r="21" /><path d="M166 148h28" /></g>}
        {outfit.head === 'head-crown' || outfit.head?.includes('crown') ? <g><path d="m129 84-6-43 30 25 27-43 27 43 30-25-6 43z" fill={`url(#${uid}-gold)`} stroke="#91652f" strokeWidth="3" strokeLinejoin="round" /><path d="M132 76h96" stroke="#fff1bd" strokeWidth="3" /><circle cx="180" cy="65" r="7" fill="#d95f9a" stroke="#fff0c7" strokeWidth="2" /></g>
          : outfit.head === 'head-tiara' ? <g><path d="M123 83q57-40 114 0" stroke={`url(#${uid}-gold)`} strokeWidth="6" /><path d="m165 69 15-27 15 27z" fill="#d9c4fa" stroke="#fff0c7" strokeWidth="3" /></g>
          : outfit.head && <g transform="translate(232 99) rotate(12)"><path d="M0 0q-24-19-31-2l31 14zM0 0Q24-19 31-2L0 14z" fill={dressColor} stroke="#fff1f5" strokeWidth="3" /><circle r="6" fill={`url(#${uid}-gold)`} /></g>}
      </g>

      {!headOnly && outfit.aura && <g opacity=".95"><Star x={45} y={191} r={10} color="#fff0bd" /><Star x={316} y={226} r={7} color="#f6cee5" /><Star x={292} y={119} r={5} color="#fff0bd" /></g>}
    </svg>
  );
};
