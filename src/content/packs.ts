import {
  DictionaryWord,
  Locale,
  WordDifficulty,
  WordPack,
  WordStat,
} from '../core/types';
import { DICTIONARY_WORDS, getWordsForLevel } from './dictionary';

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Builds a 5-word round for a given difficulty level (1, 2, or 3):
 * - Mixes 3-4 unmastered (new) words from `level` + 1-2 already-mastered words for spaced review.
 * - Never increases the number of unique words required to finish the level.
 * - Prioritizes mastered words that had previous mistakes/skips in `wordStats`.
 */
export function buildLevelWordPack(
  level: WordDifficulty,
  locale: Locale,
  masteredIds: string[],
  wordStats: Record<string, WordStat>,
  roundSize = 5
): WordPack {
  const masteredSet = new Set(masteredIds);
  const levelWords = getWordsForLevel(locale, level);
  const unmastered = shuffle(levelWords.filter((w) => !masteredSet.has(w.id)));

  // Pool of already-mastered words from current or earlier levels for gentle review
  const reviewPool = DICTIONARY_WORDS.filter(
    (w) => w.levels[locale] <= level && masteredSet.has(w.id)
  );

  // Sort review pool so trickier mastered words come back first, with randomness
  const scoredReview = reviewPool
    .map((w) => {
      const st = wordStats[`${locale}:${w.id}`];
      const difficultyScore = (st?.mistakes ?? 0) * 2 + (st?.skips ?? 0) * 3;
      return { word: w, score: difficultyScore + Math.random() * 1.5 };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.word);

  let chosen: DictionaryWord[] = [];

  if (unmastered.length === 0) {
    // Level already 100% mastered -> fun review round from this level
    chosen = shuffle(levelWords).slice(0, roundSize);
  } else if (scoredReview.length === 0) {
    // Brand new player -> 5 new words
    chosen = unmastered.slice(0, roundSize);
  } else {
    // Mix 3-4 new words + 1-2 mastered review words (total always <= roundSize)
    const desiredReview = Math.min(scoredReview.length, unmastered.length >= 4 ? (Math.random() < 0.5 ? 1 : 2) : roundSize - unmastered.length);
    const desiredNew = Math.min(unmastered.length, roundSize - desiredReview);
    const pickedNew = unmastered.slice(0, desiredNew);
    const pickedIds = new Set(pickedNew.map((w) => w.id));
    const pickedReview = scoredReview
      .filter((w) => !pickedIds.has(w.id))
      .slice(0, roundSize - pickedNew.length);
    chosen = shuffle([...pickedNew, ...pickedReview]);
  }

  const accent = level === 2 ? 'purple' : 'pink';
  const iconId = level === 1 ? 'cat' : level === 2 ? 'crown' : 'star';

  return {
    id: `level-${locale}-${level}`,
    level,
    engine: 'word-scramble',
    iconId,
    accent,
    title: {
      pl: `Poziom ${level}`,
      en: `Level ${level}`,
      nl: `Niveau ${level}`,
    },
    subtitle: {
      pl: 'Rozsypanka literowa',
      en: 'Word Scramble',
      nl: 'Woordpuzzel',
    },
    entries: chosen.map((w) => ({
      id: w.id,
      illustrationId: w.illustrationId,
      words: w.words,
    })),
  };
}


/**
 * Builds a 5-word mixed round drawn from ALL 3 difficulty levels.
 * Solved words are still recorded under their own wordId in masteredWords,
 * so they automatically advance their respective level (1, 2, or 3) progress bar.
 */
export function buildMixedWordPack(
  locale: Locale,
  masteredIds: string[],
  wordStats: Record<string, WordStat>,
  roundSize = 5
): WordPack {
  const masteredSet = new Set(masteredIds);
  const unmastered = shuffle(DICTIONARY_WORDS.filter((w) => !masteredSet.has(w.id)));
  const mastered = DICTIONARY_WORDS.filter((w) => masteredSet.has(w.id));

  const scoredReview = mastered
    .map((w) => {
      const st = wordStats[`${locale}:${w.id}`];
      const difficultyScore = (st?.mistakes ?? 0) * 2 + (st?.skips ?? 0) * 3;
      return { word: w, score: difficultyScore + Math.random() * 1.5 };
    })
    .sort((a, b) => b.score - a.score)
    .map((x) => x.word);

  let chosen: DictionaryWord[] = [];
  if (unmastered.length === 0) {
    chosen = shuffle(DICTIONARY_WORDS).slice(0, roundSize);
  } else if (scoredReview.length === 0) {
    chosen = unmastered.slice(0, roundSize);
  } else {
    const desiredReview = Math.min(scoredReview.length, unmastered.length >= 4 ? 1 : roundSize - unmastered.length);
    const desiredNew = Math.min(unmastered.length, roundSize - desiredReview);
    const pickedNew = unmastered.slice(0, desiredNew);
    const pickedIds = new Set(pickedNew.map((w) => w.id));
    const pickedReview = scoredReview
      .filter((w) => !pickedIds.has(w.id))
      .slice(0, roundSize - pickedNew.length);
    chosen = shuffle([...pickedNew, ...pickedReview]);
  }

  return {
    id: `level-${locale}-all`,
    engine: 'word-scramble',
    iconId: 'star',
    accent: 'purple',
    title: {
      pl: 'Wszystko (Mix)',
      en: 'All (Mix)',
      nl: 'Alles (Mix)',
    },
    subtitle: {
      pl: 'Wszystkie poziomy',
      en: 'All levels',
      nl: 'Alle niveaus',
    },
    entries: chosen.map((w) => ({
      id: w.id,
      illustrationId: w.illustrationId,
      words: w.words,
    })),
  };
}
