export type Locale = 'pl' | 'en' | 'nl';

export type LocalizedText = Record<Locale, string>;

export type GameEngineId =
  | 'word-scramble'
  | 'crossword-picture'
  | 'rebus-basic'
  | 'coloring-fill';

export interface EngineResult {
  completed: boolean;
  xpEarned: number;
  starsEarned: number;
  hintsUsed: number;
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

export interface PlayerProfile {
  version: number;
  locale: Locale;
  ignoreDiacritics: boolean;
  xp: number;
  level: number;
  stars: number;
  activeSkinId: string;
  activeAvatarId: string;
  unlockedCardIds: string[];
  completedPackIds: string[];
  equippedOutfit: Record<string, string>;
  dollhouseRooms: Record<string, string>;
  pet: PetState;
}
