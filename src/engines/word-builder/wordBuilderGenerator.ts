import { DICTIONARY_WORDS } from '../../content/dictionary';
import { BONUS_WORDS } from '../../content/bonusWords';
import { DictionaryWord, Locale, WordDifficulty } from '../../core/types';
import { stripDiacritics } from '../../shared/utils/text';

export interface WordBuilderTarget {
  id: string;
  word: DictionaryWord;
  displayWord: string;
  normalized: string;
}

export interface WordBuilderRound {
  id: string;
  locale: Locale;
  difficulty: WordDifficulty;
  baseWord: string;
  letters: string[];
  targets: WordBuilderTarget[];
  bonusSet: Set<string>;
}

function countLetters(s: string): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const ch of s) {
    counts[ch] = (counts[ch] || 0) + 1;
  }
  return counts;
}

function canFormWord(candidate: string, poolCounts: Record<string, number>): boolean {
  const needed: Record<string, number> = {};
  for (const ch of candidate) {
    needed[ch] = (needed[ch] || 0) + 1;
    if (needed[ch] > (poolCounts[ch] || 0)) return false;
  }
  return true;
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

interface IndexedEntry {
  word: DictionaryWord;
  displayWord: string;
  normalized: string;
}

export function generateWordBuilderRound(
  locale: Locale,
  difficulty: WordDifficulty,
  excludeBaseWords: string[] = []
): WordBuilderRound {
  const indexed: IndexedEntry[] = [];
  const seenNorm = new Set<string>();

  for (const w of DICTIONARY_WORDS) {
    const raw = w.words[locale].trim().toUpperCase();
    if (!raw || raw.includes(' ')) continue;
    const norm = stripDiacritics(raw);
    if (norm.length < 3 || seenNorm.has(norm)) continue;
    seenNorm.add(norm);
    indexed.push({ word: w, displayWord: raw, normalized: norm });
  }

  const config =
    difficulty === 1
      ? { minBase: 5, maxBase: 7, minTargets: 4, maxTargets: 4, maxTargetLen: 6 }
      : difficulty === 2
      ? { minBase: 6, maxBase: 8, minTargets: 5, maxTargets: 6, maxTargetLen: 8 }
      : { minBase: 7, maxBase: 11, minTargets: 6, maxTargets: 8, maxTargetLen: 11 };

  const excludeSet = new Set(excludeBaseWords);
  const candidates: Array<{ base: IndexedEntry; subs: IndexedEntry[] }> = [];

  for (const entry of indexed) {
    const len = entry.normalized.length;
    if (len < config.minBase || len > config.maxBase) continue;
    const poolCounts = countLetters(entry.normalized);
    const subs = indexed.filter(
      (other) =>
        other.normalized.length >= 3 &&
        other.normalized.length <= config.maxTargetLen &&
        canFormWord(other.normalized, poolCounts)
    );
    if (subs.length >= config.minTargets) {
      candidates.push({ base: entry, subs });
    }
  }

  if (candidates.length === 0) {
    for (const entry of indexed) {
      if (entry.normalized.length < 5) continue;
      const poolCounts = countLetters(entry.normalized);
      const subs = indexed.filter(
        (other) => other.normalized.length >= 3 && canFormWord(other.normalized, poolCounts)
      );
      if (subs.length >= 3) {
        candidates.push({ base: entry, subs });
      }
    }
  }

  const fresh = candidates.filter((c) => !excludeSet.has(c.base.normalized));
  const pool = fresh.length > 0 ? fresh : candidates;
  const chosen = pool[Math.floor(Math.random() * pool.length)];

  const others = chosen.subs.filter((s) => s.normalized !== chosen.base.normalized);
  const shuffledOthers = shuffleArray(others);
  const selected: IndexedEntry[] = [
    ...shuffledOthers.slice(0, config.maxTargets - 1),
    chosen.base,
  ];

  selected.sort(
    (a, b) => a.normalized.length - b.normalized.length || a.normalized.localeCompare(b.normalized)
  );

  const targetNorms = new Set(selected.map((s) => s.normalized));
  const poolCounts = countLetters(chosen.base.normalized);

  const bonusSet = new Set<string>();
  for (const s of chosen.subs) {
    if (!targetNorms.has(s.normalized)) {
      bonusSet.add(s.normalized);
    }
  }
  for (const bw of BONUS_WORDS[locale]) {
    const norm = stripDiacritics(bw.trim().toUpperCase());
    if (norm.length >= 2 && !targetNorms.has(norm) && canFormWord(norm, poolCounts)) {
      bonusSet.add(norm);
    }
  }

  let letters = shuffleArray(chosen.base.normalized.split(''));
  if (letters.join('') === chosen.base.normalized && letters.length > 2) {
    letters = [...letters.slice(1), letters[0]];
  }

  return {
    id: `wb-${chosen.base.word.id}-${Date.now()}`,
    locale,
    difficulty,
    baseWord: chosen.base.normalized,
    letters,
    targets: selected.map((s) => ({
      id: s.word.id,
      word: s.word,
      displayWord: s.displayWord,
      normalized: s.normalized,
    })),
    bonusSet,
  };
}
