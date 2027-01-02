import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Eraser,
  Minus,
  Palette,
  Plus,
  Printer,
  RotateCcw,
  Sparkles,
  Undo2,
  X,
  ZoomIn,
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
  { id: 'box-kitties', src: '/coloring/box-kitties.png', label: { pl: 'Kotki w pudełku', en: 'Box Kitties', nl: 'Katjes in doos' } },
  { id: 'heart-kitties', src: '/coloring/heart-kitties.png', label: { pl: 'Kotki z serduszkami', en: 'Heart Kitties', nl: 'Hartjeskatjes' } },
  { id: 'happy-kitty', src: '/coloring/happy-kitty.png', label: { pl: 'Wesoły kotek', en: 'Happy Kitty', nl: 'Blij katje' } },
  { id: 'love-kitties', src: '/coloring/love-kitties.png', label: { pl: 'Zakochane kotki', en: 'Love Kitties', nl: 'Lieve katjes' } },
  { id: 'moon-kitty', src: '/coloring/moon-kitty.png', label: { pl: 'Kotek na księżycu', en: 'Moon Kitty', nl: 'Katje op de maan' } },
  { id: 'snail-kitty', src: '/coloring/snail-kitty.png', label: { pl: 'Kotek i ślimak', en: 'Kitty & Snail', nl: 'Katje en slak' } },
  { id: 'avocato', src: '/coloring/avocato.png', label: { pl: 'Awokotek', en: 'Avocato', nl: 'Avocato' } },
  { id: 'sunflower-kitty', src: '/coloring/sunflower-kitty.png', label: { pl: 'Kotek ze słonecznikiem', en: 'Sunflower Kitty', nl: 'Zonnebloemkatje' } },
  { id: 'space-kitty', src: '/coloring/space-kitty.png', label: { pl: 'Kosmiczny kotek', en: 'Space Kitty', nl: 'Ruimtekatje' } },
  { id: 'birthday-kitty', src: '/coloring/birthday-kitty.png', label: { pl: 'Urodzinowy kotek', en: 'Birthday Kitty', nl: 'Verjaardagskatje' } },
  { id: 'heart-glasses-kitty', src: '/coloring/heart-glasses-kitty.png', label: { pl: 'Kotek w okularach serduszkach', en: 'Heart Glasses Kitty', nl: 'Katje met hartjesbril' } },
  { id: 'party-kitty', src: '/coloring/party-kitty.png', label: { pl: 'Imprezowy kotek', en: 'Party Kitty', nl: 'Feestkatje' } },
  { id: 'flowers-kitty', src: '/coloring/flowers-kitty.png', label: { pl: 'Kotek wśród kwiatów', en: 'Flowers Kitty', nl: 'Katje bij bloemen' } },
  { id: 'vampire-kitty', src: '/coloring/vampire-kitty.png', label: { pl: 'Kotek wampirek', en: 'Vampire Kitty', nl: 'Vampierkatje' } },
  { id: 'cloud-fishing-kitty', src: '/coloring/cloud-fishing-kitty.png', label: { pl: 'Kotek łowiący gwiazdki', en: 'Star Fishing Kitty', nl: 'Sterrenvissend katje' } },
  { id: 'meadow-kitties', src: '/coloring/meadow-kitties.png', label: { pl: 'Kotki na łące', en: 'Meadow Kitties', nl: 'Katjes in de wei' } },
  { id: 'stretching-kitty', src: '/coloring/stretching-kitty.png', label: { pl: 'Przeciągający się kotek', en: 'Stretching Kitty', nl: 'Uitrekken katje' } },
  { id: 'kitty-selfie', src: '/coloring/kitty-selfie.png', label: { pl: 'Kocie selfie', en: 'Kitty Selfie', nl: 'Kattenselfie' } },
  { id: 'yarn-kitty', src: '/coloring/yarn-kitty.png', label: { pl: 'Kotek z kłębkiem', en: 'Yarn Kitty', nl: 'Katje met wol' } },
  { id: 'pet-friends', src: '/coloring/pet-friends.png', label: { pl: 'Koci przyjaciele', en: 'Pet Friends', nl: 'Dierenvriendjes' } },
  { id: 'heart-butterfly-kitty', src: '/coloring/heart-butterfly-kitty.png', label: { pl: 'Kotek z serduszkiem i motylem', en: 'Heart & Butterfly Kitty', nl: 'Katje met hartje en vlinder' } },
  { id: 'peeking-kitties', src: '/coloring/peeking-kitties.png', label: { pl: 'Ciekawskie kotki', en: 'Peeking Kitties', nl: 'Glurende katjes' } },
  { id: 'caterpillar-kitty', src: '/coloring/caterpillar-kitty.png', label: { pl: 'Kotek i gąsienica', en: 'Kitty & Caterpillar', nl: 'Katje en rups' } },
  { id: 'winking-fish-kitty', src: '/coloring/winking-fish-kitty.png', label: { pl: 'Mrugający kotek', en: 'Winking Kitty', nl: 'Knipogend katje' } },
  { id: 'sleeping-heart-kitties', src: '/coloring/sleeping-heart-kitties.png', label: { pl: 'Kotki w serduszkach', en: 'Cuddling Kitties', nl: 'Knuffelende katjes' } },
  { id: 'ladybug-kitty', src: '/coloring/ladybug-kitty.png', label: { pl: 'Kotek i biedronka', en: 'Kitty & Ladybug', nl: 'Katje en lieveheersbeestje' } },
  { id: 'party-cats-banner', src: '/coloring/party-cats-banner.png', label: { pl: 'Kocia impreza', en: 'Cat Party Banner', nl: 'Kattenfeestje' } },
  { id: 'milk-butterfly-kitty', src: '/coloring/milk-butterfly-kitty.png', label: { pl: 'Kotek z mlekiem i motylem', en: 'Milk & Butterfly Kitty', nl: 'Katje met melk en vlinder' } },
  { id: 'fluffy-heart-kitty', src: '/coloring/fluffy-heart-kitty.png', label: { pl: 'Puchaty kotek z sercem', en: 'Fluffy Heart Kitty', nl: 'Pluizig katje met hart' } },
  { id: 'sun-stars-kitty', src: '/coloring/sun-stars-kitty.png', label: { pl: 'Kotek ze słoneczkiem', en: 'Sunny Kitty', nl: 'Katje met zonnetje' } },
  { id: 'rainbow-clouds-kitties', src: '/coloring/rainbow-clouds-kitties.png', label: { pl: 'Tęcza na chmurkach', en: 'Rainbow Clouds Kitties', nl: 'Regenboogwolken katjes' } },
  { id: 'rainbow-plush-kitty', src: '/coloring/rainbow-plush-kitty.png', label: { pl: 'Kotek na tęczy', en: 'Plush Kitty Rainbow', nl: 'Knuffelkatje op regenboog' } },
  { id: 'plush-kitty', src: '/coloring/plush-kitty.png', label: { pl: 'Pluszowy kotek', en: 'Plush Kitty', nl: 'Knuffelkatje' } },
  { id: 'striped-doll', src: '/coloring/striped-doll.png', label: { pl: 'Laleczka w paski', en: 'Striped Doll', nl: 'Gestreepte pop' } },
  { id: 'ladybug-doll', src: '/coloring/ladybug-doll.png', label: { pl: 'Laleczka w biedronki', en: 'Ladybug Doll', nl: 'Lieveheersbeestjes pop' } },
];

const CANVAS_W = 800;
const CANVAS_H = 976;
const DEFAULT_FILL = '#FFFFFF';
const QUICK_SWATCHES = [
  '#EF4444',
  '#FB923C',
  '#FACC15',
  '#22C55E',
  '#3B82F6',
  '#8B5CF6',
  '#FF5CA8',
  '#FDE6C4',
  '#8B5A2B',
  '#9CA3AF',
  '#111827',
  '#FFFFFF',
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
      className="relative w-40 h-40 md:w-52 md:h-52 mx-auto select-none touch-none cursor-crosshair"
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
  const [exactHex, setExactHex] = useState<string | null>('#FF5CA8');
  const [paintCount, setPaintCount] = useState(0);
  const [historyLen, setHistoryLen] = useState(0);
  const [justSaved, setJustSaved] = useState(false);
  const [loadingImg, setLoadingImg] = useState(false);
  const [mobileWheelOpen, setMobileWheelOpen] = useState(false);

  // Free zoom & pan state for the coloring sheet
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const pinchOriginRef = useRef<{ dist: number; zoom: number } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const lineGrayRef = useRef<Uint8Array | null>(null);
  const wallMaskRef = useRef<Uint8Array | null>(null);
  const fillRgbRef = useRef<Uint8Array | null>(null);
  const undoStackRef = useRef<Uint8Array[]>([]);

  const selectedColor = eraserOn ? DEFAULT_FILL : (exactHex ?? hslToHex(hue, sat, lightness));

  const clampZoom = (z: number) => Math.min(3.5, Math.max(1, Math.round(z * 100) / 100));
  const clampPan = (nx: number, ny: number, z: number) => {
    const box = viewportRef.current;
    if (!box || z <= 1.01) return { x: 0, y: 0 };
    const maxX = ((z - 1) * box.clientWidth) / 2;
    const maxY = ((z - 1) * box.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const applyZoom = (nextZ: number) => {
    const clamped = clampZoom(nextZ);
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (mobileWheelOpen) setMobileWheelOpen(false);
        else if (activePage) setActivePage(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activePage, mobileWheelOpen, onExit]);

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
      out[p4] = Math.round(fillRgb[p3] * g);
      out[p4 + 1] = Math.round(fillRgb[p3 + 1] * g);
      out[p4 + 2] = Math.round(fillRgb[p3 + 2] * g);
      out[p4 + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
  }, []);

  useEffect(() => {
    if (!activePage) return;
    let cancelled = false;
    setLoadingImg(true);
    setPaintCount(0);
    setHistoryLen(0);
    setJustSaved(false);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMobileWheelOpen(false);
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

  const floodFillAtClientPoint = (clientX: number, clientY: number) => {
    if (loadingImg) return;
    const canvas = canvasRef.current;
    const wallMask = wallMaskRef.current;
    const fillRgb = fillRgbRef.current;
    if (!canvas || !wallMask || !fillRgb) return;

    const rect = canvas.getBoundingClientRect();
    const x = Math.floor(((clientX - rect.left) / rect.width) * CANVAS_W);
    const y = Math.floor(((clientY - rect.top) / rect.height) * CANVAS_H);
    if (x < 0 || x >= CANVAS_W || y < 0 || y >= CANVAS_H) return;

    const startIdx = y * CANVAS_W + x;
    if (wallMask[startIdx] === 1) return;

    const [nr, ng, nb] = hexToRgb(selectedColor);
    const sr = fillRgb[startIdx * 3];
    const sg = fillRgb[startIdx * 3 + 1];
    const sb = fillRgb[startIdx * 3 + 2];

    if (sr === nr && sg === ng && sb === nb) return;

    const snap = new Uint8Array(fillRgb);
    undoStackRef.current = [...undoStackRef.current.slice(-19), snap];
    setHistoryLen(undoStackRef.current.length);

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

  // GALLERY PICKER VIEW (12 Detailed Coloring Pages)
  if (!activePage) {
    return (
      <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 md:px-6 lg:px-8 pb-4 pt-1 overflow-hidden">
        <div className="flex items-center justify-between mb-3 shrink-0">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <div className="text-2xl">🎨</div>
          <div className="w-11" />
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar pb-4">
          <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 md:gap-4 auto-rows-max">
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
                className={`relative w-full aspect-[800/976] rounded-[1.4rem] bg-white p-1.5 border-3 flex items-center justify-center shadow-xl transition-all hover:scale-[1.03] overflow-hidden ${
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
                  <div className="absolute top-1.5 right-1.5 w-6 h-6 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow">
                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                  </div>
                )}
              </motion.button>
            );
          })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full max-w-full md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-2 md:px-6 lg:px-8 pb-2 md:pb-3 pt-0.5 overflow-hidden">
      {/* Compact Top Action Bar (with Save ✓ right up top to maximize mobile canvas!) */}
      <div className="no-print flex items-center justify-between gap-2 mb-1.5 md:mb-2 shrink-0">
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
            className="px-2.5 md:px-3 py-2"
            aria-label={locale === 'pl' ? 'Cofnij' : locale === 'nl' ? 'Ongedaan maken' : 'Undo'}
          >
            <Undo2 className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton
            variant="dark"
            onClick={handleClear}
            className="px-2.5 md:px-3 py-2"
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
            className="hidden sm:inline-flex px-3 py-2"
            aria-label={locale === 'pl' ? 'Drukuj' : locale === 'nl' ? 'Afdrukken' : 'Print'}
          >
            <Printer className="w-4 h-4 text-purple-200" />
          </GameButton>
          <GameButton
            variant={justSaved ? 'gold' : 'mint'}
            disabled={paintCount < 2 || justSaved}
            onClick={handleDone}
            className="px-3.5 md:px-4 py-2"
            aria-label={locale === 'pl' ? 'Zapisz kolorowankę' : locale === 'nl' ? 'Kleurplaat opslaan' : 'Save coloring'}
          >
            {justSaved ? <Sparkles className="w-5 h-5" /> : <Check className="w-5 h-5 stroke-[3]" />}
          </GameButton>
        </div>
      </div>

      {/* Main Content: Edge-to-Edge Zoomable Canvas on Mobile, 2-Column on Desktop */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0 relative">
        {/* Big Zoomable Coloring Sheet */}
        <div className="md:col-span-8 flex-1 flex items-center justify-center min-h-0 w-full h-full">
          <div
            ref={viewportRef}
            onWheel={(e) => {
              e.preventDefault();
              const delta = e.deltaY < 0 ? 0.25 : -0.25;
              applyZoom(zoom + delta);
            }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2) {
                const pts = Array.from(pointersRef.current.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                pinchOriginRef.current = { dist: Math.max(1, dist), zoom };
                dragOriginRef.current = null;
              } else if (pointersRef.current.size === 1) {
                dragOriginRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX: pan.x,
                  panY: pan.y,
                  moved: false,
                };
              }
            }}
            onPointerMove={(e) => {
              if (!pointersRef.current.has(e.pointerId)) return;
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2 && pinchOriginRef.current) {
                const pts = Array.from(pointersRef.current.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                const nextZ = clampZoom(pinchOriginRef.current.zoom * (dist / pinchOriginRef.current.dist));
                setZoom(nextZ);
                setPan((prev) => clampPan(prev.x, prev.y, nextZ));
              } else if (pointersRef.current.size === 1 && dragOriginRef.current) {
                const dx = e.clientX - dragOriginRef.current.x;
                const dy = e.clientY - dragOriginRef.current.y;
                if (Math.hypot(dx, dy) > 8) {
                  dragOriginRef.current.moved = true;
                }
                if (zoom > 1.01 && dragOriginRef.current.moved) {
                  setPan(clampPan(dragOriginRef.current.panX + dx, dragOriginRef.current.panY + dy, zoom));
                }
              }
            }}
            onPointerUp={(e) => {
              const wasTap =
                pointersRef.current.size === 1 &&
                dragOriginRef.current &&
                !dragOriginRef.current.moved;
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchOriginRef.current = null;
              if (pointersRef.current.size === 0) dragOriginRef.current = null;
              if (wasTap) {
                floodFillAtClientPoint(e.clientX, e.clientY);
              }
            }}
            onPointerCancel={(e) => {
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchOriginRef.current = null;
              if (pointersRef.current.size === 0) dragOriginRef.current = null;
            }}
            className="relative bg-white rounded-[1.5rem] md:rounded-[2rem] shadow-2xl border-3 md:border-4 border-candy-purple/50 w-full h-full md:w-auto md:max-h-[82vh] md:aspect-[800/976] flex items-center justify-center overflow-hidden select-none touch-none"
          >
            <div
              style={{
                transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                transition: dragOriginRef.current?.moved || pinchOriginRef.current ? 'none' : 'transform 140ms ease-out',
              }}
              className="w-full h-full flex items-center justify-center p-1.5 md:p-2.5 origin-center"
            >
              <canvas
                ref={canvasRef}
                width={CANVAS_W}
                height={CANVAS_H}
                className="max-w-full max-h-full w-auto h-auto object-contain cursor-crosshair select-none rounded-lg"
              />
            </div>

            {loadingImg && (
              <div className="absolute inset-0 bg-white/85 flex items-center justify-center text-3xl animate-pulse">
                🎨
              </div>
            )}

            {/* Floating Zoom Controls (− / % / +) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="no-print absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 p-1 rounded-2xl bg-plum-950/85 border-2 border-white/35 shadow-lg backdrop-blur-sm"
            >
              <button
                type="button"
                disabled={zoom <= 1.01}
                onClick={() => {
                  sfx.pop();
                  applyZoom(zoom - 0.5);
                }}
                aria-label={locale === 'pl' ? 'Oddal' : locale === 'nl' ? 'Uitzoomen' : 'Zoom out'}
                className="w-7 h-7 rounded-xl bg-plum-800 hover:bg-plum-700 disabled:opacity-35 text-white flex items-center justify-center active:scale-90 transition-transform"
              >
                <Minus className="w-4 h-4" />
              </button>

              {zoom > 1.01 ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="px-2 h-7 rounded-xl bg-candy-pink text-white text-[11px] font-extrabold active:scale-90 transition-transform"
                >
                  {Math.round(zoom * 100)}%
                </button>
              ) : (
                <span className="px-1.5 text-candy-gold flex items-center justify-center">
                  <ZoomIn className="w-4 h-4" />
                </span>
              )}

              <button
                type="button"
                disabled={zoom >= 3.49}
                onClick={() => {
                  sfx.pop();
                  applyZoom(zoom + 0.5);
                }}
                aria-label={locale === 'pl' ? 'Przybliż' : locale === 'nl' ? 'Inzoomen' : 'Zoom in'}
                className="w-7 h-7 rounded-xl bg-plum-800 hover:bg-plum-700 disabled:opacity-35 text-white flex items-center justify-center active:scale-90 transition-transform"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* MOBILE: Compact Bottom Swatch Dock + Slide-up Color Wheel Drawer */}
        <div className="no-print md:hidden mt-1.5 shrink-0 relative">
          <AnimatePresence>
            {mobileWheelOpen && (
              <motion.div
                initial={{ opacity: 0, y: 18, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 18, scale: 0.96 }}
                className="absolute bottom-full left-0 right-0 mb-2 z-30 bg-plum-900/95 border-2 border-candy-pink/50 rounded-3xl p-3.5 shadow-2xl flex flex-col gap-3 backdrop-blur-md"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div
                      className="w-7 h-7 rounded-full border-2 border-white shadow"
                      style={{ backgroundColor: selectedColor }}
                    />
                    <span className="text-xs font-extrabold text-white">
                      {locale === 'pl' ? 'Wybierz kolor' : locale === 'nl' ? 'Kies kleur' : 'Pick color'}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setMobileWheelOpen(false)}
                    className="w-7 h-7 rounded-full bg-plum-800 text-purple-200 flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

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
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-plum-900/95 border-2 border-white/15 rounded-2xl p-2 shadow-xl flex items-center gap-2">
            {/* Rainbow Palette Button (opens Color Wheel) */}
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMobileWheelOpen((v) => !v);
              }}
              aria-label="Color wheel"
              style={{
                background: mobileWheelOpen
                  ? selectedColor
                  : 'conic-gradient(#EF4444, #FACC15, #22C55E, #3B82F6, #A855F7, #FF5CA8, #EF4444)',
              }}
              className={`w-10 h-10 rounded-full border-2 shrink-0 flex items-center justify-center shadow-md active:scale-90 transition-transform ${
                mobileWheelOpen ? 'border-candy-gold scale-105' : 'border-white'
              }`}
            >
              <Palette className="w-5 h-5 text-white drop-shadow" />
            </button>

            {/* Eraser */}
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setEraserOn((v) => !v);
                setMobileWheelOpen(false);
              }}
              aria-label={locale === 'pl' ? 'Gumka' : locale === 'nl' ? 'Gum' : 'Eraser'}
              className={`w-10 h-10 rounded-full border-2 shrink-0 flex items-center justify-center shadow active:scale-90 transition-transform ${
                eraserOn
                  ? 'bg-candy-purple text-white border-candy-gold scale-105'
                  : 'bg-plum-800 text-purple-200 border-white/25'
              }`}
            >
              <Eraser className="w-5 h-5" />
            </button>

            {/* Scrollable Swatches Row */}
            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5 px-0.5 flex-1">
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
                      setMobileWheelOpen(false);
                      if (hex === '#111827') setLightness(8);
                      else if (hex === '#FFFFFF') setLightness(100);
                      else setLightness(55);
                    }}
                    style={{ backgroundColor: hex }}
                    className={`w-9 h-9 rounded-full border-2 shrink-0 shadow active:scale-90 transition-transform ${
                      active ? 'border-candy-gold scale-110 ring-2 ring-white' : 'border-white/50'
                    }`}
                    aria-label={hex}
                  />
                );
              })}
            </div>
          </div>
        </div>

        {/* DESKTOP: Always-Visible Color Wheel + Brightness + 12 Swatches */}
        <div className="no-print hidden md:flex md:col-span-4 bg-plum-900/90 border border-white/10 rounded-3xl p-5 shadow-xl flex-col gap-4 shrink-0">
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

          <div className="grid grid-cols-6 gap-2">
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
                  className={`h-10 rounded-xl border-2 shadow active:scale-90 transition-transform ${
                    active ? 'border-candy-gold scale-105 ring-2 ring-white/70' : 'border-white/40'
                  }`}
                  aria-label={hex}
                />
              );
            })}
          </div>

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
