import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles, RotateCcw, Volume2 } from 'lucide-react';
import { DictionaryWord, EngineResult, Locale, WordAttemptRecord, WordCategoryId } from '../../core/types';
import { DICTIONARY_WORDS, getUnlockedWordsPool } from '../../content/dictionary';
import { Illustration } from '../../content/illustrations';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  masteredIds: string[];
  unlockAllOverride: boolean;
  category?: WordCategoryId | 'all';
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

type QuestionVariant = 'word-to-pic' | 'pic-to-word';

interface ReadingOption {
  id: string;
  label: string;
  illustrationId: string;
  isCorrect: boolean;
}

interface ReadingQuestion {
  variant: QuestionVariant;
  target: DictionaryWord;
  options: ReadingOption[];
}

const PL_DIACRITICS_REGEX = /[ĄĆĘŁŃÓŚŹŻąćęłńóśźż]/;
const ROUNDS_TOTAL = 6;
const WORDS_BY_CATEGORY = new Map<WordCategoryId, DictionaryWord[]>();

for (const word of DICTIONARY_WORDS) {
  const categoryWords = WORDS_BY_CATEGORY.get(word.category) ?? [];
  categoryWords.push(word);
  WORDS_BY_CATEGORY.set(word.category, categoryWords);
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildTrickyWordDistractor(word: string, locale: Locale): string | null {
  const upper = word.toUpperCase();
  if (upper.length < 3) return null;
  const swaps: [string, string][] =
    locale === 'pl'
      ? [
          ['Ż', 'Z'], ['Ź', 'Z'], ['Ś', 'S'], ['Ć', 'C'], ['Ń', 'N'],
          ['Ł', 'L'], ['Ó', 'O'], ['Ą', 'A'], ['Ę', 'E'],
          ['B', 'P'], ['D', 'T'], ['K', 'G'], ['M', 'N'], ['A', 'O'],
        ]
      : [
          ['B', 'P'], ['D', 'T'], ['C', 'K'], ['M', 'N'], ['A', 'E'], ['O', 'U'],
        ];
  for (const [from, to] of swaps) {
    if (upper.includes(from)) {
      const candidate = upper.replace(from, to);
      if (candidate !== upper) return candidate;
    }
  }
  return null;
}

export const ReadingModeEngine: React.FC<Props> = ({
  locale,
  masteredIds,
  unlockAllOverride,
  category = 'all',
  onComplete,
  onExit,
}) => {
  const pool = useMemo(() => {
    const unlocked = getUnlockedWordsPool(locale, masteredIds, unlockAllOverride, category);
    const base = unlocked.length >= 4 ? unlocked : DICTIONARY_WORDS;
    if (locale === 'pl') {
      const withDiacritics = base.filter((w) => PL_DIACRITICS_REGEX.test(w.words.pl));
      if (withDiacritics.length >= 4) return withDiacritics;
    }
    return base;
  }, [locale, masteredIds, unlockAllOverride, category]);

  const [roundIdx, setRoundIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [sessionKey, setSessionKey] = useState(0);
  const advanceTimerRef = useRef<number | null>(null);
  const wordEventsRef = useRef<WordAttemptRecord[]>([]);

  useEffect(() => () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
    }
  }, []);

  const questions = useMemo<ReadingQuestion[]>(() => {
    const targets = shuffleArray(pool).slice(0, Math.min(ROUNDS_TOTAL, pool.length));
    const variants: QuestionVariant[] = shuffleArray(
      targets.map((_, idx) => (idx % 2 === 0 ? 'word-to-pic' : 'pic-to-word'))
    );

    return targets.map((target, idx) => {
      const variant = variants[idx];
      const targetWord = target.words[locale];
      const sameCat = (WORDS_BY_CATEGORY.get(target.category) ?? []).filter(
        (w) => w.id !== target.id
      );
      const fallbackPool = DICTIONARY_WORDS.filter((w) => w.id !== target.id);

      if (variant === 'word-to-pic') {
        const distractorPool = sameCat.length >= 3 ? sameCat : fallbackPool;
        const distractors = shuffleArray(distractorPool).slice(0, 3);
        const options: ReadingOption[] = shuffleArray([target, ...distractors]).map((w) => ({
          id: w.id,
          label: w.words[locale],
          illustrationId: w.illustrationId,
          isCorrect: w.id === target.id,
        }));
        return { variant, target, options };
      }

      const similarWords = shuffleArray(
        fallbackPool.filter(
          (w) =>
            w.words[locale].toUpperCase() !== targetWord.toUpperCase() &&
            (w.words[locale][0] === targetWord[0] ||
              Math.abs(w.words[locale].length - targetWord.length) <= 1)
        )
      );
      const realPool = similarWords.length >= 3 ? similarWords : shuffleArray(fallbackPool);
      const decoyText = buildTrickyWordDistractor(targetWord, locale);
      const useDecoy =
        Boolean(decoyText) &&
        !realPool.slice(0, 2).some((w) => w.words[locale].toUpperCase() === decoyText);

      const wordOptions: ReadingOption[] = [
        {
          id: target.id,
          label: targetWord,
          illustrationId: target.illustrationId,
          isCorrect: true,
        },
        ...realPool.slice(0, useDecoy ? 2 : 3).map((w) => ({
          id: w.id,
          label: w.words[locale],
          illustrationId: w.illustrationId,
          isCorrect: false,
        })),
      ];

      if (useDecoy && decoyText) {
        wordOptions.push({
          id: `decoy-${target.id}`,
          label: decoyText,
          illustrationId: target.illustrationId,
          isCorrect: false,
        });
      }

      return {
        variant,
        target,
        options: shuffleArray(wordOptions),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, sessionKey, locale]);

  const current = questions[roundIdx];
  if (!current) return null;

  const handleSelect = (option: ReadingOption) => {
    if (pickedId) return;
    setPickedId(option.id);
    const isCorrect = option.isCorrect;

    if (isCorrect) {
      sfx.success();
      setScore((s) => s + 1);
    } else {
      sfx.error();
    }
    wordEventsRef.current.push({
      wordId: current.target.id,
      wordText: current.target.words[locale],
      locale,
      solved: isCorrect,
      mistakes: isCorrect ? 0 : 1,
      hints: 0,
      skipped: false,
    });

    advanceTimerRef.current = window.setTimeout(() => {
      advanceTimerRef.current = null;
      if (roundIdx + 1 < questions.length) {
        setRoundIdx((r) => r + 1);
        setPickedId(null);
      } else {
        const finalCorrect = score + (isCorrect ? 1 : 0);
        const starsEarned = Math.max(5, Math.round((finalCorrect * 3) / 5) * 5);
        onComplete({
          completed: true,
          isPerfect: finalCorrect === questions.length,
          xpEarned: finalCorrect * 15,
          starsEarned,
          hintsUsed: 0,
          wordEvents: wordEventsRef.current,
        });
      }
    }, 780);
  };

  const handleRestart = () => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
    sfx.pop();
    setRoundIdx(0);
    setScore(0);
    setPickedId(null);
    wordEventsRef.current = [];
    setSessionKey((k) => k + 1);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-3xl mx-auto px-4 pb-4 pt-1 gap-4">
      <div className="flex items-center justify-between bg-plum-900/90 border border-white/15 rounded-2xl px-4 py-2.5">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onExit}
            aria-label={locale === 'pl' ? 'Wróć do poziomów' : locale === 'nl' ? 'Terug naar niveaus' : 'Back to levels'}
            className="p-1.5 rounded-xl bg-plum-800 text-purple-200 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <span className="text-xs md:text-sm font-extrabold text-pink-200">
            {locale === 'pl' ? 'Czytanie' : locale === 'nl' ? 'Lezen' : 'Reading'} · {roundIdx + 1}/{questions.length}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-extrabold text-candy-gold">⭐ {score}</span>
          <button
            type="button"
            onClick={handleRestart}
            aria-label="Restart"
            className="p-1.5 rounded-xl bg-plum-800 text-purple-200 hover:text-white"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {current.variant === 'word-to-pic' ? (
        <>
          <div className="bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border-2 border-candy-pink/60 rounded-[2rem] p-6 md:p-8 flex flex-col items-center justify-center gap-3 shadow-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-candy-gold">
              <Sparkles className="w-4 h-4" />
              {locale === 'pl'
                ? 'Przeczytaj słowo i wybierz obrazek'
                : locale === 'nl'
                ? 'Lees het woord en kies het plaatje'
                : 'Read the word and pick the picture'}
            </div>
            <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-widest text-white select-all">
              {current.target.words[locale]}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4 flex-1">
            {current.options.map((opt) => {
              const isPicked = pickedId === opt.id;
              let ring = 'border-white/20 bg-plum-900/90 hover:border-candy-pink';
              if (pickedId) {
                if (opt.isCorrect) ring = 'border-candy-mint bg-emerald-950/80 scale-[1.02]';
                else if (isPicked) ring = 'border-rose-400 bg-rose-950/80 opacity-85';
                else ring = 'border-white/10 bg-plum-950/60 opacity-55';
              }
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  disabled={Boolean(pickedId)}
                  onClick={() => handleSelect(opt)}
                  aria-label={opt.label}
                  className={`rounded-[1.75rem] border-2 ${ring} p-4 flex flex-col items-center justify-center gap-2 shadow-xl transition-all`}
                >
                  <Illustration id={opt.illustrationId} className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28" />
                </motion.button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border-2 border-candy-mint/60 rounded-[2rem] p-5 md:p-7 flex flex-col items-center justify-center gap-2 shadow-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-candy-gold">
              <Sparkles className="w-4 h-4" />
              {locale === 'pl'
                ? 'Wybierz właściwy napis'
                : locale === 'nl'
                ? 'Kies het juiste woord'
                : 'Pick the matching word'}
            </div>
            <button
              type="button"
              onClick={() => speakWord(current.target.words[locale], locale)}
              className="group relative flex flex-col items-center gap-1 active:scale-95 transition-transform"
              aria-label={locale === 'pl' ? 'Posłuchaj podpowiedzi' : 'Listen'}
            >
              <Illustration id={current.target.illustrationId} className="w-28 h-28 sm:w-32 sm:h-32 md:w-36 md:h-36" />
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-plum-950/80 border border-white/15 text-[11px] font-bold text-purple-200 group-hover:text-white">
                <Volume2 className="w-3.5 h-3.5 text-candy-mint" />
                {locale === 'pl' ? 'Posłuchaj' : locale === 'nl' ? 'Luister' : 'Listen'}
              </span>
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 md:gap-4 flex-1">
            {current.options.map((opt) => {
              const isPicked = pickedId === opt.id;
              let ring = 'border-white/20 bg-plum-900/90 hover:border-candy-pink';
              if (pickedId) {
                if (opt.isCorrect) ring = 'border-candy-mint bg-emerald-950/80 scale-[1.02]';
                else if (isPicked) ring = 'border-rose-400 bg-rose-950/80 opacity-85';
                else ring = 'border-white/10 bg-plum-950/60 opacity-55';
              }
              return (
                <motion.button
                  key={opt.id}
                  type="button"
                  whileTap={{ scale: 0.95 }}
                  disabled={Boolean(pickedId)}
                  onClick={() => handleSelect(opt)}
                  className={`rounded-[1.75rem] border-2 ${ring} p-4 flex items-center justify-center shadow-xl transition-all`}
                >
                  <span className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-wider text-white text-center break-words">
                    {opt.label}
                  </span>
                </motion.button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};
