import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Heart, Sparkles, Star } from 'lucide-react';
import { Locale } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface DollsRoomScreenProps {
  locale: Locale;
  friendshipPoints: number;
  rewardClaimedAt: number;
  onRecordPlay: (pointsGain: number, claimDailyBonus: boolean) => void;
  onExit: () => void;
}

type DollAction = 'tap-oliwia' | 'tap-kruszynka' | 'tea' | 'blocks' | 'hug' | 'dance' | 'nap';
type RugProp = 'none' | 'tea' | 'blocks';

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

const DIALOGUES: Record<Locale, Record<DollAction, Array<[string, string]>>> = {
  pl: {
    'tap-oliwia': [
      ['Cześć Kruszynko! 💕', 'Hej Oliwia! Bawimy się? 🥰'],
      ['Ładna spódniczka! ✨', 'A Ty masz super biedronki! 🐞'],
      ['Chodź do mnie! 💖', 'Już biegnę! 🎀'],
    ],
    'tap-kruszynka': [
      ['Oliwia, pobawmy się! 🎉', 'Tak! Co robimy? 💕'],
      ['Moje kotki mówią miau! 🐱', 'Hihi, jakie słodkie! 🥰'],
      ['Lubię nasz pokój! ✨', 'Ja też, Kruszynko! 💖'],
    ],
    tea: [
      ['Napijesz się herbatki? 🫖', 'Tak, i poproszę babeczkę! 🧁'],
      ['Nalewam ciepłej herbatki! ☕', 'Mniam, jakie pyszne ciastko! 🍪'],
      ['Przyjęcie u lalek! 🎀', 'Najlepsza herbatka! 💕'],
    ],
    blocks: [
      ['Budujemy wysoką wieżę! 🧱', 'Uwaga, dokładam klocek! ⭐'],
      ['Ale rośnie! 🎉', 'Jeszcze wyżej, Oliwia! 🧱'],
      ['Hihi, ale frajda! ✨', 'Zbudujmy zamek! 🏰'],
    ],
    hug: [
      ['Wielki przytulas! 💖', 'Kocham Cię, Oliwia! 🥰'],
      ['Najlepsze przyjaciółki! 💕', 'Na zawsze razem! 🎀'],
    ],
    dance: [
      ['Zatańczmy razem! 🎵', 'Raz, dwa, trzy — obrót! 💃'],
      ['Ale fajna muzyka! 🎶', 'Tańczymy w kółko! ✨'],
    ],
    nap: [
      ['Dobranoc, Kruszynko... 🌙', 'Słodkich snów, Oliwia... 💤'],
    ],
  },
  en: {
    'tap-oliwia': [
      ['Hi Kruszynka! 💕', 'Hey Oliwia! Let’s play! 🥰'],
      ['Cute tutu skirt! ✨', 'Love your ladybugs! 🐞'],
    ],
    'tap-kruszynka': [
      ['Oliwia, let’s play! 🎉', 'Yay! What shall we do? 💕'],
      ['My kitties say meow! 🐱', 'Hehe, so cute! 🥰'],
    ],
    tea: [
      ['Would you like some tea? 🫖', 'Yes, and a cupcake please! 🧁'],
      ['Tea party time! ☕', 'Yummy cookies! 🍪'],
    ],
    blocks: [
      ['Let’s build a tall tower! 🧱', 'Adding another block! ⭐'],
      ['Look how high it is! 🎉', 'Let’s make a castle! 🏰'],
    ],
    hug: [
      ['Big hug! 💖', 'Best friends forever! 🥰'],
      ['So cozy! 💕', 'Love you! 🎀'],
    ],
    dance: [
      ['Let’s dance together! 🎵', 'Spin around! 💃'],
      ['Love this music! 🎶', 'So much fun! ✨'],
    ],
    nap: [
      ['Goodnight... 🌙', 'Sweet dreams... 💤'],
    ],
  },
  nl: {
    'tap-oliwia': [
      ['Hoi Kruszynka! 💕', 'Hoi Oliwia! Gaan we spelen? 🥰'],
      ['Mooie rok! ✨', 'Wat een lieve jurk! 🐞'],
    ],
    'tap-kruszynka': [
      ['Oliwia, kom spelen! 🎉', 'Ja leuk! Wat gaan we doen? 💕'],
      ['Mijn katjes zeggen miauw! 🐱', 'Hihi, zo lief! 🥰'],
    ],
    tea: [
      ['Wil je een kopje thee? 🫖', 'Ja, met een cupcake! 🧁'],
      ['Theefeestje! ☕', 'Lekkere koekjes! 🍪'],
    ],
    blocks: [
      ['We bouwen een toren! 🧱', 'Nog een blokje erop! ⭐'],
      ['Kijk hoe hoog! 🎉', 'Een echt kasteel! 🏰'],
    ],
    hug: [
      ['Dikke knuffel! 💖', 'Beste vriendinnetjes! 🥰'],
      ['Lekker warm! 💕', 'Lief! 🎀'],
    ],
    dance: [
      ['Samen dansen! 🎵', 'Rondje draaien! 💃'],
      ['Leuke muziek! 🎶', 'Joepie! ✨'],
    ],
    nap: [
      ['Welterusten... 🌙', 'Zoete dromen... 💤'],
    ],
  },
};

const BLOCK_COLORS = [
  'bg-pink-400 border-pink-200',
  'bg-sky-400 border-sky-200',
  'bg-amber-300 border-amber-100',
  'bg-emerald-400 border-emerald-200',
  'bg-violet-400 border-violet-200',
];

export const DollsRoomScreen: React.FC<DollsRoomScreenProps> = ({
  locale,
  friendshipPoints,
  rewardClaimedAt,
  onRecordPlay,
  onExit,
}) => {
  const t = UI_TEXT[locale];

  const [isNapping, setIsNapping] = useState(false);
  const [activeAnim, setActiveAnim] = useState<DollAction | null>(null);
  const [rugProp, setRugProp] = useState<RugProp>('none');
  const [blockHeight, setBlockHeight] = useState(0);
  const [oliwiaSpeech, setOliwiaSpeech] = useState('');
  const [kruszynkaSpeech, setKruszynkaSpeech] = useState('');
  const [particles, setParticles] = useState<FloatingParticle[]>([]);
  const [sessionActions, setSessionActions] = useState(0);
  const [showDailyToast, setShowDailyToast] = useState(false);

  const particleIdRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const friendshipLevel = Math.floor(friendshipPoints / 15) + 1;
  const filledHearts = Math.min(5, Math.max(1, Math.floor(((friendshipPoints % 15) / 15) * 5) + 1));
  const dailyAlreadyClaimed = useMemo(
    () => isSameCalendarDay(rewardClaimedAt, Date.now()),
    [rewardClaimedAt]
  );

  const spawnParticles = useCallback(
    (emojis: string[], count = 7, centerX = 50) => {
      const created: FloatingParticle[] = Array.from({ length: count }, (_, idx) => ({
        id: particleIdRef.current++,
        emoji: emojis[idx % emojis.length],
        x: Math.max(14, Math.min(86, centerX - 24 + Math.random() * 48)),
        y: 34 + Math.random() * 26,
      }));
      setParticles((prev) => [...prev.slice(-16), ...created]);
      schedule(() => {
        const ids = new Set(created.map((p) => p.id));
        setParticles((prev) => prev.filter((p) => !ids.has(p.id)));
      }, 1200);
    },
    [schedule]
  );

  const showDialogue = useCallback(
    (pair: [string, string], oliwiaFirst = true) => {
      if (oliwiaFirst) {
        setOliwiaSpeech(pair[0]);
        setKruszynkaSpeech('');
        schedule(() => setKruszynkaSpeech(pair[1]), 480);
      } else {
        setKruszynkaSpeech(pair[0]);
        setOliwiaSpeech('');
        schedule(() => setOliwiaSpeech(pair[1]), 480);
      }
      schedule(() => {
        setOliwiaSpeech('');
        setKruszynkaSpeech('');
      }, 2800);
    },
    [schedule]
  );

  const triggerAction = useCallback(
    (action: DollAction) => {
      const list = DIALOGUES[locale][action];
      const pair = list[Math.floor(Math.random() * list.length)];

      if (action === 'nap') {
        const nextNap = !isNapping;
        setIsNapping(nextNap);
        if (nextNap) {
          sfx.back();
          setActiveAnim(null);
          showDialogue(pair, true);
          spawnParticles(['💤', '🌙', '✨'], 6, 50);
        } else {
          sfx.pop();
          setOliwiaSpeech(locale === 'pl' ? 'Dzień dobry! ☀️' : locale === 'nl' ? 'Goedemorgen! ☀️' : 'Good morning! ☀️');
          setKruszynkaSpeech(locale === 'pl' ? 'Czas na zabawę! 💕' : locale === 'nl' ? 'Tijd om te spelen! 💕' : 'Play time! 💕');
          schedule(() => {
            setOliwiaSpeech('');
            setKruszynkaSpeech('');
          }, 2000);
        }
        return;
      }

      if (isNapping) setIsNapping(false);

      setActiveAnim(action);
      schedule(() => setActiveAnim((cur) => (cur === action ? null : cur)), action === 'hug' || action === 'dance' ? 1100 : 750);

      if (action === 'tap-oliwia') {
        sfx.pop();
        showDialogue(pair, true);
        spawnParticles(['💕', '🐞', '✨'], 5, 32);
      } else if (action === 'tap-kruszynka') {
        sfx.pop();
        showDialogue(pair, false);
        spawnParticles(['💖', '🐱', '✨'], 5, 68);
      } else if (action === 'tea') {
        sfx.success();
        setRugProp('tea');
        showDialogue(pair, true);
        spawnParticles(['🫖', '🧁', '🍪', '💕'], 7, 50);
      } else if (action === 'blocks') {
        setRugProp('blocks');
        setBlockHeight((prev) => {
          if (prev >= 5) {
            sfx.rainbow();
            spawnParticles(['💥', '⭐', '🎉', '🧱'], 9, 50);
            setOliwiaSpeech(locale === 'pl' ? 'Bum! Jeszcze raz! 🎉' : locale === 'nl' ? 'Boem! Nog een keer! 🎉' : 'Boom! Again! 🎉');
            setKruszynkaSpeech('Hihi! ⭐');
            schedule(() => {
              setOliwiaSpeech('');
              setKruszynkaSpeech('');
            }, 2200);
            return 1;
          }
          sfx.pop();
          showDialogue(pair, prev % 2 === 0);
          spawnParticles(['🧱', '⭐', '✨'], 5, 50);
          return prev + 1;
        });
      } else if (action === 'hug') {
        sfx.success();
        showDialogue(pair, true);
        spawnParticles(['💖', '💕', '🥰', '❤️'], 10, 50);
      } else if (action === 'dance') {
        sfx.rainbow();
        showDialogue(pair, true);
        spawnParticles(['🎵', '🎶', '✨', '💃'], 8, 50);
      }

      const nextCount = sessionActions + 1;
      setSessionActions(nextCount);
      const shouldClaimDaily = !dailyAlreadyClaimed && nextCount >= 3;
      const gain = action === 'hug' || action === 'tea' ? 3 : 2;
      onRecordPlay(gain, shouldClaimDaily);

      if (shouldClaimDaily) {
        sfx.fanfare();
        setShowDailyToast(true);
        schedule(() => setShowDailyToast(false), 2600);
      }
    },
    [locale, isNapping, sessionActions, dailyAlreadyClaimed, onRecordPlay, showDialogue, spawnParticles, schedule]
  );

  const isHugging = activeAnim === 'hug';

  return (
    <div className="flex flex-col h-full w-full max-w-5xl mx-auto px-2 md:px-5 pb-3 pt-1 overflow-hidden">
      {/* Top HUD */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Friendship Pill */}
        <div className="flex items-center gap-2 bg-plum-900/90 border-2 border-candy-pink/60 rounded-2xl px-3 py-1.5 shadow-lg">
          <span className="text-white font-extrabold text-xs sm:text-sm md:text-base whitespace-nowrap">
            🎀 Oliwia &amp; Kruszynka
          </span>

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

          <div className="text-xs font-extrabold text-candy-gold bg-plum-950/80 px-2 py-0.5 rounded-xl border border-candy-gold/40 whitespace-nowrap">
            {t.petLoveLevel} {friendshipLevel}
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

      {/* Interactive Doll Playroom Stage */}
      <div className="relative flex-1 min-h-0 rounded-[2rem] overflow-hidden border-4 border-candy-pink/60 shadow-2xl bg-plum-950 select-none">
        {/* Room Background */}
        <img
          src="/dolls/dolls-room.jpg"
          alt="Dolls playroom"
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
              <span>{t.dollsDailyBonusToast} (+20 XP, +10 ⭐)</span>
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
              className="absolute left-1/2 -translate-x-1/2 top-[18%] z-20 pointer-events-none"
            >
              <motion.div
                animate={{ y: [0, -16, 0], opacity: [0.6, 1, 0.6] }}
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

        {/* Oliwia's Speech Bubble (Left) */}
        <AnimatePresence>
          {oliwiaSpeech && (
            <motion.div
              key={oliwiaSpeech}
              initial={{ opacity: 0, y: 8, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="absolute left-[6%] sm:left-[14%] top-[12%] md:top-[15%] z-20 max-w-[44%] bg-white/95 text-plum-950 font-extrabold text-xs sm:text-sm md:text-base px-3 py-1.5 rounded-2xl shadow-xl border-2 border-pink-400"
            >
              {oliwiaSpeech}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Kruszynka's Speech Bubble (Right) */}
        <AnimatePresence>
          {kruszynkaSpeech && (
            <motion.div
              key={kruszynkaSpeech}
              initial={{ opacity: 0, y: 8, scale: 0.85 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className="absolute right-[6%] sm:right-[14%] top-[21%] md:top-[22%] z-20 max-w-[44%] bg-white/95 text-plum-950 font-extrabold text-xs sm:text-sm md:text-base px-3 py-1.5 rounded-2xl shadow-xl border-2 border-sky-400"
            >
              {kruszynkaSpeech}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Interactive Center Rug Prop (Tea Party Tray OR Block Tower) */}
        <AnimatePresence>
          {rugProp === 'tea' && !isHugging && (
            <motion.button
              key="prop-tea"
              type="button"
              initial={{ opacity: 0, scale: 0.5, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.5 }}
              whileTap={{ scale: 0.9 }}
              onClick={() => triggerAction('tea')}
              className="absolute left-1/2 -translate-x-1/2 bottom-[8%] md:bottom-[10%] z-20 bg-amber-100/95 border-2 border-amber-300 rounded-2xl px-3 py-1.5 shadow-xl flex items-center gap-1.5 text-xl sm:text-2xl md:text-3xl cursor-pointer"
            >
              <span>🫖</span>
              <span>🧁</span>
              <span>🍪</span>
            </motion.button>
          )}

          {rugProp === 'blocks' && blockHeight > 0 && !isHugging && (
            <motion.button
              key="prop-blocks"
              type="button"
              initial={{ opacity: 0, scale: 0.7 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.5 }}
              whileTap={{ scale: 0.92 }}
              onClick={() => triggerAction('blocks')}
              className="absolute left-1/2 -translate-x-1/2 bottom-[9%] md:bottom-[11%] z-20 flex flex-col-reverse items-center gap-0.5 cursor-pointer"
            >
              {Array.from({ length: blockHeight }, (_, idx) => (
                <motion.div
                  key={idx}
                  initial={{ y: -24, opacity: 0, scale: 0.8 }}
                  animate={{ y: 0, opacity: 1, scale: 1 }}
                  className={`w-10 h-6 sm:w-12 sm:h-7 rounded-lg border-2 shadow-md flex items-center justify-center text-xs font-black text-white ${BLOCK_COLORS[idx % BLOCK_COLORS.length]}`}
                >
                  {idx === blockHeight - 1 ? '⭐' : ''}
                </motion.div>
              ))}
            </motion.button>
          )}
        </AnimatePresence>

        {/* OLIWIA (Left Doll — Pink Ladybug Dress) */}
        <motion.div
          animate={{
            x: isHugging ? '22%' : '0%',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="absolute left-[8%] sm:left-[15%] md:left-[18%] bottom-[13%] md:bottom-[15%] z-10 flex flex-col items-center"
        >
          <div className="absolute bottom-5 w-28 sm:w-36 md:w-44 h-6 rounded-full bg-black/20 blur-md pointer-events-none" />

          <motion.button
            type="button"
            onClick={() => triggerAction('tap-oliwia')}
            aria-label="Oliwia"
            animate={
              activeAnim === 'dance'
                ? { y: [0, -24, 0, -18, 0], rotate: [-7, 7, -7, 7, 0] }
                : activeAnim === 'hug'
                ? { rotate: [0, 8, 6, 0], scale: [1, 1.07, 1.04, 1] }
                : activeAnim === 'tea' || activeAnim === 'blocks'
                ? { y: [0, -16, 0], scale: [1, 1.05, 1] }
                : activeAnim === 'tap-oliwia'
                ? { scale: [1, 1.12, 0.93, 1.04, 1] }
                : isNapping
                ? { scaleY: [1, 0.96, 1] }
                : { y: [0, -3, 0] }
            }
            transition={
              activeAnim
                ? { duration: 0.65, ease: 'easeInOut' }
                : { duration: isNapping ? 3.2 : 2.7, repeat: Infinity, ease: 'easeInOut' }
            }
            whileTap={{ scale: 0.92 }}
            className="relative w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 cursor-pointer focus:outline-none"
          >
            <img
              src="/dolls/oliwia.png"
              alt="Oliwia"
              draggable={false}
              className={`w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)] transition-all duration-300 ${
                isNapping ? 'brightness-90' : ''
              }`}
            />
          </motion.button>

          <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-pink-500/90 text-white text-[11px] sm:text-xs font-extrabold shadow border border-white/40">
            Oliwia
          </span>
        </motion.div>

        {/* KRUSZYNKA (Right Doll — Striped Cat Top & Tulle Skirt) */}
        <motion.div
          animate={{
            x: isHugging ? '-22%' : '0%',
          }}
          transition={{ type: 'spring', stiffness: 220, damping: 18 }}
          className="absolute right-[8%] sm:right-[15%] md:right-[18%] bottom-[13%] md:bottom-[15%] z-10 flex flex-col items-center"
        >
          <div className="absolute bottom-5 w-28 sm:w-36 md:w-44 h-6 rounded-full bg-black/20 blur-md pointer-events-none" />

          <motion.button
            type="button"
            onClick={() => triggerAction('tap-kruszynka')}
            aria-label="Kruszynka"
            animate={
              activeAnim === 'dance'
                ? { y: [0, -18, 0, -24, 0], rotate: [7, -7, 7, -7, 0] }
                : activeAnim === 'hug'
                ? { rotate: [0, -8, -6, 0], scale: [1, 1.07, 1.04, 1] }
                : activeAnim === 'tea' || activeAnim === 'blocks'
                ? { y: [0, -14, 0], scale: [1, 1.05, 1] }
                : activeAnim === 'tap-kruszynka'
                ? { scale: [1, 1.12, 0.93, 1.04, 1] }
                : isNapping
                ? { scaleY: [1, 0.96, 1] }
                : { y: [0, -3, 0] }
            }
            transition={
              activeAnim
                ? { duration: 0.65, ease: 'easeInOut' }
                : { duration: isNapping ? 3.4 : 2.9, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }
            }
            whileTap={{ scale: 0.92 }}
            className="relative w-36 h-36 sm:w-48 sm:h-48 md:w-60 md:h-60 cursor-pointer focus:outline-none"
          >
            <img
              src="/dolls/kruszynka.png"
              alt="Kruszynka"
              draggable={false}
              className={`w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(0,0,0,0.3)] transition-all duration-300 ${
                isNapping ? 'brightness-90' : ''
              }`}
            />
          </motion.button>

          <span className="mt-0.5 px-2.5 py-0.5 rounded-full bg-sky-500/90 text-white text-[11px] sm:text-xs font-extrabold shadow border border-white/40">
            Kruszynka
          </span>
        </motion.div>
      </div>

      {/* Bottom 5 Shared Play Buttons */}
      <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 mt-2.5 shrink-0">
        {[
          {
            id: 'tea' as DollAction,
            emoji: '🫖',
            label: t.dollsActTea,
            style: 'from-sky-400 to-sky-600 border-sky-200',
          },
          {
            id: 'blocks' as DollAction,
            emoji: '🧱',
            label: t.dollsActBlocks,
            style: 'from-amber-400 to-orange-500 border-amber-200',
          },
          {
            id: 'hug' as DollAction,
            emoji: '💖',
            label: t.dollsActHug,
            style: 'from-pink-400 to-rose-500 border-pink-200',
          },
          {
            id: 'dance' as DollAction,
            emoji: '🎵',
            label: t.dollsActDance,
            style: 'from-emerald-400 to-teal-600 border-emerald-200',
          },
          {
            id: 'nap' as DollAction,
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
