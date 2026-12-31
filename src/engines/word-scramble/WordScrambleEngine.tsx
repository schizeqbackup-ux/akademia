import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Lightbulb,
  Volume2,
  Sparkles,
  RotateCcw,
  Eye,
  ArrowRight,
} from 'lucide-react';
import {
  EngineResult,
  Locale,
  WordAttemptRecord,
  WordEntry,
  WordPack,
} from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import {
  buildScrambledTiles,
  LetterTile,
  normalizeForGame,
} from '../../shared/utils/text';
import { sfx, speakWord } from '../../shared/utils/audio';
import { Illustration } from '../../content/illustrations';
import { GameButton } from '../../shared/components/GameButton';

interface Props {
  pack: WordPack;
  locale: Locale;
  ignoreDiacritics: boolean;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

interface QueueItem {
  entry: WordEntry;
  isRetry: boolean;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WordScrambleEngine: React.FC<Props> = ({
  pack,
  locale,
  ignoreDiacritics,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];

  const [queue, setQueue] = useState<QueueItem[]>(() =>
    pack.entries.map((entry) => ({ entry, isRetry: false }))
  );
  const [index, setIndex] = useState(0);

  // Round accumulators
  const [hintsUsedTotal, setHintsUsedTotal] = useState(0);
  const [starsEarnedTotal, setStarsEarnedTotal] = useState(0);
  const wordEventsRef = useRef<WordAttemptRecord[]>([]);
  const pendingTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimersRef.current = [];
    };
  }, []);

  // Per-word state
  const [wordMistakes, setWordMistakes] = useState(0);
  const [wordHintClicks, setWordHintClicks] = useState(0);
  const [autoFillUsed, setAutoFillUsed] = useState(false);
  const [dirtyAfterWrong, setDirtyAfterWrong] = useState(true);

  // Cooldowns (in seconds)
  const [checkCooldown, setCheckCooldown] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [learnCooldown, setLearnCooldown] = useState(0);

  const currentItem = queue[index];
  const entry = currentItem.entry;
  const rawWord = entry.words[locale];
  const targetWord = useMemo(
    () => normalizeForGame(rawWord, ignoreDiacritics),
    [rawWord, ignoreDiacritics]
  );

  const [pool, setPool] = useState<LetterTile[]>([]);
  const [slots, setSlots] = useState<(LetterTile | null)[]>([]);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'correct' | 'learning'>('playing');
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);

  // Reset per-word state when moving to next item or changing language
  useEffect(() => {
    setPool(buildScrambledTiles(rawWord, ignoreDiacritics, 2));
    setSlots(Array(targetWord.length).fill(null));
    setStatus('playing');
    setWrongIndices([]);
    setWordMistakes(0);
    setWordHintClicks(0);
    setAutoFillUsed(false);
    setDirtyAfterWrong(true);
    setCheckCooldown(0);
    setHintCooldown(0);
    setLearnCooldown(0);

    const timer = setTimeout(() => speakWord(rawWord, locale), 250);
    return () => clearTimeout(timer);
  }, [index, entry.id, rawWord, targetWord.length, ignoreDiacritics, locale]);

  // Countdown tick for all cooldowns
  useEffect(() => {
    if (checkCooldown === 0 && hintCooldown === 0 && learnCooldown === 0) return;
    const interval = setInterval(() => {
      setCheckCooldown((c) => (c > 0 ? c - 1 : 0));
      setHintCooldown((c) => (c > 0 ? c - 1 : 0));
      setLearnCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [checkCooldown, hintCooldown, learnCooldown]);

  const usedIds = useMemo(
    () => new Set(slots.filter(Boolean).map((s) => s!.id)),
    [slots]
  );

  const isFull = slots.every((s) => s !== null);
  const canCheck =
    isFull &&
    status !== 'correct' &&
    status !== 'learning' &&
    checkCooldown === 0 &&
    dirtyAfterWrong;

  const canHint =
    status !== 'correct' &&
    status !== 'learning' &&
    hintCooldown === 0;

  const showSkipButton =
    wordHintClicks > 0 && status !== 'correct' && status !== 'learning';

  const advanceQueue = (
    nextQueue: QueueItem[],
    addedStars: number,
    addedHints: number
  ) => {
    const nextStars = starsEarnedTotal + addedStars;
    const nextHints = hintsUsedTotal + addedHints;
    setStarsEarnedTotal(nextStars);

    if (index + 1 < nextQueue.length) {
      setIndex((prev) => prev + 1);
    } else {
      sfx.fanfare();
      const baseXp = 30 + Math.min(20, nextStars);
      onComplete({
        completed: true,
        xpEarned: baseXp,
        starsEarned: Math.max(1, nextStars),
        hintsUsed: nextHints,
        wordEvents: wordEventsRef.current,
      });
    }
  };

  const handleTileTap = (tile: LetterTile) => {
    if (status === 'correct' || status === 'learning' || usedIds.has(tile.id)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    sfx.pop();
    const next = [...slots];
    next[emptyIdx] = tile;
    setSlots(next);
    setDirtyAfterWrong(true);
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleSlotTap = (slotIdx: number) => {
    if (status === 'correct' || status === 'learning' || !slots[slotIdx]) return;
    sfx.back();
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setDirtyAfterWrong(true);
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleClear = () => {
    if (status === 'correct' || status === 'learning') return;
    sfx.back();
    setSlots(Array(targetWord.length).fill(null));
    setDirtyAfterWrong(true);
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleCheck = () => {
    if (!canCheck) return;
    const attempt = slots.map((s) => s?.char ?? '').join('');

    if (attempt === targetWord) {
      sfx.success();
      setStatus('correct');
      setWrongIndices([]);

      // Accuracy-based stars per word
      let wordStars = 3;
      if (wordMistakes >= 3) wordStars = 1;
      else if (wordMistakes === 2 || autoFillUsed) wordStars = 2;
      if (currentItem.isRetry) {
        // Retry proves mastery, gives a small bonus if clean
        wordStars = wordMistakes === 0 && !autoFillUsed ? 2 : 1;
      }

      wordEventsRef.current.push({
        wordId: entry.id,
        wordText: rawWord,
        locale,
        solved: true,
        mistakes: wordMistakes,
        hints: wordHintClicks,
        skipped: false,
      });

      // Mastery Retry: if >= 2 mistakes or auto-filled letter on first pass, re-queue at end
      let nextQueue = queue;
      if (!currentItem.isRetry && (wordMistakes >= 2 || autoFillUsed)) {
        nextQueue = [...queue, { entry, isRetry: true }];
        setQueue(nextQueue);
      }

      const tid = window.setTimeout(() => {
        advanceQueue(nextQueue, wordStars, 0);
      }, 900);
      pendingTimersRef.current.push(tid);
    } else {
      sfx.error();
      const nextMistakes = wordMistakes + 1;
      setWordMistakes(nextMistakes);
      setStatus('wrong');
      setDirtyAfterWrong(false);
      setCheckCooldown(2);

      // After 2nd mistake on the same word: shuffle bottom tiles & re-read word
      if (nextMistakes >= 2) {
        setPool((prev) => shuffleArray(prev));
        const speakTid = window.setTimeout(() => speakWord(rawWord, locale), 350);
        pendingTimersRef.current.push(speakTid);
      }
    }
  };

  const handleHint = () => {
    if (!canHint) return;
    sfx.hint();
    setHintsUsedTotal((h) => h + 1);
    const nextClicks = wordHintClicks + 1;
    setWordHintClicks(nextClicks);
    setHintCooldown(5);

    // Step 1: Speak the word clearly
    if (nextClicks === 1) {
      speakWord(rawWord, locale);
      return;
    }

    // Step 2: Highlight wrong slots if any exist and aren't highlighted yet
    const bad: number[] = [];
    slots.forEach((s, i) => {
      if (s && s.char !== targetWord[i]) bad.push(i);
    });

    if (bad.length > 0 && wrongIndices.length === 0) {
      setWrongIndices(bad);
      return;
    }

    // Step 3: Auto-fill MAX 1 letter per word
    if (autoFillUsed) {
      // Already used the 1 auto-fill; re-read word instead
      speakWord(rawWord, locale);
      return;
    }

    const targetIdx = slots.findIndex((s, i) => !s || s.char !== targetWord[i]);
    if (targetIdx === -1) return;

    const neededChar = targetWord[targetIdx];
    const nextSlots = [...slots];
    nextSlots[targetIdx] = null;

    const currentlyUsed = new Set(nextSlots.filter(Boolean).map((s) => s!.id));
    let matchingTile = pool.find(
      (tile) => tile.char === neededChar && !currentlyUsed.has(tile.id)
    );

    if (!matchingTile) {
      const wrongPos = nextSlots.findIndex(
        (s, i) => s && s.char === neededChar && targetWord[i] !== neededChar
      );
      if (wrongPos !== -1) {
        matchingTile = nextSlots[wrongPos]!;
        nextSlots[wrongPos] = null;
      }
    }

    if (matchingTile) {
      nextSlots[targetIdx] = matchingTile;
      setSlots(nextSlots);
      setWrongIndices([]);
      setAutoFillUsed(true);
      setDirtyAfterWrong(true);
      setStatus('playing');
    }
  };

  const handleEnterLearnMode = () => {
    sfx.hint();
    setStatus('learning');
    setWrongIndices([]);
    setLearnCooldown(2);
    speakWord(rawWord, locale);
  };

  const handleAcceptLearn = () => {
    if (learnCooldown > 0) return;
    sfx.pop();

    wordEventsRef.current.push({
      wordId: entry.id,
      wordText: rawWord,
      locale,
      solved: false,
      mistakes: wordMistakes,
      hints: wordHintClicks,
      skipped: true,
    });

    // Re-queue max 1 time so the round always finishes
    let nextQueue = queue;
    if (!currentItem.isRetry) {
      nextQueue = [...queue, { entry, isRetry: true }];
      setQueue(nextQueue);
    }

    advanceQueue(nextQueue, 0, 0);
  };


  // Physical keyboard support (A-Z / Polish diacritics, Backspace, Enter, Space, Escape)
  const kbdRef = useRef({
    status,
    pool,
    slots,
    usedIds,
    canCheck,
    learnCooldown,
    rawWord,
    locale,
    ignoreDiacritics,
    handleTileTap,
    handleSlotTap,
    handleCheck,
    handleAcceptLearn,
    onExit,
  });
  kbdRef.current = {
    status,
    pool,
    slots,
    usedIds,
    canCheck,
    learnCooldown,
    rawWord,
    locale,
    ignoreDiacritics,
    handleTileTap,
    handleSlotTap,
    handleCheck,
    handleAcceptLearn,
    onExit,
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const st = kbdRef.current;

      if (e.key === 'Escape') {
        e.preventDefault();
        st.onExit();
        return;
      }

      if (e.key === ' ') {
        e.preventDefault();
        sfx.pop();
        speakWord(st.rawWord, st.locale);
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (st.status === 'learning') {
          if (st.learnCooldown === 0) st.handleAcceptLearn();
        } else if (st.canCheck) {
          st.handleCheck();
        }
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        for (let i = st.slots.length - 1; i >= 0; i--) {
          if (st.slots[i] !== null) {
            st.handleSlotTap(i);
            break;
          }
        }
        return;
      }

      if (e.key.length === 1 && /^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]$/.test(e.key)) {
        e.preventDefault();
        const ch = normalizeForGame(e.key, st.ignoreDiacritics);
        const match = st.pool.find((tile) => tile.char === ch && !st.usedIds.has(tile.id));
        if (match) {
          st.handleTileTap(match);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-5 pt-2 justify-between">
      {/* Top Game Nav */}
      <div className="flex items-center justify-between gap-2">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2 text-sm">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Progress Dots */}
        <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-[200px]">
          {queue.map((item, i) => (
            <div
              key={`${item.entry.id}-${i}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i < index
                  ? 'w-2.5 bg-candy-mint'
                  : i === index
                  ? item.isRetry
                    ? 'w-6 bg-candy-gold shadow-md shadow-candy-gold/50'
                    : 'w-6 bg-candy-pink shadow-md shadow-candy-pink/50'
                  : item.isRetry
                  ? 'w-2.5 bg-candy-gold/40'
                  : 'w-2.5 bg-plum-800'
              }`}
            />
          ))}
        </div>

        <GameButton
          variant="gold"
          onClick={handleHint}
          disabled={!canHint}
          className="px-3 py-2 text-sm min-w-[48px]"
        >
          {hintCooldown > 0 ? (
            <span className="text-sm font-bold">{hintCooldown}s</span>
          ) : (
            <Lightbulb className="w-5 h-5" />
          )}
        </GameButton>
      </div>

      {/* Responsive Content: vertical on mobile, 2-column on PC */}
      <div className="flex-1 flex flex-col justify-evenly md:grid md:grid-cols-12 md:gap-8 md:items-center min-h-0">
      {/* Picture Card */}
      <div className="md:col-span-5 flex flex-col items-center justify-center my-1">
        <motion.div
          key={`${entry.id}-${index}`}
          initial={{ scale: 0.88, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative bg-plum-900/90 border-2 border-candy-purple/40 rounded-3xl p-4 shadow-2xl flex flex-col items-center"
        >
          {currentItem.isRetry && status !== 'correct' && (
            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-candy-gold text-plum-950 text-[11px] font-bold px-3 py-0.5 rounded-full shadow whitespace-nowrap">
              {t.retryBadge}
            </div>
          )}

          <Illustration id={entry.illustrationId} className="w-28 h-28 sm:w-36 sm:h-36 md:w-44 md:h-44" />

          <div className="mt-2.5 flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                speakWord(rawWord, locale);
              }}
              className="flex items-center gap-1.5 bg-plum-800 hover:bg-plum-700 border border-white/10 px-3.5 py-1.5 rounded-full text-sm font-semibold text-pink-200 active:scale-95 transition-transform"
            >
              <Volume2 className="w-4 h-4 text-candy-pink" />
              {t.listen}
            </button>

            {showSkipButton && (
              <motion.button
                initial={{ scale: 0.8, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                type="button"
                onClick={handleEnterLearnMode}
                className="flex items-center gap-1.5 bg-plum-800/90 hover:bg-plum-700 border border-candy-gold/40 px-3 py-1.5 rounded-full text-xs font-bold text-candy-gold active:scale-95 transition-transform"
              >
                <Eye className="w-3.5 h-3.5" />
                {t.showAnswer}
              </motion.button>
            )}
          </div>

          <AnimatePresence>
            {status === 'correct' && (
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0 }}
                className="absolute -top-4 -right-4 bg-candy-mint text-plum-950 font-bold px-4 py-1.5 rounded-2xl shadow-lg flex items-center gap-1 border-2 border-white"
              >
                <Sparkles className="w-4 h-4" />
                {t.awesome}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Right Column on PC: Answer Slots + Letter Tiles */}
      <div className="md:col-span-7 flex flex-col gap-4 md:gap-6">
      {/* Answer Slots (or Calm Learning Display) */}
      <div className="my-1">
        {status === 'learning' && (
          <p className="text-center text-xs font-bold text-candy-gold mb-2">
            {t.learnTitle}
          </p>
        )}

        <motion.div
          animate={status === 'wrong' ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-wrap items-center justify-center gap-2"
        >
          {status === 'learning'
            ? targetWord.split('').map((ch, i) => (
                <motion.div
                  key={i}
                  initial={{ scale: 0.7, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: i * 0.06 }}
                  className="w-12 h-14 sm:w-14 sm:h-16 rounded-2xl text-2xl sm:text-3xl font-bold flex items-center justify-center bg-plum-800 text-candy-gold border-2 border-candy-gold shadow-lg shadow-candy-gold/20"
                >
                  {ch}
                </motion.div>
              ))
            : slots.map((tile, i) => {
                const isBad = wrongIndices.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSlotTap(i)}
                    className={`w-12 h-14 sm:w-14 sm:h-16 rounded-2xl text-2xl sm:text-3xl font-bold flex items-center justify-center transition-all border-2 ${
                      status === 'correct'
                        ? 'bg-candy-mint text-plum-950 border-white scale-105'
                        : isBad
                        ? 'bg-rose-500/30 text-rose-200 border-rose-400'
                        : tile
                        ? 'bg-candy-purple text-white border-purple-300 shadow-lg shadow-candy-purple/30'
                        : 'bg-plum-900/70 text-transparent border-dashed border-purple-400/40'
                    }`}
                  >
                    {tile?.char ?? '_'}
                  </button>
                );
              })}
        </motion.div>
      </div>

      {/* Bottom Area: Learning Confirm OR Scrambled Letter Tiles */}
      {status === 'learning' ? (
        <div className="bg-plum-900/80 border border-candy-gold/30 rounded-3xl p-4 shadow-xl">
          <GameButton
            variant="gold"
            onClick={handleAcceptLearn}
            disabled={learnCooldown > 0}
            className="w-full py-3.5 text-lg"
          >
            {learnCooldown > 0 ? `${learnCooldown}s...` : t.learnNext}
            {learnCooldown === 0 && <ArrowRight className="w-5 h-5" />}
          </GameButton>
        </div>
      ) : (
        <div className="bg-plum-900/80 border border-white/10 rounded-3xl p-3.5 shadow-xl">
          <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
            {pool.map((tile) => {
              const isUsed = usedIds.has(tile.id);
              return (
                <motion.button
                  key={tile.id}
                  layout
                  type="button"
                  whileTap={isUsed ? undefined : { scale: 0.88 }}
                  onClick={() => handleTileTap(tile)}
                  disabled={isUsed}
                  className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-2xl font-bold flex items-center justify-center transition-colors ${
                    isUsed
                      ? 'bg-plum-950/60 text-white/10 border border-white/5 scale-90'
                      : 'bg-gradient-to-b from-pink-400 to-candy-pink text-white border-b-4 border-candy-pinkDark shadow-md active:border-b-0'
                  }`}
                >
                  {tile.char}
                </motion.button>
              );
            })}
          </div>

          {/* Action Row */}
          <div className="flex items-center gap-2.5">
            <GameButton
              variant="dark"
              onClick={handleClear}
              className="px-4 py-3 text-sm"
              disabled={slots.every((s) => s === null)}
            >
              <RotateCcw className="w-5 h-5" />
            </GameButton>

            <GameButton
              variant={canCheck ? 'mint' : 'purple'}
              onClick={handleCheck}
              disabled={!canCheck}
              className="flex-1 py-3 text-lg"
            >
              {checkCooldown > 0 ? (
                <span>{checkCooldown}s...</span>
              ) : !dirtyAfterWrong && isFull ? (
                <span className="text-base">{t.changeLetterFirst}</span>
              ) : (
                <>
                  <Check className="w-6 h-6 stroke-[3]" />
                  {t.check}
                </>
              )}
            </GameButton>
          </div>
        </div>
      )}
      </div>
      </div>
    </div>
  );
};
