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
import { ColoringPageSvg } from './ColoringPageSvg';
import { sfx } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  completedIds: string[];
  onFinishPage: (pageId: string, fills: Record<string, string>) => void;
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
const QUICK_SWATCHES = [
  '#111827',
  '#FFFFFF',
  '#9CA3AF',
  '#8B5A2B',
  '#EF4444',
  '#FB923C',
  '#FACC15',
  '#22C55E',
  '#3B82F6',
  '#8B5CF6',
  '#FF5CA8',
  '#FDE6C4',
];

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
  displayColor?: string;
  onChange: (h: number, s: number) => void;
}> = ({ hue, sat, lightness, displayColor, onChange }) => {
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
          backgroundColor: displayColor ?? hslToHex(hue, sat, lightness),
        }}
        className="absolute -translate-x-1/2 -translate-y-1/2 w-6 h-6 rounded-full border-3 border-white shadow-lg ring-2 ring-black/50 pointer-events-none"
      />
    </div>
  );
};

export const ColoringEngine: React.FC<Props> = ({
  locale,
  completedIds,
  onFinishPage,
  onExit,
}) => {
  const [pageId, setPageId] = useState<PageId | null>(null);
  const [hue, setHue] = useState(330);
  const [sat, setSat] = useState(95);
  const [lightness, setLightness] = useState(62);
  const [eraserOn, setEraserOn] = useState(false);
  const [exactHex, setExactHex] = useState<string | null>(null);
  const [fillsByPage, setFillsByPage] = useState<Record<string, Record<string, string>>>({});
  const [historyByPage, setHistoryByPage] = useState<Record<string, Record<string, string>[]>>({});
  const [justSaved, setJustSaved] = useState(false);

  const selectedColor = eraserOn ? DEFAULT_FILL : (exactHex ?? hslToHex(hue, sat, lightness));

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
      <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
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
    onFinishPage(pageId, currentFills);
  };


  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Top Action Icons */}
      <div className="no-print flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton
          variant="dark"
          onClick={() => {
            sfx.back();
            setPageId(null);
          }}
          className="px-3 py-2"
          aria-label={locale === 'pl' ? 'Wróć do menu' : locale === 'nl' ? 'Terug naar menu' : 'Back to menu'}
        >
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton variant="dark" disabled={history.length === 0} onClick={handleUndo} className="px-3 py-2" aria-label={locale === 'pl' ? 'Cofnij' : locale === 'nl' ? 'Ongedaan maken' : 'Undo'}>
            <Undo2 className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton variant="dark" onClick={handleClear} className="px-3 py-2" aria-label={locale === 'pl' ? 'Wyczyść kolorowanie' : locale === 'nl' ? 'Kleurplaat wissen' : 'Clear coloring'}>
            <RotateCcw className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton variant="dark" onClick={() => { sfx.pop(); window.print(); }} className="px-3 py-2" aria-label={locale === 'pl' ? 'Drukuj' : locale === 'nl' ? 'Afdrukken' : 'Print'}>
            <Printer className="w-4 h-4 text-purple-200" />
          </GameButton>
        </div>
      </div>

      {/* Main 2-Column PC Layout: Big Canvas Left + Color Wheel Right */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Big Coloring Canvas */}
        <div className="md:col-span-7 flex-1 flex items-center justify-center min-h-0 my-1">
          <div className="bg-white rounded-[2rem] p-3 md:p-4 shadow-2xl border-4 border-candy-purple/50 h-full max-h-[34vh] md:max-h-[500px] aspect-square max-w-full flex items-center justify-center">
            <ColoringPageSvg pageId={pageId} fills={currentFills} onPaintRegion={paintRegion} className="w-full h-full cursor-pointer select-none" />
          </div>
        </div>

        {/* Color Wheel + Brightness + Quick Swatches */}
        <div className="no-print md:col-span-5 bg-plum-900/90 border border-white/10 rounded-3xl p-4 shadow-xl flex flex-col gap-3.5 shrink-0">
          <ColorWheel
            hue={hue}
            sat={sat}
            lightness={lightness}
            displayColor={selectedColor}
            onChange={(h, s) => {
              setEraserOn(false);
              setHue(h);
              setSat(s);
              setExactHex(null);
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
              min={0}
              max={100}
              value={lightness}
              onChange={(e) => {
                setEraserOn(false);
                setLightness(Number(e.target.value));
                setExactHex(null);
              }}
              className="w-full accent-candy-pink cursor-pointer"
              aria-label="Brightness"
            />
          </div>

          {/* 6 Quick Swatches */}
          <div className="grid grid-cols-6 gap-1.5">
            {QUICK_SWATCHES.map((hex) => {
              const active = !eraserOn && selectedColor.toUpperCase() === hex.toUpperCase();
              return (
                <button
                  key={hex}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setEraserOn(false);
                    setExactHex(hex);
                    if (hex === '#111827') setLightness(8);
                    else if (hex === '#FFFFFF') setLightness(100);
                    else setLightness(55);
                  }}
                  style={{ backgroundColor: hex }}
                  className={`h-8 sm:h-9 rounded-xl border-2 shadow active:scale-90 transition-transform ${
                    active ? 'border-candy-gold scale-105 ring-2 ring-white/70' : 'border-white/40'
                  }`}
                  aria-label={hex}
                />
              );
            })}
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
              aria-label={locale === 'pl' ? 'Gumka' : locale === 'nl' ? 'Gum' : 'Eraser'}
            >
              <Eraser className="w-5 h-5" />
            </GameButton>

            <GameButton
              variant={justSaved ? 'gold' : 'mint'}
              disabled={coloredCount < 4 || justSaved}
              onClick={handleDone}
              className="flex-1 py-2.5 text-lg"
              aria-label={locale === 'pl' ? 'Zapisz kolorowankę' : locale === 'nl' ? 'Kleurplaat opslaan' : 'Save coloring'}
            >
              {justSaved ? <Sparkles className="w-6 h-6" /> : <Check className="w-6 h-6 stroke-[3]" />}
            </GameButton>
          </div>
        </div>
      </div>
    </div>
  );
};
