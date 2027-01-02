import { get, set } from 'idb-keyval';
import {
  CardTier,
  EquippedOutfit,
  Locale,
  LocaleStats,
  MathAttemptRecord,
  MathOpStat,
  ItemFinish,
  PlayerProfile,
  PlayerStats,
  TrackedModuleId,
  WordAttemptRecord,
} from './types';
import { CAT_CARD_BY_ID } from '../content/catAlbum';
import { DEFAULT_EQUIPPED_OUTFIT, DRESS_ITEM_BY_ID, resolveLegacyFashionId } from '../content/fashionCatalog';

const PROFILE_KEY = 'kocia_akademia_profile_v1';

export function getTodayKey(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyLocaleStats(): LocaleStats {
  return { solved: 0, hints: 0, skips: 0, mistakes: 0, activeSeconds: 0 };
}

function emptyMathOpStat(): MathOpStat {
  return { solved: 0, mistakes: 0, hints: 0, skips: 0 };
}

export function createEmptyStats(): PlayerStats {
  return {
    totalActiveSeconds: 0,
    todayDate: getTodayKey(),
    todayActiveSeconds: 0,
    byLocale: {
      pl: emptyLocaleStats(),
      en: emptyLocaleStats(),
      nl: emptyLocaleStats(),
    },
    byModule: {
      home: { visits: 1, activeSeconds: 0 },
      'word-scramble': { visits: 0, activeSeconds: 0 },
      crossword: { visits: 0, activeSeconds: 0 },
      math: { visits: 0, activeSeconds: 0 },
      dictionary: { visits: 0, activeSeconds: 0 },
      coloring: { visits: 0, activeSeconds: 0 },
      dressup: { visits: 0, activeSeconds: 0 },
      pet: { visits: 0, activeSeconds: 0 },
      'cat-album': { visits: 0, activeSeconds: 0 },
      'fashion-shop': { visits: 0, activeSeconds: 0 },
      'child-profile': { visits: 0, activeSeconds: 0 },
      'gallery': { visits: 0, activeSeconds: 0 },
    },
    wordStats: {},
    mathByOp: {
      add: emptyMathOpStat(),
      sub: emptyMathOpStat(),
      mul: emptyMathOpStat(),
      div: emptyMathOpStat(),
    },
  };
}

export function createDefaultProfile(): PlayerProfile {
  const now = Date.now();
  return {
    version: 8,
    parentPin: '1234',
    childName: '',
    locale: 'pl',
    ignoreDiacritics: false,
    unlockAllWordLevels: false,
    mathLevel: 1,
    crosswordKeyboard: 'easy',
    xp: 0,
    level: 1,
    stars: 20,
    activeAvatarId: 'custom-kitty',
    masteredWords: { pl: [], en: [], nl: [] },
    catCardTiers: {
      'cat-royal-1': 1, // Starter cat unlocked so DressUp works from minute 1
    },
    catBoosters: 1, // Welcome Cat Booster!
    unlockedFashionIds: [],
    coloringCompletedIds: [],
    savedOutfits: [],
    savedColorings: [],
    itemFinishes: {},
    unlockedItemFinishes: {},
    claimedAchievements: [],
    petRewardClaimedAt: 0,
    boostersOpened: 0,
    crosswordsCompleted: 0,
    mathRoundsCompleted: 0,
    perfectRoundsCompleted: 0,
    equippedOutfit: { ...DEFAULT_EQUIPPED_OUTFIT },
    pet: {
      name: 'Mruczka',
      speciesId: 'cat-royal-1',
      lastFedAt: now,
      lastWashedAt: now,
      lastPlayedAt: now,
    },
    stats: createEmptyStats(),
  };
}

export function xpNeededForNextLevel(level: number): number {
  return 60 + (level - 1) * 40;
}

export function applyRewards(
  profile: PlayerProfile,
  xpDelta: number,
  starsDelta: number
): PlayerProfile {
  let xp = profile.xp + xpDelta;
  let level = profile.level;

  while (xp >= xpNeededForNextLevel(level)) {
    xp -= xpNeededForNextLevel(level);
    level += 1;
  }

  return {
    ...profile,
    xp,
    level,
    stars: Math.max(0, profile.stars + starsDelta),
  };
}

export function recordActiveSeconds(
  profile: PlayerProfile,
  seconds: number,
  locale: Locale,
  moduleId: TrackedModuleId
): PlayerProfile {
  if (seconds <= 0) return profile;
  const today = getTodayKey();
  const prevStats = profile.stats;
  const todayActiveSeconds =
    prevStats.todayDate === today ? prevStats.todayActiveSeconds + seconds : seconds;

  const prevLoc = prevStats.byLocale[locale] ?? emptyLocaleStats();
  const prevMod = prevStats.byModule[moduleId] ?? { visits: 0, activeSeconds: 0 };

  return {
    ...profile,
    stats: {
      ...prevStats,
      totalActiveSeconds: prevStats.totalActiveSeconds + seconds,
      todayDate: today,
      todayActiveSeconds,
      byLocale: {
        ...prevStats.byLocale,
        [locale]: {
          ...prevLoc,
          activeSeconds: prevLoc.activeSeconds + seconds,
        },
      },
      byModule: {
        ...prevStats.byModule,
        [moduleId]: {
          ...prevMod,
          activeSeconds: prevMod.activeSeconds + seconds,
        },
      },
    },
  };
}

export function recordModuleVisit(
  profile: PlayerProfile,
  moduleId: TrackedModuleId
): PlayerProfile {
  const prevMod = profile.stats.byModule[moduleId] ?? { visits: 0, activeSeconds: 0 };
  return {
    ...profile,
    stats: {
      ...profile.stats,
      byModule: {
        ...profile.stats.byModule,
        [moduleId]: {
          ...prevMod,
          visits: prevMod.visits + 1,
        },
      },
    },
  };
}

export function recordWordEvents(
  profile: PlayerProfile,
  events: WordAttemptRecord[]
): PlayerProfile {
  if (events.length === 0) return profile;

  const byLocale = { ...profile.stats.byLocale };
  const wordStats = { ...profile.stats.wordStats };
  const masteredWords: Record<Locale, string[]> = {
    pl: [...(profile.masteredWords?.pl ?? [])],
    en: [...(profile.masteredWords?.en ?? [])],
    nl: [...(profile.masteredWords?.nl ?? [])],
  };

  for (const ev of events) {
    const loc = byLocale[ev.locale] ?? emptyLocaleStats();
    byLocale[ev.locale] = {
      ...loc,
      solved: loc.solved + (ev.solved ? 1 : 0),
      hints: loc.hints + ev.hints,
      skips: loc.skips + (ev.skipped ? 1 : 0),
      mistakes: loc.mistakes + ev.mistakes,
    };

    const key = `${ev.locale}:${ev.wordId}`;
    const prevWord = wordStats[key] ?? {
      wordId: ev.wordId,
      locale: ev.locale,
      wordText: ev.wordText,
      solved: 0,
      mistakes: 0,
      skips: 0,
    };

    wordStats[key] = {
      ...prevWord,
      wordText: ev.wordText,
      solved: prevWord.solved + (ev.solved ? 1 : 0),
      mistakes: prevWord.mistakes + ev.mistakes,
      skips: prevWord.skips + (ev.skipped ? 1 : 0),
    };

    if (ev.solved && !ev.skipped && !masteredWords[ev.locale].includes(ev.wordId)) {
      masteredWords[ev.locale].push(ev.wordId);
    }
  }

  return {
    ...profile,
    masteredWords,
    stats: {
      ...profile.stats,
      byLocale,
      wordStats,
    },
  };
}

export function recordMathEvents(
  profile: PlayerProfile,
  events: MathAttemptRecord[] | undefined
): PlayerProfile {
  if (!events || events.length === 0) return profile;
  const mathByOp = { ...profile.stats.mathByOp };

  for (const ev of events) {
    const prev = mathByOp[ev.operation] ?? emptyMathOpStat();
    mathByOp[ev.operation] = {
      solved: prev.solved + (ev.solved ? 1 : 0),
      mistakes: prev.mistakes + ev.mistakes,
      hints: prev.hints + ev.hints,
      skips: prev.skips + (ev.skipped ? 1 : 0),
    };
  }

  return {
    ...profile,
    stats: {
      ...profile.stats,
      mathByOp,
    },
  };
}

function sanitizeCatTiers(raw: Record<string, unknown> | undefined): Record<string, CardTier> {
  const out: Record<string, CardTier> = { 'cat-royal-1': 1 };
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (k in CAT_CARD_BY_ID && (v === 1 || v === 2 || v === 3 || v === 4)) {
      out[k] = v;
    }
  }
  return out;
}

function sanitizeOutfit(raw: Partial<EquippedOutfit> | undefined): EquippedOutfit {
  const base = { ...DEFAULT_EQUIPPED_OUTFIT };
  if (!raw || typeof raw !== 'object') return base;
  const validItem = (value: unknown, fallback: string) => {
    if (typeof value !== 'string') return fallback;
    const resolved = value === '' ? '' : resolveLegacyFashionId(value);
    return resolved === '' || Object.prototype.hasOwnProperty.call(DRESS_ITEM_BY_ID, resolved)
      ? resolved
      : fallback;
  };
  const tierOverride =
    raw.catTierOverride === 1 || raw.catTierOverride === 2 || raw.catTierOverride === 3 || raw.catTierOverride === 4
      ? raw.catTierOverride
      : undefined;
  return {
    catId: raw.catId && raw.catId in CAT_CARD_BY_ID ? raw.catId : base.catId,
    ...(tierOverride ? { catTierOverride: tierOverride } : {}),
    eyes: validItem(raw.eyes, base.eyes),
    mouth: validItem(raw.mouth, base.mouth),
    head: validItem(raw.head, base.head),
    top: validItem(raw.top, base.top),
    bottom: validItem(raw.bottom, base.bottom),
    dress: validItem(raw.dress, base.dress),
    shoes: validItem(raw.shoes, base.shoes),
    glasses: validItem(raw.glasses, base.glasses),
    wings: validItem(raw.wings, base.wings),
    handheld: validItem(raw.handheld, base.handheld),
    neck: validItem(raw.neck, base.neck),
    aura: validItem(raw.aura, base.aura),
    scene: validItem(raw.scene, base.scene),
  };
}

export function migrateProfile(raw: Partial<PlayerProfile>): PlayerProfile {
  const base = createDefaultProfile();
  const mergedStats: PlayerStats = {
    ...base.stats,
    ...(raw.stats ?? {}),
    byLocale: {
      pl: { ...base.stats.byLocale.pl, ...(raw.stats?.byLocale?.pl ?? {}) },
      en: { ...base.stats.byLocale.en, ...(raw.stats?.byLocale?.en ?? {}) },
      nl: { ...base.stats.byLocale.nl, ...(raw.stats?.byLocale?.nl ?? {}) },
    },
    byModule: {
      ...base.stats.byModule,
      ...(raw.stats?.byModule ?? {}),
    },
    wordStats: {
      ...(raw.stats?.wordStats ?? {}),
    },
    mathByOp: {
      add: { ...base.stats.mathByOp.add, ...(raw.stats?.mathByOp?.add ?? {}) },
      sub: { ...base.stats.mathByOp.sub, ...(raw.stats?.mathByOp?.sub ?? {}) },
      mul: { ...base.stats.mathByOp.mul, ...(raw.stats?.mathByOp?.mul ?? {}) },
      div: { ...base.stats.mathByOp.div, ...(raw.stats?.mathByOp?.div ?? {}) },
    },
  };

  const masteredWords: Record<Locale, string[]> = {
    pl: Array.isArray(raw.masteredWords?.pl) ? [...raw.masteredWords!.pl] : [],
    en: Array.isArray(raw.masteredWords?.en) ? [...raw.masteredWords!.en] : [],
    nl: Array.isArray(raw.masteredWords?.nl) ? [...raw.masteredWords!.nl] : [],
  };
  for (const ws of Object.values(mergedStats.wordStats)) {
    if (
      ws && (ws.locale === 'pl' || ws.locale === 'en' || ws.locale === 'nl') &&
      typeof ws.wordId === 'string' && ws.solved > 0 &&
      !masteredWords[ws.locale].includes(ws.wordId)
    ) {
      masteredWords[ws.locale].push(ws.wordId);
    }
  }

  const validAvatar =
    raw.activeAvatarId === 'custom-kitty' ||
    (raw.activeAvatarId && raw.activeAvatarId in CAT_CARD_BY_ID)
      ? raw.activeAvatarId
      : 'custom-kitty';

  const catCardTiers = sanitizeCatTiers(
    raw.catCardTiers as Record<string, unknown> | undefined
  );

  const unlockedFashionIds = Array.isArray(raw.unlockedFashionIds)
    ? Array.from(
        new Set(
          raw.unlockedFashionIds
            .filter((id): id is string => typeof id === 'string')
            .map((id) => resolveLegacyFashionId(id))
            .filter((id) => Object.prototype.hasOwnProperty.call(DRESS_ITEM_BY_ID, id))
        )
      )
    : [];

  const validFinishes = new Set<ItemFinish>([
    'none', 'foil', 'glitter', 'gold', 'neon', 'rainbow', 'crystal', 'pearl',
    'galaxy', 'bubbles', 'candy', 'hearts', 'sunset',
  ]);
  const itemFinishes: Record<string, ItemFinish> = {};
  const unlockedItemFinishes: Record<string, ItemFinish[]> = {};
  if (raw.unlockedItemFinishes && typeof raw.unlockedItemFinishes === 'object') {
    for (const [rawId, list] of Object.entries(raw.unlockedItemFinishes)) {
      const itemId = resolveLegacyFashionId(rawId);
      if (Object.prototype.hasOwnProperty.call(DRESS_ITEM_BY_ID, itemId) && Array.isArray(list)) {
        const clean = Array.from(
          new Set(
            list.filter((f): f is ItemFinish => typeof f === 'string' && validFinishes.has(f as ItemFinish) && f !== 'none')
          )
        );
        if (clean.length > 0) {
          unlockedItemFinishes[itemId] = Array.from(new Set([...(unlockedItemFinishes[itemId] ?? []), ...clean]));
        }
      }
    }
  }
  if (raw.itemFinishes && typeof raw.itemFinishes === 'object') {
    for (const [rawId, finish] of Object.entries(raw.itemFinishes)) {
      const itemId = resolveLegacyFashionId(rawId);
      if (
        Object.prototype.hasOwnProperty.call(DRESS_ITEM_BY_ID, itemId) &&
        typeof finish === 'string' && validFinishes.has(finish as ItemFinish)
      ) {
        itemFinishes[itemId] = finish as ItemFinish;
        if (finish !== 'none') {
          unlockedItemFinishes[itemId] = Array.from(new Set([...(unlockedItemFinishes[itemId] ?? []), finish as ItemFinish]));
        }
      }
    }
  }

  const locale: Locale = raw.locale === 'en' || raw.locale === 'nl' ? raw.locale : 'pl';

  return {
    ...base,
    ...raw,
    version: 8,
    parentPin: typeof raw.parentPin === 'string' && /^\d{4}$/.test(raw.parentPin)
      ? raw.parentPin
      : '1234',
    locale,
    // Keep locale-specific letters (Ą, Ć, Ł, etc.) in all word exercises.
    ignoreDiacritics: false,
    childName: typeof raw.childName === 'string' ? raw.childName : '',
    unlockAllWordLevels: Boolean(raw.unlockAllWordLevels),
    mathLevel: raw.mathLevel === 2 ? 2 : 1,
    crosswordKeyboard: raw.crosswordKeyboard === 'full' ? 'full' : 'easy',
    activeAvatarId: validAvatar,
    masteredWords,
    catCardTiers,
    catBoosters: typeof raw.catBoosters === 'number' ? raw.catBoosters : 1,
    unlockedFashionIds,
    itemFinishes,
    unlockedItemFinishes,
    savedOutfits: Array.isArray(raw.savedOutfits) ? raw.savedOutfits : [],
    savedColorings: Array.isArray(raw.savedColorings) ? raw.savedColorings : [],
    coloringCompletedIds: Array.isArray(raw.coloringCompletedIds) ? raw.coloringCompletedIds : [],
    petRewardClaimedAt: typeof raw.petRewardClaimedAt === 'number' ? raw.petRewardClaimedAt : 0,
    boostersOpened: typeof raw.boostersOpened === 'number' ? raw.boostersOpened : 0,
    crosswordsCompleted: typeof raw.crosswordsCompleted === 'number' ? raw.crosswordsCompleted : 0,
    mathRoundsCompleted: typeof raw.mathRoundsCompleted === 'number' ? raw.mathRoundsCompleted : 0,
    perfectRoundsCompleted: typeof raw.perfectRoundsCompleted === 'number' ? raw.perfectRoundsCompleted : 0,
    equippedOutfit: sanitizeOutfit(raw.equippedOutfit),
    pet: { ...base.pet, ...(raw.pet ?? {}) },
    stats: mergedStats,
  };
}

export async function loadProfile(): Promise<PlayerProfile> {
  try {
    const saved = await get<Partial<PlayerProfile>>(PROFILE_KEY);
    if (saved && typeof saved.version === 'number') {
      return migrateProfile(saved);
    }
  } catch {
    // Fallback to default if IndexedDB is blocked
  }
  return createDefaultProfile();
}

export async function saveProfile(profile: PlayerProfile): Promise<void> {
  try {
    await set(PROFILE_KEY, profile);
  } catch {
    // Ignore storage quota errors gracefully
  }
}
