import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Delete,
  Eye,
  Lightbulb,
  Lock,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import {
  EngineResult,
  Locale,
  MathAttemptRecord,
  MathDifficulty,
  MathMode,
  MathOperation,
} from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { Illustration } from '../../content/illustrations';
import { GameButton } from '../../shared/components/GameButton';
import { KittyProgressTrack } from '../../shared/components/KittyProgressTrack';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  locale: Locale;
  mathLevel: MathDifficulty;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

interface MathProblem {
  id: string;
  operation: MathOperation;
  a: number;
  b: number;
  answer: number;
  iconId: string;
  kind?: 'greater' | 'match';
  choices?: number[];
}

interface MathQueueItem {
  problem: MathProblem;
  isRetry: boolean;
}

const MATH_ICONS = [
  'apple',
  'banana',
  'cherry',
  'pear',
  'melon',
  'cake',
  'cookie',
  'cat',
  'star',
  'crown',
  'heart',
  'flower',
  'balloon',
];

function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateProblems(
  mode: MathMode,
  level: MathDifficulty,
  count = 6
): MathProblem[] {
  const problems: MathProblem[] = [];
  const seen = new Set<string>();

  for (let i = 0; i < count; i++) {
    if (mode === 'compare') {
      const kind = i % 2 === 0 ? 'greater' : 'match';
      const first = randInt(0, 99);
      if (kind === 'greater') {
        let second = randInt(0, 99);
        while (second === first) second = randInt(0, 99);
        problems.push({
          id: `compare-greater-${i}-${first}-${second}`,
          operation: 'add',
          a: first,
          b: second,
          answer: Math.max(first, second),
          iconId: 'star',
          kind,
        });
      } else {
        const answer = first;
        const choiceSet = new Set<number>([answer]);
        while (choiceSet.size < 4) choiceSet.add(randInt(0, 99));
        const choices = [...choiceSet];
        for (let choice = choices.length - 1; choice > 0; choice--) {
          const swap = Math.floor(Math.random() * (choice + 1));
          [choices[choice], choices[swap]] = [choices[swap], choices[choice]];
        }
        problems.push({
          id: `compare-match-${i}-${answer}`,
          operation: 'add',
          a: answer,
          b: 0,
          answer,
          iconId: 'star',
          kind,
          choices,
        });
      }
      continue;
    }
    let op: MathOperation;
    if (mode === 'add') op = 'add';
    else if (mode === 'sub') op = 'sub';
    else op = i % 2 === 0 ? 'add' : 'sub';

    let a = 1;
    let b = 1;
    let answer = 2;

    for (let tries = 0; tries < 20; tries++) {
      if (op === 'add') {
        a = randInt(1, 9);
        b = randInt(1, 9);
        answer = a + b;
      } else {
        if (level === 1) {
          a = randInt(2, 9);
          b = randInt(1, a);
        } else {
          a = randInt(5, 18);
          b = randInt(1, Math.min(9, a));
        }
        answer = a - b;
      }
      const sig = `${op}:${a}:${b}`;
      if (!seen.has(sig)) {
        seen.add(sig);
        break;
      }
    }

    const iconId = MATH_ICONS[Math.floor(Math.random() * MATH_ICONS.length)];
    problems.push({
      id: `math-${i}-${op}-${a}-${b}`,
      operation: op,
      a,
      b,
      answer,
      iconId,
    });
  }

  // Shuffle order if mixed
  if (mode === 'mixed') {
    for (let i = problems.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [problems[i], problems[j]] = [problems[j], problems[i]];
    }
  }

  return problems;
}

function speakEquation(p: MathProblem, locale: Locale): void {
  if (p.kind === 'greater') {
    const phrase = locale === 'pl'
      ? `Która liczba jest większa? ${p.a} czy ${p.b}`
      : locale === 'nl'
      ? `Welk getal is groter? ${p.a} of ${p.b}`
      : `Which number is bigger? ${p.a} or ${p.b}`;
    speakWord(phrase, locale);
    return;
  }
  if (p.kind === 'match') {
    const phrase = locale === 'pl'
      ? `Znajdź liczbę ${p.answer}`
      : locale === 'nl'
      ? `Zoek het getal ${p.answer}`
      : `Find the number ${p.answer}`;
    speakWord(phrase, locale);
    return;
  }
  const opWord: Record<Locale, Record<MathOperation, string>> = {
    pl: { add: 'dodać', sub: 'odjąć', mul: 'razy', div: 'podzielić przez' },
    en: { add: 'plus', sub: 'minus', mul: 'times', div: 'divided by' },
    nl: { add: 'plus', sub: 'min', mul: 'keer', div: 'gedeeld door' },
  };
  const phrase = `${p.a} ${opWord[locale][p.operation]} ${p.b}`;
  speakWord(phrase, locale);
}

export const MathEngine: React.FC<Props> = ({
  locale,
  mathLevel,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];
  const [mode, setMode] = useState<MathMode | null>(null);
  const [queue, setQueue] = useState<MathQueueItem[]>([]);
  const [index, setIndex] = useState(0);

  // User input & counting state
  const [inputVal, setInputVal] = useState('');
  const [countedKeys, setCountedKeys] = useState<string[]>([]);
  const [status, setStatus] = useState<'playing' | 'wrong' | 'correct' | 'learning'>('playing');

  // Per-problem anti-brute-force state
  const [mistakes, setMistakes] = useState(0);
  const [hintClicks, setHintClicks] = useState(0);
  const [dirtyAfterWrong, setDirtyAfterWrong] = useState(true);
  const [checkCooldown, setCheckCooldown] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [learnCooldown, setLearnCooldown] = useState(0);

  // Round accumulators
  const [starsTotal, setStarsTotal] = useState(0);
  const [hintsTotal, setHintsTotal] = useState(0);
  const mathEventsRef = useRef<MathAttemptRecord[]>([]);
  const roundHadMistakesRef = useRef(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const clearPendingTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
  };

  const currentItem = queue[index] ?? null;
  const problem = currentItem?.problem ?? null;

  // Reset per-problem state on move and cancel any running hint animation timers
  useEffect(() => {
    clearPendingTimers();
    if (!problem) return;
    setInputVal('');
    setCountedKeys([]);
    setStatus('playing');
    setMistakes(0);
    setHintClicks(0);
    setDirtyAfterWrong(true);
    setCheckCooldown(0);
    setHintCooldown(0);
    setLearnCooldown(0);

    const tid = window.setTimeout(() => speakEquation(problem, locale), 260);
    return () => window.clearTimeout(tid);
  }, [index, problem?.id, locale]);

  // Cooldown tick
  useEffect(() => {
    if (checkCooldown === 0 && hintCooldown === 0 && learnCooldown === 0) return;
    const interval = setInterval(() => {
      setCheckCooldown((c) => (c > 0 ? c - 1 : 0));
      setHintCooldown((c) => (c > 0 ? c - 1 : 0));
      setLearnCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [checkCooldown, hintCooldown, learnCooldown]);

  const startMode = (selectedMode: MathMode) => {
    sfx.pop();
    const generated = generateProblems(selectedMode, mathLevel, 6);
    setQueue(generated.map((p) => ({ problem: p, isRetry: false })));
    setIndex(0);
    setStarsTotal(0);
    setHintsTotal(0);
    mathEventsRef.current = [];
    roundHadMistakesRef.current = false;
    setMode(selectedMode);
  };


  // Physical keyboard support (0-9, Backspace, Enter, Space, Escape)
  const kbdRef = useRef({
    mode,
    problem,
    mathLevel,
    inputVal,
    status,
    canCheck: false,
    learnCooldown,
    locale,
    handleDigitSelect: (d: string) => {},
    handleBackspace: () => {},
    handleCheck: () => {},
    handleAcceptLearn: () => {},
    clearPendingTimers,
    setMode,
    onExit,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const st = kbdRef.current;

      if (e.key === 'Escape') {
        e.preventDefault();
        if (st.mode) {
          st.clearPendingTimers();
          st.setMode(null);
        } else {
          st.onExit();
        }
        return;
      }

      if (!st.mode || !st.problem) return;

      if (e.key === ' ') {
        e.preventDefault();
        sfx.pop();
        speakEquation(st.problem, st.locale);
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
        st.handleBackspace();
        return;
      }

      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        st.handleDigitSelect(e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Update kbdRef on mode select screen too
  kbdRef.current = {
    ...kbdRef.current,
    mode,
    problem,
    mathLevel,
    inputVal,
    status,
    learnCooldown,
    locale,
    clearPendingTimers,
    setMode,
    onExit,
  };

  // Mode Selection Screen
  if (!mode || !currentItem || !problem) {
    return (
      <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 lg:px-8 pb-5 pt-2">
        <div className="flex items-center justify-between mb-4">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <h1 className="text-xl font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-candy-gold" />
            {t.mathTitle}
          </h1>
          <div className="w-11" />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 md:gap-4 mt-2">
          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => startMode('add')}
            className="rounded-3xl p-5 bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/60 flex flex-col items-center justify-center gap-2.5 shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-candy-pink text-white text-4xl font-bold flex items-center justify-center shadow">
              +
            </div>
            <div className="text-base font-bold text-white">{t.mathModeAddShort}</div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => startMode('sub')}
            className="rounded-3xl p-5 bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-purple/60 flex flex-col items-center justify-center gap-2.5 shadow-xl"
          >
            <div className="w-16 h-16 rounded-2xl bg-candy-purple text-white text-4xl font-bold flex items-center justify-center shadow">
              −
            </div>
            <div className="text-base font-bold text-white">{t.mathModeSubShort}</div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => startMode('mixed')}
            className="col-span-2 md:col-span-1 rounded-3xl p-4 md:p-5 bg-gradient-to-r md:bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-gold/60 flex md:flex-col items-center justify-center gap-4 md:gap-2.5 shadow-xl"
          >
            <div className="w-14 h-14 rounded-2xl bg-candy-gold text-plum-950 text-3xl font-bold flex items-center justify-center shadow">
              🎲
            </div>
            <div className="text-xl font-bold text-white">{t.mathModeMixed}</div>
          </motion.button>

          <motion.button
            type="button"
            whileTap={{ scale: 0.95 }}
            onClick={() => startMode('compare')}
            className="rounded-3xl p-4 bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-mint/60 flex flex-col items-center justify-center gap-2.5 shadow-xl"
          >
            <div className="w-14 h-14 rounded-2xl bg-candy-mint text-plum-950 text-2xl font-extrabold flex items-center justify-center shadow">&lt; &gt;</div>
            <div className="text-center text-base font-bold text-white">{t.mathModeCompare}</div>
          </motion.button>
        </div>

        {/* Future-ready locked operations (Multiplication & Division) */}
        <div className="grid grid-cols-2 gap-2.5 mt-5 opacity-60">
          <div className="rounded-2xl p-3 bg-plum-900/60 border border-white/5 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-plum-800 text-purple-300 text-xl font-bold flex items-center justify-center relative">
              ×
              <Lock className="w-3 h-3 text-candy-pink absolute -top-1 -right-1" />
            </div>
            <div>
              <div className="text-xs font-bold text-purple-100">{t.mathModeMul}</div>
              <div className="text-[10px] text-purple-400">{t.comingSoon}</div>
            </div>
          </div>
          <div className="rounded-2xl p-3 bg-plum-900/60 border border-white/5 flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-plum-800 text-purple-300 text-xl font-bold flex items-center justify-center relative">
              ÷
              <Lock className="w-3 h-3 text-candy-pink absolute -top-1 -right-1" />
            </div>
            <div>
              <div className="text-xs font-bold text-purple-100">{t.mathModeDiv}</div>
              <div className="text-[10px] text-purple-400">{t.comingSoon}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const canCheck =
    inputVal.length > 0 &&
    status !== 'correct' &&
    status !== 'learning' &&
    checkCooldown === 0 &&
    dirtyAfterWrong;

  const canHint = mode !== 'compare' && status !== 'correct' && status !== 'learning' && hintCooldown === 0;
  const showSkipBtn = hintClicks > 0 && status !== 'correct' && status !== 'learning';

  const handleToggleItemCount = (key: string) => {
    if (status === 'correct' || status === 'learning') return;
    sfx.pop();
    setCountedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleDigitSelect = (numStr: string) => {
    if (status === 'correct' || status === 'learning') return;
    sfx.pop();
    setStatus('playing');
    setDirtyAfterWrong(true);

    setInputVal((prev) => (prev.length >= 2 ? numStr : prev === '0' ? numStr : prev + numStr));
  };

  const handleBackspace = () => {
    if (status === 'correct' || status === 'learning' || inputVal.length === 0) return;
    sfx.back();
    setInputVal((prev) => prev.slice(0, -1));
    setDirtyAfterWrong(true);
    setStatus('playing');
  };

  const advanceQueue = (nextQueue: MathQueueItem[], addedStars: number) => {
    const nextStars = starsTotal + addedStars;
    setStarsTotal(nextStars);

    if (index + 1 < nextQueue.length) {
      setIndex((i) => i + 1);
    } else {
      sfx.fanfare();
      onComplete({
        completed: true,
        isPerfect: !roundHadMistakesRef.current,
        xpEarned: 30 + Math.min(20, nextStars),
        starsEarned: Math.max(2, nextStars),
        hintsUsed: hintsTotal,
        wordEvents: [],
        mathEvents: mathEventsRef.current,
      });
    }
  };

  const submitAnswer = (numeric: number) => {
    if (status === 'correct' || status === 'learning') return;
    if (numeric === problem.answer) {
      sfx.success();
      setStatus('correct');

      let earned = 3;
      if (mistakes >= 3) earned = 1;
      else if (mistakes === 2 || hintClicks >= 2) earned = 2;
      if (currentItem.isRetry) earned = mistakes === 0 ? 2 : 1;

      if (mode !== 'compare') {
        mathEventsRef.current.push({
          operation: problem.operation,
          solved: true,
          mistakes,
          hints: hintClicks,
          skipped: false,
        });
      }

      let nextQueue = queue;
      if (!currentItem.isRetry && (mistakes >= 2 || hintClicks >= 2)) {
        nextQueue = [...queue, { problem, isRetry: true }];
        setQueue(nextQueue);
      }

      scheduleTimeout(() => {
        advanceQueue(nextQueue, earned);
      }, 850);
    } else {
      sfx.error();
      roundHadMistakesRef.current = true;
      setMistakes((m) => m + 1);
      setStatus('wrong');
      setDirtyAfterWrong(false);
      setCheckCooldown(2);
    }
  };

  const handleCheck = () => {
    if (!canCheck) return;
    submitAnswer(Number(inputVal));
  };

  const handleHint = () => {
    if (!canHint) return;
    sfx.hint();
    setHintsTotal((h) => h + 1);
    const nextClicks = hintClicks + 1;
    setHintClicks(nextClicks);
    setHintCooldown(5);

    if (nextClicks === 1) {
      speakEquation(problem, locale);
      return;
    }

    // Step 2+: Guided counting animation on the remaining active items!
    const keysToCount: string[] = [];
    if (problem.operation === 'add') {
      for (let i = 0; i < problem.a; i++) keysToCount.push(`a-${i}`);
      for (let i = 0; i < problem.b; i++) keysToCount.push(`b-${i}`);
    } else {
      const remaining = problem.a - problem.b;
      for (let i = 0; i < remaining; i++) keysToCount.push(`s-${i}`);
    }

    clearPendingTimers();
    setCountedKeys([]);
    if (keysToCount.length === 0) {
      // Subtraction where all items are crossed out (answer is 0)
      speakEquation(problem, locale);
      return;
    }
    keysToCount.forEach((k, idx) => {
      scheduleTimeout(() => {
        sfx.pop();
        setCountedKeys((prev) => (prev.includes(k) ? prev : [...prev, k]));
      }, idx * 240);
    });
  };

  const handleEnterLearn = () => {
    sfx.hint();
    setStatus('learning');
    setLearnCooldown(2);
    speakEquation(problem, locale);
  };

  const handleAcceptLearn = () => {
    if (learnCooldown > 0) return;
    sfx.pop();

    roundHadMistakesRef.current = true;
    if (mode !== 'compare') {
      mathEventsRef.current.push({
        operation: problem.operation,
        solved: false,
        mistakes,
        hints: hintClicks,
        skipped: true,
      });
    }

    let nextQueue = queue;
    if (!currentItem.isRetry) {
      nextQueue = [...queue, { problem, isRetry: true }];
      setQueue(nextQueue);
    }

    advanceQueue(nextQueue, 0);
  };

  const renderVisualItem = (
    key: string,
    crossedOut = false,
    sizeClass = 'w-9 h-9 sm:w-10 sm:h-10'
  ) => {
    const countIdx = countedKeys.indexOf(key);
    const isCounted = countIdx !== -1;

    return (
      <motion.button
        key={key}
        type="button"
        disabled={crossedOut}
        whileTap={crossedOut ? undefined : { scale: 0.85 }}
        onClick={() => handleToggleItemCount(key)}
        className={`relative rounded-xl p-1 flex items-center justify-center transition-all ${
          crossedOut
            ? 'opacity-70 grayscale cursor-default bg-rose-950/60 ring-2 ring-rose-400/80'
            : isCounted
            ? 'bg-candy-gold/25 ring-2 ring-candy-gold scale-105'
            : 'hover:bg-white/5'
        }`}
      >
        <Illustration id={problem.iconId} className={sizeClass} />
        {crossedOut && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <X className="w-9 h-9 text-rose-400 stroke-[5] drop-shadow-[0_0_3px_white]" />
          </div>
        )}
        {isCounted && !crossedOut && (
          <motion.span
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-candy-gold text-plum-950 text-[11px] font-bold flex items-center justify-center shadow border border-plum-950"
          >
            {countIdx + 1}
          </motion.span>
        )}
      </motion.button>
    );
  };

  const opSymbol = problem.operation === 'add' ? '+' : '−';
  const totalVisuals = problem.operation === 'add' ? problem.a + problem.b : problem.a;
  const itemSizeClass =
    totalVisuals > 12 ? 'w-7 h-7 sm:w-8 sm:h-8' : 'w-9 h-9 sm:w-10 sm:h-10';

  kbdRef.current = {
    mode,
    problem,
    mathLevel,
    inputVal,
    status,
    canCheck,
    learnCooldown,
    locale,
    handleDigitSelect,
    handleBackspace,
    handleCheck,
    handleAcceptLearn,
    clearPendingTimers,
    setMode,
    onExit,
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 lg:px-8 pb-4 pt-1 justify-between">
      {/* Top Nav */}
      <div className="flex items-center justify-between gap-2 shrink-0">
        <GameButton variant="dark" onClick={() => { clearPendingTimers(); setMode(null); }} className="px-3 py-2 text-sm">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        {/* Walking Kitty Progress Track */}
        <KittyProgressTrack current={index} total={queue.length} />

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
      <div className="md:col-span-7 flex flex-col gap-3">
      {problem.kind ? (
        <div className="min-h-[320px] rounded-[2rem] border-2 border-candy-mint/60 bg-gradient-to-br from-plum-800 to-plum-950 p-5 sm:p-8 flex flex-col items-center justify-center gap-6 shadow-2xl">
          <p className="text-center text-lg sm:text-2xl font-extrabold text-white">
            {problem.kind === 'greater' ? t.mathCompareGreater : t.mathCompareMatch}
          </p>
          {problem.kind === 'greater' ? (
            <div className="flex items-center justify-center gap-4 sm:gap-8">
              <span className="min-w-24 min-h-24 sm:min-w-32 sm:min-h-32 px-4 rounded-3xl bg-plum-900 border-2 border-candy-pink/70 flex items-center justify-center text-5xl sm:text-6xl font-extrabold text-white">{problem.a}</span>
              <span className="text-3xl text-candy-gold">🐱</span>
              <span className="min-w-24 min-h-24 sm:min-w-32 sm:min-h-32 px-4 rounded-3xl bg-plum-900 border-2 border-candy-purple/70 flex items-center justify-center text-5xl sm:text-6xl font-extrabold text-white">{problem.b}</span>
            </div>
          ) : (
            <span className="min-w-32 min-h-32 px-6 rounded-3xl bg-plum-900 border-2 border-candy-gold/70 flex items-center justify-center text-6xl sm:text-7xl font-extrabold text-candy-gold">{problem.answer}</span>
          )}
          {status === 'correct' && <p className="text-candy-mint text-lg font-extrabold">{t.awesome}</p>}
        </div>
      ) : (
      <>
      {/* Visual Fruit/Object Scene */}
      <div className="relative bg-plum-900/90 border-2 border-candy-purple/40 rounded-3xl p-3.5 md:p-5 my-1 shadow-2xl flex flex-col items-center">
        {currentItem.isRetry && status !== 'correct' && (
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-candy-gold text-plum-950 text-[11px] font-bold px-3 py-0.5 rounded-full shadow">
            {t.retryBadge}
          </div>
        )}

        <p className="text-[11px] text-purple-300 font-semibold mb-2">
          {t.mathTapToCount}
        </p>

        {problem.operation === 'add' ? (
          <div className="flex items-center justify-center gap-2 w-full">
            <div className="flex-1 bg-plum-950/75 border border-candy-pink/30 rounded-2xl p-2.5 md:p-4 flex flex-wrap items-center justify-center gap-1.5 md:gap-2 min-h-[76px] md:min-h-[140px]">
              {Array.from({ length: problem.a }, (_, i) =>
                renderVisualItem(`a-${i}`, false, itemSizeClass)
              )}
            </div>
            <div className="text-2xl font-bold text-candy-pink px-0.5">+</div>
            <div className="flex-1 bg-plum-950/75 border border-candy-purple/30 rounded-2xl p-2.5 md:p-4 flex flex-wrap items-center justify-center gap-1.5 md:gap-2 min-h-[76px] md:min-h-[140px]">
              {Array.from({ length: problem.b }, (_, i) =>
                renderVisualItem(`b-${i}`, false, itemSizeClass)
              )}
            </div>
          </div>
        ) : (
          /* Subtraction: single group with last `b` items crossed out */
          <div className="w-full bg-plum-950/75 border border-candy-purple/30 rounded-2xl p-3 md:p-5 flex flex-wrap items-center justify-center gap-1.5 md:gap-2.5 min-h-[82px] md:min-h-[148px]">
            {Array.from({ length: problem.a }, (_, i) => {
              const remaining = problem.a - problem.b;
              const isCrossed = i >= remaining;
              return renderVisualItem(`s-${i}`, isCrossed, itemSizeClass);
            })}
          </div>
        )}

        {/* Audio + Skip row */}
        <div className="mt-2.5 flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.pop();
              speakEquation(problem, locale);
            }}
            className="flex items-center gap-1.5 bg-plum-800 hover:bg-plum-700 border border-white/10 px-3 py-1 rounded-full text-xs font-semibold text-pink-200 active:scale-95"
          >
            <Volume2 className="w-3.5 h-3.5 text-candy-pink" />
            {t.listen}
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

      {/* Equation Display in High-Contrast Dark Capsule */}
      <motion.div
        animate={status === 'wrong' ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
        transition={{ duration: 0.35 }}
        className="flex items-center justify-center gap-3 md:gap-5 my-1 bg-plum-900/95 border-2 border-candy-pink/40 rounded-3xl px-6 py-3 md:px-10 md:py-5 shadow-2xl mx-auto"
      >
        <span className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white">{problem.a}</span>
        <span className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-candy-pink">{opSymbol}</span>
        <span className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-white">{problem.b}</span>
        <span className="text-4xl md:text-5xl lg:text-6xl font-extrabold text-purple-300">=</span>
        <div
          className={`min-w-[64px] md:min-w-[84px] h-14 md:h-16 lg:h-20 px-4 rounded-2xl text-3xl md:text-5xl font-extrabold flex items-center justify-center border-2 transition-all ${
            status === 'learning'
              ? 'bg-plum-800 text-candy-gold border-candy-gold shadow-lg'
              : status === 'correct'
              ? 'bg-candy-mint text-plum-950 border-white scale-105'
              : status === 'wrong'
              ? 'bg-rose-500/30 text-rose-200 border-rose-400'
              : inputVal
              ? 'bg-candy-purple text-white border-purple-300 shadow-lg'
              : 'bg-plum-900/70 text-purple-400 border-dashed border-purple-400/40'
          }`}
        >
          {status === 'learning' ? problem.answer : inputVal || '?'}
        </div>
      </motion.div>

      </>
      )}
      </div>

      {/* Right Column on PC: Bottom Keypad OR Learning Confirm */}
      <div className="md:col-span-5">
      {status === 'learning' ? (
        <div className="bg-plum-900/90 border border-candy-gold/30 rounded-3xl p-4 shadow-xl shrink-0">
          <p className="text-center text-xs font-bold text-candy-gold mb-2">
            {t.mathLearnTitle}
          </p>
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
      ) : problem.kind ? (
        <div className="grid grid-cols-2 gap-3 md:gap-4">
          {(problem.kind === 'greater' ? [problem.a, problem.b] : problem.choices ?? []).map((choice, choiceIndex) => (
            <motion.button
              key={`${problem.id}-${choiceIndex}-${choice}`}
              type="button"
              whileTap={{ scale: 0.94 }}
              disabled={status === 'correct'}
              onClick={() => submitAnswer(choice)}
              className={`min-h-24 md:min-h-32 rounded-3xl border-2 text-4xl md:text-5xl font-extrabold text-white shadow-xl transition-all ${
                status === 'correct' && choice === problem.answer
                  ? 'bg-candy-mint border-white text-plum-950'
                  : 'bg-gradient-to-b from-plum-800 to-plum-950 border-candy-purple/60 hover:border-candy-gold'
              }`}
            >
              {choice}
            </motion.button>
          ))}
        </div>
      ) : (
        <div className="bg-plum-900/90 border-2 border-white/15 rounded-3xl p-3.5 md:p-5 shadow-2xl shrink-0">
          <div className="grid grid-cols-5 gap-2 md:gap-3 mb-3 md:mb-4">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((n) => (
              <motion.button
                key={n}
                type="button"
                whileTap={{ scale: 0.88 }}
                onClick={() => handleDigitSelect(n)}
                className="h-12 md:h-16 lg:h-20 rounded-xl md:rounded-2xl text-xl md:text-3xl font-extrabold flex items-center justify-center bg-gradient-to-b from-pink-400 to-candy-pink text-white border-b-4 border-candy-pinkDark shadow-md"
              >
                {n}
              </motion.button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <GameButton
              variant="dark"
              onClick={handleBackspace}
              disabled={inputVal.length === 0}
              className="px-4 py-2.5"
            >
              <Delete className="w-5 h-5" />
            </GameButton>
            <GameButton
              variant={canCheck ? 'mint' : 'purple'}
              onClick={handleCheck}
              disabled={!canCheck}
              className="flex-1 py-2.5 text-lg"
            >
              {checkCooldown > 0 ? (
                <span>{checkCooldown}s...</span>
              ) : !dirtyAfterWrong && inputVal ? (
                <span className="text-base">{t.mathChangeAnswer}</span>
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
