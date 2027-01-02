import { Locale, PlayerProfile } from '../core/types';

export type AchievementTier = 0 | 1 | 2 | 3 | 4;

export interface AchievementDef {
  id: string;
  fluentIcon: string;
  emoji: string;
  title: Record<Locale, string>;
  description: Record<Locale, string>;
  thresholds: [number, number, number, number];
  getValue: (profile: PlayerProfile) => number;
}

export const ACHIEVEMENT_TIERS: { tier: AchievementTier; label: Record<Locale, string>; border: string; bg: string }[] = [
  { tier: 0, label: { pl: 'Brak', en: 'None', nl: 'Geen' }, border: 'border-white/15', bg: 'bg-plum-950/70' },
  { tier: 1, label: { pl: 'Brąz', en: 'Bronze', nl: 'Brons' }, border: 'border-amber-600/80', bg: 'bg-amber-950/50' },
  { tier: 2, label: { pl: 'Srebro', en: 'Silver', nl: 'Zilver' }, border: 'border-slate-300/85', bg: 'bg-slate-800/60' },
  { tier: 3, label: { pl: 'Złoto', en: 'Gold', nl: 'Goud' }, border: 'border-yellow-400', bg: 'bg-yellow-950/50' },
  { tier: 4, label: { pl: 'Tęcza', en: 'Rainbow', nl: 'Regenboog' }, border: 'border-pink-400', bg: 'bg-gradient-to-br from-fuchsia-900/65 via-indigo-900/65 to-cyan-900/65' },
];

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'words-master',
    fluentIcon: 'princess',
    emoji: '👸',
    title: { pl: 'Księżniczka Słów', en: 'Word Princess', nl: 'Woordenprinses' },
    description: { pl: 'Opanuj nowe słowa.', en: 'Master new words.', nl: 'Leer nieuwe woorden.' },
    thresholds: [1, 15, 50, 120],
    getValue: (p) =>
      (p.masteredWords?.pl?.length ?? 0) +
      (p.masteredWords?.en?.length ?? 0) +
      (p.masteredWords?.nl?.length ?? 0),
  },
  {
    id: 'polyglot',
    fluentIcon: 'fairy',
    emoji: '🧚‍♀️',
    title: { pl: 'Poliglotka', en: 'Polyglot', nl: 'Polyglot' },
    description: { pl: 'Ucz się słów w różnych językach.', en: 'Learn words in different languages.', nl: 'Leer woorden in verschillende talen.' },
    thresholds: [1, 2, 3, 4],
    getValue: (p) => {
      const counts = [
        p.masteredWords?.pl?.length ?? 0,
        p.masteredWords?.en?.length ?? 0,
        p.masteredWords?.nl?.length ?? 0,
      ];
      const active = counts.filter((c) => c >= 1).length;
      const bonus = counts.filter((c) => c >= 15).length;
      return active + bonus;
    },
  },
  {
    id: 'crosswords',
    fluentIcon: 'unicorn',
    emoji: '🦄',
    title: { pl: 'Mistrzyni Krzyżówek', en: 'Crossword Ace', nl: 'Kruiswoordheld' },
    description: { pl: 'Ukończ krzyżówki.', en: 'Complete crossword puzzles.', nl: 'Maak kruiswoordpuzzels af.' },
    thresholds: [1, 5, 15, 35],
    getValue: (p) => p.crosswordsCompleted ?? 0,
  },
  {
    id: 'math-mage',
    fluentIcon: 'mage-female',
    emoji: '🧙‍♀️',
    title: { pl: 'Czarodziejka Liczb', en: 'Math Mage', nl: 'Rekenmagiër' },
    description: { pl: 'Ukończ rundy matematyczne.', en: 'Complete math rounds.', nl: 'Voltooi rekenrondes.' },
    thresholds: [1, 5, 15, 40],
    getValue: (p) => p.mathRoundsCompleted ?? 0,
  },
  {
    id: 'flawless',
    fluentIcon: 'crown',
    emoji: '👑',
    title: { pl: 'Bez Błędu!', en: 'Flawless!', nl: 'Foutloos!' },
    description: { pl: 'Ukończ rundy bez pomyłki.', en: 'Finish rounds without mistakes.', nl: 'Voltooi rondes zonder fouten.' },
    thresholds: [1, 5, 15, 30],
    getValue: (p) => p.perfectRoundsCompleted ?? 0,
  },
  {
    id: 'artist',
    fluentIcon: 'artist-palette',
    emoji: '🎨',
    title: { pl: 'Mała Artystka', en: 'Little Artist', nl: 'Kleine Kunstenaar' },
    description: { pl: 'Pokoloruj obrazki.', en: 'Color in the pictures.', nl: 'Kleur de plaatjes in.' },
    thresholds: [1, 4, 8, 12],
    getValue: (p) => (p.coloringCompletedIds ?? []).length,
  },
  {
    id: 'stylist',
    fluentIcon: 'merperson',
    emoji: '🧜‍♀️',
    title: { pl: 'Królowa Stylu', en: 'Style Queen', nl: 'Stijlkoningin' },
    description: { pl: 'Zapisz własne stroje.', en: 'Save your own outfits.', nl: 'Bewaar je eigen outfits.' },
    thresholds: [1, 4, 10, 20],
    getValue: (p) => (p.savedOutfits ?? []).length,
  },
  {
    id: 'cat-collector',
    fluentIcon: 'smiling-cat-with-heart-eyes',
    emoji: '😻',
    title: { pl: 'Kocia Kolekcjonerka', en: 'Cat Collector', nl: 'Kattenverzamelaar' },
    description: { pl: 'Zbieraj karty kotków.', en: 'Collect kitty cards.', nl: 'Verzamel kattenkaartjes.' },
    thresholds: [3, 12, 25, 40],
    getValue: (p) => Object.keys(p.catCardTiers ?? {}).length,
  },
  {
    id: 'wardrobe',
    fluentIcon: 'dress',
    emoji: '👗',
    title: { pl: 'Tęczowa Szafa', en: 'Rainbow Wardrobe', nl: 'Regenboogkast' },
    description: { pl: 'Odblokuj ubranka i dodatki.', en: 'Unlock clothes and accessories.', nl: 'Ontgrendel kleren en accessoires.' },
    thresholds: [15, 40, 85, 140],
    getValue: (p) => (p.unlockedFashionIds ?? []).length,
  },
  {
    id: 'unboxer',
    fluentIcon: 'wrapped-gift',
    emoji: '🎁',
    title: { pl: 'Łowczyni Niespodzianek', en: 'Booster Hunter', nl: 'Boosterjager' },
    description: { pl: 'Otwieraj pudełka-niespodzianki.', en: 'Open surprise boxes.', nl: 'Open verrassingsdoosjes.' },
    thresholds: [1, 5, 15, 35],
    getValue: (p) => p.boostersOpened ?? 0,
  },
  {
    id: 'explorer',
    fluentIcon: 'owl',
    emoji: '🦉',
    title: { pl: 'Odkrywczyni Słownika', en: 'Dictionary Explorer', nl: 'Woordenboekverkenner' },
    description: { pl: 'Odwiedzaj słownik.', en: 'Visit the dictionary.', nl: 'Bezoek het woordenboek.' },
    thresholds: [1, 5, 15, 30],
    getValue: (p) => p.stats?.byModule?.dictionary?.visits ?? 0,
  },
  {
    id: 'academy-star',
    fluentIcon: 'castle',
    emoji: '🏰',
    title: { pl: 'Gwiazda Akademii', en: 'Academy Star', nl: 'Academiester' },
    description: { pl: 'Zdobywaj kolejne poziomy.', en: 'Reach new levels.', nl: 'Bereik nieuwe niveaus.' },
    thresholds: [2, 5, 10, 18],
    getValue: (p) => p.level ?? 1,
  },
];

export function getAchievementTier(def: AchievementDef, value: number): AchievementTier {
  let tier: AchievementTier = 0;
  for (let i = 0; i < def.thresholds.length; i++) {
    if (value >= def.thresholds[i]) tier = (i + 1) as AchievementTier;
  }
  return tier;
}

export function getClaimableAchievementKeys(profile: PlayerProfile): string[] {
  const claimed = new Set(profile.claimedAchievements ?? []);
  const keys: string[] = [];
  for (const def of ACHIEVEMENTS) {
    const val = def.getValue(profile);
    const tier = getAchievementTier(def, val);
    for (let t = 1; t <= tier; t++) {
      const k = `${def.id}:t${t}`;
      if (!claimed.has(k)) keys.push(k);
    }
  }
  return keys;
}
