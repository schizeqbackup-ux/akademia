export type Locale = 'pl' | 'en' | 'nl';

export type LocalizedText = Record<Locale, string>;

export type WordDifficulty = 1 | 2;

export type MathDifficulty = 1 | 2;

export type MathOperation = 'add' | 'sub' | 'mul' | 'div';

export type MathMode = 'add' | 'sub' | 'mixed';

export type WordCategoryId =
  | 'animals'
  | 'magic'
  | 'produce'
  | 'food'
  | 'colors'
  | 'home'
  | 'clothes'
  | 'nature'
  | 'toys';

export type TrackedModuleId =
  | 'home'
  | 'word-scramble'
  | 'crossword'
  | 'math'
  | 'rebus'
  | 'princess-shop'
  | 'cat-badges'
  | 'child-profile';

export interface WordAttemptRecord {
  wordId: string;
  wordText: string;
  locale: Locale;
  solved: boolean;
  mistakes: number;
  hints: number;
  skipped: boolean;
}

export interface MathAttemptRecord {
  operation: MathOperation;
  solved: boolean;
  mistakes: number;
  hints: number;
  skipped: boolean;
}

export interface EngineResult {
  completed: boolean;
  xpEarned: number;
  starsEarned: number;
  hintsUsed: number;
  wordEvents: WordAttemptRecord[];
  mathEvents?: MathAttemptRecord[];
}

export interface DictionaryWord {
  id: string;
  category: WordCategoryId;
  illustrationId: string;
  fluentIcon: string;
  emoji: string;
  colorHex?: string;
  words: LocalizedText;
  levels: Record<Locale, WordDifficulty>;
}

export interface WordCategoryMeta {
  id: WordCategoryId;
  iconId: string;
  accent: 'pink' | 'purple';
  title: LocalizedText;
  subtitle: LocalizedText;
}

export interface WordEntry {
  id: string;
  illustrationId: string;
  words: LocalizedText;
}

export interface WordPack {
  id: string;
  engine: 'word-scramble';
  iconId: string;
  accent: 'pink' | 'purple';
  title: LocalizedText;
  subtitle: LocalizedText;
  entries: WordEntry[];
}

export type RebusToken =
  | { type: 'icon'; illustrationId: string; spokenWord: string }
  | { type: 'text'; value: string }
  | { type: 'minus'; letter: string }
  | { type: 'swap'; from: string; to: string };

export interface RebusItem {
  id: string;
  answer: string;
  spokenAnswer: string;
  tokens: RebusToken[];
  resultIllustrationId?: string;
}

// 4 Pokémon-style overlay tiers: 1=Common, 2=Foil, 3=Gold, 4=Rainbow
export type CardTier = 1 | 2 | 3 | 4;

export type CatPattern =
  | 'solid'
  | 'tabby'
  | 'calico'
  | 'tuxedo'
  | 'galaxy'
  | 'heart'
  | 'siamese'
  | 'spots';

export type CatEyes =
  | 'happy'
  | 'sparkle'
  | 'sleepy'
  | 'heart'
  | 'wink'
  | 'smug'
  | 'wide'
  | 'glasses'
  | 'star';

export type CatMouth = 'cat' | 'blep' | 'open' | 'smile' | 'o';

export type CatAccessory =
  | 'none'
  | 'crown'
  | 'tiara'
  | 'bow'
  | 'flower'
  | 'witch-hat'
  | 'halo'
  | 'party-hat'
  | 'headphones'
  | 'sleep-cap'
  | 'unicorn'
  | 'berry'
  | 'chef-hat'
  | 'laurel';

export type CatProp =
  | 'none'
  | 'sparkles'
  | 'hearts'
  | 'zzz'
  | 'cupcake'
  | 'donut'
  | 'icecream'
  | 'wand'
  | 'moon'
  | 'yarn'
  | 'teacup'
  | 'music'
  | 'confetti'
  | 'trophy'
  | 'star-badge'
  | 'book'
  | 'rainbow';

export interface CatVisualSpec {
  fur: string;
  furShade: string;
  earInner: string;
  blush: string;
  bg: string;
  pattern: CatPattern;
  eyes: CatEyes;
  mouth: CatMouth;
  accessory: CatAccessory;
  prop: CatProp;
}

export interface CatBadgeDef {
  id: string;
  visual: CatVisualSpec;
  imageUrl?: string;
  name: LocalizedText;
  taskLabel: LocalizedText;
  thresholds: [number, number, number, number];
}

export type PrincessSeriesId = 'palace' | 'fairy' | 'cosmic' | 'mermaid';

export type DiceBearStyleId = 'lorelei' | 'adventurer' | 'avataaars' | 'bigSmile';

export interface PrincessSeriesMeta {
  id: PrincessSeriesId;
  style: DiceBearStyleId;
  emoji: string;
  packGradient: string;
  borderAccent: string;
  badgeColor: string;
  title: LocalizedText;
}

export interface PrincessCardDef {
  id: string;
  series: PrincessSeriesId;
  seed: string;
  bgGradient: string;
  crownType: 'crown' | 'tiara' | 'flower' | 'moon' | 'shell';
  imageUrl?: string;
  name: LocalizedText;
  tagline: LocalizedText;
}

export interface BoosterRollResult {
  card: PrincessCardDef;
  previousTier: 0 | CardTier;
  newTier: CardTier;
  isNew: boolean;
  isUpgrade: boolean;
  isLuckyBonus: boolean;
}

export interface BadgeUpgradeEvent {
  badge: CatBadgeDef;
  newTier: CardTier;
  starsReward: number;
}

export interface PetState {
  name: string;
  speciesId: string;
  lastFedAt: number;
  lastWashedAt: number;
  lastPlayedAt: number;
}

export interface LocaleStats {
  solved: number;
  hints: number;
  skips: number;
  mistakes: number;
  activeSeconds: number;
}

export interface ModuleStats {
  visits: number;
  activeSeconds: number;
}

export interface WordStat {
  wordId: string;
  locale: Locale;
  wordText: string;
  solved: number;
  mistakes: number;
  skips: number;
}

export interface MathOpStat {
  solved: number;
  mistakes: number;
  hints: number;
  skips: number;
}

export interface PlayerStats {
  totalActiveSeconds: number;
  todayDate: string;
  todayActiveSeconds: number;
  byLocale: Record<Locale, LocaleStats>;
  byModule: Record<string, ModuleStats>;
  wordStats: Record<string, WordStat>;
  mathByOp: Record<MathOperation, MathOpStat>;
}

export type CrosswordKeyboardMode = 'easy' | 'full';

export interface PlayerProfile {
  version: number;
  parentPin: string;
  childName: string;
  locale: Locale;
  ignoreDiacritics: boolean;
  maxWordLevel: WordDifficulty;
  mathLevel: MathDifficulty;
  crosswordKeyboard: CrosswordKeyboardMode;
  xp: number;
  level: number;
  stars: number;
  activeSkinId: string;
  activeAvatarId: string;
  // Clean separated collections with 1..4 overlay tiers:
  catBadgeTiers: Record<string, CardTier>;
  princessCardTiers: Record<string, CardTier>;
  boostersOpened: number;
  completedPackIds: string[];
  crosswordsCompleted: number;
  mathRoundsCompleted: number;
  rebusRoundsCompleted: number;
  perfectRoundsCompleted: number;
  equippedOutfit: Record<string, string>;
  dollhouseRooms: Record<string, string>;
  pet: PetState;
  stats: PlayerStats;
}
