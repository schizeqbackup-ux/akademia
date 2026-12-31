import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Lightbulb, Volume2, Sparkles, RotateCcw } from 'lucide-react';
import { EngineResult, Locale, WordPack } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { buildScrambledTiles, LetterTile, normalizeForGame } from '../../shared/utils/text';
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

export const WordScrambleEngine: React.FC<Props> = ({
  pack,
  locale,
  ignoreDiacritics,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];
  const [index, setIndex] = useState(0);
  const [hintsUsedTotal, setHintsUsedTotal] = useState(0);
  const [wordHintStep, setWordHintStep] = useState(0);

  const entry = pack.entries[index];
  const rawWord = entry.words[locale];
  const targetWord = useMemo(
    () => normalizeForGame(rawWord, ignoreDiacritics),
    [rawWord, ignoreDiacritics]
  );

  const [pool, setPool] = useState<LetterTile[]>([]);
  const [slots, setSlots] = useState<(LetterTile | null)[]>([]);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'correct'>('playing');
  const [wrongIndices, setWrongIndices] = useState<number[]>([]);

  useEffect(() => {
    setPool(buildScrambledTiles(rawWord, ignoreDiacritics, 2));
    setSlots(Array(targetWord.length).fill(null));
    setStatus('playing');
    setWordHintStep(0);
    setWrongIndices([]);
    // Read word gently on entry
    const timer = setTimeout(() => speakWord(rawWord, locale), 250);
    return () => clearTimeout(timer);
  }, [index, rawWord, targetWord.length, ignoreDiacritics, locale]);

  const usedIds = useMemo(
    () => new Set(slots.filter(Boolean).map((s) => s!.id)),
    [slots]
  );

  const isFull = slots.every((s) => s !== null);

  const handleTileTap = (tile: LetterTile) => {
    if (status === 'correct' || usedIds.has(tile.id)) return;
    const emptyIdx = slots.findIndex((s) => s === null);
    if (emptyIdx === -1) return;

    sfx.pop();
    const next = [...slots];
    next[emptyIdx] = tile;
    setSlots(next);
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleSlotTap = (slotIdx: number) => {
    if (status === 'correct' || !slots[slotIdx]) return;
    sfx.back();
    const next = [...slots];
    next[slotIdx] = null;
    setSlots(next);
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleClear = () => {
    if (status === 'correct') return;
    sfx.back();
    setSlots(Array(targetWord.length).fill(null));
    setStatus('playing');
    setWrongIndices([]);
  };

  const handleCheck = () => {
    if (!isFull || status === 'correct') return;
    const attempt = slots.map((s) => s?.char ?? '').join('');

    if (attempt === targetWord) {
      sfx.success();
      setStatus('correct');
      setWrongIndices([]);
      setTimeout(() => {
        if (index + 1 < pack.entries.length) {
          setIndex((prev) => prev + 1);
        } else {
          sfx.fanfare();
          const bonus = hintsUsedTotal === 0 ? 10 : 0;
          onComplete({
            completed: true,
            xpEarned: 35 + bonus,
            starsEarned: 15,
            hintsUsed: hintsUsedTotal,
          });
        }
      }, 950);
    } else {
      sfx.error();
      setStatus('wrong');
    }
  };

  const handleHint = () => {
    if (status === 'correct') return;
    sfx.hint();
    setHintsUsedTotal((h) => h + 1);

    if (wordHintStep === 0) {
      // Step 1: Speak the word clearly
      speakWord(rawWord, locale);
      setWordHintStep(1);
      return;
    }

    // Step 2+: Highlight wrong slots OR auto-fill first missing/wrong letter
    const bad: number[] = [];
    slots.forEach((s, i) => {
      if (s && s.char !== targetWord[i]) bad.push(i);
    });

    if (bad.length > 0 && wrongIndices.length === 0) {
      setWrongIndices(bad);
      return;
    }

    // Auto-place the first missing or incorrect letter
    const targetIdx = slots.findIndex((s, i) => !s || s.char !== targetWord[i]);
    if (targetIdx === -1) return;

    const neededChar = targetWord[targetIdx];
    const nextSlots = [...slots];
    // Free up slot if occupied by wrong letter
    nextSlots[targetIdx] = null;

    const currentlyUsed = new Set(nextSlots.filter(Boolean).map((s) => s!.id));
    let matchingTile = pool.find((t) => t.char === neededChar && !currentlyUsed.has(t.id));

    if (!matchingTile) {
      // Pull from another wrong position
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
      setStatus('playing');
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto px-4 pb-5 pt-2 justify-between">
      {/* Top Game Nav */}
      <div className="flex items-center justify-between gap-2">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2 text-sm">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Progress Dots */}
        <div className="flex items-center gap-2">
          {pack.entries.map((e, i) => (
            <div
              key={e.id}
              className={`h-3 rounded-full transition-all duration-300 ${
                i < index
                  ? 'w-3 bg-candy-mint'
                  : i === index
                  ? 'w-7 bg-candy-pink shadow-md shadow-candy-pink/50'
                  : 'w-3 bg-plum-800'
              }`}
            />
          ))}
        </div>

        <GameButton variant="gold" onClick={handleHint} className="px-3 py-2 text-sm">
          <Lightbulb className="w-5 h-5" />
        </GameButton>
      </div>

      {/* Picture Card */}
      <div className="flex flex-col items-center justify-center my-2">
        <motion.div
          key={entry.id}
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="relative bg-plum-900/90 border-2 border-candy-purple/40 rounded-3xl p-5 shadow-2xl flex flex-col items-center"
        >
          <Illustration id={entry.illustrationId} className="w-32 h-32 sm:w-40 sm:h-40" />
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              speakWord(rawWord, locale);
            }}
            className="mt-3 flex items-center gap-2 bg-plum-800 hover:bg-plum-700 border border-white/10 px-4 py-1.5 rounded-full text-sm font-semibold text-pink-200 active:scale-95 transition-transform"
          >
            <Volume2 className="w-4 h-4 text-candy-pink" />
            {t.listen}
          </button>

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

      {/* Answer Slots */}
      <motion.div
        animate={status === 'wrong' ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="flex flex-wrap items-center justify-center gap-2 my-2"
      >
        {slots.map((tile, i) => {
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

      {/* Scrambled Letter Tiles */}
      <div className="bg-plum-900/80 border border-white/10 rounded-3xl p-3.5 shadow-xl">
        <div className="flex flex-wrap items-center justify-center gap-2.5 mb-3">
          {pool.map((tile) => {
            const isUsed = usedIds.has(tile.id);
            return (
              <motion.button
                key={tile.id}
                type="button"
                whileTap={isUsed ? undefined : { scale: 0.88 }}
                onClick={() => handleTileTap(tile)}
                disabled={isUsed}
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl text-2xl font-bold flex items-center justify-center transition-all ${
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
            variant={isFull ? 'mint' : 'purple'}
            onClick={handleCheck}
            disabled={!isFull || status === 'correct'}
            className="flex-1 py-3 text-lg"
          >
            <Check className="w-6 h-6 stroke-[3]" />
            {t.check}
          </GameButton>
        </div>
      </div>
    </div>
  );
};
