import {
  CollectibleCard,
  Locale,
  WordCategoryId,
  WordDifficulty,
  WordPack,
} from '../core/types';
import { getWordsForPool, WORD_CATEGORIES } from './dictionary';

export function buildWordPackForCategory(
  categoryId: WordCategoryId,
  locale: Locale,
  maxLevel: WordDifficulty,
  roundSize = 5
): WordPack {
  const meta = WORD_CATEGORIES.find((c) => c.id === categoryId) ?? WORD_CATEGORIES[0];
  let pool = getWordsForPool(locale, maxLevel, categoryId);

  // If Level 1 in a category has fewer than 3 words for this language (e.g. Polish colors),
  // gracefully fall back to all words in that category so the pack is always playable!
  if (pool.length < 3) {
    pool = getWordsForPool(locale, 2, categoryId);
  }

  // Shuffle and pick up to roundSize words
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

export const CARDS_CATALOG: CollectibleCard[] = [
  {
    id: 'card-kitty-princess',
    illustrationId: 'card-kitty-princess',
    rarity: 'magic',
    name: { pl: 'Księżniczka Mruczka', en: 'Princess Purr', nl: 'Prinses Snor' },
    tagline: { pl: 'Królowa różowych poduszek', en: 'Queen of pink pillows', nl: 'Koningin van roze kussens' },
  },
  {
    id: 'card-sylvanian-bunny',
    illustrationId: 'card-sylvanian-bunny',
    rarity: 'rare',
    name: { pl: 'Króliczek Kokardka', en: 'Bow Bunny', nl: 'Strikje Konijn' },
    tagline: { pl: 'Uwielbia leśne przyjęcia', en: 'Loves woodland tea parties', nl: 'Houdt van bosfeestjes' },
  },
  {
    id: 'card-purple-castle',
    illustrationId: 'card-purple-castle',
    rarity: 'magic',
    name: { pl: 'Fioletowy Pałac', en: 'Violet Palace', nl: 'Paars Paleis' },
    tagline: { pl: 'Pełen tajnych pokoi', en: 'Full of secret rooms', nl: 'Vol geheime kamers' },
  },
  {
    id: 'card-magic-tiara',
    illustrationId: 'card-magic-tiara',
    rarity: 'rare',
    name: { pl: 'Złota Korona', en: 'Golden Crown', nl: 'Gouden Kroon' },
    tagline: { pl: 'Błyszczy w ciemności', en: 'Glows in the dark', nl: 'Schittert in het donker' },
  },
  {
    id: 'card-frog-prince',
    illustrationId: 'card-frog-prince',
    rarity: 'common',
    name: { pl: 'Żabi Książę', en: 'Frog Prince', nl: 'Kikkerprins' },
    tagline: { pl: 'Skacze wyżej niż zamek', en: 'Jumps over the castle', nl: 'Springt over het kasteel' },
  },
  {
    id: 'card-puppy-knight',
    illustrationId: 'card-puppy-knight',
    rarity: 'common',
    name: { pl: 'Piesek Rycerz', en: 'Knight Puppy', nl: 'Ridder Hondje' },
    tagline: { pl: 'Pilnuje smakołyków', en: 'Guards the royal treats', nl: 'Bewaakt de koekjes' },
  },
  {
    id: 'card-teddy-royal',
    illustrationId: 'card-teddy-royal',
    rarity: 'common',
    name: { pl: 'Miś Przytulak', en: 'Cuddle Bear', nl: 'Knuffelbeer' },
    tagline: { pl: 'Najlepszy przyjaciel', en: 'Best cuddly friend', nl: 'Beste knuffelvriend' },
  },
  {
    id: 'card-star-fairy',
    illustrationId: 'card-star-fairy',
    rarity: 'magic',
    name: { pl: 'Gwiazdka Wróżka', en: 'Star Fairy', nl: 'Sterrenfee' },
    tagline: { pl: 'Spełnia życzenia', en: 'Grants magical wishes', nl: 'Laat wensen uitkomen' },
  },
];
