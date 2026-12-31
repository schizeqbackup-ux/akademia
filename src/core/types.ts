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

export type GameEngineId =
  | 'word-scramble'
  | 'crossword-picture'
  | 'math-visual'
  | 'rebus-basic'
  | 'coloring-fill';

export type TrackedModuleId =
  | 'home'
  | 'word-scramble'
  | 'crossword'
  | 'math'
  | 'rebus'
  | 'album'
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

export type CardRarity = 'common' | 'rare' | 'magic';

export interface CollectibleCard {
  id: string;
  illustrationId: string;
  rarity: CardRarity;
  name: LocalizedText;
  tagline: LocalizedText;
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
  unlockedCardIds: string[];
  completedPackIds: string[];
  crosswordsCompleted: number;
  mathRoundsCompleted: number;
  rebusRoundsCompleted: number;
  equippedOutfit: Record<string, string>;
  dollhouseRooms: Record<string, string>;
  pet: PetState;
  stats: PlayerStats;
}
