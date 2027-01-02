import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowUp, Gift, Sparkles, Star, X } from 'lucide-react';
import {
  CardTier,
  CatBoosterRollResult,
  DressItemDef,
  Locale,
} from '../../core/types';
import { NeocatArt } from '../../content/NeocatArt';
import {
  CardFrame,
  getTierBadgeClasses,
  getTierLabel,
} from '../../shared/components/CardFrame';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';
import { ITEM_FINISH_BY_ID } from '../../content/itemFinishes';

interface PackVisual {
  emoji: string;
  packGradient: string;
  title: string;
}

interface Props {
  pack: PackVisual;
  catResult?: CatBoosterRollResult;
  fashionResult?: DressItemDef;
  locale: Locale;
  canOpenAnother: boolean;
  anotherCostLabel?: string;
  onOpenAnother: () => void;
  onClose: () => void;
}

type Stage = 'sealed' | 'ripping' | 'facedown' | 'revealed';

export const BoosterUnboxModal: React.FC<Props> = ({
  pack,
  catResult,
  fashionResult,
  locale,
  canOpenAnother,
  anotherCostLabel,
  onOpenAnother,
  onClose,
}) => {
  const t = UI_TEXT[locale];
  const [stage, setStage] = useState<Stage>('revealed');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    setStage('revealed');
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [catResult, fashionResult]);

  const triggerRip = () => {
    if (stage !== 'sealed') return;
    sfx.rip();
    setStage('ripping');
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setStage('facedown');
    }, 340);
  };

  const triggerFlip = () => {
    if (stage !== 'facedown') return;
    setStage('revealed');
    if (catResult && (catResult.newTier === 4 || catResult.isLuckyBonus)) {
      sfx.rainbow();
    } else if (fashionResult || (catResult && catResult.newTier >= 2)) {
      sfx.fanfare();
    } else {
      sfx.success();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (stage === 'sealed') triggerRip();
        else if (stage === 'facedown') triggerFlip();
        else if (stage === 'revealed') onClose();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const confettiColors = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A855F7'];
  const showConfetti = stage === 'revealed' && (Boolean(fashionResult) || (catResult && catResult.newTier >= 2));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-5 overflow-hidden"
    >
      <button
        type="button"
        onClick={() => {
          sfx.back();
          onClose();
        }}
        aria-label="Close"
        className="fixed top-4 right-4 z-50 w-10 h-10 rounded-full bg-plum-900/90 border border-white/20 text-purple-200 hover:text-white flex items-center justify-center active:scale-90"
      >
        <X className="w-5 h-5" />
      </button>

      {showConfetti && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 18 }, (_, i) => (
            <motion.div
              key={i}
              initial={{ y: -20, opacity: 1, scale: 0.7 }}
              animate={{ y: '100vh', opacity: [1, 1, 0], rotate: i % 2 === 0 ? 360 : -360 }}
              transition={{ duration: 2.1 + (i % 3) * 0.35, delay: (i % 6) * 0.07, ease: 'easeIn' }}
              style={{ left: `${(i * 19 + 7) % 94}%`, backgroundColor: confettiColors[i % confettiColors.length] }}
              className="absolute top-0 w-3 h-3 rounded-sm shadow"
            />
          ))}
        </div>
      )}

      {/* STAGE 1 & 2: SEALED PACK */}
      {(stage === 'sealed' || stage === 'ripping') && (
        <motion.div
          initial={{ scale: 0.75, y: 30, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 20 }}
          className="flex flex-col items-center"
        >
          <div className="relative w-60 select-none">
            <motion.button
              type="button"
              onClick={triggerRip}
              animate={stage === 'ripping' ? { x: 160, y: -35, rotate: 22, opacity: 0 } : { x: 0, y: 0, rotate: 0, opacity: 1 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={`w-full cursor-pointer relative h-12 rounded-t-2xl bg-gradient-to-r ${pack.packGradient} border-x-2 border-t-2 border-white/50 flex items-center justify-center shadow-lg overflow-hidden`}
            >
              <div className="absolute inset-0 foil-shimmer opacity-50 pointer-events-none" />
              <div className="w-full border-b-2 border-dashed border-white/80 absolute bottom-0 left-0" />
              <span className="relative z-10 text-sm font-extrabold text-white drop-shadow">
                ✂️ →
              </span>
            </motion.button>

            <motion.button
              type="button"
              onClick={triggerRip}
              whileTap={{ scale: 0.97 }}
              animate={stage === 'ripping' ? { scale: 1.06, opacity: 0.25 } : { scale: 1, opacity: 1 }}
              transition={{ duration: 0.3 }}
              className={`relative w-full h-72 rounded-b-2xl bg-gradient-to-b ${pack.packGradient} border-x-2 border-b-2 border-white/50 p-5 flex flex-col items-center justify-between shadow-2xl overflow-hidden`}
            >
              <div className="absolute inset-0 foil-shimmer opacity-45 pointer-events-none" />
              <div className="relative z-10 bg-black/25 px-3 py-1 rounded-full text-xs font-bold text-white">
                ✨ BOOSTER ✨
              </div>

              <div className="relative z-10 w-28 h-28 rounded-full bg-white/15 border-2 border-white/40 flex items-center justify-center text-6xl shadow-inner">
                {pack.emoji}
              </div>

              <div className="relative z-10 text-center">
                <div className="text-xl font-extrabold text-white drop-shadow">
                  {pack.title}
                </div>
              </div>
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* STAGE 3: FACE-DOWN CARD */}
      {stage === 'facedown' && (
        <motion.button
          type="button"
          onClick={triggerFlip}
          initial={{ scale: 0.55, y: 40, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 280, damping: 18 }}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.96 }}
          className="w-64 h-80 rounded-[2rem] bg-gradient-to-b from-plum-800 via-purple-900 to-plum-950 border-4 border-candy-gold p-6 flex flex-col items-center justify-center gap-4 shadow-2xl shadow-candy-gold/30 relative overflow-hidden"
        >
          <div className="absolute inset-0 gold-shimmer opacity-45 pointer-events-none" />
          <div className="relative z-10 w-24 h-24 rounded-full bg-candy-gold/20 border-2 border-candy-gold flex items-center justify-center">
            <Gift className="w-12 h-12 text-candy-gold" />
          </div>
          <div className="relative z-10 text-2xl font-extrabold text-candy-gold">
            ✨ ? ✨
          </div>
        </motion.button>
      )}

      {/* STAGE 4: REVEALED CAT OR FASHION ITEM */}
      {stage === 'revealed' && (
        <motion.div
          initial={{ rotateY: -90, scale: 0.85, opacity: 0.4 }}
          animate={{ rotateY: 0, scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 240, damping: 18 }}
          className="w-full max-w-xs"
        >
          <CardFrame
            tier={catResult ? catResult.newTier : 2}
            locale={locale}
            className="w-full"
          >
            <div className="relative z-10 p-6 flex flex-col items-center text-center w-full">
              {catResult && (
                <>
                  {catResult.isLuckyBonus ? (
                    <div className="mb-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400 text-plum-950 text-xs font-extrabold uppercase shadow">
                      🌟 {t.boosterLuckyBonus} 🌟
                    </div>
                  ) : catResult.isUpgrade && catResult.newTier !== catResult.previousTier ? (
                    <div className="mb-2 px-3 py-1 rounded-full bg-candy-mint text-plum-950 text-xs font-extrabold uppercase flex items-center gap-1 shadow">
                      <ArrowUp className="w-3.5 h-3.5 stroke-[3]" />
                      {getTierLabel(catResult.previousTier as CardTier, locale)} →{' '}
                      {getTierLabel(catResult.newTier, locale)}
                    </div>
                  ) : catResult.isNewFinish ? (
                    <div className="mb-2 px-3 py-1 rounded-full bg-candy-gold text-plum-950 text-xs font-extrabold uppercase shadow">
                      ✨ {ITEM_FINISH_BY_ID[catResult.finish]?.label[locale]} ✨
                    </div>
                  ) : (
                    <div className="mb-2 px-3 py-0.5 rounded-full bg-candy-pink text-white text-xs font-extrabold uppercase shadow">
                      ✨ {t.boosterNewCard} ✨
                    </div>
                  )}

                  <span className={`text-[11px] uppercase tracking-wider px-3 py-0.5 rounded-full mb-3 ${getTierBadgeClasses(catResult.newTier)}`}>
                    {getTierLabel(catResult.newTier, locale)}
                  </span>

                  <NeocatArt
                    visual={catResult.card.visual}
                    isGoldRing={catResult.newTier >= 3}
                    finish={catResult.finish}
                    className="w-36 h-36"
                  />

                  <h2 className="text-2xl font-bold text-white mt-3">
                    {catResult.card.name[locale]}
                  </h2>
                  {catResult.isNewFinish && (
                    <span className="mt-2 px-3 py-1 rounded-full bg-candy-gold text-plum-950 text-xs font-extrabold">
                      {catResult.finish.toUpperCase()} {locale === 'pl' ? 'SKÓRKA' : locale === 'nl' ? 'HUID' : 'SKIN'}
                    </span>
                  )}
                </>
              )}

              {fashionResult && (
                <>
                  <div className="mb-3 px-3 py-0.5 rounded-full bg-candy-pink text-white text-xs font-extrabold uppercase shadow">
                    ✨ {t.boosterNewCard} ✨
                  </div>

                  <div className="w-32 h-32 rounded-3xl bg-plum-950/80 border-2 border-candy-gold/60 flex items-center justify-center text-7xl shadow-inner">
                    {fashionResult.emoji}
                  </div>

                  <h2 className="text-2xl font-bold text-white mt-4">
                    {fashionResult.label[locale]}
                  </h2>
                </>
              )}

              <div className="w-full space-y-2 mt-5">
                {canOpenAnother && (
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      onOpenAnother();
                    }}
                    className="w-full py-2.5 text-sm"
                  >
                    <Sparkles className="w-4 h-4" />
                    {t.boosterOpenAnother}
                    {anotherCostLabel && (
                      <span className="inline-flex items-center gap-0.5 ml-1">
                        ({anotherCostLabel} <Star className="w-3.5 h-3.5 fill-current inline" />)
                      </span>
                    )}
                  </GameButton>
                )}

                <GameButton
                  variant="pink"
                  onClick={() => {
                    sfx.pop();
                    onClose();
                  }}
                  className="w-full py-2.5 text-sm"
                >
                  OK ✨
                </GameButton>
              </div>
            </div>
          </CardFrame>
        </motion.div>
      )}
    </motion.div>
  );
};
