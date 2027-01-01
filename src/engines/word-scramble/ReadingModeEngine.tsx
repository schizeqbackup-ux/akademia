import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Volume2, Sparkles, RotateCcw } from 'lucide-react';
import { DictionaryWord, EngineResult, Locale, WordAttemptRecord, WordCategoryId } from '../../core/types';
import { DICTIONARY_WORDS, getUnlockedWordsPool } from '../../content/dictionary';
import { Illustration } from '../../content/illustrations';
import { sfx } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  masteredIds: string[];
  unlockAllOverride: boolean;
  category?: WordCategoryId | 'all';
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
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

function speakWord(text: string, locale: Locale) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = locale === 'pl' ? 'pl-PL' : locale === 'nl' ? 'nl-NL' : 'en-US';
    utter.rate = 0.9;
    window.speechSynthesis.speak(utter);
  } catch {
    // ignore speech errors
  }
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

  const questions = useMemo(() => {
    const targets = shuffleArray(pool).slice(0, Math.min(ROUNDS_TOTAL, pool.length));
    return targets.map((target) => {
      const sameCat = (WORDS_BY_CATEGORY.get(target.category) ?? []).filter(
        (w) => w.id !== target.id
      );
      const distractorPool = sameCat.length >= 3
        ? sameCat
        : DICTIONARY_WORDS.filter((w) => w.id !== target.id);
      const distractors = shuffleArray(distractorPool).slice(0, 3);
      return {
        target,
        options: shuffleArray([target, ...distractors]),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pool, sessionKey]);

  const current = questions[roundIdx];

  useEffect(() => {
    if (!current) return;
    speakWord(current.target.words[locale], locale);
  }, [current, locale]);

  if (!current) return null;

  const handleSelect = (option: DictionaryWord) => {
    if (pickedId) return;
    setPickedId(option.id);
    const isCorrect = option.id === current.target.id;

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

      {/* Written Word Card */}
      <div className="bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border-2 border-candy-pink/60 rounded-[2rem] p-6 md:p-8 flex flex-col items-center justify-center gap-3 shadow-2xl">
        <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-candy-gold">
          <Sparkles className="w-4 h-4" />
          {locale === 'pl'
            ? 'Wybierz właściwy obrazek'
            : locale === 'nl'
            ? 'Kies het juiste plaatje'
            : 'Pick the matching picture'}
        </div>
        <div className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-widest text-white select-all">
          {current.target.words[locale]}
        </div>
        <button
          type="button"
          onClick={() => speakWord(current.target.words[locale], locale)}
            aria-label={locale === 'pl' ? 'Odsłuchaj słowo' : locale === 'nl' ? 'Luister naar het woord' : 'Listen to the word'}
          className="mt-1 inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-plum-950/80 border border-white/20 text-purple-100 text-xs font-bold hover:border-candy-pink"
        >
          <Volume2 className="w-4 h-4 text-candy-mint" />
          {locale === 'pl' ? 'Posłuchaj' : locale === 'nl' ? 'Luister' : 'Listen'}
        </button>
      </div>

      {/* 4 Picture Choices */}
      <div className="grid grid-cols-2 gap-3 md:gap-4 flex-1">
        {current.options.map((opt) => {
          const isPicked = pickedId === opt.id;
          const isTarget = opt.id === current.target.id;
          let ring = 'border-white/20 bg-plum-900/90 hover:border-candy-pink';
          if (pickedId) {
            if (isTarget) ring = 'border-candy-mint bg-emerald-950/80 scale-[1.02]';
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
              aria-label={opt.words[locale]}
              className={`rounded-[1.75rem] border-2 ${ring} p-4 flex flex-col items-center justify-center gap-2 shadow-xl transition-all`}
            >
              <Illustration id={opt.illustrationId} className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28" />
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};
