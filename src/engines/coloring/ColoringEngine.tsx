import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Eraser,
  Palette,
  Printer,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { Locale } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  completedIds: string[];
  onFinishPage: (pageId: string) => void;
  onExit: () => void;
}

type PageId = 'kitty' | 'castle' | 'butterfly' | 'cake' | 'rocket' | 'flower';

interface PageMeta {
  id: PageId;
  emoji: string;
  title: Record<Locale, string>;
}

const PAGES: PageMeta[] = [
  { id: 'kitty', emoji: '🐱', title: { pl: 'Kotek', en: 'Kitty', nl: 'Poesje' } },
  { id: 'castle', emoji: '🏰', title: { pl: 'Zamek', en: 'Castle', nl: 'Kasteel' } },
  { id: 'butterfly', emoji: '🦋', title: { pl: 'Motyl', en: 'Butterfly', nl: 'Vlinder' } },
  { id: 'cake', emoji: '🎂', title: { pl: 'Tort', en: 'Cake', nl: 'Taart' } },
  { id: 'rocket', emoji: '🚀', title: { pl: 'Rakieta', en: 'Rocket', nl: 'Raket' } },
  { id: 'flower', emoji: '🌸', title: { pl: 'Kwiat', en: 'Flower', nl: 'Bloem' } },
];

const PALETTE = [
  '#FF5CA8', // Candy Pink
  '#F43F5E', // Rose Red
  '#FB923C', // Orange
  '#FACC15', // Gold Yellow
  '#4ADE80', // Mint Green
  '#2DD4BF', // Teal
  '#38BDF8', // Sky Blue
  '#8B5CF6', // Purple
  '#C084FC', // Lavender
  '#FDBA74', // Peach
  '#92400E', // Cocoa Brown
  '#FFF5F7', // Cream White
];

const DEFAULT_FILL = '#FFFFFF';

export const ColoringEngine: React.FC<Props> = ({
  locale,
  completedIds,
  onFinishPage,
  onExit,
}) => {
  const t = UI_TEXT[locale];
  const [pageId, setPageId] = useState<PageId>('kitty');
  const [selectedColor, setSelectedColor] = useState<string>(PALETTE[0]);
  const [fillsByPage, setFillsByPage] = useState<Record<string, Record<string, string>>>({});
  const [justSaved, setJustSaved] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  const currentFills = fillsByPage[pageId] ?? {};
  const coloredCount = Object.values(currentFills).filter((c) => c && c !== DEFAULT_FILL).length;

  const paintRegion = (regionId: string) => {
    sfx.pop();
    setJustSaved(false);
    setFillsByPage((prev) => ({
      ...prev,
      [pageId]: {
        ...(prev[pageId] ?? {}),
        [regionId]: selectedColor,
      },
    }));
  };

  const getFill = (regionId: string) => currentFills[regionId] ?? DEFAULT_FILL;

  const handleClear = () => {
    sfx.back();
    setJustSaved(false);
    setFillsByPage((prev) => ({ ...prev, [pageId]: {} }));
  };

  const handleDone = () => {
    if (justSaved || coloredCount < 4) return;
    sfx.fanfare();
    setJustSaved(true);
    onFinishPage(pageId);
  };

  const stroke = '#1E1033';

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Top Bar */}
      <div className="no-print flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <h1 className="text-lg md:text-xl font-bold text-white flex items-center gap-1.5">
          <Palette className="w-5 h-5 text-candy-pink" />
          {t.soonColoring}
        </h1>

        <div className="flex items-center gap-1.5">
          <GameButton
            variant="dark"
            onClick={handleClear}
            title={t.coloringClear}
            className="px-2.5 py-2"
          >
            <RotateCcw className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton
            variant="dark"
            onClick={() => {
              sfx.pop();
              window.print();
            }}
            title={t.printVersion}
            className="px-2.5 py-2"
          >
            <Printer className="w-4 h-4 text-purple-200" />
          </GameButton>
        </div>
      </div>

      {/* Template Selector Strip */}
      <div className="no-print flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-1 shrink-0">
        {PAGES.map((p) => {
          const active = pageId === p.id;
          const done = completedIds.includes(p.id);
          return (
            <button
              key={p.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setPageId(p.id);
                setJustSaved(false);
              }}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap border-2 flex items-center gap-1.5 transition-all shrink-0 ${
                active
                  ? 'bg-candy-pink text-white border-pink-200 shadow'
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <span>{p.emoji}</span>
              <span>{p.title[locale]}</span>
              {done && <span className="text-candy-mint">✓</span>}
            </button>
          );
        })}
      </div>

      {/* Main Responsive Layout: Canvas Left, Palette Right on PC */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Coloring Canvas */}
        <div className="md:col-span-7 flex-1 flex items-center justify-center min-h-0 my-1">
          <div className="bg-white rounded-[2rem] p-3 md:p-4 shadow-2xl border-4 border-candy-purple/50 w-full max-w-[340px] md:max-w-[420px] aspect-square flex items-center justify-center">
            <svg
              viewBox="0 0 240 240"
              className="w-full h-full cursor-pointer select-none"
              xmlns="http://www.w3.org/2000/svg"
            >
              {/* Background Sky */}
              <rect
                x="4"
                y="4"
                width="232"
                height="232"
                rx="28"
                fill={getFill('bg')}
                stroke={stroke}
                strokeWidth="3"
                onClick={() => paintRegion('bg')}
              />

              {pageId === 'kitty' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round" strokeLinecap="round">
                  {/* Left & Right Ears */}
                  <path d="M56 105 L44 44 L96 72 Z" fill={getFill('ear-l')} onClick={() => paintRegion('ear-l')} />
                  <path d="M60 95 L53 58 L84 74 Z" fill={getFill('ear-in-l')} onClick={() => paintRegion('ear-in-l')} />
                  <path d="M184 105 L196 44 L144 72 Z" fill={getFill('ear-r')} onClick={() => paintRegion('ear-r')} />
                  <path d="M180 95 L187 58 L156 74 Z" fill={getFill('ear-in-r')} onClick={() => paintRegion('ear-in-r')} />
                  {/* Crown */}
                  <path d="M84 72 L76 34 L102 52 L120 22 L138 52 L164 34 L156 72 Z" fill={getFill('crown')} onClick={() => paintRegion('crown')} />
                  <circle cx="120" cy="52" r="7" fill={getFill('gem')} onClick={() => paintRegion('gem')} />
                  {/* Head */}
                  <ellipse cx="120" cy="128" rx="68" ry="56" fill={getFill('head')} onClick={() => paintRegion('head')} />
                  {/* Bow / Collar */}
                  <path d="M74 182 Q120 202 166 182 L176 218 Q120 230 64 218 Z" fill={getFill('dress')} onClick={() => paintRegion('dress')} />
                  <circle cx="120" cy="194" r="10" fill={getFill('collar-gem')} onClick={() => paintRegion('collar-gem')} />
                  {/* Cheeks */}
                  <ellipse cx="76" cy="142" rx="13" ry="8" fill={getFill('cheek-l')} onClick={() => paintRegion('cheek-l')} />
                  <ellipse cx="164" cy="142" rx="13" ry="8" fill={getFill('cheek-r')} onClick={() => paintRegion('cheek-r')} />
                  {/* Eyes & Nose */}
                  <circle cx="94" cy="124" r="9" fill={stroke} />
                  <circle cx="91" cy="121" r="3" fill="#FFF" stroke="none" />
                  <circle cx="146" cy="124" r="9" fill={stroke} />
                  <circle cx="143" cy="121" r="3" fill="#FFF" stroke="none" />
                  <path d="M112 138 L128 138 L120 148 Z" fill={getFill('nose')} onClick={() => paintRegion('nose')} />
                  <path d="M106 154 Q113 162 120 154 Q127 162 134 154" fill="none" />
                </g>
              )}

              {pageId === 'castle' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round">
                  {/* Ground Hill */}
                  <path d="M4 196 Q120 172 236 196 V236 H4 Z" fill={getFill('hill')} onClick={() => paintRegion('hill')} />
                  {/* Sun */}
                  <circle cx="48" cy="48" r="20" fill={getFill('sun')} onClick={() => paintRegion('sun')} />
                  {/* Left & Right Towers */}
                  <rect x="42" y="102" width="38" height="94" fill={getFill('tower-l')} onClick={() => paintRegion('tower-l')} />
                  <rect x="160" y="102" width="38" height="94" fill={getFill('tower-r')} onClick={() => paintRegion('tower-r')} />
                  {/* Center Wall & Main Tower */}
                  <rect x="80" y="116" width="80" height="80" fill={getFill('wall')} onClick={() => paintRegion('wall')} />
                  <rect x="96" y="72" width="48" height="44" fill={getFill('tower-c')} onClick={() => paintRegion('tower-c')} />
                  {/* Roofs */}
                  <path d="M36 102 L61 56 L86 102 Z" fill={getFill('roof-l')} onClick={() => paintRegion('roof-l')} />
                  <path d="M154 102 L179 56 L204 102 Z" fill={getFill('roof-r')} onClick={() => paintRegion('roof-r')} />
                  <path d="M90 72 L120 28 L150 72 Z" fill={getFill('roof-c')} onClick={() => paintRegion('roof-c')} />
                  {/* Gate */}
                  <path d="M102 196 V154 A18 18 0 0 1 138 154 V196 Z" fill={getFill('gate')} onClick={() => paintRegion('gate')} />
                  {/* Windows */}
                  <circle cx="120" cy="94" r="10" fill={getFill('win-c')} onClick={() => paintRegion('win-c')} />
                  <rect x="54" y="122" width="14" height="22" rx="7" fill={getFill('win-l')} onClick={() => paintRegion('win-l')} />
                  <rect x="172" y="122" width="14" height="22" rx="7" fill={getFill('win-r')} onClick={() => paintRegion('win-r')} />
                </g>
              )}

              {pageId === 'butterfly' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round">
                  {/* Upper Wings */}
                  <path d="M120 112 C84 44 20 50 30 108 C36 134 80 132 120 124 Z" fill={getFill('wing-ul')} onClick={() => paintRegion('wing-ul')} />
                  <path d="M120 112 C156 44 220 50 210 108 C204 134 160 132 120 124 Z" fill={getFill('wing-ur')} onClick={() => paintRegion('wing-ur')} />
                  {/* Lower Wings */}
                  <path d="M120 128 C78 134 40 162 56 196 C72 218 106 192 120 156 Z" fill={getFill('wing-ll')} onClick={() => paintRegion('wing-ll')} />
                  <path d="M120 128 C162 134 200 162 184 196 C168 218 134 192 120 156 Z" fill={getFill('wing-lr')} onClick={() => paintRegion('wing-lr')} />
                  {/* Wing Dots */}
                  <circle cx="68" cy="96" r="14" fill={getFill('dot-ul')} onClick={() => paintRegion('dot-ul')} />
                  <circle cx="172" cy="96" r="14" fill={getFill('dot-ur')} onClick={() => paintRegion('dot-ur')} />
                  <circle cx="80" cy="172" r="11" fill={getFill('dot-ll')} onClick={() => paintRegion('dot-ll')} />
                  <circle cx="160" cy="172" r="11" fill={getFill('dot-lr')} onClick={() => paintRegion('dot-lr')} />
                  {/* Body & Head */}
                  <ellipse cx="120" cy="138" rx="14" ry="44" fill={getFill('body')} onClick={() => paintRegion('body')} />
                  <circle cx="120" cy="82" r="18" fill={getFill('bhead')} onClick={() => paintRegion('bhead')} />
                  <path d="M112 66 Q102 44 92 46" fill="none" strokeLinecap="round" />
                  <path d="M128 66 Q138 44 148 46" fill="none" strokeLinecap="round" />
                  <circle cx="114" cy="80" r="2.8" fill={stroke} />
                  <circle cx="126" cy="80" r="2.8" fill={stroke} />
                </g>
              )}

              {pageId === 'cake' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round">
                  {/* Plate */}
                  <ellipse cx="120" cy="204" rx="88" ry="16" fill={getFill('plate')} onClick={() => paintRegion('plate')} />
                  {/* Bottom Layer */}
                  <rect x="48" y="138" width="144" height="62" rx="14" fill={getFill('layer1')} onClick={() => paintRegion('layer1')} />
                  {/* Top Layer */}
                  <rect x="70" y="88" width="100" height="52" rx="12" fill={getFill('layer2')} onClick={() => paintRegion('layer2')} />
                  {/* Frosting Drip */}
                  <path d="M70 100 Q84 118 98 100 Q112 118 126 100 Q140 118 154 100 Q162 112 170 100 V88 H70 Z" fill={getFill('frosting')} onClick={() => paintRegion('frosting')} />
                  {/* Ribbon stripe */}
                  <rect x="48" y="164" width="144" height="16" fill={getFill('stripe')} onClick={() => paintRegion('stripe')} />
                  {/* 3 Candles & Flames */}
                  <rect x="92" y="54" width="10" height="34" rx="4" fill={getFill('c1')} onClick={() => paintRegion('c1')} />
                  <rect x="115" y="48" width="10" height="40" rx="4" fill={getFill('c2')} onClick={() => paintRegion('c2')} />
                  <rect x="138" y="54" width="10" height="34" rx="4" fill={getFill('c3')} onClick={() => paintRegion('c3')} />
                  <path d="M97 52 C90 42 97 30 97 30 C97 30 104 42 97 52 Z" fill={getFill('f1')} onClick={() => paintRegion('f1')} />
                  <path d="M120 46 C113 36 120 24 120 24 C120 24 127 36 120 46 Z" fill={getFill('f2')} onClick={() => paintRegion('f2')} />
                  <path d="M143 52 C136 42 143 30 143 30 C143 30 150 42 143 52 Z" fill={getFill('f3')} onClick={() => paintRegion('f3')} />
                </g>
              )}

              {pageId === 'rocket' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round">
                  {/* Stars */}
                  <circle cx="44" cy="54" r="12" fill={getFill('r-star1')} onClick={() => paintRegion('r-star1')} />
                  <circle cx="196" cy="70" r="14" fill={getFill('r-star2')} onClick={() => paintRegion('r-star2')} />
                  {/* Fins */}
                  <path d="M84 146 L48 186 L86 182 Z" fill={getFill('fin-l')} onClick={() => paintRegion('fin-l')} />
                  <path d="M156 146 L192 186 L154 182 Z" fill={getFill('fin-r')} onClick={() => paintRegion('fin-r')} />
                  {/* Flame */}
                  <path d="M96 184 Q120 232 144 184 Z" fill={getFill('r-flame')} onClick={() => paintRegion('r-flame')} />
                  {/* Body */}
                  <path d="M120 24 C152 54 162 110 154 184 H86 C78 110 88 54 120 24 Z" fill={getFill('r-body')} onClick={() => paintRegion('r-body')} />
                  {/* Nose Cone */}
                  <path d="M120 24 C138 42 146 60 150 76 H90 C94 60 102 42 120 24 Z" fill={getFill('r-nose')} onClick={() => paintRegion('r-nose')} />
                  {/* Window */}
                  <circle cx="120" cy="116" r="22" fill={getFill('r-win-out')} onClick={() => paintRegion('r-win-out')} />
                  <circle cx="120" cy="116" r="14" fill={getFill('r-win-in')} onClick={() => paintRegion('r-win-in')} />
                </g>
              )}

              {pageId === 'flower' && (
                <g stroke={stroke} strokeWidth="4" strokeLinejoin="round">
                  {/* Stem & Leaves */}
                  <rect x="112" y="136" width="16" height="86" rx="8" fill={getFill('stem')} onClick={() => paintRegion('stem')} />
                  <path d="M112 182 C72 174 58 148 80 144 C98 142 110 164 112 182 Z" fill={getFill('leaf-l')} onClick={() => paintRegion('leaf-l')} />
                  <path d="M128 192 C168 184 182 158 160 154 C142 152 130 174 128 192 Z" fill={getFill('leaf-r')} onClick={() => paintRegion('leaf-r')} />
                  {/* 6 Petals */}
                  <circle cx="120" cy="52" r="26" fill={getFill('pet1')} onClick={() => paintRegion('pet1')} />
                  <circle cx="158" cy="76" r="26" fill={getFill('pet2')} onClick={() => paintRegion('pet2')} />
                  <circle cx="158" cy="120" r="26" fill={getFill('pet3')} onClick={() => paintRegion('pet3')} />
                  <circle cx="120" cy="142" r="26" fill={getFill('pet4')} onClick={() => paintRegion('pet4')} />
                  <circle cx="82" cy="120" r="26" fill={getFill('pet5')} onClick={() => paintRegion('pet5')} />
                  <circle cx="82" cy="76" r="26" fill={getFill('pet6')} onClick={() => paintRegion('pet6')} />
                  {/* Smiling Center */}
                  <circle cx="120" cy="98" r="32" fill={getFill('center')} onClick={() => paintRegion('center')} />
                  <circle cx="109" cy="92" r="4" fill={stroke} />
                  <circle cx="131" cy="92" r="4" fill={stroke} />
                  <path d="M108 106 Q120 116 132 106" fill="none" strokeLinecap="round" />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Palette & Finish Controls */}
        <div className="no-print md:col-span-5 bg-plum-900/85 border border-white/10 rounded-3xl p-3.5 shadow-xl shrink-0">
          <div className="grid grid-cols-6 md:grid-cols-4 gap-2 mb-3">
            {PALETTE.map((hex) => {
              const active = selectedColor === hex;
              return (
                <motion.button
                  key={hex}
                  type="button"
                  whileTap={{ scale: 0.88 }}
                  onClick={() => {
                    sfx.pop();
                    setSelectedColor(hex);
                  }}
                  style={{ backgroundColor: hex }}
                  className={`h-10 md:h-12 rounded-2xl border-2 transition-all shadow ${
                    active ? 'border-white scale-110 ring-2 ring-candy-gold' : 'border-black/20'
                  }`}
                  aria-label={hex}
                />
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <GameButton
              variant={selectedColor === DEFAULT_FILL ? 'purple' : 'dark'}
              onClick={() => {
                sfx.pop();
                setSelectedColor(DEFAULT_FILL);
              }}
              className="px-3.5 py-2.5 text-sm"
            >
              <Eraser className="w-5 h-5" />
            </GameButton>

            <GameButton
              variant={justSaved ? 'gold' : 'mint'}
              disabled={coloredCount < 4 || justSaved}
              onClick={handleDone}
              className="flex-1 py-2.5 text-base"
            >
              {justSaved ? (
                <>
                  <Sparkles className="w-5 h-5" />
                  {t.awesome}
                </>
              ) : (
                <>
                  <Check className="w-5 h-5 stroke-[3]" />
                  {t.coloringDone}
                </>
              )}
            </GameButton>
          </div>
        </div>
      </div>
    </div>
  );
};
