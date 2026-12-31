import {
  Locale,
  WordCategoryId,
  WordDifficulty,
  WordPack,
} from '../core/types';
import { getWordsForPool, WORD_CATEGORIES } from './dictionary';
import { CATS_CATALOG } from './catsCatalog';

export function buildWordPackForCategory(
  categoryId: WordCategoryId,
  locale: Locale,
  maxLevel: WordDifficulty,
  roundSize = 5
): WordPack {
  const meta = WORD_CATEGORIES.find((c) => c.id === categoryId) ?? WORD_CATEGORIES[0];
  let pool = getWordsForPool(locale, maxLevel, categoryId);

  if (pool.length < 3) {
    pool = getWordsForPool(locale, 2, categoryId);
  }

  const shuffled = [...pool];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const chosen = shuffled.slice(0, Math.min(roundSize, shuffled.length));

  return {
    id: `pack-${categoryId}`,
    engine: 'word-scramble',
    iconId: meta.iconId,
    accent: meta.accent,
    title: meta.title,
    subtitle: meta.subtitle,
    entries: chosen.map((w) => ({
      id: w.id,
      illustrationId: w.illustrationId,
      words: w.words,
    })),
  };
}

export const TOTAL_CATEGORY_PACKS = WORD_CATEGORIES.length;
export const CARDS_CATALOG = CATS_CATALOG;
