import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Heart, Pencil, Sparkles, Star } from 'lucide-react';
import { Locale, PetState } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx, speakWord } from '../../shared/utils/audio';

interface PetRoomScreenProps {
  locale: Locale;
  pet: PetState;
  petRewardClaimedAt: number;
  onUpdatePet: (nextPet: PetState, claimDailyBonus?: boolean) => void;
  onExit: () => void;
}

type PetAction = 'pet' | 'feed' | 'play' | 'brush' | 'hug' | 'nap';

interface FloatingParticle {
  id: number;
  emoji: string;
  x: number;
  y: number;
}

function isSameCalendarDay(tsA: number, tsB: number): boolean {
  if (!tsA || !tsB) return false;
  const a = new Date(tsA);
  const b = new Date(tsB);
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

const SPEECH_LINES: Record<Locale, Record<PetAction, string[]>> = {
  pl: {
    pet: ['Mruuu... 🥰', 'Ale milutko! 💕', 'Jeszcze raz! 🐾', 'Kicia Cię kocha! 💖'],
    feed: ['Mniam mniam! 🐟', 'Pyszna rybka! 😋', 'Dziękuję! ✨'],
    play: ['Ale zabawa! 🧶', 'Łapię kłębek! 🐾', 'Hopsa! 🎉'],
    brush: ['Ale miękkie futerko! ✨', 'Błyszczę się! 🌟', 'Mruuu... 🪮'],
    hug: ['Najlepszy przytulas! 💖', 'Kocham Cię! 🥰', 'Cieplutko! 💕'],
    nap: ['Zzz... dobranoc... 🌙', 'Słodkich snów... 💤'],
  },
  en: {
    pet: ['Purrrr... 🥰', 'So cozy! 💕', 'More pets! 🐾', 'Love you! 💖'],
    feed: ['Yummy! 🐟', 'Tasty treat! 😋', 'Thank you! ✨'],
    play: ['So much fun! 🧶', 'Got the yarn! 🐾', 'Wheee! 🎉'],
    brush: ['So fluffy! ✨', 'Sparkling clean! 🌟', 'Purrrr... 🪮'],
    hug: ['Best hug ever! 💖', 'Love you! 🥰', 'So warm! 💕'],
    nap: ['Zzz... nap time... 🌙', 'Sweet dreams... 💤'],
  },
  nl: {
    pet: ['Prrrr... 🥰', 'Zo lief! 💕', 'Nog een keer! 🐾', 'Ik hou van jou! 💖'],
    feed: ['Jammie! 🐟', 'Lekker hapje! 😋', 'Dank je wel! ✨'],
    play: ['Wat leuk! 🧶', 'Ik pak de bol! 🐾', 'Joepie! 🎉'],
    brush: ['Zo zacht! ✨', 'Helemaal glanzend! 🌟', 'Prrrr... 🪮'],
    hug: ['Beste knuffel! 💖', 'Lief! 🥰', 'Lekker warm! 💕'],
    nap: ['Zzz... slaap lekker... 🌙', 'Zoete dromen... 💤'],
  },
};

export const PetRoomScreen: React.FC<PetRoomScreenProps> = ({
  locale,
  pet,
  petRewardClaimedAt,
  onUpdatePet,
  onExit,
}) => {
  const t = UI_TEXT[locale];

  const [isNapping, setIsNapping] = useState(false);
  const [activeAnim, setActiveAnim] = useState<PetAction | null>(null);
  const [speech, setSpeech] = useState<string>('');
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [sessionActions, setSessionActions] = useState(0);
  const [showDailyToast, setShowDailyToast] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [draftName, setDraftName] = useState(pet.name || 'Kicia');

  const particleIdRef = useRef(1);
  const speechTimerRef = useRef<number | null>(null);
  const animTimerRef = useRef<number | null>(null);

  const lovePoints = pet.lovePoints ?? 0;
  const loveLevel = Math.floor(lovePoints / 15) + 1;
  const filledHearts = Math.min(5, Math.max(1, Math.floor(((lovePoints % 15) / 15) * 5) + 1));
  const dailyAlreadyClaimed = useMemo(
    () => isSameCalendarDay(petRewardClaimedAt, Date.now()),
    [petRewardClaimedAt]
  );

  useEffect(() => {
    return () => {
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
    };
  }, []);

  const spawnParticles = useCallback((emojis: string[], count = 6) => {
    const created: FloatingParticle[] = Array.from({ length: count }, (_, idx) => ({
      id: particleIdRef.current++,
      emoji: emojis[idx % emojis.length],
      x: 32 + Math.random() * 36,
      y: 42 + Math.random() * 24,
    }));
    setParticles((prev) => [...prev.slice(-14), ...created]);
    window.setTimeout(() => {
      const ids = new Set(created.map((p) => p.id));
      setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 1150);
  }, []);

  const triggerAction = useCallback(
    (action: PetAction) => {
      const now = Date.now();
      const lines = SPEECH_LINES[locale][action];
      const line = lines[Math.floor(Math.random() * lines.length)];
      setSpeech(line);
      if (speechTimerRef.current) window.clearTimeout(speechTimerRef.current);
      speechTimerRef.current = window.setTimeout(() => setSpeech(''), 2200);

      if (action === 'nap') {
        const nextNap = !isNapping;
        setIsNapping(nextNap);
        if (nextNap) {
          sfx.back();
          spawnParticles(['💤', '🌙', '✨'], 5);
        } else {
          sfx.pop();
          setSpeech(SPEECH_LINES[locale].pet[0]);
        }
        return;
      }

      if (isNapping) setIsNapping(false);

      setActiveAnim(action);
      if (animTimerRef.current) window.clearTimeout(animTimerRef.current);
      animTimerRef.current = window.setTimeout(() => setActiveAnim(null), 700);

      if (action === 'pet') {
        sfx.pop();
        spawnParticles(['💕', '💖', '✨'], 5);
      } else if (action === 'feed') {
        sfx.success();
        spawnParticles(['🐟', '😋', '✨', '💛'], 6);
      } else if (action === 'play') {
        sfx.rainbow();
        spawnParticles(['🧶', '🐾', '⭐', '🎉'], 6);
      } else if (action === 'brush') {
        sfx.hint();
        spawnParticles(['✨', '🌟', '💫', '💖'], 7);
      } else if (action === 'hug') {
        sfx.success();
        spawnParticles(['💖', '💕', '🥰', '❤️'], 8);
      }

      const nextCount = sessionActions + 1;
      setSessionActions(nextCount);
      const shouldClaimDaily = !dailyAlreadyClaimed && nextCount >= 3;

      const pointsGain = action === 'hug' || action === 'feed' ? 3 : 2;
      const nextPet: PetState = {
        ...pet,
        lovePoints: (pet.lovePoints ?? 0) + pointsGain,
        ...(action === 'feed' && { lastFedAt: now }),
        ...(action === 'brush' && { lastWashedAt: now }),
        ...(action === 'play' && { lastPlayedAt: now }),
      };

      onUpdatePet(nextPet, shouldClaimDaily);

      if (shouldClaimDaily) {
        sfx.fanfare();
        setShowDailyToast(true);
        window.setTimeout(() => setShowDailyToast(false), 2600);
      }
    },
    [locale, isNapping, sessionActions, dailyAlreadyClaimed, pet, onUpdatePet, spawnParticles]
  );

  const handleSaveName = () => {
    const clean = draftName.trim().slice(0, 18) || 'Kicia';
    setDraftName(clean);
    setEditingName(false);
    sfx.pop();
    onUpdatePet({ ...pet, name: clean }, false);
    speakWord(clean, locale);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto px-2 md:px-5 pb-3 pt-1 overflow-hidden">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Pet Name & Love Level Pill */}
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-pink/60 rounded-2xl px-3 py-1.5 shadow-lg">
          {editingName ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSaveName()}
                maxLength={18}
                autoFocus
                className="w-28 sm:w-36 bg-plum-950 text-white text-sm font-bold rounded-xl px-2 py-1 border border-candy-pink outline-none"
              />
              <button
                type="button"
                onClick={handleSaveName}
                className="p-1 rounded-lg bg-candy-mint text-plum-950"
                aria-label="Save name"
              >
                <Check className="w-4 h-4 stroke-[3]" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftName(pet.name || 'Kicia');
                setEditingName(true);
              }}
              className="flex items-center gap-1.5 text-white font-extrabold text-sm md:text-base hover:text-candy-pink transition-colors"
            >
              <span>🐾 {pet.name || 'Kicia'}</span>
              <Pencil className="w-3.5 h-3.5 opacity-60" />
            </button>
          )}

          <div className="hidden sm:flex items-center gap-0.5 pl-2 border-l border-white/15">
            {Array.from({ length: 5 }, (_, i) => (
              <Heart
                key={i}
                className={`w-4 h-4 ${
                  i < filledHearts
                    ? 'fill-candy-pink text-candy-pink'
                    : 'text-white/25'
                }`}
              />
            ))}
          </div>

          <div className="text-xs font-extrabold text-candy-gold bg-plum-950/80 px-2 py-0.5 rounded-xl border border-candy-gold/40">
            {t.petLoveLevel} {loveLevel}
          </div>
        </div>

        {/* Daily care bonus indicator */}
        <div
          className={`px-2.5 py-1.5 rounded-2xl text-xs font-extrabold flex items-center gap-1 border shrink-0 ${
            dailyAlreadyClaimed
              ? 'bg-emerald-950/80 border-candy-mint/60 text-candy-mint'
              : 'bg-plum-900/90 border-candy-gold/60 text-candy-gold'
          }`}
        >
          {dailyAlreadyClaimed ? (
            <>
              <Check className="w-3.5 h-3.5 stroke-[3]" />
              <span className="hidden sm:inline">{t.petDailyDone}</span>
            </>
          ) : (
            <>
              <Star className="w-3.5 h-3.5 fill-candy-gold" />
              <span>{Math.min(sessionActions, 3)}/3</span>
            </>
          )}
        </div>
      </div>

      {/* Interactive Room Stage */}
      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-pink/60 shadow-2xl bg-plum-950 select-none">
        {/* Room Background */}
        <img
          src="/pet/kicia-room.jpg"
          alt="Pet room"
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Cozy night dim overlay when napping */}
        <motion.div
          animate={{ opacity: isNapping ? 0.48 : 0 }}
          transition={{ duration: 0.5 }}
          className="absolute inset-0 bg-indigo-950 pointer-events-none"
        />

        {/* Daily Reward Toast */}
        <AnimatePresence>
          {showDailyToast && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-gradient-to-r from-candy-pink via-candy-purple to-candy-gold text-white font-extrabold text-xs md:text-sm px-4 py-2 rounded-full shadow-xl flex items-center gap-1.5 whitespace-nowrap"
            >
              <Sparkles className="w-4 h-4" />
              <span>{t.petDailyBonusToast} (+20 XP, +10 ⭐)</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Yarn Ball prop (bottom-left) */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.12, rotate: -10 }}
          whileTap={{ scale: 0.88, rotate: 20 }}
          onClick={() => triggerAction('play')}
          aria-label={t.petActPlay}
          className="absolute left-[7%] bottom-[10%] z-10 w-14 h-14 md:w-16 md:h-16 rounded-full bg-white/80 backdrop-blur-sm border-2 border-pink-300 shadow-lg flex items-center justify-center text-3xl md:text-4xl cursor-pointer"
        >
          🧶
        </motion.button>

        {/* Interactive Food Bowl prop (bottom-right) */}
        <motion.button
          type="button"
          whileHover={{ scale: 1.12 }}
          whileTap={{ scale: 0.88 }}
          onClick={() => triggerAction('feed')}
          aria-label={t.petActFeed}
          className="absolute right-[8%] bottom-[10%] z-10 w-16 h-14 md:w-20 md:h-16 rounded-full bg-sky-100/90 backdrop-blur-sm border-2 border-sky-300 shadow-lg flex items-center justify-center text-3xl md:text-4xl cursor-pointer"
        >
          🐟
        </motion.button>

        {/* Floating Speech Bubble */}
        <AnimatePresence>
          {speech && (
            <motion.div
              key={speech}
              initial={{ opacity: 0, y: 10, scale: 0.8 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -8, scale: 0.9 }}
              className="absolute left-1/2 -translate-x-1/2 top-[12%] md:top-[14%] z-20 bg-white/95 text-plum-950 font-extrabold text-sm md:text-base px-4 py-2 rounded-2xl shadow-xl border-2 border-candy-pink/60 whitespace-nowrap"
            >
              {speech}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Zzz while napping */}
        <AnimatePresence>
          {isNapping && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute left-[58%] top-[24%] z-20 pointer-events-none"
            >
              <motion.div
                animate={{ y: [0, -18, 0], opacity: [0.6, 1, 0.6] }}
                transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                className="text-3xl md:text-4xl font-black text-indigo-200 drop-shadow-lg"
              >
                Zzz 🌙
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Floating Particles */}
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 0.6, y: 0 }}
              animate={{ opacity: 0, scale: 1.35, y: -75 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className="absolute z-30 text-2xl md:text-3xl pointer-events-none drop-shadow"
            >
              {p.emoji}
            </motion.div>
          ))}
        </AnimatePresence>

        {/* KICIA — Centered on the Rainbow Cushion */}
        <div className="absolute left-1/2 -translate-x-1/2 bottom-[13%] md:bottom-[15%] z-10 flex flex-col items-center">
          {/* Soft ground contact shadow */}
          <div className="absolute -bottom-1 w-36 md:w-48 h-7 rounded-full bg-black/25 blur-md pointer-events-none" />

          <motion.button
            type="button"
            onClick={() => triggerAction('pet')}
            aria-label={pet.name || 'Kicia'}
            animate={
              activeAnim === 'play'
                ? { y: [0, -34, 0, -18, 0], rotate: [0, -8, 8, -4, 0] }
                : activeAnim === 'hug'
                ? { scale: [1, 1.16, 0.9, 1.08, 1] }
                : activeAnim === 'feed'
                ? { scaleY: [1, 0.92, 1.06, 0.96, 1], y: [0, 4, -6, 0] }
                : activeAnim === 'brush'
                ? { rotate: [0, -5, 5, -5, 0], scale: [1, 1.04, 1] }
                : activeAnim === 'pet'
                ? { scale: [1, 1.12, 0.93, 1.04, 1] }
                : isNapping
                ? { scaleY: [1, 0.95, 1], scaleX: [1, 1.03, 1] }
                : { scaleY: [1, 1.025, 1], y: [0, -3, 0] }
            }
            transition={
              activeAnim
                ? { duration: 0.6, ease: 'easeInOut' }
                : { duration: isNapping ? 3.2 : 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            whileTap={{ scale: 0.92 }}
            className="relative w-44 h-44 sm:w-52 sm:h-52 md:w-64 md:h-64 cursor-pointer focus:outline-none"
          >
            <img
              src="/pet/kicia.png"
              alt={pet.name || 'Kicia'}
              draggable={false}
              className={`w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)] transition-all duration-300 ${
                isNapping ? 'brightness-90' : ''
              }`}
            />
          </motion.button>
        </div>
      </div>

      {/* Bottom 5 Interactive Care Buttons */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 mt-2.5 shrink-0">
        {[
          {
            id: 'feed' as PetAction,
            emoji: '🐟',
            label: t.petActFeed,
            style: 'from-sky-400 to-sky-600 border-sky-200',
          },
          {
            id: 'play' as PetAction,
            emoji: '🧶',
            label: t.petActPlay,
            style: 'from-amber-400 to-orange-500 border-amber-200',
          },
          {
            id: 'brush' as PetAction,
            emoji: '🪮',
            label: t.petActBrush,
            style: 'from-emerald-400 to-teal-600 border-emerald-200',
          },
          {
            id: 'hug' as PetAction,
            emoji: '💖',
            label: t.petActHug,
            style: 'from-pink-400 to-rose-500 border-pink-200',
          },
          {
            id: 'nap' as PetAction,
            emoji: isNapping ? '☀️' : '💤',
            label: isNapping ? t.petActWake : t.petActNap,
            style: isNapping
              ? 'from-yellow-400 to-amber-500 border-yellow-200'
              : 'from-violet-400 to-purple-600 border-purple-200',
          },
        ].map((btn) => (
          <motion.button
            key={btn.id}
            type="button"
            whileTap={{ scale: 0.92 }}
            onClick={() => triggerAction(btn.id)}
            className={`bg-gradient-to-b ${btn.style} border-2 rounded-2xl py-2 px-1 flex flex-col items-center justify-center gap-0.5 shadow-lg text-white`}
          >
            <span className="text-2xl sm:text-3xl leading-none drop-shadow">{btn.emoji}</span>
            <span className="text-[11px] sm:text-xs md:text-sm font-extrabold drop-shadow-sm truncate max-w-full">
              {btn.label}
            </span>
          </motion.button>
        ))}
      </div>
    </div>
  );
};
