import {
  BadgeUpgradeEvent,
  CardTier,
  CatBadgeDef,
  Locale,
  PlayerProfile,
  WordDifficulty,
} from '../core/types';
import { getLevelProgress } from './dictionary';

export const TIER_STAR_REWARDS: Record<CardTier, number> = {
  1: 5,
  2: 10,
  3: 20,
  4: 35,
};

export const CAT_BADGES: CatBadgeDef[] = [
  {
    id: 'cat-badge-words',
    name: { pl: 'Mistrz Słów', en: 'Word Master', nl: 'Woordmeester' },
    taskLabel: { pl: 'Ułożone słowa', en: 'Words solved', nl: 'Woorden opgelost' },
    thresholds: [5, 25, 75, 200],
    visual: { fur: '#FFE4F0', furShade: '#F9A8D4', earInner: '#FF5CA8', blush: '#FF85BD', bg: '#2B1B45', pattern: 'solid', eyes: 'sparkle', mouth: 'cat', accessory: 'crown', prop: 'sparkles' },
  },
  {
    id: 'cat-badge-polyglot',
    name: { pl: 'Kotek Poliglota', en: 'Polyglot Cat', nl: 'Talen Kat' },
    taskLabel: { pl: 'Słowa w PL, EN i NL', en: 'Words in PL, EN & NL', nl: 'Woorden in PL, EN & NL' },
    thresholds: [1, 5, 15, 40],
    visual: { fur: '#FEF08A', furShade: '#CA8A04', earInner: '#FF5CA8', blush: '#FB7185', bg: '#311D3F', pattern: 'solid', eyes: 'glasses', mouth: 'smile', accessory: 'laurel', prop: 'book' },
  },
  {
    id: 'cat-badge-explorer',
    name: { pl: 'Kotek Odkrywca', en: 'Explorer Cat', nl: 'Ontdekker Kat' },
    taskLabel: { pl: 'Ukończone poziomy słów', en: 'Word levels mastered', nl: 'Woordniveaus klaar' },
    thresholds: [1, 2, 4, 7],
    visual: { fur: '#CCFBF1', furShade: '#0D9488', earInner: '#FF5CA8', blush: '#F472B6', bg: '#1D253E', pattern: 'calico', eyes: 'sparkle', mouth: 'blep', accessory: 'bow', prop: 'sparkles' },
  },
  {
    id: 'cat-badge-crossword',
    name: { pl: 'Mistrz Krzyżówek', en: 'Crossword Champ', nl: 'Kruiswoord Held' },
    taskLabel: { pl: 'Ułożone krzyżówki', en: 'Crosswords solved', nl: 'Kruiswoorden klaar' },
    thresholds: [1, 5, 15, 35],
    visual: { fur: '#E9D5FF', furShade: '#9333EA', earInner: '#FACC15', blush: '#FF5CA8', bg: '#2A144D', pattern: 'tabby', eyes: 'sparkle', mouth: 'smile', accessory: 'laurel', prop: 'trophy' },
  },
  {
    id: 'cat-badge-add',
    name: { pl: 'Kotek Dodawacz', en: 'Plus Kitty', nl: 'Plus Poes' },
    taskLabel: { pl: 'Zadania dodawania (+)', en: 'Addition problems (+)', nl: 'Optelsommen (+)' },
    thresholds: [5, 25, 75, 180],
    visual: { fur: '#FFE4E6', furShade: '#FB7185', earInner: '#F43F5E', blush: '#FF5CA8', bg: '#3B1638', pattern: 'spots', eyes: 'happy', mouth: 'open', accessory: 'berry', prop: 'cupcake' },
  },
  {
    id: 'cat-badge-sub',
    name: { pl: 'Kotek Odejmowacz', en: 'Minus Kitty', nl: 'Min Poes' },
    taskLabel: { pl: 'Zadania odejmowania (−)', en: 'Subtraction problems (−)', nl: 'Aftreksommen (−)' },
    thresholds: [5, 25, 75, 180],
    visual: { fur: '#D8B4FE', furShade: '#7E22CE', earInner: '#34D399', blush: '#F472B6', bg: '#22123A', pattern: 'siamese', eyes: 'wink', mouth: 'cat', accessory: 'witch-hat', prop: 'wand' },
  },
  {
    id: 'cat-badge-level',
    name: { pl: 'Kotek Mistrz', en: 'Master Cat', nl: 'Meester Kat' },
    taskLabel: { pl: 'Poziom XP', en: 'XP Level', nl: 'XP Niveau' },
    thresholds: [2, 5, 10, 20],
    visual: { fur: '#FED7AA', furShade: '#C2410C', earInner: '#F472B6', blush: '#FB7185', bg: '#2E1A3B', pattern: 'tabby', eyes: 'smug', mouth: 'smile', accessory: 'crown', prop: 'star-badge' },
  },
  {
    id: 'cat-badge-clever',
    name: { pl: 'Kotek Bystrzak', en: 'Clever Cat', nl: 'Slimmerik Kat' },
    taskLabel: { pl: 'Rundy bez podpowiedzi', en: 'No-hint rounds', nl: 'Rondes zonder tips' },
    thresholds: [1, 5, 15, 40],
    visual: { fur: '#FFFFFF', furShade: '#E0E7FF', earInner: '#FF5CA8', blush: '#F472B6', bg: '#251D4A', pattern: 'heart', eyes: 'star', mouth: 'cat', accessory: 'halo', prop: 'trophy' },
  },
  {
    id: 'cat-badge-pl',
    name: { pl: 'Kicia Polska', en: 'Polish Kitty', nl: 'Poolse Poes' },
    taskLabel: { pl: 'Słowa po polsku', en: 'Polish words', nl: 'Poolse woorden' },
    thresholds: [5, 25, 70, 160],
    visual: { fur: '#FFF5F7', furShade: '#EF4444', earInner: '#EF4444', blush: '#FB7185', bg: '#38152C', pattern: 'heart', eyes: 'heart', mouth: 'smile', accessory: 'flower', prop: 'hearts' },
  },
  {
    id: 'cat-badge-en',
    name: { pl: 'Kicia English', en: 'English Kitty', nl: 'Engelse Poes' },
    taskLabel: { pl: 'Słowa po angielsku', en: 'English words', nl: 'Engelse woorden' },
    thresholds: [5, 25, 70, 160],
    visual: { fur: '#E0F2FE', furShade: '#3B82F6', earInner: '#FF5CA8', blush: '#F472B6', bg: '#182142', pattern: 'tuxedo', eyes: 'sparkle', mouth: 'cat', accessory: 'tiara', prop: 'teacup' },
  },
  {
    id: 'cat-badge-nl',
    name: { pl: 'Kicia Nederlands', en: 'Dutch Kitty', nl: 'Nederlandse Poes' },
    taskLabel: { pl: 'Słowa po holendersku', en: 'Dutch words', nl: 'Nederlandse woorden' },
    thresholds: [5, 25, 70, 160],
    visual: { fur: '#FFEDD5', furShade: '#F97316', earInner: '#FB7185', blush: '#FF85BD', bg: '#2C183E', pattern: 'tabby', eyes: 'happy', mouth: 'blep', accessory: 'flower', prop: 'confetti' },
  },
  {
    id: 'cat-badge-princesses',
    name: { pl: 'Królowa Kolekcji', en: 'Collection Queen', nl: 'Verzamelkoningin' },
    taskLabel: { pl: 'Zebrane księżniczki', en: 'Princesses collected', nl: 'Prinsessen verzameld' },
    thresholds: [1, 10, 25, 40],
    visual: { fur: '#FBCFE8', furShade: '#C084FC', earInner: '#FACC15', blush: '#FF5CA8', bg: '#2E1547', pattern: 'galaxy', eyes: 'star', mouth: 'open', accessory: 'unicorn', prop: 'rainbow' },
  },
];

export const CAT_BADGE_BY_ID: Record<string, CatBadgeDef> = Object.fromEntries(
  CAT_BADGES.map((b) => [b.id, b])
);

export function getCatBadgeProgress(badgeId: string, profile: PlayerProfile): number {
  const pl = profile.stats.byLocale?.pl?.solved ?? 0;
  const en = profile.stats.byLocale?.en?.solved ?? 0;
  const nl = profile.stats.byLocale?.nl?.solved ?? 0;

  switch (badgeId) {
    case 'cat-badge-words':
      return pl + en + nl;
    case 'cat-badge-polyglot':
      return Math.min(pl, en, nl);
    case 'cat-badge-explorer': {
      let doneLevels = 0;
      (['pl', 'en', 'nl'] as Locale[]).forEach((loc) => {
        const mastered = profile.masteredWords?.[loc] ?? [];
        ([1, 2, 3] as WordDifficulty[]).forEach((lvl) => {
          if (getLevelProgress(loc, lvl, mastered).isComplete) doneLevels += 1;
        });
      });
      return doneLevels;
    }
    case 'cat-badge-crossword':
      return profile.crosswordsCompleted ?? 0;
    case 'cat-badge-add':
      return profile.stats.mathByOp?.add?.solved ?? 0;
    case 'cat-badge-sub':
      return profile.stats.mathByOp?.sub?.solved ?? 0;
    case 'cat-badge-level':
      return profile.level ?? 1;
    case 'cat-badge-clever':
      return profile.perfectRoundsCompleted ?? 0;
    case 'cat-badge-pl':
      return pl;
    case 'cat-badge-en':
      return en;
    case 'cat-badge-nl':
      return nl;
    case 'cat-badge-princesses':
      return Object.keys(profile.princessCardTiers ?? {}).length;
    default:
      return 0;
  }
}

export function computeTargetTier(progress: number, thresholds: [number, number, number, number]): 0 | CardTier {
  if (progress >= thresholds[3]) return 4;
  if (progress >= thresholds[2]) return 3;
  if (progress >= thresholds[1]) return 2;
  if (progress >= thresholds[0]) return 1;
  return 0;
}

export function evaluateCatBadgeUpgrades(profile: PlayerProfile): {
  nextTiers: Record<string, CardTier>;
  upgrades: BadgeUpgradeEvent[];
  totalStarsReward: number;
} {
  const nextTiers: Record<string, CardTier> = { ...(profile.catBadgeTiers ?? {}) };
  const upgrades: BadgeUpgradeEvent[] = [];
  let totalStarsReward = 0;

  for (const badge of CAT_BADGES) {
    const progress = getCatBadgeProgress(badge.id, profile);
    const targetTier = computeTargetTier(progress, badge.thresholds);
    const currentTier = nextTiers[badge.id] ?? 0;

    if (targetTier > currentTier) {
      let starsForThisBadge = 0;
      for (let tier = currentTier + 1; tier <= targetTier; tier++) {
        starsForThisBadge += TIER_STAR_REWARDS[tier as CardTier];
      }
      nextTiers[badge.id] = targetTier as CardTier;
      totalStarsReward += starsForThisBadge;
      upgrades.push({
        badge,
        newTier: targetTier as CardTier,
        starsReward: starsForThisBadge,
      });
    }
  }

  return { nextTiers, upgrades, totalStarsReward };
}
