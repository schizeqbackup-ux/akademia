import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Heart, Moon, Star, Sun } from 'lucide-react';
import { Locale, PetState } from '../../core/types';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';
import { petSfx } from './petSounds';
import { DreamBallGame } from './dreams/DreamBallGame';
import { DreamBowlingGame } from './dreams/DreamBowlingGame';
import { DreamRunnerGame } from './dreams/DreamRunnerGame';

interface PetRoomScreenProps {
  locale: Locale;
  pet: PetState;
  petRewardClaimedAt: number;
  unlockedCardIds?: string[];
  onUpdatePet: (nextPet: PetState, claimDailyBonus?: boolean) => void;
  onEarnDreamReward?: (xp: number, stars: number) => void;
  onExit: () => void;
}

type KiciaPose = 'idle' | 'happy' | 'eat' | 'jump' | 'sleep';
type RoomActivity = 'idle' | 'yarn' | 'mouse' | 'eat' | 'litter-wait' | 'litter-busy' | 'sleep';
type DreamGameId = null | 'ball' | 'bowling' | 'runner';

interface Particle {
  id: number;
  emoji: string;
  x: number;
  y: number;
}

const BED_POS = { x: 50, y: 69 };
const BOWL_POS = { x: 77, y: 74 };
const LITTER_POS = { x: 18, y: 73 };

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

const POSE_SRC: Record<KiciaPose, string> = {
  idle: '/pet/kicia.png',
  happy: '/pet/kicia-happy.png',
  eat: '/pet/kicia-eat.png',
  jump: '/pet/kicia-jump.png',
  sleep: '/pet/kicia-sleep.png',
};

export const PetRoomScreen: React.FC<PetRoomScreenProps> = ({
  pet,
  petRewardClaimedAt,
  unlockedCardIds = [],
  onUpdatePet,
  onEarnDreamReward,
  onExit,
}) => {
  const [activity, setActivity] = useState<RoomActivity>('idle');
  const [pose, setPose] = useState<KiciaPose>('idle');
  const [catPos, setCatPos] = useState(BED_POS);
  const [catFacingLeft, setCatFacingLeft] = useState(false);

  // Interactive props state
  const [yarnPos, setYarnPos] = useState({ x: 31, y: 83 });
  const [yarnRot, setYarnRot] = useState(0);
  const [mousePos, setMousePos] = useState({ x: 66, y: 85 });
  const [mouseFacingLeft, setMouseFacingLeft] = useState(true);
  const [bowlFull, setBowlFull] = useState(true);
  const [litterChoice, setLitterChoice] = useState<'poop' | 'pee' | null>(null);

  const [particles, setParticles] = useState<Particle[]>([]);
  const [sessionActions, setSessionActions] = useState(0);
  const [activeDream, setActiveDream] = useState<DreamGameId>(null);

  const timersRef = useRef<number[]>([]);
  const particleIdRef = useRef(1);
  const activityRef = useRef<RoomActivity>('idle');
  activityRef.current = activity;

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    // Preload all 5 Kicia poses for instant zero-flicker swaps
    Object.values(POSE_SRC).forEach((src) => {
      const img = new Image();
      img.src = `${src}?v=095`;
    });
    return () => clearScheduled();
  }, [clearScheduled]);

  // Subtle natural blink / happy ear twitch while resting in bed
  useEffect(() => {
    if (activity !== 'idle') return;
    const interval = window.setInterval(() => {
      if (activityRef.current !== 'idle') return;
      setPose('happy');
      window.setTimeout(() => {
        if (activityRef.current === 'idle') setPose('idle');
      }, 240);
    }, 4200);
    return () => window.clearInterval(interval);
  }, [activity]);

  const lovePoints = pet.lovePoints ?? 0;
  const filledHearts = Math.min(5, Math.max(1, Math.floor(((lovePoints % 15) / 15) * 5) + 1));
  const dailyAlreadyClaimed = useMemo(
    () => isSameCalendarDay(petRewardClaimedAt, Date.now()),
    [petRewardClaimedAt]
  );

  const spawnParticles = useCallback(
    (emojis: string[], cx: number, cy: number, count = 6) => {
      const batch: Particle[] = Array.from({ length: count }, (_, idx) => ({
        id: particleIdRef.current++,
        emoji: emojis[idx % emojis.length],
        x: Math.max(8, Math.min(92, cx - 10 + Math.random() * 20)),
        y: Math.max(14, Math.min(82, cy - 12 + Math.random() * 14)),
      }));
      setParticles((prev) => [...prev.slice(-14), ...batch]);
      schedule(() => {
        const ids = new Set(batch.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1150);
    },
    [schedule]
  );

  const recordCare = useCallback(
    (pointsGain: number, field?: 'feed' | 'play' | 'wash') => {
      const now = Date.now();
      const nextCount = sessionActions + 1;
      setSessionActions(nextCount);
      const claimDaily = !dailyAlreadyClaimed && nextCount >= 3;
      const nextPet: PetState = {
        ...pet,
        lovePoints: (pet.lovePoints ?? 0) + pointsGain,
        ...(field === 'feed' && { lastFedAt: now }),
        ...(field === 'play' && { lastPlayedAt: now }),
        ...(field === 'wash' && { lastWashedAt: now }),
      };
      onUpdatePet(nextPet, claimDaily);
      if (claimDaily) {
        sfx.fanfare();
        spawnParticles(['⭐', '✨', '💖'], 50, 35, 8);
      }
    },
    [sessionActions, dailyAlreadyClaimed, pet, onUpdatePet, spawnParticles]
  );

  const moveCatTo = useCallback((target: { x: number; y: number }) => {
    setCatPos((prev) => {
      if (Math.abs(target.x - prev.x) > 3) {
        setCatFacingLeft(target.x < prev.x);
      }
      return target;
    });
  }, []);

  // 1. Petting Kicia directly
  const handleTapKicia = () => {
    if (activity === 'sleep') {
      // Gently wake Kicia up
      clearScheduled();
      setActivity('idle');
      setPose('happy');
      sfx.pop();
      spawnParticles(['☀️', '💕'], BED_POS.x, BED_POS.y - 12, 5);
      schedule(() => setPose('idle'), 900);
      return;
    }
    if (activity !== 'idle') return;
    petSfx.meow();
    schedule(() => petSfx.purr(), 260);
    setPose('happy');
    spawnParticles(['💖', '💕', '✨'], catPos.x, catPos.y - 14, 6);
    recordCare(2);
    schedule(() => {
      if (activityRef.current === 'idle') setPose('idle');
    }, 950);
  };

  // 2. Yarn Ball Play — ball rolls & bounces, Kicia hops after it and bats it!
  const handlePlayYarn = () => {
    if (activity !== 'idle') return;
    clearScheduled();
    setActivity('yarn');
    setPose('jump');
    petSfx.boing();

    const hop1 = { x: 64, y: 80 };
    const hop2 = { x: 34, y: 76 };
    const hop3 = { x: 56, y: 84 };

    // Kick 1
    setYarnPos(hop1);
    setYarnRot((r) => r + 320);
    schedule(() => {
      moveCatTo({ x: hop1.x - 6, y: hop1.y - 6 });
    }, 180);

    // Kicia bats yarn to left
    schedule(() => {
      petSfx.boing();
      spawnParticles(['🧶', '🐾', '✨'], hop1.x, hop1.y - 8, 5);
      setYarnPos(hop2);
      setYarnRot((r) => r - 360);
    }, 780);

    schedule(() => {
      moveCatTo({ x: hop2.x + 6, y: hop2.y - 5 });
    }, 950);

    // Kicia bats yarn one more time
    schedule(() => {
      petSfx.boing();
      spawnParticles(['⭐', '💕'], hop2.x, hop2.y - 8, 5);
      setYarnPos(hop3);
      setYarnRot((r) => r + 260);
    }, 1550);

    // Return yarn & Kicia to cozy spots
    schedule(() => {
      setYarnPos({ x: 31, y: 83 });
      moveCatTo(BED_POS);
      setPose('happy');
      petSfx.purr();
      recordCare(3, 'play');
    }, 2250);

    schedule(() => {
      setActivity('idle');
      setPose('idle');
      setCatFacingLeft(false);
    }, 3050);
  };

  // 3. Wind-Up Mouse Chase — mouse scurries zig-zag across floor, Kicia chases & catches!
  const handleChaseMouse = () => {
    if (activity !== 'idle') return;
    clearScheduled();
    setActivity('mouse');
    setPose('jump');
    petSfx.squeak();

    const p1 = { x: 26, y: 78 };
    const p2 = { x: 74, y: 69 };
    const p3 = { x: 46, y: 84 };

    setMouseFacingLeft(true);
    setMousePos(p1);
    schedule(() => moveCatTo({ x: p1.x + 8, y: p1.y - 4 }), 180);

    schedule(() => {
      petSfx.squeak();
      setMouseFacingLeft(false);
      setMousePos(p2);
    }, 820);
    schedule(() => moveCatTo({ x: p2.x - 8, y: p2.y - 3 }), 1000);

    schedule(() => {
      petSfx.squeak();
      setMouseFacingLeft(true);
      setMousePos(p3);
    }, 1620);
    schedule(() => moveCatTo({ x: p3.x, y: p3.y - 4 }), 1800);

    // Caught it!
    schedule(() => {
      sfx.success();
      spawnParticles(['🐾', '⭐', '💖', '✨'], p3.x, p3.y - 10, 7);
      setPose('happy');
      setMousePos({ x: 66, y: 85 });
      moveCatTo(BED_POS);
      recordCare(3, 'play');
    }, 2400);

    schedule(() => {
      setActivity('idle');
      setPose('idle');
      setCatFacingLeft(false);
    }, 3200);
  };

  // 4. Feeding at the Bowl — Kicia walks to the bowl, eats with crunch sound, bowl empties
  const handleFeed = () => {
    if (activity !== 'idle') return;
    clearScheduled();
    setActivity('eat');
    setBowlFull(true);
    setPose('jump');
    moveCatTo({ x: BOWL_POS.x - 5, y: BOWL_POS.y - 8 });

    schedule(() => {
      setPose('eat');
      petSfx.crunch();
      spawnParticles(['🐟', '✨'], BOWL_POS.x, BOWL_POS.y - 14, 5);
    }, 550);

    schedule(() => {
      petSfx.crunch();
      spawnParticles(['💛', '😋'], BOWL_POS.x, BOWL_POS.y - 14, 4);
    }, 1250);

    schedule(() => {
      setBowlFull(false);
      setPose('happy');
      petSfx.purr();
      spawnParticles(['💖', '✨'], BOWL_POS.x - 4, BOWL_POS.y - 16, 6);
      recordCare(3, 'feed');
    }, 1950);

    schedule(() => {
      moveCatTo(BED_POS);
    }, 2450);

    schedule(() => {
      setActivity('idle');
      setPose('idle');
      setCatFacingLeft(false);
      setBowlFull(true);
    }, 3150);
  };

  // 5. Litter Box — Kicia walks to litter box, then Zuzia picks 💩 or 💧!
  const handleGoToLitter = () => {
    if (activity !== 'idle') return;
    clearScheduled();
    setActivity('litter-wait');
    setLitterChoice(null);
    setPose('idle');
    petSfx.meow();
    moveCatTo({ x: LITTER_POS.x + 2, y: LITTER_POS.y - 9 });
  };

  const handleLitterChoice = (kind: 'poop' | 'pee') => {
    if (activity !== 'litter-wait') return;
    setActivity('litter-busy');
    setLitterChoice(kind);
    petSfx.litterAction(kind);
    setPose('happy');
    spawnParticles(kind === 'poop' ? ['💩', '💨'] : ['💧', '💦'], LITTER_POS.x + 2, LITTER_POS.y - 12, 5);

    // Bury the litter with energetic paw scratches & dust puffs!
    schedule(() => {
      setPose('jump');
      petSfx.litterScratch();
      spawnParticles(['💨', '✨', '💨'], LITTER_POS.x + 2, LITTER_POS.y - 4, 6);
    }, 1150);

    schedule(() => {
      setLitterChoice(null);
      setPose('happy');
      sfx.success();
      spawnParticles(['✨', '🌟', '💖'], LITTER_POS.x + 2, LITTER_POS.y - 14, 6);
      recordCare(3, 'wash');
      moveCatTo(BED_POS);
    }, 2150);

    schedule(() => {
      setActivity('idle');
      setPose('idle');
      setCatFacingLeft(false);
    }, 2900);
  };

  // 6. Real Sleep Mode — Kicia walks to bed, curls up in kicia-sleep.png, dream cloud opens!
  const handleToggleSleep = () => {
    clearScheduled();
    if (activity === 'sleep') {
      setActivity('idle');
      setPose('happy');
      petSfx.meow();
      spawnParticles(['☀️', '✨'], BED_POS.x, BED_POS.y - 14, 5);
      schedule(() => setPose('idle'), 800);
      return;
    }

    setActivity('sleep');
    moveCatTo(BED_POS);
    setCatFacingLeft(false);
    petSfx.lullaby();
    schedule(() => {
      setPose('sleep');
    }, 420);
  };

  const handleExitDream = (starsEarned: number) => {
    setActiveDream(null);
    if (starsEarned > 0 && onEarnDreamReward) {
      onEarnDreamReward(starsEarned * 2, starsEarned);
      sfx.fanfare();
    } else {
      sfx.back();
    }
    // Wake Kicia gently after her dream
    setActivity('idle');
    setPose('happy');
    schedule(() => setPose('idle'), 1100);
  };

  // Render active dream mini-game full-screen
  if (activeDream === 'ball') {
    return <DreamBallGame unlockedCardIds={unlockedCardIds} onExit={handleExitDream} />;
  }
  if (activeDream === 'bowling') {
    return <DreamBowlingGame onExit={handleExitDream} />;
  }
  if (activeDream === 'runner') {
    return <DreamRunnerGame unlockedCardIds={unlockedCardIds} onExit={handleExitDream} />;
  }

  const isSleeping = activity === 'sleep';

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto px-2 md:px-5 pb-3 pt-1 overflow-hidden">
      {/* Minimal Icon-Only Top HUD (Zero Text!) */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2" aria-label="Back">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Hearts Progress */}
        <div className="flex items-center gap-1.5 bg-plum-900/90 border-2 border-candy-pink/60 rounded-2xl px-3.5 py-2 shadow-lg">
          {Array.from({ length: 5 }, (_, i) => (
            <Heart
              key={i}
              className={`w-5 h-5 transition-transform ${
                i < filledHearts
                  ? 'fill-candy-pink text-candy-pink scale-105'
                  : 'text-white/25'
              }`}
            />
          ))}
        </div>

        {/* Right controls: Sleep/Wake Moon + Daily Star Pill */}
        <div className="flex items-center gap-2">
          <div
            className={`px-2.5 py-2 rounded-2xl text-xs font-extrabold flex items-center gap-1 border ${
              dailyAlreadyClaimed
                ? 'bg-emerald-950/80 border-candy-mint/60 text-candy-mint'
                : 'bg-plum-900/90 border-candy-gold/60 text-candy-gold'
            }`}
          >
            {dailyAlreadyClaimed ? (
              <Check className="w-4 h-4 stroke-[3]" />
            ) : (
              <>
                <Star className="w-4 h-4 fill-candy-gold" />
                <span>{Math.min(sessionActions, 3)}/3</span>
              </>
            )}
          </div>

          <GameButton
            variant={isSleeping ? 'gold' : 'purple'}
            onClick={handleToggleSleep}
            className="px-3 py-2"
            aria-label="Sleep"
          >
            {isSleeping ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
          </GameButton>
        </div>
      </div>

      {/* Interactive Room Stage — Tap Objects Directly! */}
      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-pink/60 shadow-2xl bg-plum-950 select-none">
        {/* Background Room */}
        <img
          src="/pet/kicia-room.jpg"
          alt=""
          draggable={false}
          className="absolute inset-0 w-full h-full object-cover object-center"
        />

        {/* Cozy Nighttime Dimming + Starry Overlay */}
        <motion.div
          animate={{ opacity: isSleeping ? 0.56 : 0 }}
          transition={{ duration: 0.6 }}
          className="absolute inset-0 bg-indigo-950 pointer-events-none z-10"
        />

        {/* === DREAM CLOUD ABOVE SLEEPING KICIA (3 Playable Dream Games!) === */}
        <AnimatePresence>
          {isSleeping && (
            <motion.div
              initial={{ opacity: 0, scale: 0.5, y: 24 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6, y: 16 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              className="absolute left-1/2 -translate-x-1/2 top-[7%] sm:top-[9%] z-30 flex flex-col items-center"
            >
              {/* Fluffy Dream Cloud */}
              <div className="relative bg-white/95 backdrop-blur-md border-4 border-purple-300 rounded-[2.6rem] px-5 py-4 sm:px-7 sm:py-5 shadow-[0_12px_35px_rgba(168,85,247,0.45)] flex items-center gap-3 sm:gap-5">
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    sfx.pop();
                    setActiveDream('ball');
                  }}
                  aria-label="Dream Ball"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-pink-400 to-rose-500 border-4 border-pink-200 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer"
                >
                  🩷
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    sfx.pop();
                    setActiveDream('bowling');
                  }}
                  aria-label="Dream Bowling"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-amber-300 to-orange-500 border-4 border-amber-100 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer"
                >
                  🎳
                </motion.button>

                <motion.button
                  type="button"
                  whileHover={{ scale: 1.12 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => {
                    sfx.pop();
                    setActiveDream('runner');
                  }}
                  aria-label="Dream Runner"
                  className="w-16 h-16 sm:w-20 sm:h-20 rounded-full bg-gradient-to-b from-emerald-400 to-teal-500 border-4 border-emerald-200 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer"
                >
                  🌈
                </motion.button>
              </div>

              {/* Thought-bubble trail dots down toward Kicia */}
              <div className="w-5 h-5 rounded-full bg-white/90 border-2 border-purple-200 mt-1.5 shadow" />
              <div className="w-3 h-3 rounded-full bg-white/85 border border-purple-200 mt-1 shadow" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* === LITTER BOX (Bottom-Left) === */}
        <div
          style={{ left: `${LITTER_POS.x}%`, top: `${LITTER_POS.y}%` }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 flex flex-col items-center"
        >
          {/* Stylized Pastel Litter Box Tray */}
          <motion.button
            type="button"
            whileHover={{ scale: 1.07 }}
            whileTap={{ scale: 0.93 }}
            onClick={handleGoToLitter}
            aria-label="Litter box"
            className="relative z-30 w-24 h-14 sm:w-32 sm:h-16 rounded-2xl bg-gradient-to-b from-teal-200 to-teal-400 border-3 border-teal-100 shadow-xl flex items-center justify-center cursor-pointer"
          >
            {/* Sand bed inside */}
            <div className="w-[82%] h-[62%] rounded-xl bg-amber-100/95 border border-amber-300/80 shadow-inner flex items-center justify-center text-xl">
              {litterChoice === 'poop' ? '💩' : litterChoice === 'pee' ? '💧' : '🐾'}
            </div>
          </motion.button>
        </div>

        {/* === 💩 / 💧 Choice Popup above Kicia & litter box (outside z-10/z-20 stacking context) === */}
        <AnimatePresence>
          {activity === 'litter-wait' && !isSleeping && (
            <motion.div
              initial={{ opacity: 0, scale: 0.6, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.6 }}
              style={{
                left: `${Math.min(76, Math.max(24, catPos.x))}%`,
                top: '18%',
              }}
              className="absolute -translate-x-1/2 z-40 flex items-center gap-2.5 bg-white/95 border-3 border-candy-mint rounded-3xl px-3 py-2 shadow-2xl"
            >
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => handleLitterChoice('poop')}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-3xl sm:text-4xl shadow cursor-pointer"
                aria-label="Poop"
              >
                💩
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => handleLitterChoice('pee')}
                className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-sky-100 border-2 border-sky-400 flex items-center justify-center text-3xl sm:text-4xl shadow cursor-pointer"
                aria-label="Pee"
              >
                💧
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* === FOOD BOWL (Bottom-Right) === */}
        <motion.button
          type="button"
          style={{ left: `${BOWL_POS.x}%`, top: `${BOWL_POS.y}%` }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.92 }}
          onClick={handleFeed}
          aria-label="Food bowl"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-10 w-24 h-14 sm:w-28 sm:h-16 rounded-b-[2rem] rounded-t-xl bg-gradient-to-b from-sky-300 to-sky-500 border-3 border-sky-100 shadow-xl flex items-center justify-center cursor-pointer"
        >
          <div className="w-[80%] h-[58%] rounded-full bg-sky-900/25 flex items-center justify-center text-2xl sm:text-3xl">
            {bowlFull ? '🐟' : '✨'}
          </div>
        </motion.button>

        {/* === INTERACTIVE YARN BALL === */}
        <motion.button
          type="button"
          animate={{
            left: `${yarnPos.x}%`,
            top: `${yarnPos.y}%`,
            rotate: yarnRot,
          }}
          transition={{ type: 'spring', stiffness: 120, damping: 14 }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.88 }}
          onClick={handlePlayYarn}
          aria-label="Yarn ball"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-pink-100/90 border-3 border-pink-400 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer"
        >
          🧶
        </motion.button>

        {/* === INTERACTIVE WIND-UP MOUSE === */}
        <motion.button
          type="button"
          animate={{
            left: `${mousePos.x}%`,
            top: `${mousePos.y}%`,
            scaleX: mouseFacingLeft ? 1 : -1,
          }}
          transition={{ type: 'spring', stiffness: 140, damping: 16 }}
          whileHover={{ scale: 1.15 }}
          whileTap={{ scale: 0.88 }}
          onClick={handleChaseMouse}
          aria-label="Toy mouse"
          className="absolute -translate-x-1/2 -translate-y-1/2 z-30 w-14 h-12 sm:w-16 sm:h-14 rounded-full bg-purple-100/90 border-3 border-purple-300 shadow-lg flex items-center justify-center text-3xl sm:text-4xl cursor-pointer"
        >
          🐭
        </motion.button>

        {/* === KICIA (Moves across the room & swaps poses, always visible) === */}
        <motion.div
          animate={{
            left: `${Math.min(82, Math.max(18, catPos.x))}%`,
            top: `${Math.min(78, Math.max(36, catPos.y))}%`,
          }}
          transition={{ type: 'spring', stiffness: 115, damping: 16 }}
          className="absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center pointer-events-auto"
        >
          <div className="absolute bottom-2 w-32 sm:w-44 h-6 rounded-full bg-black/25 blur-md pointer-events-none" />

          <motion.button
            type="button"
            onClick={handleTapKicia}
            aria-label="Kicia"
            animate={
              pose === 'sleep'
                ? { scaleY: [1, 0.96, 1], y: 8 }
                : pose === 'eat'
                ? { y: [0, 6, -2, 6, 0], scaleY: [1, 0.94, 1.03, 0.94, 1] }
                : pose === 'jump'
                ? { y: [0, -20, 0, -12, 0], rotate: [0, -5, 5, 0] }
                : pose === 'happy'
                ? { scale: [1, 1.07, 0.96, 1.03, 1] }
                : { y: [0, -3, 0], scaleY: [1, 1.02, 1] }
            }
            transition={
              pose === 'sleep'
                ? { duration: 3.2, repeat: Infinity, ease: 'easeInOut' }
                : pose === 'eat' || pose === 'jump'
                ? { duration: 0.65, repeat: Infinity, ease: 'easeInOut' }
                : { duration: 2.6, repeat: Infinity, ease: 'easeInOut' }
            }
            whileTap={{ scale: 0.9 }}
            className="relative w-36 h-36 sm:w-48 sm:h-48 md:w-56 md:h-56 cursor-pointer focus:outline-none"
          >
            <div
              className="w-full h-full transition-transform duration-200"
              style={{ transform: catFacingLeft ? 'scaleX(-1)' : 'scaleX(1)' }}
            >
              <img
                src={`${POSE_SRC[pose] || '/pet/kicia.png'}?v=097`}
                alt="Kicia"
                draggable={false}
                onError={(e) => {
                  const img = e.currentTarget;
                  if (!img.dataset.fallback) {
                    img.dataset.fallback = '1';
                    img.src = '/pet/kicia.png';
                  }
                }}
                className="w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.35)]"
              />
            </div>
          </motion.button>
        </motion.div>

        {/* === FLOATING PARTICLES === */}
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 1, scale: 0.6, y: 0 }}
              animate={{ opacity: 0, scale: 1.4, y: -68 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 1.05, ease: 'easeOut' }}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className="absolute z-30 text-2xl sm:text-3xl pointer-events-none drop-shadow"
            >
              {p.emoji}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
