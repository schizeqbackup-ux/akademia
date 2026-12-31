import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowUp, Crown, Sparkles, Star, UserCheck } from 'lucide-react';
import {
  BoosterRollResult,
  CardTier,
  Locale,
  PrincessSeriesMeta,
} from '../../core/types';
import { BOOSTER_COST } from '../../content/princessCatalog';
import { PrincessArt } from '../../content/PrincessArt';
import {
  CardFrame,
  getTierBadgeClasses,
  getTierLabel,
} from '../../shared/components/CardFrame';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  series: PrincessSeriesMeta;
  result: BoosterRollResult;
  locale: Locale;
  canBuyAnother: boolean;
  isCurrentAvatar: boolean;
  onSelectAvatar: (cardId: string) => void;
  onBuyAnother: () => void;
  onClose: () => void;
}

type Stage = 'sealed' | 'ripping' | 'facedown' | 'revealed';

export const BoosterUnboxModal: React.FC<Props> = ({
  series,
  result,
  locale,
  canBuyAnother,
  isCurrentAvatar,
  onSelectAvatar,
  onBuyAnother,
  onClose,
}) => {
  const t = UI_TEXT[locale];
  const [stage, setStage] = useState<Stage>('sealed');
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    setStage('sealed');
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, [result]);

  const triggerRip = () => {
    if (stage !== 'sealed') return;
    sfx.rip();
    setStage('ripping');
    const t1 = window.setTimeout(() => {
      setStage('facedown');
    }, 450);
    timersRef.current.push(t1);
  };

  const triggerFlip = () => {
    if (stage !== 'facedown') return;
    setStage('revealed');
    if (result.newTier === 4 || result.isLuckyBonus) {
      sfx.rainbow();
    } else if (result.newTier >= 2) {
      sfx.fanfare();
    } else {
      sfx.success();
    }
  };

  // Physical keyboard support (Space / Enter advances unboxing, Escape closes when revealed)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (stage === 'sealed') triggerRip();
        else if (stage === 'facedown') triggerFlip();
        else if (stage === 'revealed') onClose();
      } else if (e.key === 'Escape' && stage === 'revealed') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const confettiColors = ['#FF5CA8', '#FACC15', '#34D399', '#38BDF8', '#A855F7'];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-5 overflow-hidden"
    >
      {/* Celebratory floating confetti sparkles on Foil/Gold/Rainbow reveal */}
      {stage === 'revealed' && result.newTier >= 2 && (
        <div className="pointer-events-none fixed inset-0 overflow-hidden">
          {Array.from({ length: 18 }, (_, i) => {
            const left = `${(i * 19 + 7) % 94}%`;
            const delay = (i % 6) * 0.08;
            const color = confettiColors[i % confettiColors.length];
            return (
              <motion.div
                key={i}
                initial={{ y: -20, opacity: 1, scale: 0.7 }}
                animate={{ y: '100vh', opacity: [1, 1, 0], rotate: i % 2 === 0 ? 360 : -360 }}
                transition={{ duration: 2.1 + (i % 3) * 0.4, delay, ease: 'easeIn' }}
                style={{ left, backgroundColor: color }}
                className="absolute top-0 w-3 h-3 rounded-sm shadow"
              />
            );
          })}
        </div>
      )}

      <AnimatePresence mode="wait">
        {/* STAGE 1 & 2: SEALED FOIL BOOSTER PACK + RIP ANIMATION */}
        {(stage === 'sealed' || stage === 'ripping') && (
          <motion.div
            key="pack"
            initial={{ scale: 0.7, y: 40, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 1.15, opacity: 0 }}
            className="flex flex-col items-center"
          >
            <div className="relative w-60 select-none">
              {/* Top tear-off foil strip */}
              <motion.div
                drag={stage === 'sealed' ? 'x' : false}
                dragConstraints={{ left: -20, right: 140 }}
                onDragEnd={(_, info) => {
                  if (Math.abs(info.offset.x) > 45) triggerRip();
                }}
                onClick={triggerRip}
                animate={
                  stage === 'ripping'
                    ? { x: 180, y: -40, rotate: 22, opacity: 0 }
                    : { x: 0, y: 0, rotate: 0, opacity: 1 }
                }
                transition={{ duration: 0.4 }}
                className={`cursor-pointer relative h-12 rounded-t-2xl bg-gradient-to-r ${series.packGradient} border-x-2 border-t-2 border-white/50 flex items-center justify-center shadow-lg overflow-hidden`}
              >
                <div className="absolute inset-0 foil-shimmer opacity-50 pointer-events-none" />
                <div className="w-full border-b-2 border-dashed border-white/80 absolute bottom-0 left-0" />
                <span className="relative z-10 text-xs font-extrabold uppercase tracking-widest text-white drop-shadow">
                  ✂️ {t.boosterSwipeToOpen} →
                </span>
              </motion.div>

              {/* Main Foil Booster Body */}
              <motion.button
                type="button"
                onClick={triggerRip}
                whileTap={{ scale: 0.97 }}
                animate={
                  stage === 'ripping'
                    ? { scale: [1, 1.08, 0.95], y: 12 }
                    : { y: [0, -5, 0] }
                }
                transition={
                  stage === 'sealed'
                    ? { repeat: Infinity, duration: 2.2, ease: 'easeInOut' }
                    : { duration: 0.35 }
                }
                className={`relative w-full h-72 rounded-b-2xl bg-gradient-to-b ${series.packGradient} border-x-2 border-b-2 border-white/50 p-5 flex flex-col items-center justify-between shadow-2xl overflow-hidden`}
              >
                <div className="absolute inset-0 foil-shimmer opacity-45 pointer-events-none" />
                <div className="relative z-10 bg-black/25 px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-widest text-white/95">
                  ✨ BOOSTER • 1 {t.boosterCardSingle} ✨
                </div>

                <div className="relative z-10 w-28 h-28 rounded-full bg-white/15 border-2 border-white/40 flex items-center justify-center text-6xl shadow-inner">
                  {series.emoji}
                </div>

                <div className="relative z-10 text-center">
                  <div className="text-xl font-extrabold text-white drop-shadow">
                    {series.title[locale]}
                  </div>
                  <div className="text-xs text-white/85 font-semibold mt-0.5">
                    {t.boosterTapToRip}
                  </div>
                </div>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* STAGE 3: FACE-DOWN MYSTERY CARD (TAP TO FLIP 3D) */}
        {stage === 'facedown' && (
          <motion.button
            key="facedown"
            type="button"
            onClick={triggerFlip}
            initial={{ scale: 0.5, y: 60, rotateY: 0 }}
            animate={{ scale: 1, y: 0, rotateY: 0 }}
            exit={{ rotateY: 90, scale: 1.05 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            className="w-64 h-80 rounded-[2rem] bg-gradient-to-b from-plum-800 via-purple-900 to-plum-950 border-4 border-candy-gold p-6 flex flex-col items-center justify-center gap-4 shadow-2xl shadow-candy-gold/30 relative overflow-hidden"
          >
            <div className="absolute inset-0 gold-shimmer opacity-45 pointer-events-none" />
            <div className="relative z-10 w-24 h-24 rounded-full bg-candy-gold/20 border-2 border-candy-gold flex items-center justify-center">
              <Crown className="w-12 h-12 text-candy-gold" />
            </div>
            <div className="relative z-10 text-lg font-extrabold text-candy-gold tracking-wide">
              {t.boosterTapToFlip}
            </div>
          </motion.button>
        )}

        {/* STAGE 4: REVEALED PRINCESS CARD */}
        {stage === 'revealed' && (
          <motion.div
            key="revealed"
            initial={{ rotateY: -90, scale: 0.85 }}
            animate={{ rotateY: 0, scale: 1 }}
            transition={{ type: 'spring', stiffness: 240, damping: 18 }}
            className="w-full max-w-xs"
          >
            <CardFrame tier={result.newTier} locale={locale} className="w-full">
              <div className="relative z-10 p-6 flex flex-col items-center text-center w-full">
                {/* Status ribbon: Lucky Bonus / Duplicate Upgrade / New! */}
                {result.isLuckyBonus ? (
                  <div className="mb-2 px-3 py-1 rounded-full bg-gradient-to-r from-amber-300 via-pink-400 to-purple-400 text-plum-950 text-xs font-extrabold uppercase tracking-wider shadow">
                    🌟 {t.boosterLuckyBonus} 🌟
                  </div>
                ) : result.isUpgrade ? (
                  <div className="mb-2 px-3 py-1 rounded-full bg-candy-mint text-plum-950 text-xs font-extrabold uppercase tracking-wider flex items-center gap-1 shadow">
                    <ArrowUp className="w-3.5 h-3.5 stroke-[3]" />
                    {t.boosterUpgradeBadge}{' '}
                    {getTierLabel(result.previousTier as CardTier, locale)} →{' '}
                    {getTierLabel(result.newTier, locale)}
                  </div>
                ) : (
                  <div className="mb-2 px-3 py-0.5 rounded-full bg-candy-pink text-white text-xs font-extrabold uppercase tracking-wider shadow">
                    ✨ {t.boosterNewCard} ✨
                  </div>
                )}

                <span
                  className={`text-[11px] uppercase tracking-wider px-3 py-0.5 rounded-full mb-3 ${getTierBadgeClasses(
                    result.newTier
                  )}`}
                >
                  {getTierLabel(result.newTier, locale)}
                </span>

                <PrincessArt card={result.card} className="w-36 h-36" />

                <h2 className="text-2xl font-bold text-white mt-3 leading-tight">
                  {result.card.name[locale]}
                </h2>
                <p className="text-sm text-pink-200 mt-1">
                  {result.card.tagline[locale]}
                </p>

                <div className="w-full space-y-2 mt-5">
                  <GameButton
                    variant={isCurrentAvatar ? 'mint' : 'purple'}
                    onClick={() => {
                      sfx.success();
                      onSelectAvatar(result.card.id);
                    }}
                    className="w-full py-2.5 text-sm"
                  >
                    <UserCheck className="w-4 h-4" />
                    {isCurrentAvatar ? t.activeAvatarBadge : t.setAsAvatar}
                  </GameButton>

                  {canBuyAnother && (
                    <GameButton
                      variant="gold"
                      onClick={() => {
                        sfx.pop();
                        onBuyAnother();
                      }}
                      className="w-full py-2.5 text-sm"
                    >
                      <Sparkles className="w-4 h-4" />
                      {t.boosterOpenAnother} ({BOOSTER_COST}{' '}
                      <Star className="w-3.5 h-3.5 fill-current inline" />)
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
      </AnimatePresence>
    </motion.div>
  );
};
