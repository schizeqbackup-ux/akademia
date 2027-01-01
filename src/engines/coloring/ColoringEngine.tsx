import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Eraser,
  Printer,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { Locale } from '../../core/types';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  completedIds: string[];
  onFinishPage: (pageId: string) => void;
  onExit: () => void;
}

type PageId =
  | 'kitty'
  | 'unicorn'
  | 'mermaid'
  | 'castle'
  | 'butterfly'
  | 'sundae'
  | 'cake'
  | 'rocket'
  | 'panda'
  | 'owl'
  | 'balloon'
  | 'meadow';

const PAGES: { id: PageId; emoji: string }[] = [
  { id: 'kitty', emoji: '🐱' },
  { id: 'unicorn', emoji: '🦄' },
  { id: 'mermaid', emoji: '🧜‍♀️' },
  { id: 'castle', emoji: '🏰' },
  { id: 'butterfly', emoji: '🦋' },
  { id: 'sundae', emoji: '🍨' },
  { id: 'cake', emoji: '🎂' },
  { id: 'rocket', emoji: '🚀' },
  { id: 'panda', emoji: '🐼' },
  { id: 'owl', emoji: '🦉' },
  { id: 'balloon', emoji: '🎈' },
  { id: 'meadow', emoji: '🌸' },
];

const DEFAULT_FILL = '#FFFFFF';
const QUICK_SWATCHES = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#8B5CF6', '#FB923C'];

function hslToHex(h: number, s: number, l: number): string {
  const s1 = s / 100;
  const l1 = l / 100;
  const c = (1 - Math.abs(2 * l1 - 1)) * s1;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = l1 - c / 2;
  let r = 0, g = 0, b = 0;
  if (h < 60) { r = c; g = x; }
  else if (h < 120) { r = x; g = c; }
  else if (h < 180) { g = c; b = x; }
  else if (h < 240) { g = x; b = c; }
  else if (h < 300) { r = x; b = c; }
  else { r = c; b = x; }
  const toHex = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, '0');
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

const ColorWheel: React.FC<{
  hue: number;
  sat: number;
  lightness: number;
  onChange: (h: number, s: number) => void;
}> = ({ hue, sat, lightness, onChange }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const draggingRef = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const size = canvas.width;
    const r = size / 2;
    ctx.clearRect(0, 0, size, size);

    for (let angle = 0; angle < 360; angle += 1) {
      const start = ((angle - 1) * Math.PI) / 180;
      const end = ((angle + 1) * Math.PI) / 180;
      const grad = ctx.createRadialGradient(r, r, 0, r, r, r);
      grad.addColorStop(0, `hsl(${angle}, 0%, ${lightness}%)`);
      grad.addColorStop(1, `hsl(${angle}, 100%, ${lightness}%)`);
      ctx.beginPath();
      ctx.moveTo(r, r);
      ctx.arc(r, r, r, start, end);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();
    }
  }, [lightness]);

  const pickAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const cx = rect.width / 2;
    const cy = rect.height / 2;
    const dx = clientX - rect.left - cx;
    const dy = clientY - rect.top - cy;
    const dist = Math.min(cx, Math.hypot(dx, dy));
    let angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const nextSat = Math.round((dist / cx) * 100);
    onChange(Math.round(angle), nextSat);
  };

  const rad = (hue * Math.PI) / 180;
  const knobX = 50 + (sat / 100) * 46 * Math.cos(rad);
  const knobY = 50 + (sat / 100) * 46 * Math.sin(rad);

  return (
    <div
      className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-52 md:h-52 mx-auto select-none touch-none cursor-crosshair"
      onPointerDown={(e) => {
        draggingRef.current = true;
        (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
        pickAt(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => {
        if (draggingRef.current) pickAt(e.clientX, e.clientY);
      }}
      onPointerUp={() => {
        draggingRef.current = false;
      }}
    >
      <canvas
        ref={canvasRef}
        width={200}
        height={200}
        className="w-full h-full rounded-full border-4 border-white/30 shadow-xl"
      />
      <div
        style={{
          left: `${knobX}%`,
          top: `${knobY}%`,
          backgroundColor: hslToHex(hue, sat, lightness),
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-3 border-white shadow-lg ring-2 ring-black/50 pointer-events-none"
      />
    </div>
  );
};

export const ColoringEngine: React.FC<Props> = ({
  completedIds,
  onFinishPage,
  onExit,
}) => {
  const [pageId, setPageId] = useState<PageId | null>(null);
  const [hue, setHue] = useState(330);
  const [sat, setSat] = useState(95);
  const [lightness, setLightness] = useState(62);
  const [eraserOn, setEraserOn] = useState(false);
  const [fillsByPage, setFillsByPage] = useState<Record<string, Record<string, string>>>({});
  const [historyByPage, setHistoryByPage] = useState<Record<string, Record<string, string>[]>>({});
  const [justSaved, setJustSaved] = useState(false);

  const selectedColor = eraserOn ? DEFAULT_FILL : hslToHex(hue, sat, lightness);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (pageId) setPageId(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pageId, onExit]);

  // GALLERY PICKER VIEW (12 Rich Pages)
  if (!pageId) {
    return (
      <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <div className="text-2xl">🎨</div>
          <div className="w-11" />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 gap-3 md:gap-4 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
          {PAGES.map((p) => {
            const done = completedIds.includes(p.id);
            return (
              <motion.button
                key={p.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  sfx.pop();
                  setPageId(p.id);
                  setJustSaved(false);
                }}
                className={`relative aspect-square rounded-[1.8rem] bg-gradient-to-b from-plum-800 to-plum-900 border-2 flex items-center justify-center shadow-xl transition-all hover:scale-[1.03] ${
                  done ? 'border-candy-mint' : 'border-candy-pink/45'
                }`}
              >
                <span className="text-5xl md:text-6xl drop-shadow">{p.emoji}</span>
                {done && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>
    );
  }

  const currentFills = fillsByPage[pageId] ?? {};
  const history = historyByPage[pageId] ?? [];
  const coloredCount = Object.values(currentFills).filter((c) => c && c !== DEFAULT_FILL).length;

  const paintRegion = (regionId: string) => {
    sfx.pop();
    setJustSaved(false);
    setHistoryByPage((prev) => ({
      ...prev,
      [pageId]: [...(prev[pageId] ?? []).slice(-25), currentFills],
    }));
    setFillsByPage((prev) => ({
      ...prev,
      [pageId]: {
        ...(prev[pageId] ?? {}),
        [regionId]: selectedColor,
      },
    }));
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    sfx.back();
    const prevState = history[history.length - 1];
    setHistoryByPage((prev) => ({
      ...prev,
      [pageId]: (prev[pageId] ?? []).slice(0, -1),
    }));
    setFillsByPage((prev) => ({ ...prev, [pageId]: prevState }));
  };

  const handleClear = () => {
    sfx.back();
    setJustSaved(false);
    setHistoryByPage((prev) => ({ ...prev, [pageId]: [] }));
    setFillsByPage((prev) => ({ ...prev, [pageId]: {} }));
  };

  const handleDone = () => {
    if (justSaved || coloredCount < 4) return;
    sfx.fanfare();
    setJustSaved(true);
    onFinishPage(pageId);
  };

  const getFill = (regionId: string) => currentFills[regionId] ?? DEFAULT_FILL;
  const stroke = '#1E1033';

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-6xl mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Top Action Icons */}
      <div className="no-print flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton
          variant="dark"
          onClick={() => {
            sfx.back();
            setPageId(null);
          }}
          className="px-3 py-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton variant="dark" disabled={history.length === 0} onClick={handleUndo} className="px-3 py-2">
            <Undo2 className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton variant="dark" onClick={handleClear} className="px-3 py-2">
            <RotateCcw className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton variant="dark" onClick={() => { sfx.pop(); window.print(); }} className="px-3 py-2">
            <Printer className="w-4 h-4 text-purple-200" />
          </GameButton>
        </div>
      </div>

      {/* Main 2-Column PC Layout: Big Canvas Left + Color Wheel Right */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Big Coloring Canvas */}
        <div className="md:col-span-7 flex-1 flex items-center justify-center min-h-0 my-1">
          <div className="bg-white rounded-[2rem] p-3 md:p-4 shadow-2xl border-4 border-candy-purple/50 h-full max-h-[34vh] md:max-h-[500px] aspect-square max-w-full flex items-center justify-center">
            <svg viewBox="0 0 240 240" className="w-full h-full cursor-pointer select-none" xmlns="http://www.w3.org/2000/svg">
              <rect x="4" y="4" width="232" height="232" rx="26" fill={getFill('bg')} stroke={stroke} strokeWidth="3" onClick={() => paintRegion('bg')} />

              {/* 1. KITTY PRINCESS ON CUSHION */}
              {pageId === 'kitty' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <circle cx="42" cy="42" r="14" fill={getFill('k-s1')} onClick={() => paintRegion('k-s1')} />
                  <circle cx="198" cy="48" r="12" fill={getFill('k-s2')} onClick={() => paintRegion('k-s2')} />
                  <ellipse cx="120" cy="208" rx="92" ry="22" fill={getFill('k-cush')} onClick={() => paintRegion('k-cush')} />
                  <path d="M158 186 Q204 176 200 138 Q198 124 186 128" fill={getFill('k-tail')} onClick={() => paintRegion('k-tail')} strokeWidth="10" strokeLinecap="round" />
                  <path d="M80 144 H160 L182 204 Q120 216 58 204 Z" fill={getFill('k-dress')} onClick={() => paintRegion('k-dress')} />
                  <path d="M90 144 Q120 162 150 144 L144 166 Q120 176 96 166 Z" fill={getFill('k-collar')} onClick={() => paintRegion('k-collar')} />
                  <circle cx="120" cy="156" r="8" fill={getFill('k-gem')} onClick={() => paintRegion('k-gem')} />
                  <path d="M62 104 L48 48 L98 72 Z" fill={getFill('k-earl')} onClick={() => paintRegion('k-earl')} />
                  <path d="M66 94 L57 60 L88 74 Z" fill={getFill('k-earil')} onClick={() => paintRegion('k-earil')} />
                  <path d="M178 104 L192 48 L142 72 Z" fill={getFill('k-earr')} onClick={() => paintRegion('k-earr')} />
                  <path d="M174 94 L183 60 L152 74 Z" fill={getFill('k-earir')} onClick={() => paintRegion('k-earir')} />
                  <path d="M86 72 L78 36 L102 52 L120 24 L138 52 L162 36 L154 72 Z" fill={getFill('k-crown')} onClick={() => paintRegion('k-crown')} />
                  <ellipse cx="120" cy="112" rx="58" ry="46" fill={getFill('k-head')} onClick={() => paintRegion('k-head')} />
                  <ellipse cx="82" cy="122" rx="11" ry="7" fill={getFill('k-bl')} onClick={() => paintRegion('k-bl')} />
                  <ellipse cx="158" cy="122" rx="11" ry="7" fill={getFill('k-br')} onClick={() => paintRegion('k-br')} />
                  <circle cx="96" cy="108" r="8" fill={stroke} />
                  <circle cx="93" cy="105" r="2.8" fill="#FFF" stroke="none" />
                  <circle cx="144" cy="108" r="8" fill={stroke} />
                  <circle cx="141" cy="105" r="2.8" fill="#FFF" stroke="none" />
                  <path d="M113 118 L127 118 L120 126 Z" fill={getFill('k-nose')} onClick={() => paintRegion('k-nose')} />
                  <path d="M106 132 Q113 139 120 132 Q127 139 134 132" fill="none" strokeLinecap="round" />
                </g>
              )}

              {/* 2. UNICORN ON RAINBOW */}
              {pageId === 'unicorn' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M16 200 A104 104 0 0 1 224 200 L204 200 A84 84 0 0 0 36 200 Z" fill={getFill('u-rb1')} onClick={() => paintRegion('u-rb1')} />
                  <path d="M36 200 A84 84 0 0 1 204 200 L184 200 A64 64 0 0 0 56 200 Z" fill={getFill('u-rb2')} onClick={() => paintRegion('u-rb2')} />
                  <path d="M56 200 A64 64 0 0 1 184 200 L164 200 A44 44 0 0 0 76 200 Z" fill={getFill('u-rb3')} onClick={() => paintRegion('u-rb3')} />
                  <circle cx="42" cy="204" r="22" fill={getFill('u-cl1')} onClick={() => paintRegion('u-cl1')} />
                  <circle cx="198" cy="204" r="22" fill={getFill('u-cl2')} onClick={() => paintRegion('u-cl2')} />
                  {/* Mane */}
                  <path d="M132 76 C166 76 184 106 172 142 C154 138 144 126 138 112 Z" fill={getFill('u-m1')} onClick={() => paintRegion('u-m1')} />
                  <path d="M142 114 C178 118 192 148 176 174 C156 170 144 156 140 140 Z" fill={getFill('u-m2')} onClick={() => paintRegion('u-m2')} />
                  {/* Neck & Head */}
                  <path d="M88 146 L146 146 L154 208 H78 Z" fill={getFill('u-neck')} onClick={() => paintRegion('u-neck')} />
                  <ellipse cx="106" cy="116" rx="46" ry="38" fill={getFill('u-head')} onClick={() => paintRegion('u-head')} />
                  <ellipse cx="72" cy="126" rx="22" ry="16" fill={getFill('u-snout')} onClick={() => paintRegion('u-snout')} />
                  {/* Ear & Horn */}
                  <path d="M120 82 L138 48 L146 86 Z" fill={getFill('u-ear')} onClick={() => paintRegion('u-ear')} />
                  <path d="M90 84 L74 26 L112 78 Z" fill={getFill('u-horn')} onClick={() => paintRegion('u-horn')} />
                  <circle cx="102" cy="108" r="7" fill={stroke} />
                  <circle cx="100" cy="105" r="2.5" fill="#FFF" stroke="none" />
                </g>
              )}

              {/* 3. MERMAID */}
              {pageId === 'mermaid' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M4 186 Q60 170 120 186 Q180 202 236 186 V236 H4 Z" fill={getFill('m-sea')} onClick={() => paintRegion('m-sea')} />
                  <circle cx="44" cy="64" r="14" fill={getFill('m-b1')} onClick={() => paintRegion('m-b1')} />
                  <circle cx="196" cy="78" r="16" fill={getFill('m-b2')} onClick={() => paintRegion('m-b2')} />
                  {/* Hair */}
                  <path d="M72 78 C54 106 58 154 78 166 L162 166 C182 154 186 106 168 78 C154 44 86 44 72 78 Z" fill={getFill('m-hair')} onClick={() => paintRegion('m-hair')} />
                  {/* Tail */}
                  <path d="M96 154 H144 L138 206 Q120 218 102 206 Z" fill={getFill('m-tail')} onClick={() => paintRegion('m-tail')} />
                  <path d="M102 204 L68 228 Q104 228 120 212 Q136 228 172 228 L138 204 Z" fill={getFill('m-fin')} onClick={() => paintRegion('m-fin')} />
                  {/* Top & Face */}
                  <rect x="94" y="122" width="52" height="34" rx="14" fill={getFill('m-top')} onClick={() => paintRegion('m-top')} />
                  <circle cx="120" cy="92" r="32" fill={getFill('m-face')} onClick={() => paintRegion('m-face')} />
                  <path d="M96 64 L120 42 L144 64 Z" fill={getFill('m-crown')} onClick={() => paintRegion('m-crown')} />
                  <circle cx="108" cy="90" r="5" fill={stroke} />
                  <circle cx="132" cy="90" r="5" fill={stroke} />
                  <path d="M112 104 Q120 112 128 104" fill="none" strokeLinecap="round" />
                </g>
              )}

              {/* 4. FAIRY CASTLE */}
              {pageId === 'castle' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M4 196 Q120 172 236 196 V236 H4 Z" fill={getFill('c-hill')} onClick={() => paintRegion('c-hill')} />
                  <circle cx="44" cy="46" r="18" fill={getFill('c-sun')} onClick={() => paintRegion('c-sun')} />
                  <ellipse cx="192" cy="44" rx="26" ry="14" fill={getFill('c-cloud')} onClick={() => paintRegion('c-cloud')} />
                  <rect x="38" y="100" width="38" height="96" fill={getFill('c-tl')} onClick={() => paintRegion('c-tl')} />
                  <rect x="164" y="100" width="38" height="96" fill={getFill('c-tr')} onClick={() => paintRegion('c-tr')} />
                  <rect x="76" y="114" width="88" height="82" fill={getFill('c-wall')} onClick={() => paintRegion('c-wall')} />
                  <rect x="94" y="68" width="52" height="46" fill={getFill('c-tc')} onClick={() => paintRegion('c-tc')} />
                  <path d="M32 100 L57 54 L82 100 Z" fill={getFill('c-rl')} onClick={() => paintRegion('c-rl')} />
                  <path d="M158 100 L183 54 L208 100 Z" fill={getFill('c-rr')} onClick={() => paintRegion('c-rr')} />
                  <path d="M88 68 L120 22 L152 68 Z" fill={getFill('c-rc')} onClick={() => paintRegion('c-rc')} />
                  <path d="M100 196 V152 A20 20 0 0 1 140 152 V196 Z" fill={getFill('c-gate')} onClick={() => paintRegion('c-gate')} />
                  <circle cx="120" cy="90" r="10" fill={getFill('c-wc')} onClick={() => paintRegion('c-wc')} />
                  <rect x="50" y="122" width="14" height="24" rx="7" fill={getFill('c-wl')} onClick={() => paintRegion('c-wl')} />
                  <rect x="176" y="122" width="14" height="24" rx="7" fill={getFill('c-wr')} onClick={() => paintRegion('c-wr')} />
                </g>
              )}

              {/* 5. BUTTERFLY */}
              {pageId === 'butterfly' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M120 112 C84 40 18 48 28 108 C34 136 80 134 120 124 Z" fill={getFill('bf-ul')} onClick={() => paintRegion('bf-ul')} />
                  <path d="M120 112 C156 40 222 48 212 108 C206 136 160 134 120 124 Z" fill={getFill('bf-ur')} onClick={() => paintRegion('bf-ur')} />
                  <path d="M120 128 C78 134 38 164 56 198 C72 220 106 194 120 156 Z" fill={getFill('bf-ll')} onClick={() => paintRegion('bf-ll')} />
                  <path d="M120 128 C162 134 202 164 184 198 C168 220 134 194 120 156 Z" fill={getFill('bf-lr')} onClick={() => paintRegion('bf-lr')} />
                  <circle cx="68" cy="94" r="16" fill={getFill('bf-d1')} onClick={() => paintRegion('bf-d1')} />
                  <circle cx="172" cy="94" r="16" fill={getFill('bf-d2')} onClick={() => paintRegion('bf-d2')} />
                  <circle cx="80" cy="172" r="12" fill={getFill('bf-d3')} onClick={() => paintRegion('bf-d3')} />
                  <circle cx="160" cy="172" r="12" fill={getFill('bf-d4')} onClick={() => paintRegion('bf-d4')} />
                  <ellipse cx="120" cy="140" rx="14" ry="44" fill={getFill('bf-body')} onClick={() => paintRegion('bf-body')} />
                  <circle cx="120" cy="82" r="18" fill={getFill('bf-head')} onClick={() => paintRegion('bf-head')} />
                  <path d="M112 66 Q100 42 90 46 M128 66 Q140 42 150 46" fill="none" strokeLinecap="round" />
                </g>
              )}

              {/* 6. ICE CREAM SUNDAE */}
              {pageId === 'sundae' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <rect x="108" y="188" width="24" height="24" fill={getFill('s-stem')} onClick={() => paintRegion('s-stem')} />
                  <ellipse cx="120" cy="214" rx="48" ry="12" fill={getFill('s-base')} onClick={() => paintRegion('s-base')} />
                  <path d="M56 134 H184 L164 192 H76 Z" fill={getFill('s-cup')} onClick={() => paintRegion('s-cup')} />
                  <circle cx="88" cy="116" r="32" fill={getFill('s-sc1')} onClick={() => paintRegion('s-sc1')} />
                  <circle cx="152" cy="116" r="32" fill={getFill('s-sc2')} onClick={() => paintRegion('s-sc2')} />
                  <circle cx="120" cy="84" r="34" fill={getFill('s-sc3')} onClick={() => paintRegion('s-sc3')} />
                  <circle cx="120" cy="44" r="14" fill={getFill('s-cherry')} onClick={() => paintRegion('s-cherry')} />
                  <rect x="150" y="42" width="16" height="58" rx="6" transform="rotate(24 150 42)" fill={getFill('s-wafer')} onClick={() => paintRegion('s-wafer')} />
                </g>
              )}

              {/* 7. BIRTHDAY CAKE */}
              {pageId === 'cake' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <ellipse cx="120" cy="204" rx="88" ry="16" fill={getFill('ck-plate')} onClick={() => paintRegion('ck-plate')} />
                  <rect x="48" y="138" width="144" height="62" rx="14" fill={getFill('ck-l1')} onClick={() => paintRegion('ck-l1')} />
                  <rect x="70" y="88" width="100" height="52" rx="12" fill={getFill('ck-l2')} onClick={() => paintRegion('ck-l2')} />
                  <path d="M70 100 Q84 118 98 100 Q112 118 126 100 Q140 118 154 100 Q162 112 170 100 V88 H70 Z" fill={getFill('ck-fr')} onClick={() => paintRegion('ck-fr')} />
                  <rect x="48" y="164" width="144" height="16" fill={getFill('ck-st')} onClick={() => paintRegion('ck-st')} />
                  <rect x="92" y="54" width="10" height="34" rx="4" fill={getFill('ck-c1')} onClick={() => paintRegion('ck-c1')} />
                  <rect x="115" y="48" width="10" height="40" rx="4" fill={getFill('ck-c2')} onClick={() => paintRegion('ck-c2')} />
                  <rect x="138" y="54" width="10" height="34" rx="4" fill={getFill('ck-c3')} onClick={() => paintRegion('ck-c3')} />
                  <circle cx="97" cy="40" r="8" fill={getFill('ck-f1')} onClick={() => paintRegion('ck-f1')} />
                  <circle cx="120" cy="34" r="8" fill={getFill('ck-f2')} onClick={() => paintRegion('ck-f2')} />
                  <circle cx="143" cy="40" r="8" fill={getFill('ck-f3')} onClick={() => paintRegion('ck-f3')} />
                </g>
              )}

              {/* 8. SPACE ROCKET */}
              {pageId === 'rocket' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <circle cx="44" cy="54" r="18" fill={getFill('r-p1')} onClick={() => paintRegion('r-p1')} />
                  <circle cx="196" cy="70" r="14" fill={getFill('r-p2')} onClick={() => paintRegion('r-p2')} />
                  <path d="M84 146 L48 186 L86 182 Z" fill={getFill('r-fl')} onClick={() => paintRegion('r-fl')} />
                  <path d="M156 146 L192 186 L154 182 Z" fill={getFill('r-fr')} onClick={() => paintRegion('r-fr')} />
                  <path d="M96 184 Q120 232 144 184 Z" fill={getFill('r-fire')} onClick={() => paintRegion('r-fire')} />
                  <path d="M120 24 C152 54 162 110 154 184 H86 C78 110 88 54 120 24 Z" fill={getFill('r-body')} onClick={() => paintRegion('r-body')} />
                  <path d="M120 24 C138 42 146 60 150 76 H90 C94 60 102 42 120 24 Z" fill={getFill('r-nose')} onClick={() => paintRegion('r-nose')} />
                  <circle cx="120" cy="118" r="22" fill={getFill('r-w1')} onClick={() => paintRegion('r-w1')} />
                  <circle cx="120" cy="118" r="13" fill={getFill('r-w2')} onClick={() => paintRegion('r-w2')} />
                </g>
              )}

              {/* 9. PANDA */}
              {pageId === 'panda' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <rect x="24" y="24" width="16" height="200" rx="8" fill={getFill('p-bam1')} onClick={() => paintRegion('p-bam1')} />
                  <rect x="200" y="24" width="16" height="200" rx="8" fill={getFill('p-bam2')} onClick={() => paintRegion('p-bam2')} />
                  <circle cx="72" cy="58" r="22" fill={getFill('p-el')} onClick={() => paintRegion('p-el')} />
                  <circle cx="168" cy="58" r="22" fill={getFill('p-er')} onClick={() => paintRegion('p-er')} />
                  <ellipse cx="120" cy="184" rx="54" ry="44" fill={getFill('p-body')} onClick={() => paintRegion('p-body')} />
                  <ellipse cx="120" cy="188" rx="34" ry="28" fill={getFill('p-belly')} onClick={() => paintRegion('p-belly')} />
                  <ellipse cx="120" cy="108" rx="60" ry="50" fill={getFill('p-head')} onClick={() => paintRegion('p-head')} />
                  <ellipse cx="94" cy="106" rx="16" ry="20" fill={getFill('p-pl')} onClick={() => paintRegion('p-pl')} />
                  <ellipse cx="146" cy="106" rx="16" ry="20" fill={getFill('p-pr')} onClick={() => paintRegion('p-pr')} />
                  <circle cx="94" cy="104" r="6" fill={stroke} />
                  <circle cx="146" cy="104" r="6" fill={stroke} />
                  <ellipse cx="120" cy="122" rx="10" ry="7" fill={getFill('p-nose')} onClick={() => paintRegion('p-nose')} />
                </g>
              )}

              {/* 10. NIGHT OWL */}
              {pageId === 'owl' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M188 32 A22 22 0 1 0 212 66 A17 17 0 1 1 188 32 Z" fill={getFill('o-moon')} onClick={() => paintRegion('o-moon')} />
                  <rect x="16" y="196" width="208" height="16" rx="8" fill={getFill('o-branch')} onClick={() => paintRegion('o-branch')} />
                  <ellipse cx="120" cy="134" rx="64" ry="70" fill={getFill('o-body')} onClick={() => paintRegion('o-body')} />
                  <ellipse cx="120" cy="154" rx="40" ry="42" fill={getFill('o-belly')} onClick={() => paintRegion('o-belly')} />
                  <path d="M58 122 C36 138 42 178 68 182 Z" fill={getFill('o-wl')} onClick={() => paintRegion('o-wl')} />
                  <path d="M182 122 C204 138 198 178 172 182 Z" fill={getFill('o-wr')} onClick={() => paintRegion('o-wr')} />
                  <circle cx="94" cy="102" r="22" fill={getFill('o-el')} onClick={() => paintRegion('o-el')} />
                  <circle cx="146" cy="102" r="22" fill={getFill('o-er')} onClick={() => paintRegion('o-er')} />
                  <circle cx="94" cy="102" r="8" fill={stroke} />
                  <circle cx="146" cy="102" r="8" fill={stroke} />
                  <path d="M110 116 L130 116 L120 132 Z" fill={getFill('o-beak')} onClick={() => paintRegion('o-beak')} />
                </g>
              )}

              {/* 11. HOT AIR BALLOON */}
              {pageId === 'balloon' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <ellipse cx="46" cy="66" rx="26" ry="14" fill={getFill('b-c1')} onClick={() => paintRegion('b-c1')} />
                  <ellipse cx="196" cy="84" rx="24" ry="13" fill={getFill('b-c2')} onClick={() => paintRegion('b-c2')} />
                  <path d="M62 96 C62 44 178 44 178 96 C178 134 148 158 138 172 H102 C92 158 62 134 62 96 Z" fill={getFill('b-main')} onClick={() => paintRegion('b-main')} />
                  <path d="M94 50 C84 96 94 144 108 172 H132 C146 144 156 96 146 50 Z" fill={getFill('b-mid')} onClick={() => paintRegion('b-mid')} />
                  <rect x="98" y="186" width="44" height="32" rx="8" fill={getFill('b-bask')} onClick={() => paintRegion('b-bask')} />
                  <path d="M104 172 V186 M136 172 V186" />
                </g>
              )}

              {/* 12. FLOWER MEADOW */}
              {pageId === 'meadow' && (
                <g stroke={stroke} strokeWidth="3.5" strokeLinejoin="round">
                  <path d="M4 190 Q120 172 236 190 V236 H4 Z" fill={getFill('f-grass')} onClick={() => paintRegion('f-grass')} />
                  <rect x="112" y="132" width="16" height="72" rx="8" fill={getFill('f-stem')} onClick={() => paintRegion('f-stem')} />
                  <path d="M112 172 C72 164 60 138 82 134 C100 132 110 154 112 172 Z" fill={getFill('f-ll')} onClick={() => paintRegion('f-ll')} />
                  <path d="M128 182 C168 174 180 148 158 144 C140 142 130 164 128 182 Z" fill={getFill('f-lr')} onClick={() => paintRegion('f-lr')} />
                  <circle cx="120" cy="52" r="24" fill={getFill('f-p1')} onClick={() => paintRegion('f-p1')} />
                  <circle cx="158" cy="76" r="24" fill={getFill('f-p2')} onClick={() => paintRegion('f-p2')} />
                  <circle cx="158" cy="118" r="24" fill={getFill('f-p3')} onClick={() => paintRegion('f-p3')} />
                  <circle cx="120" cy="140" r="24" fill={getFill('f-p4')} onClick={() => paintRegion('f-p4')} />
                  <circle cx="82" cy="118" r="24" fill={getFill('f-p5')} onClick={() => paintRegion('f-p5')} />
                  <circle cx="82" cy="76" r="24" fill={getFill('f-p6')} onClick={() => paintRegion('f-p6')} />
                  <circle cx="120" cy="96" r="30" fill={getFill('f-cen')} onClick={() => paintRegion('f-cen')} />
                  <circle cx="109" cy="90" r="4" fill={stroke} />
                  <circle cx="131" cy="90" r="4" fill={stroke} />
                  <path d="M108 104 Q120 114 132 104" fill="none" strokeLinecap="round" />
                </g>
              )}
            </svg>
          </div>
        </div>

        {/* Color Wheel + Brightness + Quick Swatches */}
        <div className="no-print md:col-span-5 bg-plum-900/90 border border-white/10 rounded-3xl p-4 shadow-xl flex flex-col gap-3.5 shrink-0">
          <ColorWheel
            hue={hue}
            sat={sat}
            lightness={lightness}
            onChange={(h, s) => {
              setEraserOn(false);
              setHue(h);
              setSat(s);
            }}
          />

          {/* Brightness slider */}
          <div className="flex items-center gap-3 px-1">
            <div
              className="w-10 h-10 rounded-2xl border-2 border-white shadow shrink-0"
              style={{ backgroundColor: selectedColor }}
            />
            <input
              type="range"
              min={22}
              max={88}
              value={lightness}
              onChange={(e) => {
                setEraserOn(false);
                setLightness(Number(e.target.value));
              }}
              className="w-full accent-candy-pink cursor-pointer"
              aria-label="Brightness"
            />
          </div>

          {/* 6 Quick Swatches */}
          <div className="grid grid-cols-6 gap-1.5">
            {QUICK_SWATCHES.map((hex, i) => (
              <button
                key={hex}
                type="button"
                onClick={() => {
                  sfx.pop();
                  setEraserOn(false);
                  const presets: [number, number, number][] = [
                    [332, 100, 68],
                    [48, 96, 53],
                    [158, 64, 52],
                    [199, 89, 60],
                    [258, 90, 66],
                    [27, 96, 61],
                  ];
                  setHue(presets[i][0]);
                  setSat(presets[i][1]);
                  setLightness(presets[i][2]);
                }}
                style={{ backgroundColor: hex }}
                className="h-9 rounded-xl border-2 border-white/30 shadow active:scale-90"
                aria-label={hex}
              />
            ))}
          </div>

          {/* Eraser + Done */}
          <div className="flex items-center gap-2">
            <GameButton
              variant={eraserOn ? 'purple' : 'dark'}
              onClick={() => {
                sfx.pop();
                setEraserOn((v) => !v);
              }}
              className="px-4 py-2.5"
            >
              <Eraser className="w-5 h-5" />
            </GameButton>

            <GameButton
              variant={justSaved ? 'gold' : 'mint'}
              disabled={coloredCount < 4 || justSaved}
              onClick={handleDone}
              className="flex-1 py-2.5 text-lg"
            >
              {justSaved ? <Sparkles className="w-6 h-6" /> : <Check className="w-6 h-6 stroke-[3]" />}
            </GameButton>
          </div>
        </div>
      </div>
    </div>
  );
};
