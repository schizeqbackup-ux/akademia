export type Locale = 'pl' | 'en' | 'nl';

export type LocalizedText = Record<Locale, string>;

export type WordDifficulty = 1 | 2 | 3;

export type MathDifficulty = 1 | 2;

export type MathOperation = 'add' | 'sub' | 'mul' | 'div';

export type MathMode = 'add' | 'sub' | 'mixed' | 'compare';

export type WordCategoryId =
  | 'animals'
  | 'magic'
  | 'produce'
  | 'food'
  | 'colors'
  | 'home'
  | 'clothes'
  | 'nature'
  | 'toys'
  | 'body'
  | 'school'
  | 'music';

export type TrackedModuleId =
  | 'home'
  | 'word-scramble'
  | 'crossword'
  | 'math'
  | 'dictionary'
  | 'coloring'
  | 'dressup'
  | 'pet'
  | 'cat-album'
  | 'fashion-shop'
  | 'child-profile'
  | 'gallery'
  | 'arcade';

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
  /** True when the player completed the round without mistakes or hints. */
  isPerfect?: boolean;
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
  level?: WordDifficulty;
  engine: 'word-scramble';
  iconId: string;
  accent: 'pink' | 'purple';
  title: LocalizedText;
  subtitle: LocalizedText;
  entries: WordEntry[];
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
  | 'spots'
  | 'panda'
  | 'tiger'
  | 'cheetah';

export type CatEyes =
  | 'happy'
  | 'sparkle'
  | 'sleepy'
  | 'heart'
  | 'wink'
  | 'smug'
  | 'wide'
  | 'glasses'
  | 'star'
  | 'cool';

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
  | 'laurel'
  | 'pirate'
  | 'astro'
  | 'dino';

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
  ears?: 'normal' | 'folded';
  cheeks?: 'normal' | 'fluffy';
  neck?: 'none' | 'bowtie' | 'scarf' | 'bandana';
  tail?: 'none' | 'fluffy' | 'star';
  mane?: boolean;
  earTufts?: boolean;
}

export type CatSeriesId = 'royal' | 'sweet' | 'magic' | 'cozy';

export interface CatSeriesMeta {
  id: CatSeriesId;
  emoji: string;
  packGradient: string;
  borderAccent: string;
  title: LocalizedText;
}

export interface CatCardDef {
  id: string;
  visual: CatVisualSpec;
  name: LocalizedText;
  tagline: LocalizedText;
}

export interface CatBoosterRollResult {
  card: CatCardDef;
  previousTier: 0 | CardTier;
  newTier: CardTier;
  finish: ItemFinish;
  isNewFinish: boolean;
  isNew: boolean;
  isUpgrade: boolean;
  isLuckyBonus: boolean;
}

export type FashionSeriesId = 'royal' | 'magic' | 'casual' | 'scenes';

export interface FashionSeriesMeta {
  id: FashionSeriesId;
  emoji: string;
  packGradient: string;
  borderAccent: string;
  title: LocalizedText;
}

export type DressSlot =
  | 'eyes'
  | 'mouth'
  | 'head'
  | 'top'
  | 'bottom'
  | 'dress'
  | 'shoes'
  | 'glasses'
  | 'wings'
  | 'handheld'
  | 'neck'
  | 'aura'
  | 'scene';

export interface DressItemDef {
  id: string;
  slot: DressSlot;
  series: FashionSeriesId;
  starter?: boolean;
  emoji: string;
  color?: string;
  label: LocalizedText;
}

export interface FashionBoosterRollResult {
  item: DressItemDef;
  finish: ItemFinish;
  isNewItem: boolean;
  isNewFinish: boolean;
}

export interface SavedOutfitEntry {
  id: string;
  createdAt: number;
  title?: string;
  outfit: EquippedOutfit;
}

export interface SavedColoringEntry {
  id: string;
  createdAt: number;
  pageId: string;
  fills: Record<string, string>;
  imageDataUrl?: string;
}

export type ItemFinish =
  | 'none'
  | 'foil'
  | 'glitter'
  | 'gold'
  | 'neon'
  | 'rainbow'
  | 'crystal'
  | 'pearl'
  | 'galaxy'
  | 'bubbles'
  | 'candy'
  | 'hearts'
  | 'sunset';

export interface EquippedOutfit {
  catId: string;
  catTierOverride?: CardTier;
  eyes: string;
  mouth: string;
  head: string;
  top: string;
  bottom: string;
  dress: string;
  shoes: string;
  glasses: string;
  wings: string;
  handheld: string;
  neck: string;
  aura: string;
  scene: string;
}

export interface PetState {
  name: string;
  speciesId: string;
  lastFedAt: number;
  lastWashedAt: number;
  lastPlayedAt: number;
  lovePoints?: number;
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
  schemaVersion: number;
  parentPin: string;
  childName: string;
  locale: Locale;
  ignoreDiacritics: boolean;
  unlockAllWordLevels: boolean;
  mathLevel: MathDifficulty;
  crosswordKeyboard: CrosswordKeyboardMode;
  xp: number;
  level: number;
  stars: number;
  activeAvatarId: string; // 'custom-kitty' OR a CatCardDef.id
  masteredWords: Record<Locale, string[]>;
  catCardTiers: Record<string, CardTier>;
  catBoosters: number;
  unlockedFashionIds: string[];
  catSkinFinishes?: ItemFinish[];
  coloringCompletedIds: string[];
  savedOutfits?: SavedOutfitEntry[];
  savedColorings?: SavedColoringEntry[];
  itemFinishes?: Record<string, ItemFinish>;
  unlockedItemFinishes?: Record<string, ItemFinish[]>;
  claimedAchievements?: string[];
  petRewardClaimedAt: number;
  dollsFriendshipPoints?: number;
  dollsRewardClaimedAt?: number;
  boostersOpened: number;
  crosswordsCompleted: number;
  mathRoundsCompleted: number;
  wordBuilderRounds?: number;
  wordBuilderWordsFound?: number;
  perfectRoundsCompleted: number;
  equippedOutfit: EquippedOutfit;
  pet: PetState;
  stats: PlayerStats;
}
