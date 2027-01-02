import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Delete,
  RotateCcw,
  Eye,
  Lightbulb,
  Printer,
  RefreshCw,
  Sparkles,
  Volume2,
} from 'lucide-react';
import {
  CrosswordKeyboardMode,
  DictionaryWord,
  EngineResult,
  Locale,
  WordAttemptRecord,
} from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { Illustration } from '../../content/illustrations';
import { GameButton } from '../../shared/components/GameButton';
import { KittyProgressTrack } from '../../shared/components/KittyProgressTrack';
import { sfx, speakWord } from '../../shared/utils/audio';
import { normalizeForGame } from '../../shared/utils/text';
import {
  GeneratedCrossword,
  generateCrossword,
  PlacedWord,
} from './crosswordGenerator';

interface Props {
  pool: DictionaryWord[];
  locale: Locale;
  ignoreDiacritics: boolean;
  keyboardMode: CrosswordKeyboardMode;
  priorityWordIds?: string[];
  categoryTitle: string;
  onComplete: (result: EngineResult) => void;
  onExit: () => void;
}

const FULL_ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
const PL_DIACRITICS = 'ĄĆĘŁŃÓŚŹŻ'.split('');

function cellKey(r: number, c: number): string {
  return `${r},${c}`;
}

function getWordCells(word: PlacedWord): { row: number; col: number; index: number }[] {
  const dr = word.direction === 'down' ? 1 : 0;
  const dc = word.direction === 'across' ? 1 : 0;
  return Array.from({ length: word.answer.length }, (_, i) => ({
    row: word.row + dr * i,
    col: word.col + dc * i,
    index: i,
  }));
}

function buildEasyKeysForWord(answer: string): string[] {
  const uniqueChars = Array.from(new Set(answer.split('')));
  const alphabet = 'ABCDEFGHIJKLMNOPRSTUWYZ';
  // v0.8.4: zero distractor letters — only letters from the active word
  const combined = [...uniqueChars];
  // Deterministic-ish shuffle per word mount
  for (let i = combined.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [combined[i], combined[j]] = [combined[j], combined[i]];
  }
  return combined;
}

export const CrosswordEngine: React.FC<Props> = ({
  pool,
  locale,
  ignoreDiacritics,
  keyboardMode,
  priorityWordIds,
  categoryTitle,
  onComplete,
  onExit,
}) => {
  const t = UI_TEXT[locale];
  const [seed, setSeed] = useState(0);

  const poolRef = useRef(pool);
  poolRef.current = pool;
  const priorityRef = useRef(priorityWordIds);
  priorityRef.current = priorityWordIds;
  const pendingTimersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      pendingTimersRef.current.forEach((id) => window.clearTimeout(id));
      pendingTimersRef.current = [];
    };
  }, []);

  const scheduleTimeout = (fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    pendingTimersRef.current.push(id);
  };

  const crossword: GeneratedCrossword | null = useMemo(
    () =>
      generateCrossword(poolRef.current, locale, ignoreDiacritics, {
        targetCount: 5,
        maxDimension: 9,
        priorityWordIds: priorityRef.current,
      }),
    [locale, ignoreDiacritics, categoryTitle, seed]
  );

  // User letters on the grid: "r,c" -> single uppercase char
  const [entries, setEntries] = useState<Record<string, string>>({});
  const [solvedWordIds, setSolvedWordIds] = useState<Set<string>>(new Set());
  const [activeWordId, setActiveWordId] = useState<string | null>(null);
  const [cursorIndex, setCursorIndex] = useState<number>(0);

  // Per-word anti-brute-force & stats state
  const [mistakesByWord, setMistakesByWord] = useState<Record<string, number>>({});
  const [hintsByWord, setHintsByWord] = useState<Record<string, number>>({});
  const [autoFillByWord, setAutoFillByWord] = useState<Record<string, boolean>>({});
  const [wrongCells, setWrongCells] = useState<Set<string>>(new Set());
  const [dirtyAfterWrong, setDirtyAfterWrong] = useState(true);
  const [shakeWord, setShakeWord] = useState(false);
  const [flashCellKey, setFlashCellKey] = useState<string | null>(null);
  const lastSkippedLockedRef = useRef<{ char: string; key: string } | null>(null);

  // Learning / Skip state
  const [learningWordId, setLearningWordId] = useState<string | null>(null);
  const [learnCooldown, setLearnCooldown] = useState(0);

  // Cooldowns
  const [checkCooldown, setCheckCooldown] = useState(0);
  const [hintCooldown, setHintCooldown] = useState(0);
  const [hintsUsedTotal, setHintsUsedTotal] = useState(0);
  const wordEventsRef = useRef<WordAttemptRecord[]>([]);
  const completedRef = useRef(false);

  // Reset board when a new crossword is generated
  useEffect(() => {
    setEntries({});
    setSolvedWordIds(new Set());
    setMistakesByWord({});
    setHintsByWord({});
    setAutoFillByWord({});
    setWrongCells(new Set());
    setDirtyAfterWrong(true);
    setLearningWordId(null);
    setCheckCooldown(0);
    setHintCooldown(0);
    setLearnCooldown(0);
    setHintsUsedTotal(0);
    wordEventsRef.current = [];
    completedRef.current = false;

    if (crossword && crossword.words.length > 0) {
      const first = crossword.words[0];
      setActiveWordId(first.id);
      setCursorIndex(0);
      const timer = setTimeout(() => speakWord(first.rawWord, locale), 300);
      return () => clearTimeout(timer);
    }
  }, [crossword, locale]);

  // Cooldown ticker
  useEffect(() => {
    if (checkCooldown === 0 && hintCooldown === 0 && learnCooldown === 0) return;
    const interval = setInterval(() => {
      setCheckCooldown((c) => (c > 0 ? c - 1 : 0));
      setHintCooldown((c) => (c > 0 ? c - 1 : 0));
      setLearnCooldown((c) => (c > 0 ? c - 1 : 0));
    }, 1000);
    return () => clearInterval(interval);
  }, [checkCooldown, hintCooldown, learnCooldown]);

  const activeWord = useMemo(
    () => crossword?.words.find((w) => w.id === activeWordId) ?? null,
    [crossword, activeWordId]
  );

  // Locked cells belong to already solved words (mint green, cannot be overwritten)
  const lockedCells = useMemo(() => {
    const set = new Set<string>();
    if (!crossword) return set;
    for (const w of crossword.words) {
      if (solvedWordIds.has(w.id)) {
        for (const c of getWordCells(w)) {
          set.add(cellKey(c.row, c.col));
        }
      }
    }
    return set;
  }, [crossword, solvedWordIds]);

  const easyKeys = useMemo(() => {
    if (!activeWord) return [];
    return buildEasyKeysForWord(activeWord.answer);
  }, [activeWord?.id, seed]);


  // Physical keyboard support (A-Z / Polish diacritics, Arrows, Tab, Backspace, Enter, Space, Escape)
  const kbdRef = useRef({
    crossword,
    activeWord,
    activeCells: [] as { row: number; col: number; index: number }[],
    cursorIndex,
    isWordSolved: false,
    learningWordId,
    learnCooldown,
    canCheck: false,
    locale,
    ignoreDiacritics,
    handleKeyPress: (_ch: string) => {},
    handleBackspace: () => {},
    handleCheck: () => {},
    handleAcceptLearn: () => {},
    selectWord: (_w: PlacedWord, _idx?: number) => {},
    handleCellTap: (_r: number, _c: number) => {},
    onExit,
  });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const st = kbdRef.current;

      if (e.key === 'Escape') {
        e.preventDefault();
        st.onExit();
        return;
      }

      if (!st.crossword || !st.activeWord) return;

      if (e.key === ' ') {
        e.preventDefault();
        sfx.pop();
        speakWord(st.activeWord.rawWord, st.locale);
        return;
      }

      if (e.key === 'Enter') {
        e.preventDefault();
        if (st.learningWordId) {
          if (st.learnCooldown === 0) st.handleAcceptLearn();
        } else if (st.canCheck) {
          st.handleCheck();
        }
        return;
      }

      if (e.key === 'Tab') {
        e.preventDefault();
        if (st.learningWordId) return;
        const idx = st.crossword.words.findIndex((w) => w.id === st.activeWord!.id);
        const delta = e.shiftKey ? -1 : 1;
        const nextIdx = (idx + delta + st.crossword.words.length) % st.crossword.words.length;
        st.selectWord(st.crossword.words[nextIdx]);
        return;
      }

      if (
        e.key === 'ArrowRight' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowUp'
      ) {
        e.preventDefault();
        if (st.learningWordId) return;
        const curr = st.activeCells[st.cursorIndex];
        if (!curr) return;
        const dr = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        const dc = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        const nr = curr.row + dr;
        const nc = curr.col + dc;
        if (
          nr >= 0 &&
          nr < st.crossword.rows &&
          nc >= 0 &&
          nc < st.crossword.cols &&
          st.crossword.grid[nr][nc]
        ) {
          st.handleCellTap(nr, nc);
        }
        return;
      }

      if (e.key === 'Backspace') {
        e.preventDefault();
        st.handleBackspace();
        return;
      }

      if (e.key.length === 1 && /^[a-zA-ZąćęłńóśźżĄĆĘŁŃÓŚŹŻ]$/.test(e.key)) {
        e.preventDefault();
        const ch = normalizeForGame(e.key, st.ignoreDiacritics);
        if (ch.length === 1) {
          st.handleKeyPress(ch);
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  if (!crossword || !activeWord) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <p className="text-purple-200 mb-4">{t.crosswordEmpty}</p>
        <GameButton variant="pink" onClick={onExit}>
          {t.backHome}
        </GameButton>
      </div>
    );
  }

  const activeCells = getWordCells(activeWord);
  const activeWordKeySet = new Set(activeCells.map((c) => cellKey(c.row, c.col)));
  const isWordSolved = solvedWordIds.has(activeWord.id);
  const isWordFull = activeCells.every((c) => Boolean(entries[cellKey(c.row, c.col)]));
  const activeWordHints = hintsByWord[activeWord.id] ?? 0;

  const canCheck =
    isWordFull &&
    !isWordSolved &&
    !learningWordId &&
    checkCooldown === 0 &&
    dirtyAfterWrong;

  const canHint = !isWordSolved && !learningWordId && hintCooldown === 0;
  const showSkipBtn = activeWordHints > 0 && !isWordSolved && !learningWordId;

  const findNextEditableIndex = (
    word: PlacedWord,
    fromIdx: number,
    currentEntries: Record<string, string>,
    currentLocked: Set<string>
  ): number => {
    const cells = getWordCells(word);
    // First look for an empty unlocked cell starting at fromIdx
    for (let i = fromIdx; i < cells.length; i++) {
      const k = cellKey(cells[i].row, cells[i].col);
      if (!currentLocked.has(k) && !currentEntries[k]) return i;
    }
    // Wrap around from 0
    for (let i = 0; i < fromIdx; i++) {
      const k = cellKey(cells[i].row, cells[i].col);
      if (!currentLocked.has(k) && !currentEntries[k]) return i;
    }
    // Otherwise stay on first unlocked cell at/after fromIdx
    for (let i = fromIdx; i < cells.length; i++) {
      const k = cellKey(cells[i].row, cells[i].col);
      if (!currentLocked.has(k)) return i;
    }
    return 0;
  };

  const selectWord = (word: PlacedWord, preferredCellIndex?: number) => {
    if (learningWordId) return;
    sfx.pop();
    setActiveWordId(word.id);
    setWrongCells(new Set());
    setDirtyAfterWrong(true);

    if (preferredCellIndex !== undefined) {
      setCursorIndex(preferredCellIndex);
    } else {
      setCursorIndex(findNextEditableIndex(word, 0, entries, lockedCells));
    }

    if (!solvedWordIds.has(word.id)) {
      speakWord(word.rawWord, locale);
    }
  };

  const handleCellTap = (r: number, c: number) => {
    if (learningWordId) return;
    const cell = crossword.grid[r][c];
    if (!cell || cell.wordIds.length === 0) return;

    // If tapping a cell that belongs to the currently active word:
    // - if it's an intersection with another word AND already selected at this cursor, switch direction!
    // - otherwise move cursor to this cell.
    const currentCellOfActive = activeCells[cursorIndex];
    const isSameCell =
      currentCellOfActive &&
      currentCellOfActive.row === r &&
      currentCellOfActive.col === c;

    if (cell.wordIds.includes(activeWord.id)) {
      if (isSameCell && cell.wordIds.length > 1) {
        const otherId = cell.wordIds.find((id) => id !== activeWord.id)!;
        const otherWord = crossword.words.find((w) => w.id === otherId)!;
        const idx = getWordCells(otherWord).findIndex(
          (pos) => pos.row === r && pos.col === c
        );
        selectWord(otherWord, Math.max(0, idx));
      } else {
        sfx.pop();
        const idx = activeCells.findIndex((pos) => pos.row === r && pos.col === c);
        if (idx !== -1) setCursorIndex(idx);
      }
      return;
    }

    // Otherwise pick an unsolved word passing through this cell (or the first one)
    const targetId =
      cell.wordIds.find((id) => !solvedWordIds.has(id)) ?? cell.wordIds[0];
    const targetWord = crossword.words.find((w) => w.id === targetId)!;
    const idx = getWordCells(targetWord).findIndex(
      (pos) => pos.row === r && pos.col === c
    );
    selectWord(targetWord, Math.max(0, idx));
  };

  const handleKeyPress = (char: string) => {
    if (isWordSolved || learningWordId) return;
    const targetCell = activeCells[cursorIndex];
    if (!targetCell) return;

    // Smart intersection absorption: if we just auto-skipped a locked intersection cell
    // and the user types that exact letter from memory, absorb it cleanly instead of shifting!
    if (lastSkippedLockedRef.current && lastSkippedLockedRef.current.char === char) {
      const skippedKey = lastSkippedLockedRef.current.key;
      lastSkippedLockedRef.current = null;
      sfx.pop();
      setFlashCellKey(skippedKey);
      window.setTimeout(() => setFlashCellKey((prev) => (prev === skippedKey ? null : prev)), 380);
      return;
    }
    lastSkippedLockedRef.current = null;

    let writeIdx = cursorIndex;
    let k = cellKey(targetCell.row, targetCell.col);

    // If cursor is on a locked intersection cell, hop to next unlocked cell
    if (lockedCells.has(k)) {
      const lockedChar = entries[k];
      const nextIdx = findNextEditableIndex(activeWord, cursorIndex + 1, entries, lockedCells);
      if (lockedChar === char) {
        sfx.pop();
        setFlashCellKey(k);
        window.setTimeout(() => setFlashCellKey((prev) => (prev === k ? null : prev)), 380);
        setCursorIndex(nextIdx);
        return;
      }
      writeIdx = nextIdx;
      const nextCell = activeCells[writeIdx];
      k = cellKey(nextCell.row, nextCell.col);
      if (lockedCells.has(k)) return;
    }

    sfx.pop();
    const nextEntries = { ...entries, [k]: char };
    setEntries(nextEntries);
    setWrongCells((prev) => {
      if (!prev.has(k)) return prev;
      const copy = new Set(prev);
      copy.delete(k);
      return copy;
    });

    // Advance cursor to next empty unlocked cell; if word is now full, stay on writeIdx so Backspace deletes from the end
    const hasEmptyUnlocked = activeCells.some((c) => {
      const ck = cellKey(c.row, c.col);
      return !lockedCells.has(ck) && !nextEntries[ck];
    });
    const nextCursor = hasEmptyUnlocked
      ? findNextEditableIndex(activeWord, writeIdx + 1, nextEntries, lockedCells)
      : writeIdx;
    if (nextCursor > writeIdx + 1) {
      const jumpedCell = activeCells[writeIdx + 1];
      const jumpedKey = cellKey(jumpedCell.row, jumpedCell.col);
      if (lockedCells.has(jumpedKey) && nextEntries[jumpedKey]) {
        lastSkippedLockedRef.current = { char: nextEntries[jumpedKey], key: jumpedKey };
      }
    }
    setCursorIndex(nextCursor);
  };

  const handleBackspace = () => {
    if (isWordSolved || learningWordId) return;
    lastSkippedLockedRef.current = null;
    const curr = activeCells[cursorIndex];
    if (!curr) return;
    const currKey = cellKey(curr.row, curr.col);

    // If current cell has an unlocked letter, clear it; else step back and clear previous unlocked letter
    if (!lockedCells.has(currKey) && entries[currKey]) {
      sfx.back();
      const nextEntries = { ...entries };
      delete nextEntries[currKey];
      setEntries(nextEntries);
      setDirtyAfterWrong(true);
      setWrongCells(new Set());
      return;
    }

    for (let i = cursorIndex - 1; i >= 0; i--) {
      const prevKey = cellKey(activeCells[i].row, activeCells[i].col);
      if (!lockedCells.has(prevKey)) {
        sfx.back();
        const nextEntries = { ...entries };
        delete nextEntries[prevKey];
        setEntries(nextEntries);
        setCursorIndex(i);
        setDirtyAfterWrong(true);
        setWrongCells(new Set());
        return;
      }
    }
  };

  const handleClearWord = () => {
    if (isWordSolved || learningWordId) return;
    lastSkippedLockedRef.current = null;
    const nextEntries = { ...entries };
    let changed = false;
    for (const pos of activeCells) {
      const k = cellKey(pos.row, pos.col);
      if (!lockedCells.has(k) && nextEntries[k]) {
        delete nextEntries[k];
        changed = true;
      }
    }
    if (!changed) return;
    sfx.back();
    setEntries(nextEntries);
    setCursorIndex(findNextEditableIndex(activeWord, 0, nextEntries, lockedCells));
    setDirtyAfterWrong(true);
    setWrongCells(new Set());
  };

  const finishCrosswordIfDone = (nextSolved: Set<string>, nextHintsTotal: number, currentEntries: Record<string, string>) => {
    if (completedRef.current) return;
    if (nextSolved.size === crossword.words.length) {
      completedRef.current = true;
      scheduleTimeout(() => {
        sfx.fanfare();
        const totalMistakes = Object.values(mistakesByWord).reduce((a, b) => a + b, 0);
        const starsEarned = Math.max(
          3,
          crossword.words.length * 3 - Math.floor(totalMistakes / 2) - Math.floor(nextHintsTotal / 2)
        );
        const xpEarned = 35 + crossword.words.length * 5;
        onComplete({
          completed: true,
          xpEarned,
          starsEarned,
          hintsUsed: nextHintsTotal,
          wordEvents: wordEventsRef.current,
        });
      }, 650);
    } else {
      // Auto-select next unsolved word
      const nextUnsolved = crossword.words.find((w) => !nextSolved.has(w.id));
      if (nextUnsolved) {
        scheduleTimeout(() => {
          setActiveWordId(nextUnsolved.id);
          setWrongCells(new Set());
          setDirtyAfterWrong(true);
          // Recompute locked cells including newly solved word
          const updatedLocked = new Set(lockedCells);
          for (const c of activeCells) updatedLocked.add(cellKey(c.row, c.col));
          setCursorIndex(findNextEditableIndex(nextUnsolved, 0, currentEntries, updatedLocked));
          speakWord(nextUnsolved.rawWord, locale);
        }, 550);
      }
    }
  };

  const handleCheck = () => {
    if (!canCheck) return;
    const attempt = activeCells.map((c) => entries[cellKey(c.row, c.col)] ?? '').join('');

    if (attempt === activeWord.answer) {
      sfx.success();
      const nextSolved = new Set(solvedWordIds);
      nextSolved.add(activeWord.id);
      setSolvedWordIds(nextSolved);
      setWrongCells(new Set());

      wordEventsRef.current.push({
        wordId: activeWord.wordEntry.id,
        wordText: activeWord.rawWord,
        locale,
        solved: true,
        mistakes: mistakesByWord[activeWord.id] ?? 0,
        hints: hintsByWord[activeWord.id] ?? 0,
        skipped: false,
      });

      finishCrosswordIfDone(nextSolved, hintsUsedTotal, entries);
    } else {
      sfx.error();
      setMistakesByWord((prev) => ({
        ...prev,
        [activeWord.id]: (prev[activeWord.id] ?? 0) + 1,
      }));
      setDirtyAfterWrong(false);
      setCheckCooldown(2);
      setShakeWord(true);
      scheduleTimeout(() => setShakeWord(false), 380);
    }
  };

  const handleHint = () => {
    if (!canHint) return;
    sfx.hint();
    const nextTotal = hintsUsedTotal + 1;
    setHintsUsedTotal(nextTotal);
    const nextWordHints = (hintsByWord[activeWord.id] ?? 0) + 1;
    setHintsByWord((prev) => ({ ...prev, [activeWord.id]: nextWordHints }));
    setHintCooldown(5);

    // Step 1: Speak the active word
    if (nextWordHints === 1) {
      speakWord(activeWord.rawWord, locale);
      return;
    }

    // Step 2: Highlight wrong letters in the active word if any
    const badKeys = new Set<string>();
    activeCells.forEach((c, idx) => {
      const k = cellKey(c.row, c.col);
      if (entries[k] && entries[k] !== activeWord.answer[idx]) {
        badKeys.add(k);
      }
    });

    if (badKeys.size > 0 && wrongCells.size === 0) {
      setWrongCells(badKeys);
      return;
    }

    // Step 3: Auto-fill MAX 1 letter per word
    if (autoFillByWord[activeWord.id]) {
      speakWord(activeWord.rawWord, locale);
      return;
    }

    const targetCell = activeCells.find((c, idx) => {
      const k = cellKey(c.row, c.col);
      return !lockedCells.has(k) && entries[k] !== activeWord.answer[idx];
    });

    if (targetCell) {
      const k = cellKey(targetCell.row, targetCell.col);
      const nextEntries = {
        ...entries,
        [k]: activeWord.answer[targetCell.index],
      };
      setEntries(nextEntries);
      setAutoFillByWord((prev) => ({ ...prev, [activeWord.id]: true }));
      setWrongCells(new Set());
      setDirtyAfterWrong(true);
      setCursorIndex(
        findNextEditableIndex(activeWord, targetCell.index + 1, nextEntries, lockedCells)
      );
    }
  };

  const handleEnterLearn = () => {
    sfx.hint();
    setLearningWordId(activeWord.id);
    setLearnCooldown(2);
    setWrongCells(new Set());
    speakWord(activeWord.rawWord, locale);
  };

  const handleAcceptLearn = () => {
    if (learnCooldown > 0) return;
    sfx.pop();

    // Fill the word cleanly so intersecting words benefit from its letters
    const nextEntries = { ...entries };
    activeCells.forEach((c, idx) => {
      nextEntries[cellKey(c.row, c.col)] = activeWord.answer[idx];
    });
    setEntries(nextEntries);

    const nextSolved = new Set(solvedWordIds);
    nextSolved.add(activeWord.id);
    setSolvedWordIds(nextSolved);
    setLearningWordId(null);

    wordEventsRef.current.push({
      wordId: activeWord.wordEntry.id,
      wordText: activeWord.rawWord,
      locale,
      solved: false,
      mistakes: mistakesByWord[activeWord.id] ?? 0,
      hints: hintsByWord[activeWord.id] ?? 0,
      skipped: true,
    });

    finishCrosswordIfDone(nextSolved, hintsUsedTotal, nextEntries);
  };

  // Responsive cell sizing based on grid dimensions so it always fits mobile cleanly
  const maxDim = Math.max(crossword.rows, crossword.cols);
  const cellSizeClass =
    maxDim <= 6
      ? 'w-11 h-11 md:w-16 md:h-16 lg:w-[74px] lg:h-[74px] text-xl md:text-2xl lg:text-3xl'
      : maxDim <= 7
      ? 'w-10 h-10 md:w-14 md:h-14 lg:w-[66px] lg:h-[66px] text-lg md:text-2xl lg:text-3xl'
      : maxDim <= 8
      ? 'w-9 h-9 md:w-[52px] md:h-[52px] lg:w-[60px] lg:h-[60px] text-base md:text-xl lg:text-2xl'
      : 'w-8 h-8 md:w-12 md:h-12 lg:w-[54px] lg:h-[54px] text-sm md:text-lg lg:text-xl';

  const acrossWords = crossword.words.filter((w) => w.direction === 'across');
  const downWords = crossword.words.filter((w) => w.direction === 'down');

  kbdRef.current = {
    crossword,
    activeWord,
    activeCells,
    cursorIndex,
    isWordSolved,
    learningWordId,
    learnCooldown,
    canCheck,
    locale,
    ignoreDiacritics,
    handleKeyPress,
    handleBackspace,
    handleCheck,
    handleAcceptLearn,
    selectWord,
    handleCellTap,
    onExit,
  };

  return (
    <>
      {/* INTERACTIVE RESPONSIVE GAME VIEW */}
      <div className="no-print flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 md:px-6 lg:px-8 pb-3 pt-1 justify-between">
        {/* 1. Top Nav */}
        <div className="flex items-center justify-between gap-2 shrink-0">
          <GameButton variant="dark" onClick={onExit} className="px-3 py-2 text-sm">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>

          <KittyProgressTrack current={solvedWordIds.size} total={crossword.words.length} />

          <div className="flex items-center gap-1.5">
            <GameButton
              variant="dark"
              onClick={() => {
                sfx.pop();
                setSeed((s) => s + 1);
              }}
              title={t.newCrossword}
              className="px-2.5 py-2"
            >
              <RefreshCw className="w-4 h-4 text-purple-200" />
            </GameButton>

            <GameButton
              variant="dark"
              onClick={() => {
                sfx.pop();
                window.print();
              }}
              title={t.printVersion}
              className="px-2.5 py-2"
            >
              <Printer className="w-4 h-4 text-purple-200" />
            </GameButton>

            <GameButton
              variant="gold"
              onClick={handleHint}
              disabled={!canHint}
              className="px-2.5 py-2 min-w-[44px]"
            >
              {hintCooldown > 0 ? (
                <span className="text-xs font-bold">{hintCooldown}s</span>
              ) : (
                <Lightbulb className="w-5 h-5" />
              )}
            </GameButton>
          </div>
        </div>

        {/* Responsive 2-column layout on PC (Grid left, Clue+Keyboard right) */}
        <div className="flex-1 flex flex-col justify-between md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* 2. Active Clue Bar + Keyboard wrapper (contents on mobile so Grid sits in middle via order) */}
        <div className="contents md:flex md:flex-col md:gap-4 md:col-span-5 md:order-2">
        <div className="order-1 bg-plum-900/90 border-2 border-candy-purple/40 rounded-2xl px-3 py-2 md:py-3 flex items-center justify-between gap-2.5 my-1.5 md:my-0 shrink-0 shadow-lg">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-16 h-16 md:w-28 md:h-28 rounded-2xl bg-plum-950/85 border-2 border-white/15 p-2 flex items-center justify-center shrink-0 shadow-inner">
              <Illustration id={activeWord.wordEntry.illustrationId} className="w-14 h-14 md:w-24 md:h-24" />
            </div>

            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="bg-candy-pink text-white text-xs font-bold px-2 py-0.5 rounded-full">
                  {activeWord.number} {activeWord.direction === 'across' ? '→' : '↓'}
                </span>
                <span className="text-xs font-bold text-purple-200">
                  {activeWord.answer.length} {t.lettersCount}
                </span>
                {isWordSolved && (
                  <Sparkles className="w-4 h-4 text-candy-mint shrink-0" />
                )}
              </div>

              <div className="mt-1 flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    speakWord(activeWord.rawWord, locale);
                  }}
                  className="inline-flex items-center gap-1 bg-plum-800 hover:bg-plum-700 border border-white/10 px-2.5 py-0.5 rounded-full text-xs font-semibold text-pink-200 active:scale-95"
                >
                  <Volume2 className="w-3.5 h-3.5 text-candy-pink" />
                  {t.listen}
                </button>

                {showSkipBtn && (
                  <button
                    type="button"
                    onClick={handleEnterLearn}
                    className="inline-flex items-center gap-1 bg-plum-800 border border-candy-gold/40 px-2.5 py-0.5 rounded-full text-[11px] font-bold text-candy-gold active:scale-95"
                  >
                    <Eye className="w-3 h-3" />
                    {t.showAnswer}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Quick next-word switcher */}
          <button
            type="button"
            onClick={() => {
              const idx = crossword.words.findIndex((w) => w.id === activeWord.id);
              const next = crossword.words[(idx + 1) % crossword.words.length];
              selectWord(next);
            }}
            className="w-9 h-9 rounded-xl bg-plum-800 border border-white/10 flex items-center justify-center text-purple-200 hover:text-white active:scale-95 shrink-0"
            aria-label="Next word"
          >
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* 4. Bottom Area: Learning Confirm OR Keyboard + Check */}
        <AnimatePresence mode="wait">
          {learningWordId ? (
            <motion.div
              key="learn"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="order-3 bg-plum-900/90 border border-candy-gold/40 rounded-3xl p-3.5 shrink-0"
            >
              <p className="text-center text-xs font-bold text-candy-gold mb-2">
                {t.learnTitle}
              </p>
              <GameButton
                variant="gold"
                onClick={handleAcceptLearn}
                disabled={learnCooldown > 0}
                className="w-full py-3 text-base"
              >
                {learnCooldown > 0 ? `${learnCooldown}s...` : t.learnNext}
              </GameButton>
            </motion.div>
          ) : (
            <motion.div
              key="keys"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="order-3 bg-plum-900/95 border-2 border-white/15 rounded-3xl p-3 shrink-0 shadow-xl"
            >
              {/* Active Word Strip right above keyboard (no need to glance left while typing) */}
              <div className="flex items-center justify-center gap-1.5 flex-wrap mb-2.5">
                {activeCells.map((pos, idx) => {
                  const ck = cellKey(pos.row, pos.col);
                  const locked = lockedCells.has(ck);
                  const wrong = wrongCells.has(ck);
                  const isCurr = !isWordSolved && cursorIndex === idx;
                  const isFlashing = flashCellKey === ck;
                  const val = entries[ck] ?? '';
                  return (
                    <button
                      key={`strip-${ck}`}
                      type="button"
                      onClick={() => {
                        if (!locked && !isWordSolved && !learningWordId) {
                          lastSkippedLockedRef.current = null;
                          if (entries[ck]) {
                            sfx.back();
                            const nextEntries = { ...entries };
                            delete nextEntries[ck];
                            setEntries(nextEntries);
                            setDirtyAfterWrong(true);
                            setWrongCells(new Set());
                          }
                          setCursorIndex(idx);
                        }
                      }}
                      className={`w-10 h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 rounded-xl font-extrabold text-lg md:text-xl lg:text-2xl flex items-center justify-center border-2 transition-all ${
                        isFlashing
                          ? 'bg-candy-gold text-plum-950 border-white scale-110 shadow-lg'
                          : locked
                          ? 'bg-candy-mint text-plum-950 border-white/90'
                          : wrong
                          ? 'bg-rose-500/40 text-rose-100 border-rose-400'
                          : isCurr
                          ? 'bg-candy-pink/40 text-white border-candy-pink scale-105 shadow-md shadow-candy-pink/30'
                          : 'bg-plum-950/90 text-white border-purple-300/40'
                      }`}
                    >
                      {val}
                    </button>
                  );
                })}
              </div>
              {keyboardMode === 'easy' ? (
                <div className="flex flex-wrap items-center justify-center gap-1.5 mb-2.5">
                  {easyKeys.map((ch, idx) => (
                    <motion.button
                      key={`${activeWord.id}-${ch}-${idx}`}
                      type="button"
                      whileTap={{ scale: 0.88 }}
                      disabled={isWordSolved}
                      onClick={() => handleKeyPress(ch)}
                      className="w-11 h-11 lg:w-14 lg:h-14 rounded-xl lg:rounded-2xl text-xl lg:text-2xl font-bold flex items-center justify-center bg-gradient-to-b from-pink-400 to-candy-pink text-white border-b-4 border-candy-pinkDark shadow active:border-b-0 disabled:opacity-40"
                    >
                      {ch}
                    </motion.button>
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-9 gap-1 mb-2">
                  {(!ignoreDiacritics && locale === 'pl'
                    ? [...FULL_ALPHABET, ...PL_DIACRITICS]
                    : FULL_ALPHABET
                  ).map((ch) => (
                    <button
                      key={ch}
                      type="button"
                      disabled={isWordSolved}
                      onClick={() => handleKeyPress(ch)}
                      className="h-9 md:h-11 lg:h-12 rounded-lg md:rounded-xl text-sm md:text-base lg:text-lg font-bold flex items-center justify-center bg-plum-800 hover:bg-candy-pink text-white border border-white/10 active:scale-90 disabled:opacity-40"
                    >
                      {ch}
                    </button>
                  ))}
                </div>
              )}

              <div className="flex items-center gap-2">
                <GameButton
                  variant="dark"
                  onClick={handleClearWord}
                  disabled={isWordSolved}
                  className="px-3 py-2.5"
                  aria-label={locale === 'pl' ? 'Wyczyść słowo' : locale === 'nl' ? 'Woord wissen' : 'Clear word'}
                >
                  <RotateCcw className="w-5 h-5" />
                </GameButton>

                <GameButton
                  variant="dark"
                  onClick={handleBackspace}
                  disabled={isWordSolved}
                  className="px-3.5 py-2.5"
                  aria-label={locale === 'pl' ? 'Usuń literę' : locale === 'nl' ? 'Letter wissen' : 'Delete letter'}
                >
                  <Delete className="w-5 h-5" />
                </GameButton>

                <GameButton
                  variant={canCheck ? 'mint' : 'purple'}
                  onClick={handleCheck}
                  disabled={!canCheck}
                  className="flex-1 py-2.5 text-base"
                >
                  {checkCooldown > 0 ? (
                    <span>{checkCooldown}s...</span>
                  ) : !dirtyAfterWrong && isWordFull ? (
                    <span className="text-sm">{t.changeLetterFirst}</span>
                  ) : (
                    <>
                      <Check className="w-5 h-5 stroke-[3]" />
                      {t.check}
                    </>
                  )}
                </GameButton>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
              </div>

        {/* 3. Interactive Crossword Grid + Picture Clues Legend */}
        <div className="order-2 md:order-1 md:col-span-7 flex-1 flex flex-col items-center justify-center gap-2.5 overflow-hidden my-1">
          <motion.div
            animate={shakeWord ? { x: [-6, 6, -5, 5, 0] } : { x: 0 }}
            transition={{ duration: 0.35 }}
            className="bg-plum-950/70 border border-white/10 rounded-3xl p-2.5 shadow-2xl"
          >
            <div
              className="grid gap-1"
              style={{
                gridTemplateColumns: `repeat(${crossword.cols}, minmax(0, 1fr))`,
              }}
            >
              {crossword.grid.map((row, r) =>
                row.map((cell, c) => {
                  if (!cell) {
                    return <div key={cellKey(r, c)} className={cellSizeClass} />;
                  }

                  const k = cellKey(r, c);
                  const inActiveWord = activeWordKeySet.has(k);
                  const isLocked = lockedCells.has(k);
                  const isWrong = wrongCells.has(k);
                  const isCursor =
                    !isWordSolved &&
                    activeCells[cursorIndex]?.row === r &&
                    activeCells[cursorIndex]?.col === c;

                  const isLearningThisCell =
                    learningWordId === activeWord.id && inActiveWord;
                  const learningIdx = isLearningThisCell
                    ? activeCells.findIndex((pos) => pos.row === r && pos.col === c)
                    : -1;
                  const displayChar = isLearningThisCell
                    ? activeWord.answer[learningIdx]
                    : entries[k] ?? '';

                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => handleCellTap(r, c)}
                      className={`${cellSizeClass} relative rounded-xl font-bold flex items-center justify-center border-2 transition-all ${
                        isLearningThisCell
                          ? 'bg-plum-800 text-candy-gold border-candy-gold shadow-md'
                          : flashCellKey === k
                          ? 'bg-candy-gold text-plum-950 border-white scale-110 z-10'
                          : isLocked
                          ? 'bg-candy-mint text-plum-950 border-white/90'
                          : isWrong
                          ? 'bg-rose-500/35 text-rose-100 border-rose-400'
                          : isCursor
                          ? 'bg-candy-pink/35 text-white border-candy-pink scale-105 shadow-md shadow-candy-pink/30 z-10'
                          : inActiveWord
                          ? 'bg-candy-purple/40 text-white border-purple-300/80'
                          : 'bg-plum-900/90 text-purple-100 border-purple-400/30'
                      }`}
                    >
                      {cell.clueNumber !== undefined && (() => {
                        const startsHere = crossword.words.filter((w) => w.row === r && w.col === c);
                        const arrows = startsHere.map((w) => (w.direction === 'across' ? '→' : '↓')).join('');
                        return (
                          <span
                            className={`absolute top-0.5 left-1 text-[9px] md:text-[10px] leading-none font-extrabold ${
                              isLocked ? 'text-plum-950/90' : 'text-candy-gold'
                            }`}
                          >
                            {cell.clueNumber}{arrows}
                          </span>
                        );
                      })()}
                      <span>{displayChar}</span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>

          {/* Picture Clues Legend below the crossword (numbered with → / ↓ arrows) */}
          <div className="w-full max-w-md md:max-w-2xl flex items-center justify-start md:justify-center gap-2.5 lg:gap-3 overflow-x-auto no-scrollbar py-1 px-1 shrink-0">
            {crossword.words.map((w) => {
              const solved = solvedWordIds.has(w.id);
              const isAct = activeWord.id === w.id;
              return (
                <button
                  key={`legend-${w.id}`}
                  type="button"
                  onClick={() => selectWord(w)}
                  className={`relative shrink-0 w-16 h-16 md:w-20 md:h-20 lg:w-24 lg:h-24 rounded-2xl p-1.5 lg:p-2 flex items-center justify-center border-2 transition-all active:scale-95 ${
                    solved
                      ? 'bg-plum-900/90 border-candy-mint shadow-md'
                      : isAct
                      ? 'bg-plum-800 border-candy-pink scale-105 shadow-lg shadow-candy-pink/30'
                      : 'bg-plum-900/85 border-white/15 hover:border-pink-300/60'
                  }`}
                >
                  <span
                    className={`absolute -top-1.5 -left-1.5 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold shadow ${
                      solved
                        ? 'bg-candy-mint text-plum-950'
                        : isAct
                        ? 'bg-candy-pink text-white'
                        : 'bg-plum-950 text-candy-gold border border-white/20'
                    }`}
                  >
                    {w.number}{w.direction === 'across' ? '→' : '↓'}
                  </span>
                  {solved && (
                    <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 text-xs font-extrabold flex items-center justify-center shadow">
                      ✓
                    </span>
                  )}
                  <Illustration id={w.wordEntry.illustrationId} className="w-11 h-11 md:w-14 md:h-14 lg:w-16 lg:h-16" />
                </button>
              );
            })}
          </div>
        </div>

        </div>
      </div>

      {/* PRINTABLE A4 SHEET (@media print) */}
      <div className="print-only p-6 bg-white text-gray-900">
        <div className="flex items-center justify-between border-b-2 border-gray-800 pb-3 mb-5">
          <div>
            <h1 className="text-2xl font-bold">
              {t.appTitle} — {t.soonCrossword}
            </h1>
            <p className="text-sm text-gray-600">
              {categoryTitle} ({locale.toUpperCase()})
            </p>
          </div>
          <div className="text-xs text-gray-500">
            {crossword.words.length} {t.crosswordClues}
          </div>
        </div>

        {/* Empty numbered grid */}
        <div className="flex justify-center mb-6">
          <div
            className="grid gap-0.5"
            style={{
              gridTemplateColumns: `repeat(${crossword.cols}, 44px)`,
            }}
          >
            {crossword.grid.map((row, r) =>
              row.map((cell, c) =>
                cell ? (
                  <div
                    key={cellKey(r, c)}
                    className="w-11 h-11 border-2 border-gray-900 rounded-md relative flex items-center justify-center bg-white"
                  >
                    {cell.clueNumber !== undefined && (
                      <span className="absolute top-0.5 left-1 text-[10px] font-bold text-gray-800">
                        {cell.clueNumber}
                      </span>
                    )}
                  </div>
                ) : (
                  <div key={cellKey(r, c)} className="w-11 h-11" />
                )
              )
            )}
          </div>
        </div>

        {/* Picture Clues (Across & Down) */}
        <div className="grid grid-cols-2 gap-6 mb-8">
          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 mb-3">
              {t.acrossLabel} →
            </h2>
            <div className="space-y-2.5">
              {acrossWords.map((w) => (
                <div key={w.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-gray-800 flex items-center justify-center text-xs font-bold">
                    {w.number}
                  </span>
                  <Illustration id={w.wordEntry.illustrationId} className="w-10 h-10" forceOffline />
                  <span className="text-xs text-gray-500">
                    ({w.answer.length} {t.lettersCount})
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-bold uppercase tracking-wider border-b border-gray-400 pb-1 mb-3">
              {t.downLabel} ↓
            </h2>
            <div className="space-y-2.5">
              {downWords.map((w) => (
                <div key={w.id} className="flex items-center gap-3">
                  <span className="w-6 h-6 rounded-full border border-gray-800 flex items-center justify-center text-xs font-bold">
                    {w.number}
                  </span>
                  <Illustration id={w.wordEntry.illustrationId} className="w-10 h-10" forceOffline />
                  <span className="text-xs text-gray-500">
                    ({w.answer.length} {t.lettersCount})
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Small Answer Key at bottom */}
        <div className="border-t border-dashed border-gray-400 pt-3 text-xs text-gray-600">
          <strong>{t.answerKey}: </strong>
          {crossword.words
            .map((w) => `${w.number}${w.direction === 'across' ? '→' : '↓'} ${w.answer}`)
            .join('  •  ')}
        </div>
      </div>
    </>
  );
};
