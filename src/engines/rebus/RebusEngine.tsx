import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  EngineResult,
  Locale,
  RebusItem,
  WordAttemptRecord,
} from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { pickRebusRound } from '../../content/rebusPacks';
import { Illustration } from '../../content/illustrations';
import {
  buildScrambledTiles,
  LetterTile,
  normalizeForGame,
} from '../../shared/utils/text';
import { GameButton } from '../../shared/components/GameButton';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  ignoreDiacritics: boolean;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

interface QueueItem {
  rebus: RebusItem;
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

function speakRebusParts(item: RebusItem, locale: Locale): void {
  const plusWord = 'plus';
  const minusWord = locale === 'pl' ? 'bez' : locale === 'nl' ? 'min' : 'minus';
  const parts: string[] = [];

  item.tokens.forEach((tok, idx) => {
    if (tok.type === 'icon') {
      if (idx > 0) parts.push(plusWord);
      parts.push(tok.spokenWord);
    } else if (tok.type === 'text') {
      if (idx > 0) parts.push(plusWord);
      parts.push(tok.value.toLowerCase());
    } else if (tok.type === 'minus') {
      parts.push(`${minusWord} ${tok.letter.toLowerCase()}`);
    } else if (tok.type === 'swap') {
      parts.push(`${tok.from.toLowerCase()} na ${tok.to.toLowerCase()}`);
    }
  });

  speakWord(parts.join(' '), locale);
}

export const RebusEngine: React.FC<Props> = ({
  locale,
  ignoreDiacritics,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];

  const [queue, setQueue] = useState<QueueItem[]>(() =>
    pickRebusRound(locale, 5).map((rebus) => ({ rebus, isRetry: false }))
  );
  const [index, setIndex] = useState(0);

  const prevLocaleRef = useRef<Locale>(locale);

  // Regenerate round only when user actually switches language mid-session
  useEffect(() => {
    if (prevLocaleRef.current === locale) return;
    prevLocaleRef.current = locale;
    setQueue(pickRebusRound(locale, 5).map((rebus) => ({ rebus, isRetry: false })));
    setIndex(0);
    setHintsUsedTotal(0);
    setStarsEarnedTotal(0);
    wordEventsRef.current = [];
  }, [locale]);

  const [hintsUsedTotal, setHintsUsedTotal] = useState(0);
  const [starsEarnedTotal, setStarsEarnedTotal] = useState(0);
  const wordEventsRef = useRef<WordAttemptRecord[]>([]);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  // Per-rebus state
  const [wordMistakes, setWordMistakes] = useState(0);
  const [wordHintClicks, setWordHintClicks] = useState(0);
  const [autoFillUsed, setAutoFillUsed] = useState(false);
  const [dirtyAfterWrong, setDirtyAfterWrong] = useState(true);
  const [checkCooldown, setCheckCooldown] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [learnCooldown, setLearnCooldown] = useState(0);

  const currentItem = queue[index] ?? queue[0];
  const rebus = currentItem.rebus;
  const targetWord = useMemo(
    () => normalizeForGame(rebus.answer, ignoreDiacritics),
    [rebus.answer, ignoreDiacritics]
  );

  const [pool, setPool] = useState<LetterTile[]>([]);
  const [slots, setSlots] = useState<(LetterTile | null)[]>([]);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'correct' | 'learning'>('playing');
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);

  useEffect(() => {
    setPool(buildScrambledTiles(rebus.answer, ignoreDiacritics, 2));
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
  }, [index, rebus.id, rebus.answer, targetWord.length, ignoreDiacritics]);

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
  const canHint = status !== 'correct' && status !== 'learning' && hintCooldown === 0;
  const showSkipBtn = wordHintClicks > 0 && status !== 'correct' && status !== 'learning';

  const advanceQueue = (nextQueue: QueueItem[], addedStars: number) => {
    const nextStars = starsEarnedTotal + addedStars;
    setStarsEarnedTotal(nextStars);

    if (index + 1 < nextQueue.length) {
      setIndex((i) => i + 1);
    } else {
      sfx.fanfare();
      onComplete({
        completed: true,
        xpEarned: 35 + Math.min(20, nextStars),
        starsEarned: Math.max(2, nextStars),
        hintsUsed: hintsUsedTotal,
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
      speakWord(rebus.spokenAnswer, locale);

      let stars = 3;
      if (wordMistakes >= 3) stars = 1;
      else if (wordMistakes === 2 || autoFillUsed) stars = 2;
      if (currentItem.isRetry) stars = wordMistakes === 0 && !autoFillUsed ? 2 : 1;

      wordEventsRef.current.push({
        wordId: rebus.id,
        wordText: rebus.answer,
        locale,
        solved: true,
        mistakes: wordMistakes,
        hints: wordHintClicks,
        skipped: false,
      });

      let nextQueue = queue;
      if (!currentItem.isRetry && (wordMistakes >= 2 || autoFillUsed)) {
        nextQueue = [...queue, { rebus, isRetry: true }];
        setQueue(nextQueue);
      }

      scheduleTimeout(() => {
        advanceQueue(nextQueue, stars);
      }, 950);
    } else {
      sfx.error();
      const nextMistakes = wordMistakes + 1;
      setWordMistakes(nextMistakes);
      setStatus('wrong');
      setDirtyAfterWrong(false);
      setCheckCooldown(2);

      if (nextMistakes >= 2) {
        setPool((prev) => shuffleArray(prev));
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

    // Step 1: Read rebus parts aloud to teach the child how rebuses work!
    if (nextClicks === 1) {
      speakRebusParts(rebus, locale);
      return;
    }

    // Step 2: Highlight wrong slots
    const bad: number[] = [];
    slots.forEach((s, i) => {
      if (s && s.char !== targetWord[i]) bad.push(i);
    });
    if (bad.length > 0 && wrongIndices.length === 0) {
      setWrongIndices(bad);
      return;
    }

    // Step 3: Auto-fill max 1 letter
    if (autoFillUsed) {
      speakRebusParts(rebus, locale);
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

  const handleEnterLearn = () => {
    sfx.hint();
    setStatus('learning');
    setWrongIndices([]);
    setLearnCooldown(2);
    speakWord(rebus.spokenAnswer, locale);
  };

  const handleAcceptLearn = () => {
    if (learnCooldown > 0) return;
    sfx.pop();

    wordEventsRef.current.push({
      wordId: rebus.id,
      wordText: rebus.answer,
      locale,
      solved: false,
      mistakes: wordMistakes,
      hints: wordHintClicks,
      skipped: true,
    });

    let nextQueue = queue;
    if (!currentItem.isRetry) {
      nextQueue = [...queue, { rebus, isRetry: true }];
      setQueue(nextQueue);
    }

    advanceQueue(nextQueue, 0);
  };

  const slotSizeClass =
    targetWord.length >= 9
      ? 'w-9 h-12 text-xl'
      : targetWord.length >= 7
      ? 'w-10 h-12 text-2xl'
      : 'w-12 h-14 text-2xl';


  // Physical keyboard support (A-Z / Polish diacritics, Backspace, Enter, Space, Escape)
  const kbdRef = useRef({
    status,
    pool,
    slots,
    usedIds,
    canCheck,
    learnCooldown,
    rebus,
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
    rebus,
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
        speakRebusParts(st.rebus, st.locale);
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
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-4 pt-1 justify-between">
      {/* Top Nav */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2 text-sm">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5 flex-wrap justify-center max-w-[200px]">
          {queue.map((item, i) => (
            <div
              key={`${item.rebus.id}-${i}`}
              className={`h-2.5 rounded-full transition-all duration-300 ${
                i < index
                  ? 'w-2.5 bg-candy-mint'
                  : i === index
                  ? item.isRetry
                    ? 'w-6 bg-candy-gold'
                    : 'w-6 bg-candy-pink'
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
      {/* Picture Equation Card */}
      <div className="md:col-span-6 relative bg-plum-900/90 border-2 border-candy-pink/40 rounded-3xl p-4 md:p-6 my-2 shadow-2xl flex flex-col items-center">
        {currentItem.isRetry && status !== 'correct' && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-candy-gold text-plum-950 text-[11px] font-bold px-3 py-0.5 rounded-full shadow">
            {t.retryBadge}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-center gap-2">
          {rebus.tokens.map((tok, idx) => {
            const showPlus = idx > 0 && tok.type !== 'minus' && tok.type !== 'swap';
            return (
              <React.Fragment key={idx}>
                {showPlus && (
                  <span className="text-2xl font-bold text-candy-pink">+</span>
                )}

                {tok.type === 'icon' && (
                  <button
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      speakWord(tok.spokenWord, locale);
                    }}
                    className="bg-plum-950/80 border border-white/10 rounded-2xl p-2.5 flex flex-col items-center active:scale-95 transition-transform"
                  >
                    <Illustration id={tok.illustrationId} className="w-16 h-16 sm:w-20 sm:h-20" />
                  </button>
                )}

                {tok.type === 'text' && (
                  <div className="bg-candy-purple/30 border-2 border-candy-purple rounded-2xl px-3.5 py-2 text-2xl font-bold text-white shadow">
                    {tok.value}
                  </div>
                )}

                {tok.type === 'minus' && (
                  <div className="bg-rose-500/20 border-2 border-rose-400 rounded-2xl px-3 py-2 text-xl font-bold text-rose-200 flex items-center gap-1">
                    <span>−</span>
                    <span className="line-through decoration-rose-400 decoration-2">
                      {tok.letter}
                    </span>
                  </div>
                )}

                {tok.type === 'swap' && (
                  <div className="bg-candy-gold/20 border-2 border-candy-gold rounded-2xl px-3 py-2 text-lg font-bold text-candy-gold">
                    {tok.from} → {tok.to}
                  </div>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              speakRebusParts(rebus, locale);
            }}
            className="flex items-center gap-1.5 bg-plum-800 hover:bg-plum-700 border border-white/10 px-3.5 py-1 rounded-full text-xs font-semibold text-pink-200 active:scale-95"
          >
            <Volume2 className="w-3.5 h-3.5 text-candy-pink" />
            {t.rebusListenParts}
          </button>

          {showSkipBtn && (
            <button
              type="button"
              onClick={handleEnterLearn}
              className="flex items-center gap-1 bg-plum-800 border border-candy-gold/40 px-3 py-1 rounded-full text-xs font-bold text-candy-gold active:scale-95"
            >
              <Eye className="w-3.5 h-3.5" />
              {t.showAnswer}
            </button>
          )}
        </div>

        <AnimatePresence>
          {status === 'correct' && (
            <motion.div
              initial={{ scale: 0, rotate: -10 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0 }}
              className="absolute -top-4 -right-3 bg-candy-mint text-plum-950 font-bold px-4 py-1.5 rounded-2xl shadow-lg flex items-center gap-1 border-2 border-white"
            >
              <Sparkles className="w-4 h-4" />
              {t.awesome}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Right Column on PC: Answer Slots + Letter Tiles */}
      <div className="md:col-span-6 flex flex-col gap-4 md:gap-6">
      {/* Answer Slots */}
      <div className="my-1">
        {status === 'learning' && (
          <p className="text-center text-xs font-bold text-candy-gold mb-2">
            {t.learnTitle}
          </p>
        )}
        <motion.div
          animate={status === 'wrong' ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
          transition={{ duration: 0.35 }}
          className="flex flex-wrap items-center justify-center gap-1.5"
        >
          {status === 'learning'
            ? targetWord.split('').map((ch, i) => (
                <div
                  key={i}
                  className={`${slotSizeClass} rounded-xl font-bold flex items-center justify-center bg-plum-800 text-candy-gold border-2 border-candy-gold`}
                >
                  {ch}
                </div>
              ))
            : slots.map((tile, i) => {
                const isBad = wrongIndices.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => handleSlotTap(i)}
                    className={`${slotSizeClass} rounded-xl font-bold flex items-center justify-center transition-all border-2 ${
                      status === 'correct'
                        ? 'bg-candy-mint text-plum-950 border-white scale-105'
                        : isBad
                        ? 'bg-rose-500/30 text-rose-200 border-rose-400'
                        : tile
                        ? 'bg-candy-purple text-white border-purple-300 shadow'
                        : 'bg-plum-900/70 text-transparent border-dashed border-purple-400/40'
                    }`}
                  >
                    {tile?.char ?? '_'}
                  </button>
                );
              })}
        </motion.div>
      </div>

      {/* Bottom Tiles OR Learning Confirm */}
      {status === 'learning' ? (
        <div className="bg-plum-900/85 border border-candy-gold/30 rounded-3xl p-4 shadow-xl shrink-0">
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
        <div className="bg-plum-900/85 border border-white/10 rounded-3xl p-3 shadow-xl shrink-0">
          <div className="flex flex-wrap items-center justify-center gap-2 mb-2.5">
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
                  className={`w-11 h-11 rounded-xl text-xl font-bold flex items-center justify-center transition-colors ${
                    isUsed
                      ? 'bg-plum-950/60 text-white/10 border border-white/5 scale-90'
                      : 'bg-gradient-to-b from-pink-400 to-candy-pink text-white border-b-4 border-candy-pinkDark shadow'
                  }`}
                >
                  {tile.char}
                </motion.button>
              );
            })}
          </div>

          <div className="flex items-center gap-2">
            <GameButton
              variant="dark"
              onClick={handleClear}
              className="px-4 py-2.5 text-sm"
              disabled={slots.every((s) => s === null)}
            >
              <RotateCcw className="w-5 h-5" />
            </GameButton>

            <GameButton
              variant={canCheck ? 'mint' : 'purple'}
              onClick={handleCheck}
              disabled={!canCheck}
              className="flex-1 py-2.5 text-lg"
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
