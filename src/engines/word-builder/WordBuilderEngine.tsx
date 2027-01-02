import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Delete,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { EngineResult, Locale, WordAttemptRecord, WordDifficulty } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { Illustration } from '../../content/illustrations';
import { GameButton } from '../../shared/components/GameButton';
import { sfx, speakWord } from '../../shared/utils/audio';
import { stripDiacritics } from '../../shared/utils/text';
import {
  generateWordBuilderRound,
  WordBuilderRound,
} from './wordBuilderGenerator';

interface WordBuilderEngineProps {
  locale: Locale;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

interface TileItem {
  key: string;
  char: string;
}

type FeedbackState =
  | { type: 'none' }
  | { type: 'found'; text: string }
  | { type: 'bonus'; text: string }
  | { type: 'already'; text: string }
  | { type: 'wrong'; text: string };

export const WordBuilderEngine: React.FC<WordBuilderEngineProps> = ({
  locale,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];

  const [difficulty, setDifficulty] = useState<WordDifficulty | null>(null);
  const [round, setRound] = useState<WordBuilderRound | null>(null);
  const [tiles, setTiles] = useState<TileItem[]>([]);
  const [pickedKeys, setPickedKeys] = useState<string[]>([]);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [bonusFound, setBonusFound] = useState<string[]>([]);
  const [hintLevelById, setHintLevelById] = useState<Record<string, 1 | 2>>({});
  const [hintsUsed, setHintsUsed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<FeedbackState>({ type: 'none' });
  const [shakeTray, setShakeTray] = useState(false);

  const recentBasesRef = useRef<string[]>([]);
  const feedbackTimerRef = useRef<number | null>(null);

  const showFeedback = useCallback((next: FeedbackState) => {
    setFeedback(next);
    if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    feedbackTimerRef.current = window.setTimeout(() => {
      setFeedback({ type: 'none' });
    }, 1800);
  }, []);

  useEffect(() => {
    return () => {
      if (feedbackTimerRef.current) window.clearTimeout(feedbackTimerRef.current);
    };
  }, []);

  const startRound = useCallback(
    (level: WordDifficulty) => {
      const nextRound = generateWordBuilderRound(locale, level, recentBasesRef.current);
      recentBasesRef.current = [...recentBasesRef.current.slice(-6), nextRound.baseWord];
      setDifficulty(level);
      setRound(nextRound);
      setTiles(
        nextRound.letters.map((char, idx) => ({
          key: `${nextRound.id}-${idx}`,
          char,
        }))
      );
      setPickedKeys([]);
      setFoundIds([]);
      setBonusFound([]);
      setHintLevelById({});
      setHintsUsed(0);
      setMistakes(0);
      setFeedback({ type: 'none' });
    },
    [locale]
  );

  const finishRound = useCallback(
    (
      currentRound: WordBuilderRound,
      solvedIds: string[],
      bonusCount: number,
      usedHints: number,
      totalMistakes: number
    ) => {
      const solvedSet = new Set(solvedIds);
      const wordEvents: WordAttemptRecord[] = currentRound.targets.map((target) => ({
        wordId: target.id,
        wordText: target.displayWord,
        locale,
        solved: solvedSet.has(target.id),
        mistakes: solvedSet.has(target.id) ? 0 : 1,
        hints: hintLevelById[target.id] ? 1 : 0,
        skipped: !solvedSet.has(target.id),
      }));

      const allFound = solvedIds.length >= currentRound.targets.length;
      const baseStars = solvedIds.length * 4 + bonusCount * 2 + (allFound ? 10 : 0);
      const starsEarned = Math.max(5, Math.round(baseStars / 5) * 5);
      const xpEarned = solvedIds.length * 15 + bonusCount * 5 + (allFound ? 25 : 0);

      sfx.fanfare();
      onComplete({
        completed: true,
        isPerfect: allFound && usedHints === 0 && totalMistakes === 0,
        xpEarned,
        starsEarned,
        hintsUsed: usedHints,
        wordEvents,
      });
    },
    [hintLevelById, locale, onComplete]
  );

  const tileByKey = useMemo(() => {
    const map = new Map<string, TileItem>();
    for (const tile of tiles) map.set(tile.key, tile);
    return map;
  }, [tiles]);

  const currentWord = useMemo(
    () => pickedKeys.map((k) => tileByKey.get(k)?.char ?? '').join(''),
    [pickedKeys, tileByKey]
  );

  const handlePickTile = useCallback((key: string) => {
    setPickedKeys((prev) => {
      if (prev.includes(key)) return prev;
      sfx.pop();
      return [...prev, key];
    });
  }, []);

  const handleRemoveLast = useCallback(() => {
    setPickedKeys((prev) => {
      if (prev.length === 0) return prev;
      sfx.back();
      return prev.slice(0, -1);
    });
  }, []);

  const handleClear = useCallback(() => {
    setPickedKeys((prev) => {
      if (prev.length === 0) return prev;
      sfx.back();
      return [];
    });
  }, []);

  const handleShuffle = useCallback(() => {
    sfx.pop();
    setTiles((prev) => {
      const copy = [...prev];
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    });
  }, []);

  const handleHint = useCallback(() => {
    if (!round) return;
    const unsolved = round.targets.filter((target) => !foundIds.includes(target.id));
    if (unsolved.length === 0) return;

    const needsPic = unsolved.find((u) => !hintLevelById[u.id]);
    const needsLetter = unsolved.find((u) => hintLevelById[u.id] === 1);
    const target = needsPic ?? needsLetter ?? unsolved[0];

    sfx.hint();
    setHintsUsed((h) => h + 1);
    setHintLevelById((prev) => ({
      ...prev,
      [target.id]: prev[target.id] === 1 ? 2 : 1,
    }));
  }, [round, foundIds, hintLevelById]);

  const handleSubmit = useCallback(() => {
    if (!round || pickedKeys.length < 2) return;
    const guess = stripDiacritics(currentWord.toUpperCase());

    const matchedTarget = round.targets.find((item) => item.normalized === guess);
    if (matchedTarget) {
      if (foundIds.includes(matchedTarget.id)) {
        sfx.back();
        showFeedback({ type: 'already', text: t.wbAlreadyFound });
        setPickedKeys([]);
        return;
      }

      const nextFound = [...foundIds, matchedTarget.id];
      setFoundIds(nextFound);
      setPickedKeys([]);
      sfx.success();
      speakWord(matchedTarget.displayWord, locale);
      showFeedback({
        type: 'found',
        text: `${matchedTarget.word.emoji} ${matchedTarget.displayWord}!`,
      });

      if (nextFound.length >= round.targets.length) {
        window.setTimeout(() => {
          finishRound(round, nextFound, bonusFound.length, hintsUsed, mistakes);
        }, 700);
      }
      return;
    }

    if (round.bonusSet.has(guess)) {
      if (bonusFound.includes(guess)) {
        sfx.back();
        showFeedback({ type: 'already', text: t.wbAlreadyFound });
        setPickedKeys([]);
        return;
      }
      setBonusFound((prev) => [...prev, guess]);
      setPickedKeys([]);
      sfx.rainbow();
      showFeedback({ type: 'bonus', text: `✨ +1 ${t.wbBonusWord}: ${guess}` });
      return;
    }

    sfx.error();
    setMistakes((m) => m + 1);
    setShakeTray(true);
    showFeedback({ type: 'wrong', text: t.wbTryAgain });
    window.setTimeout(() => {
      setShakeTray(false);
      setPickedKeys([]);
    }, 420);
  }, [
    round,
    pickedKeys.length,
    currentWord,
    foundIds,
    bonusFound,
    hintsUsed,
    mistakes,
    locale,
    t,
    showFeedback,
    finishRound,
  ]);

  useEffect(() => {
    if (!round) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleRemoveLast();
        return;
      }
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSubmit();
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        handleClear();
        return;
      }
      if (e.key.length === 1 && /[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(e.key)) {
        const normChar = stripDiacritics(e.key.toUpperCase());
        const available = tiles.find(
          (tile) => tile.char === normChar && !pickedKeys.includes(tile.key)
        );
        if (available) {
          e.preventDefault();
          handlePickTile(available.key);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [round, tiles, pickedKeys, handlePickTile, handleRemoveLast, handleSubmit, handleClear]);

  if (!difficulty || !round) {
    const levels: Array<{
      level: WordDifficulty;
      stars: string;
      title: string;
      desc: string;
      border: string;
    }> = [
      {
        level: 1,
        stars: '⭐',
        title: `${t.levelCardTitle} 1`,
        desc: t.wbLevel1Desc,
        border: 'border-candy-mint/70',
      },
      {
        level: 2,
        stars: '⭐⭐',
        title: `${t.levelCardTitle} 2`,
        desc: t.wbLevel2Desc,
        border: 'border-candy-gold/70',
      },
      {
        level: 3,
        stars: '⭐⭐⭐',
        title: `${t.levelCardTitle} 3`,
        desc: t.wbLevel3Desc,
        border: 'border-candy-pink/80',
      },
    ];

    return (
      <div className="flex flex-col h-full w-full max-w-2xl mx-auto px-4 pb-6 pt-2">
        <div className="flex items-center justify-between mb-4 shrink-0">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <div className="text-center">
            <h2 className="text-xl md:text-2xl font-extrabold text-white">
              ✨ {t.tileWordBuilder}
            </h2>
            <p className="text-xs md:text-sm text-purple-200">{t.wbSubtitle}</p>
          </div>
          <div className="w-11" />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 md:gap-4 my-auto">
          {levels.map((item) => (
            <motion.button
              key={item.level}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                sfx.pop();
                startRound(item.level);
              }}
              className={`rounded-[2rem] p-5 flex flex-col items-center justify-between text-center border-2 ${item.border} bg-gradient-to-b from-plum-800 to-plum-950 shadow-xl hover:scale-[1.02] transition-transform min-h-[180px]`}
            >
              <div className="text-3xl md:text-4xl mb-2">{item.stars}</div>
              <div className="text-xl md:text-2xl font-extrabold text-white">{item.title}</div>
              <p className="text-xs md:text-sm text-purple-200 mt-2">{item.desc}</p>
              <div className="mt-4 w-full py-2 rounded-2xl bg-candy-pink text-white font-extrabold text-sm shadow">
                {t.play}
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    );
  }

  const canFinishEarly = foundIds.length >= Math.max(2, Math.ceil(round.targets.length / 2));

  return (
    <div className="flex flex-col h-full w-full max-w-3xl mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton
          variant="dark"
          onClick={() => {
            sfx.back();
            setDifficulty(null);
            setRound(null);
          }}
          className="px-3 py-2"
        >
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-2">
          <div className="px-3 py-1.5 rounded-2xl bg-plum-900/90 border border-candy-pink/40 text-xs md:text-sm font-extrabold text-white">
            {foundIds.length} / {round.targets.length}
          </div>
          {bonusFound.length > 0 && (
            <div className="px-3 py-1.5 rounded-2xl bg-amber-500/20 border border-candy-gold/60 text-xs md:text-sm font-extrabold text-candy-gold flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              +{bonusFound.length}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          {canFinishEarly && (
            <GameButton
              variant="gold"
              onClick={() => finishRound(round, foundIds, bonusFound.length, hintsUsed, mistakes)}
              className="px-3 py-2 text-xs md:text-sm"
            >
              <Star className="w-4 h-4 fill-current" />
              <span className="hidden sm:inline">{t.wbCollectStars}</span>
            </GameButton>
          )}
          <GameButton
            variant="purple"
            onClick={handleHint}
            className="px-3 py-2"
            aria-label="Hint"
          >
            <Lightbulb className="w-5 h-5 text-candy-gold" />
          </GameButton>
        </div>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto no-scrollbar py-1">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 md:gap-2.5">
          {round.targets.map((target) => {
            const solved = foundIds.includes(target.id);
            const hintLvl = hintLevelById[target.id] ?? 0;
            const chars = target.displayWord.split('');

            return (
              <motion.div
                key={target.id}
                layout
                className={`rounded-2xl px-3 py-2 border-2 flex items-center justify-between gap-2 transition-colors ${
                  solved
                    ? 'bg-emerald-950/60 border-candy-mint/70'
                    : 'bg-plum-900/75 border-white/10'
                }`}
              >
                <div className="flex items-center gap-1.5 flex-wrap">
                  {chars.map((ch, idx) => {
                    const showChar = solved || (hintLvl === 2 && idx === 0);
                    return (
                      <div
                        key={idx}
                        className={`w-7 h-8 md:w-8 md:h-9 rounded-lg flex items-center justify-center font-extrabold text-sm md:text-base border ${
                          solved
                            ? 'bg-candy-mint/20 border-candy-mint text-white'
                            : showChar
                            ? 'bg-candy-gold/20 border-candy-gold text-candy-gold'
                            : 'bg-plum-950/80 border-white/15 text-transparent'
                        }`}
                      >
                        {showChar ? ch : '·'}
                      </div>
                    );
                  })}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  {(solved || hintLvl >= 1) && (
                    <button
                      type="button"
                      onClick={() => {
                        if (solved) speakWord(target.displayWord, locale);
                      }}
                      className="w-9 h-9 rounded-xl bg-plum-950/80 border border-white/10 flex items-center justify-center overflow-hidden"
                      aria-label={target.displayWord}
                    >
                      <Illustration id={target.word.illustrationId} className="w-7 h-7" />
                    </button>
                  )}
                  {solved && (
                    <button
                      type="button"
                      onClick={() => speakWord(target.displayWord, locale)}
                      className="p-1.5 rounded-xl bg-candy-mint/20 text-candy-mint"
                      aria-label="Speak"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="h-7 flex items-center justify-center shrink-0 my-1">
        <AnimatePresence mode="wait">
          {feedback.type !== 'none' && (
            <motion.div
              key={feedback.text}
              initial={{ opacity: 0, y: 6, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6 }}
              className={`px-3 py-0.5 rounded-full text-xs md:text-sm font-extrabold ${
                feedback.type === 'found'
                  ? 'bg-candy-mint/20 text-candy-mint'
                  : feedback.type === 'bonus'
                  ? 'bg-candy-gold/20 text-candy-gold'
                  : feedback.type === 'already'
                  ? 'bg-purple-500/25 text-purple-200'
                  : 'bg-rose-500/25 text-rose-200'
              }`}
            >
              {feedback.text}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <motion.div
        animate={shakeTray ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="min-h-[54px] md:min-h-[62px] rounded-2xl bg-plum-950/90 border-2 border-candy-pink/50 px-3 py-2 flex items-center justify-center gap-1.5 flex-wrap mb-2.5 shrink-0 shadow-inner"
      >
        {pickedKeys.length === 0 ? (
          <span className="text-xs md:text-sm text-purple-300/60 font-semibold select-none">
            {t.wbTapLetters}
          </span>
        ) : (
          pickedKeys.map((key) => {
            const tile = tileByKey.get(key);
            if (!tile) return null;
            return (
              <motion.button
                key={key}
                type="button"
                initial={{ scale: 0.7, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => {
                  sfx.back();
                  setPickedKeys((prev) => prev.filter((k) => k !== key));
                }}
                className="w-10 h-10 md:w-12 md:h-12 rounded-xl bg-gradient-to-b from-candy-pink to-pink-600 text-white font-black text-xl md:text-2xl shadow-md flex items-center justify-center border border-white/30"
              >
                {tile.char}
              </motion.button>
            );
          })
        )}
      </motion.div>

      <div className="flex flex-wrap items-center justify-center gap-2 mb-2.5 shrink-0">
        {tiles.map((tile) => {
          const used = pickedKeys.includes(tile.key);
          return (
            <motion.button
              key={tile.key}
              type="button"
              disabled={used}
              whileTap={used ? undefined : { scale: 0.9 }}
              onClick={() => handlePickTile(tile.key)}
              className={`w-12 h-12 md:w-14 md:h-14 rounded-2xl font-black text-xl md:text-2xl flex items-center justify-center border-2 shadow-lg transition-all ${
                used
                  ? 'bg-plum-950/40 border-white/10 text-white/20 scale-95'
                  : 'bg-gradient-to-b from-plum-700 to-plum-900 border-candy-purple/70 text-white hover:border-candy-pink'
              }`}
            >
              {tile.char}
            </motion.button>
          );
        })}
      </div>

      <div className="grid grid-cols-4 gap-2 shrink-0">
        <GameButton variant="dark" onClick={handleShuffle} className="py-2.5 text-sm">
          <Shuffle className="w-5 h-5" />
        </GameButton>
        <GameButton
          variant="dark"
          onClick={handleRemoveLast}
          disabled={pickedKeys.length === 0}
          className="py-2.5 text-sm"
        >
          <Delete className="w-5 h-5" />
        </GameButton>
        <GameButton
          variant="dark"
          onClick={handleClear}
          disabled={pickedKeys.length === 0}
          className="py-2.5 text-sm"
        >
          <RotateCcw className="w-5 h-5" />
        </GameButton>
        <GameButton
          variant="mint"
          onClick={handleSubmit}
          disabled={pickedKeys.length < 2}
          className="py-2.5 text-base font-extrabold"
        >
          <Check className="w-5 h-5 stroke-[3]" />
        </GameButton>
      </div>
    </div>
  );
};
