import React, { useCallback, useEffect, useRef, useState } from 'react';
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
  onFinishPage: (pageId: string, fills: Record<string, string>, imageDataUrl?: string) => void;
  onExit: () => void;
}

interface ColoringPageDef {
  id: string;
  src: string;
  label: Record<Locale, string>;
}

const PAGES: ColoringPageDef[] = [
  { id: 'castle-kitties', src: '/coloring/castle-kitties.png', label: { pl: 'Kotki w zamku', en: 'Castle Kitties', nl: 'Kasteelkatjes' } },
  { id: 'princess-kitty', src: '/coloring/princess-kitty.png', label: { pl: 'Księżniczka i kotek', en: 'Princess & Kitty', nl: 'Prinses & Katje' } },
  { id: 'teacup-kitty', src: '/coloring/teacup-kitty.png', label: { pl: 'Kotek w filiżance', en: 'Teacup Kitty', nl: 'Katje in kopje' } },
  { id: 'cinderella', src: '/coloring/cinderella.png', label: { pl: 'Kopciuszek', en: 'Cinderella', nl: 'Assepoester' } },
  { id: 'firefighter', src: '/coloring/firefighter.png', label: { pl: 'Strażak i kotek', en: 'Firefighter', nl: 'Brandweer' } },
  { id: 'christmas', src: '/coloring/christmas.png', label: { pl: 'Święta', en: 'Christmas', nl: 'Kerst' } },
  { id: 'panda', src: '/coloring/panda.png', label: { pl: 'Miś panda', en: 'Panda', nl: 'Panda' } },
  { id: 'owl', src: '/coloring/owl.png', label: { pl: 'Sowa', en: 'Owl', nl: 'Uil' } },
  { id: 'wolf', src: '/coloring/wolf.png', label: { pl: 'Wilk', en: 'Wolf', nl: 'Wolf' } },
  { id: 'seahorse', src: '/coloring/seahorse.png', label: { pl: 'Konik morski', en: 'Seahorse', nl: 'Zeepaardje' } },
  { id: 'biplane', src: '/coloring/biplane.png', label: { pl: 'Samolot', en: 'Biplane', nl: 'Vliegtuig' } },
  { id: 'porsche', src: '/coloring/porsche.png', label: { pl: 'Porsche', en: 'Porsche', nl: 'Porsche' } },
];

const CANVAS_W = 800;
const CANVAS_H = 976;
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

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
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
  const [activePage, setActivePage] = useState<ColoringPageDef | null>(null);
  const [hue, setHue] = useState(330);
  const [sat, setSat] = useState(95);
  const [lightness, setLightness] = useState(62);
  const [eraserOn, setEraserOn] = useState(false);
  const [exactHex, setExactHex] = useState<string | null>(null);
  const [paintCount, setPaintCount] = useState(0);
  const [historyLen, setHistoryLen] = useState(0);
  const [justSaved, setJustSaved] = useState(false);
  const [loadingImg, setLoadingImg] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  // Original grayscale brightness array for crisp line-art compositing + wall mask
  const lineGrayRef = useRef<Uint8Array | null>(null);
  const wallMaskRef = useRef<Uint8Array | null>(null);
  const fillRgbRef = useRef<Uint8Array | null>(null);
  const undoStackRef = useRef<Uint8Array[]>([]);

  const selectedColor = eraserOn ? DEFAULT_FILL : (exactHex ?? hslToHex(hue, sat, lightness));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (activePage) setActivePage(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, onExit]);

  const compositeToCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    const fillRgb = fillRgbRef.current;
    const lineGray = lineGrayRef.current;
    if (!canvas || !fillRgb || !lineGray) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imgData = ctx.createImageData(CANVAS_W, CANVAS_H);
    const out = imgData.data;
    const total = CANVAS_W * CANVAS_H;

    for (let i = 0; i < total; i++) {
      const g = lineGray[i] / 255;
      const p3 = i * 3;
      const p4 = i * 4;
      // Multiply blend: crisp dark outlines stay razor-sharp on top of fill colors!
      out[p4] = Math.round(fillRgb[p3] * g);
      out[p4 + 1] = Math.round(fillRgb[p3 + 1] * g);
      out[p4 + 2] = Math.round(fillRgb[p3 + 2] * g);
      out[p4 + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }, []);

  // Load line art into canvas & build wall mask whenever activePage changes
  useEffect(() => {
    if (!activePage) return;
    let cancelled = false;
    setLoadingImg(true);
    setPaintCount(0);
    setHistoryLen(0);
    setJustSaved(false);
    undoStackRef.current = [];

    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      const off = document.createElement('canvas');
      off.width = CANVAS_W;
      off.height = CANVAS_H;
      const octx = off.getContext('2d');
      if (!octx) return;
      octx.fillStyle = '#FFFFFF';
      octx.fillRect(0, 0, CANVAS_W, CANVAS_H);
      octx.drawImage(img, 0, 0, CANVAS_W, CANVAS_H);

      const src = octx.getImageData(0, 0, CANVAS_W, CANVAS_H).data;
      const total = CANVAS_W * CANVAS_H;
      const lineGray = new Uint8Array(total);
      const wallMask = new Uint8Array(total);
      const fillRgb = new Uint8Array(total * 3);
      fillRgb.fill(255);

      for (let i = 0; i < total; i++) {
        const p = i * 4;
        const lum = Math.round(0.299 * src[p] + 0.587 * src[p + 1] + 0.114 * src[p + 2]);
        lineGray[i] = lum > 235 ? 255 : lum;
        // Pixels darker than 150 act as impenetrable walls for flood-fill
        wallMask[i] = lum < 150 ? 1 : 0;
      }

      lineGrayRef.current = lineGray;
      wallMaskRef.current = wallMask;
      fillRgbRef.current = fillRgb;
      setLoadingImg(false);
      compositeToCanvas();
    };
    img.src = activePage.src;

    return () => {
      cancelled = true;
    };
  }, [activePage, compositeToCanvas]);

  const handleCanvasTap = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (loadingImg) return;
    const canvas = canvasRef.current;
    const wallMask = wallMaskRef.current;
    const fillRgb = fillRgbRef.current;
    if (!canvas || !wallMask || !fillRgb) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((e.clientX - rect.left) / rect.width) * CANVAS_W);
    const y = Math.floor(((e.clientY - rect.top) / rect.height) * CANVAS_H);
    if (x < 0 || x >= CANVAS_W || y < 0 || y >= CANVAS_H) return;

    const startIdx = y * CANVAS_W + x;
    if (wallMask[startIdx] === 1) return;

    const [nr, ng, nb] = hexToRgb(selectedColor);
    const sr = fillRgb[startIdx * 3];
    const sg = fillRgb[startIdx * 3 + 1];
    const sb = fillRgb[startIdx * 3 + 2];

    if (sr === nr && sg === ng && sb === nb) return;

    // Save undo snapshot (keep last 20 states)
    const snap = new Uint8Array(fillRgb);
    undoStackRef.current = [...undoStackRef.current.slice(-19), snap];
    setHistoryLen(undoStackRef.current.length);

    // Fast iterative scanline flood-fill
    const visited = new Uint8Array(CANVAS_W * CANVAS_H);
    const stack: number[] = [x, y];

    while (stack.length > 0) {
      const cy = stack.pop()!;
      const cx = stack.pop()!;
      let lx = cx;
      const rowOffset = cy * CANVAS_W;

      while (lx >= 0 && !visited[rowOffset + lx] && wallMask[rowOffset + lx] === 0) {
        const p3 = (rowOffset + lx) * 3;
        if (fillRgb[p3] !== sr || fillRgb[p3 + 1] !== sg || fillRgb[p3 + 2] !== sb) break;
        lx--;
      }
      lx++;

      let rx = cx;
      while (rx < CANVAS_W && !visited[rowOffset + rx] && wallMask[rowOffset + rx] === 0) {
        const p3 = (rowOffset + rx) * 3;
        if (fillRgb[p3] !== sr || fillRgb[p3 + 1] !== sg || fillRgb[p3 + 2] !== sb) break;
        rx++;
      }
      rx--;

      let spanAbove = false;
      let spanBelow = false;

      for (let px = lx; px <= rx; px++) {
        const idx = rowOffset + px;
        visited[idx] = 1;
        const p3 = idx * 3;
        fillRgb[p3] = nr;
        fillRgb[p3 + 1] = ng;
        fillRgb[p3 + 2] = nb;

        if (cy > 0) {
          const upIdx = idx - CANVAS_W;
          const upMatch =
            !visited[upIdx] &&
            wallMask[upIdx] === 0 &&
            fillRgb[upIdx * 3] === sr &&
            fillRgb[upIdx * 3 + 1] === sg &&
            fillRgb[upIdx * 3 + 2] === sb;
          if (!spanAbove && upMatch) {
            stack.push(px, cy - 1);
            spanAbove = true;
          } else if (spanAbove && !upMatch) {
            spanAbove = false;
          }
        }

        if (cy < CANVAS_H - 1) {
          const dnIdx = idx + CANVAS_W;
          const dnMatch =
            !visited[dnIdx] &&
            wallMask[dnIdx] === 0 &&
            fillRgb[dnIdx * 3] === sr &&
            fillRgb[dnIdx * 3 + 1] === sg &&
            fillRgb[dnIdx * 3 + 2] === sb;
          if (!spanBelow && dnMatch) {
            stack.push(px, cy + 1);
            spanBelow = true;
          } else if (spanBelow && !dnMatch) {
            spanBelow = false;
          }
        }
      }
    }

    sfx.pop();
    setJustSaved(false);
    setPaintCount((c) => c + 1);
    compositeToCanvas();
  };

  const handleUndo = () => {
    const stack = undoStackRef.current;
    if (stack.length === 0) return;
    sfx.back();
    const prev = stack.pop()!;
    fillRgbRef.current = prev;
    setHistoryLen(stack.length);
    setJustSaved(false);
    compositeToCanvas();
  };

  const handleClear = () => {
    if (!fillRgbRef.current) return;
    sfx.back();
    fillRgbRef.current.fill(255);
    undoStackRef.current = [];
    setHistoryLen(0);
    setPaintCount(0);
    setJustSaved(false);
    compositeToCanvas();
  };

  const handleDone = () => {
    if (!activePage || justSaved || paintCount < 2) return;
    const canvas = canvasRef.current;
    let dataUrl: string | undefined;
    if (canvas) {
      // Export compact crisp thumbnail for localStorage gallery (560x683 JPEG)
      const exp = document.createElement('canvas');
      exp.width = 560;
      exp.height = 683;
      const ectx = exp.getContext('2d');
      if (ectx) {
        ectx.fillStyle = '#FFFFFF';
        ectx.fillRect(0, 0, exp.width, exp.height);
        ectx.drawImage(canvas, 0, 0, exp.width, exp.height);
        dataUrl = exp.toDataURL('image/jpeg', 0.88);
      }
    }
    sfx.fanfare();
    setJustSaved(true);
    onFinishPage(activePage.id, {}, dataUrl);
  };

  // GALLERY PICKER VIEW (12 Detailed Coloring Pages with Real Thumbnails)
  if (!activePage) {
    return (
      <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 lg:px-8 pb-4 pt-1 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <div className="text-2xl">🎨</div>
          <div className="w-11" />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-3 md:gap-4 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
          {PAGES.map((p) => {
            const done = completedIds.includes(p.id);
            return (
              <motion.button
                key={p.id}
                type="button"
                whileTap={{ scale: 0.94 }}
                onClick={() => {
                  sfx.pop();
                  setActivePage(p);
                }}
                aria-label={p.label[locale]}
                className={`relative aspect-[800/976] rounded-[1.5rem] bg-white p-2 border-3 flex items-center justify-center shadow-xl transition-all hover:scale-[1.03] overflow-hidden ${
                  done ? 'border-candy-mint ring-2 ring-candy-mint/40' : 'border-candy-pink/55'
                }`}
              >
                <img
                  src={p.src}
                  alt={p.label[locale]}
                  loading="lazy"
                  draggable={false}
                  className="w-full h-full object-contain select-none"
                />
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

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 md:px-6 lg:px-8 pb-3 pt-1 overflow-hidden">
      {/* Top Action Icons */}
      <div className="no-print flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton
          variant="dark"
          onClick={() => {
            sfx.back();
            setActivePage(null);
          }}
          className="px-3 py-2"
          aria-label={locale === 'pl' ? 'Wróć do menu' : locale === 'nl' ? 'Terug naar menu' : 'Back to menu'}
        >
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton
            variant="dark"
            disabled={historyLen === 0}
            onClick={handleUndo}
            className="px-3 py-2"
            aria-label={locale === 'pl' ? 'Cofnij' : locale === 'nl' ? 'Ongedaan maken' : 'Undo'}
          >
            <Undo2 className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton
            variant="dark"
            onClick={handleClear}
            className="px-3 py-2"
            aria-label={locale === 'pl' ? 'Wyczyść kolorowanie' : locale === 'nl' ? 'Kleurplaat wissen' : 'Clear coloring'}
          >
            <RotateCcw className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton
            variant="dark"
            onClick={() => {
              sfx.pop();
              window.print();
            }}
            className="px-3 py-2"
            aria-label={locale === 'pl' ? 'Drukuj' : locale === 'nl' ? 'Afdrukken' : 'Print'}
          >
            <Printer className="w-4 h-4 text-purple-200" />
          </GameButton>
        </div>
      </div>

      {/* Main 2-Column PC Layout: Big Coloring Canvas Left + Color Wheel Right */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Big Flood-Fill Coloring Canvas */}
        <div className="md:col-span-7 flex-1 flex items-center justify-center min-h-0 my-1">
          <div className="relative bg-white rounded-[2rem] p-2.5 md:p-3.5 shadow-2xl border-4 border-candy-purple/50 h-full max-h-[42vh] md:max-h-[76vh] aspect-[800/976] max-w-full flex items-center justify-center overflow-hidden">
            <canvas
              ref={canvasRef}
              width={CANVAS_W}
              height={CANVAS_H}
              onPointerDown={handleCanvasTap}
              className="w-full h-full object-contain cursor-crosshair select-none touch-none rounded-xl"
            />
            {loadingImg && (
              <div className="absolute inset-0 bg-white/85 flex items-center justify-center text-3xl animate-pulse">
                🎨
              </div>
            )}
          </div>
        </div>

        {/* Color Wheel + Brightness + 12 Quick Swatches */}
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

          {/* 12 Quick Swatches */}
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
              disabled={paintCount < 2 || justSaved}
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
