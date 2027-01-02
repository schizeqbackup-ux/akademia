import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Download, Palette, Shirt, Sparkles, Trash2, X } from 'lucide-react';
import {
  EquippedOutfit,
  PlayerProfile,
  SavedColoringEntry,
  SavedOutfitEntry,
} from '../../core/types';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';
import { ColoringPageSvg } from '../../engines/coloring/ColoringPageSvg';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onWearOutfit: (outfit: EquippedOutfit) => void;
  onDeleteOutfit: (id: string) => void;
  onDeleteColoring: (id: string) => void;
  onGoDressUp: () => void;
  onGoColoring: () => void;
  onBack: () => void;
}

function downloadSvgContainerAsPng(container: HTMLElement | null, filename: string) {
  if (!container) return;
  const svg = container.querySelector('svg');
  if (!svg) return;
  const clone = svg.cloneNode(true) as SVGSVGElement;
  clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  const vb = svg.viewBox.baseVal;
  const w = vb && vb.width ? vb.width * 3 : 720;
  const h = vb && vb.height ? vb.height * 3 : 720;
  clone.setAttribute('width', String(w));
  clone.setAttribute('height', String(h));

  const xml = new XMLSerializer().serializeToString(clone);
  const blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, w, h);
      ctx.drawImage(img, 0, 0, w, h);
      const a = document.createElement('a');
      a.download = filename;
      a.href = canvas.toDataURL('image/png');
      a.click();
    }
    URL.revokeObjectURL(url);
  };
  img.src = url;
}

export const GalleryScreen: React.FC<Props> = ({
  profile,
  onWearOutfit,
  onDeleteOutfit,
  onDeleteColoring,
  onGoDressUp,
  onGoColoring,
  onBack,
}) => {
  const locale = profile.locale;
  const outfits = profile.savedOutfits ?? [];
  const colorings = profile.savedColorings ?? [];

  const [tab, setTab] = useState<'outfits' | 'colorings'>('outfits');
  const [selectedOutfit, setSelectedOutfit] = useState<SavedOutfitEntry | null>(null);
  const [selectedColoring, setSelectedColoring] = useState<SavedColoringEntry | null>(null);
  const previewRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (selectedOutfit) setSelectedOutfit(null);
        else if (selectedColoring) setSelectedColoring(null);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedOutfit, selectedColoring, onBack]);

  const titleText = locale === 'pl' ? 'Galeria' : locale === 'nl' ? 'Galerij' : 'Gallery';
  const tabOutfits = locale === 'pl' ? 'Stylówki' : locale === 'nl' ? 'Outfits' : 'Outfits';
  const tabColorings = locale === 'pl' ? 'Kolorowanki' : locale === 'nl' ? 'Kleurplaten' : 'Colorings';

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="text-center bg-plum-900/95 border border-white/20 rounded-2xl px-5 py-1.5 shadow-md">
          <h1 className="text-lg md:text-xl font-extrabold text-white flex items-center justify-center gap-1.5 leading-tight">
            🖼️ {titleText}
          </h1>
          <p className="text-xs text-pink-200 font-bold">
            {outfits.length + colorings.length}
          </p>
        </div>

        <div className="w-11" />
      </div>

      <div className="grid grid-cols-2 gap-2 mb-3 shrink-0 max-w-md mx-auto w-full">
        <button
          type="button"
          onClick={() => {
            sfx.pop();
            setTab('outfits');
          }}
          className={`py-2.5 rounded-2xl text-sm font-extrabold border-2 flex items-center justify-center gap-1.5 transition-all shadow ${
            tab === 'outfits'
              ? 'bg-candy-pink text-white border-pink-100'
              : 'bg-plum-900/90 text-purple-200 border-white/15'
          }`}
        >
          <Shirt className="w-4 h-4" />
          <span>{tabOutfits}</span>
          <span className="text-xs opacity-85">({outfits.length})</span>
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.pop();
            setTab('colorings');
          }}
          className={`py-2.5 rounded-2xl text-sm font-extrabold border-2 flex items-center justify-center gap-1.5 transition-all shadow ${
            tab === 'colorings'
              ? 'bg-candy-purple text-white border-purple-200'
              : 'bg-plum-900/90 text-purple-200 border-white/15'
          }`}
        >
          <Palette className="w-4 h-4" />
          <span>{tabColorings}</span>
          <span className="text-xs opacity-85">({colorings.length})</span>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto no-scrollbar pb-2">
        {tab === 'outfits' ? (
          outfits.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center bg-plum-900/90 border-2 border-white/15 rounded-3xl p-8 gap-3 shadow-xl">
              <Sparkles className="w-10 h-10 text-candy-gold" />
              <p className="text-base font-bold text-white">
                {locale === 'pl'
                  ? 'Nie masz jeszcze zapisanych stylówek!'
                  : locale === 'nl'
                  ? 'Nog geen opgeslagen outfits!'
                  : 'No saved outfits yet!'}
              </p>
              <p className="text-xs text-purple-200 max-w-xs">
                {locale === 'pl'
                  ? 'Ubierz kotka w Ubierance i kliknij ikonę aparatu 📸, żeby zapisać go tutaj.'
                  : 'Dress up your kitty and tap the camera 📸 icon to save it here.'}
              </p>
              <GameButton variant="pink" onClick={onGoDressUp} className="px-5 py-2.5 text-sm mt-1">
                👗 {locale === 'pl' ? 'Idź do Ubieranki' : 'Go to Dress-Up'}
              </GameButton>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {outfits.map((entry) => (
                <motion.button
                  key={entry.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    sfx.pop();
                    setSelectedOutfit(entry);
                  }}
                  className="bg-plum-900/95 border-2 border-white/25 hover:border-candy-pink rounded-3xl p-2.5 flex flex-col items-center gap-1.5 shadow-xl"
                >
                  <div className="w-full aspect-[12/13] rounded-2xl overflow-hidden border border-white/15 bg-plum-950">
                    <AnimatedKitty outfit={entry.outfit} catTier={profile.catCardTiers?.[entry.outfit.catId] ?? 1} itemFinishes={profile.itemFinishes} showScene animate={false} className="w-full h-full" />
                  </div>
                  <span className="text-xs font-extrabold text-white truncate w-full text-center">
                    {entry.title || '🐱'}
                  </span>
                </motion.button>
              ))}
            </div>
          )
        ) : colorings.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center bg-plum-900/90 border-2 border-white/15 rounded-3xl p-8 gap-3 shadow-xl">
            <Palette className="w-10 h-10 text-candy-pink" />
            <p className="text-base font-bold text-white">
              {locale === 'pl'
                ? 'Nie masz jeszcze zapisanych kolorowanek!'
                : locale === 'nl'
                ? 'Nog geen opgeslagen kleurplaten!'
                : 'No saved colorings yet!'}
            </p>
            <p className="text-xs text-purple-200 max-w-xs">
              {locale === 'pl'
                ? 'Pokoloruj obrazek i kliknij zielony przycisk ✓, a trafi prosto do Galerii.'
                : 'Color a picture and tap the green ✓ button to save it here.'}
            </p>
            <GameButton variant="purple" onClick={onGoColoring} className="px-5 py-2.5 text-sm mt-1">
              🎨 {locale === 'pl' ? 'Idź do Kolorowanek' : 'Go to Coloring'}
            </GameButton>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {colorings.map((entry) => (
              <motion.button
                key={entry.id}
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  setSelectedColoring(entry);
                }}
                className="bg-plum-900/95 border-2 border-white/25 hover:border-candy-purple rounded-3xl p-2.5 flex flex-col items-center gap-1.5 shadow-xl"
              >
                <div className="w-full aspect-square rounded-2xl overflow-hidden bg-white p-1.5">
                  {entry.imageDataUrl ? (
                    <img
                      src={entry.imageDataUrl}
                      alt=""
                      className="w-full h-full object-contain rounded-xl"
                    />
                  ) : (
                    <ColoringPageSvg pageId={entry.pageId} fills={entry.fills} />
                  )}
                </div>
                <span className="text-[11px] font-bold text-purple-200">
                  {new Date(entry.createdAt).toLocaleDateString()}
                </span>
              </motion.button>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedOutfit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedOutfit(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-plum-900 border-2 border-candy-pink rounded-3xl p-4 shadow-2xl relative flex flex-col items-center gap-3"
            >
              <button
                type="button"
                onClick={() => setSelectedOutfit(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-plum-800 text-purple-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-lg font-extrabold text-white">{selectedOutfit.title || '🐱'}</h3>
              <div ref={previewRef} className="w-64 aspect-[12/13] rounded-3xl overflow-hidden border-4 border-white/50 shadow-xl">
                <AnimatedKitty outfit={selectedOutfit.outfit} catTier={profile.catCardTiers?.[selectedOutfit.outfit.catId] ?? 1} itemFinishes={profile.itemFinishes} showScene animate className="w-full h-full" />
              </div>
              <div className="flex items-center gap-2 w-full">
                <GameButton
                  variant="mint"
                  onClick={() => {
                    sfx.success();
                    onWearOutfit(selectedOutfit.outfit);
                    setSelectedOutfit(null);
                  }}
                  className="flex-1 py-2.5 text-xs font-extrabold"
                >
                  👗 {locale === 'pl' ? 'Załóż' : 'Wear'}
                </GameButton>
                <GameButton
                  variant="purple"
                  onClick={() => {
                    sfx.pop();
                    downloadSvgContainerAsPng(previewRef.current, `kocia-stylowka-${selectedOutfit.id}.png`);
                  }}
                  className="px-3.5 py-2.5 text-xs"
                >
                  <Download className="w-4 h-4" />
                </GameButton>
                <GameButton
                  variant="dark"
                  onClick={() => {
                    sfx.back();
                    onDeleteOutfit(selectedOutfit.id);
                    setSelectedOutfit(null);
                  }}
                  className="px-3.5 py-2.5 text-xs text-rose-300"
                >
                  <Trash2 className="w-4 h-4" />
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {selectedColoring && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setSelectedColoring(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-plum-900 border-2 border-candy-purple rounded-3xl p-4 shadow-2xl relative flex flex-col items-center gap-3"
            >
              <button
                type="button"
                onClick={() => setSelectedColoring(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-plum-800 text-purple-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <h3 className="text-base font-extrabold text-white">🎨 {tabColorings}</h3>
              <div ref={previewRef} className="w-64 aspect-square rounded-3xl overflow-hidden bg-white p-2 border-4 border-white/50 shadow-xl">
                {selectedColoring.imageDataUrl ? (
                  <img
                    src={selectedColoring.imageDataUrl}
                    alt=""
                    className="w-full h-full object-contain rounded-xl"
                  />
                ) : (
                  <ColoringPageSvg pageId={selectedColoring.pageId} fills={selectedColoring.fills} />
                )}
              </div>
              <div className="flex items-center gap-2 w-full">
                <GameButton
                  variant="purple"
                  onClick={() => {
                    sfx.pop();
                    if (selectedColoring.imageDataUrl) {
                      const a = document.createElement('a');
                      a.download = `kocia-kolorowanka-${selectedColoring.id}.jpg`;
                      a.href = selectedColoring.imageDataUrl;
                      a.click();
                    } else {
                      downloadSvgContainerAsPng(previewRef.current, `kocia-kolorowanka-${selectedColoring.id}.png`);
                    }
                  }}
                  className="flex-1 py-2.5 text-xs font-extrabold"
                >
                  <Download className="w-4 h-4" />
                  {locale === 'pl' ? 'Pobierz PNG' : 'Download PNG'}
                </GameButton>
                <GameButton
                  variant="dark"
                  onClick={() => {
                    sfx.back();
                    onDeleteColoring(selectedColoring.id);
                    setSelectedColoring(null);
                  }}
                  className="px-3.5 py-2.5 text-xs text-rose-300"
                >
                  <Trash2 className="w-4 h-4" />
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
