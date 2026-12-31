import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Cat,
  Heart,
  Sparkles,
  Star,
  Utensils,
  Bath,
  Gamepad2,
} from 'lucide-react';
import { Locale, PetState, PlayerProfile } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onUpdatePet: (nextPet: PetState, claimBonus: boolean) => void;
  onExit: () => void;
}

function calcNeed(lastAt: number, decayHours: number): number {
  const elapsedMs = Math.max(0, Date.now() - lastAt);
  const pctLost = (elapsedMs / (decayHours * 3600 * 1000)) * 100;
  return Math.max(20, Math.min(100, Math.round(100 - pctLost)));
}

const TEN_MINUTES_MS = 10 * 60 * 1000;

export const KittyPetScreen: React.FC<Props> = ({
  profile,
  onUpdatePet,
  onExit,
}) => {
  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];
  const pet = profile.pet;

  const [actionFx, setActionFx] = useState<'feed' | 'wash' | 'play' | 'pet' | null>(null);
  const [bonusToast, setBonusToast] = useState(false);
  const fxTimerRef = useRef<number | null>(null);
  const bonusTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (fxTimerRef.current !== null) window.clearTimeout(fxTimerRef.current);
      if (bonusTimerRef.current !== null) window.clearTimeout(bonusTimerRef.current);
    };
  }, []);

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

  const hunger = calcNeed(pet.lastFedAt, 8);
  const clean = calcNeed(pet.lastWashedAt, 10);
  const play = calcNeed(pet.lastPlayedAt, 6);

  const canClaimBonus = Date.now() - (profile.petRewardClaimedAt ?? 0) > TEN_MINUTES_MS;

  const triggerAction = (kind: 'feed' | 'wash' | 'play' | 'pet') => {
    const now = Date.now();
    const nextPet: PetState = {
      ...pet,
      lastFedAt: kind === 'feed' ? now : pet.lastFedAt,
      lastWashedAt: kind === 'wash' ? now : pet.lastWashedAt,
      lastPlayedAt: kind === 'play' || kind === 'pet' ? now : pet.lastPlayedAt,
    };

    const nextH = calcNeed(nextPet.lastFedAt, 8);
    const nextC = calcNeed(nextPet.lastWashedAt, 10);
    const nextP = calcNeed(nextPet.lastPlayedAt, 6);
    const allHappy = nextH >= 90 && nextC >= 90 && nextP >= 90;
    const claimBonus = allHappy && canClaimBonus;

    if (claimBonus) {
      sfx.fanfare();
      setBonusToast(true);
      if (bonusTimerRef.current !== null) window.clearTimeout(bonusTimerRef.current);
      bonusTimerRef.current = window.setTimeout(() => setBonusToast(false), 3000);
    } else {
      sfx.success();
    }

    setActionFx(kind);
    if (fxTimerRef.current !== null) window.clearTimeout(fxTimerRef.current);
    fxTimerRef.current = window.setTimeout(() => setActionFx(null), 900);
    onUpdatePet(nextPet, claimBonus);
  };

  const isSleepy = hunger < 45 || play < 45;

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <h1 className="text-xl font-bold text-white flex items-center gap-1.5">
          <Cat className="w-5 h-5 text-candy-pink" />
          {pet.name || 'Mruczka'}
        </h1>
        <div className="w-11" />
      </div>

      {/* Main 2-column on PC */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Interactive Kitty Stage */}
        <div className="md:col-span-6 flex flex-col items-center justify-center my-1">
          <div className="relative w-full max-w-[300px] md:max-w-[360px] aspect-square rounded-[2.2rem] bg-gradient-to-b from-plum-800 via-purple-900 to-plum-950 border-4 border-candy-pink/50 shadow-2xl flex flex-col items-center justify-center overflow-hidden">
            {/* Floating Action Effects */}
            <AnimatePresence>
              {actionFx && (
                <motion.div
                  initial={{ y: 20, opacity: 0, scale: 0.6 }}
                  animate={{ y: -50, opacity: 1, scale: 1.2 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-10 z-20 text-4xl pointer-events-none"
                >
                  {actionFx === 'feed'
                    ? '🧁🐟🥛'
                    : actionFx === 'wash'
                    ? '🫧🧼✨'
                    : actionFx === 'play'
                    ? '🧶⚡✨'
                    : '💖💖💖'}
                </motion.div>
              )}
            </AnimatePresence>

            {bonusToast && (
              <div className="absolute top-3 left-1/2 -translate-x-1/2 bg-candy-gold text-plum-950 text-xs font-extrabold px-3 py-1 rounded-full shadow flex items-center gap-1 z-20 whitespace-nowrap">
                <Sparkles className="w-3.5 h-3.5" />
                +15 XP • +4 <Star className="w-3 h-3 fill-current" />
              </div>
            )}

            {/* Tappable Kitty */}
            <motion.button
              type="button"
              whileTap={{ scale: 0.92 }}
              animate={
                actionFx
                  ? { y: [0, -14, 0], rotate: [-3, 3, 0] }
                  : { y: [0, -4, 0] }
              }
              transition={{ duration: 0.5 }}
              onClick={() => triggerAction('pet')}
              className="cursor-pointer focus:outline-none"
              aria-label={t.petTapToPet}
            >
              <svg viewBox="0 0 180 180" className="w-52 h-52 md:w-60 md:h-60 drop-shadow-xl" fill="none">
                <circle cx="90" cy="96" r="72" fill="#2B1B45" />
                {/* Ears */}
                <path d="M40 84 L30 34 L72 56 Z" fill="#FFE4F0" stroke="#2E1065" strokeWidth="3.5" strokeLinejoin="round" />
                <path d="M44 76 L38 46 L64 58 Z" fill="#FF5CA8" />
                <path d="M140 84 L150 34 L108 56 Z" fill="#FFE4F0" stroke="#2E1065" strokeWidth="3.5" strokeLinejoin="round" />
                <path d="M136 76 L142 46 L116 58 Z" fill="#FF5CA8" />
                {/* Crown */}
                <path d="M68 54 L63 32 L78 42 L90 22 L102 42 L117 32 L112 54 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
                {/* Head */}
                <ellipse cx="90" cy="100" rx="52" ry="44" fill="#FFE4F0" stroke="#2E1065" strokeWidth="3.5" />
                {/* Cheeks */}
                <ellipse cx="56" cy="108" rx="8" ry="4.5" fill="#FF85BD" opacity="0.75" />
                <ellipse cx="124" cy="108" rx="8" ry="4.5" fill="#FF85BD" opacity="0.75" />
                {/* Eyes: happy arcs during action, sleepy if tired, sparkle normally */}
                {actionFx ? (
                  <g stroke="#1D132E" strokeWidth="4" strokeLinecap="round">
                    <path d="M60 96 Q70 86 80 96" />
                    <path d="M100 96 Q110 86 120 96" />
                  </g>
                ) : isSleepy ? (
                  <g stroke="#1D132E" strokeWidth="3.5" strokeLinecap="round">
                    <path d="M60 96 Q70 102 80 96" />
                    <path d="M100 96 Q110 102 120 96" />
                  </g>
                ) : (
                  <g>
                    <circle cx="70" cy="96" r="8" fill="#1D132E" />
                    <circle cx="67.5" cy="93" r="2.8" fill="#FFF" />
                    <circle cx="110" cy="96" r="8" fill="#1D132E" />
                    <circle cx="107.5" cy="93" r="2.8" fill="#FFF" />
                  </g>
                )}
                {/* Nose & Mouth */}
                <path d="M84 106 L96 106 L90 113 Z" fill="#FF5CA8" />
                <path d="M80 118 Q85 124 90 118 Q95 124 100 118" stroke="#1D132E" strokeWidth="3" strokeLinecap="round" fill="none" />
              </svg>
            </motion.button>

            <p className="text-xs font-bold text-pink-200/85 mt-1 flex items-center gap-1">
              <Heart className="w-3.5 h-3.5 text-candy-pink fill-candy-pink" />
              {t.petTapToPet}
            </p>
          </div>
        </div>

        {/* Meters + Care Buttons */}
        <div className="md:col-span-6 bg-plum-900/85 border border-white/10 rounded-3xl p-4 shadow-xl space-y-4 shrink-0">
          {/* 3 Needs Bars */}
          <div className="space-y-3">
            {[
              { label: t.petHunger, val: hunger, color: 'from-pink-400 to-candy-pink', icon: '🧁' },
              { label: t.petClean, val: clean, color: 'from-sky-400 to-cyan-400', icon: '🫧' },
              { label: t.petFun, val: play, color: 'from-amber-300 to-candy-gold', icon: '🧶' },
            ].map((bar) => (
              <div key={bar.label}>
                <div className="flex justify-between text-xs font-bold text-purple-100 mb-1">
                  <span>
                    {bar.icon} {bar.label}
                  </span>
                  <span>{bar.val}%</span>
                </div>
                <div className="w-full h-3 bg-plum-950 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full bg-gradient-to-r ${bar.color} rounded-full transition-all duration-500`}
                    style={{ width: `${bar.val}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 3 Big Care Action Buttons */}
          <div className="grid grid-cols-3 gap-2.5">
            <GameButton
              variant="pink"
              onClick={() => triggerAction('feed')}
              className="py-3 flex-col gap-1 text-xs"
            >
              <Utensils className="w-5 h-5" />
              {t.petFeed}
            </GameButton>

            <GameButton
              variant="purple"
              onClick={() => triggerAction('wash')}
              className="py-3 flex-col gap-1 text-xs"
            >
              <Bath className="w-5 h-5" />
              {t.petWash}
            </GameButton>

            <GameButton
              variant="gold"
              onClick={() => triggerAction('play')}
              className="py-3 flex-col gap-1 text-xs"
            >
              <Gamepad2 className="w-5 h-5" />
              {t.petPlay}
            </GameButton>
          </div>
        </div>
      </div>
    </div>
  );
};
