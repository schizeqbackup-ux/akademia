import { get, set } from 'idb-keyval';
import {
  CardTier,
  Locale,
  LocaleStats,
  MathAttemptRecord,
  MathOpStat,
  PlayerProfile,
  PlayerStats,
  TrackedModuleId,
  WordAttemptRecord,
} from './types';
import {
  CAT_BADGE_BY_ID,
  CAT_BADGES,
  computeTargetTier,
  getCatBadgeProgress,
} from '../content/catBadges';
import { PRINCESS_BY_ID } from '../content/princessCatalog';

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
      dollhouse: { visits: 0, activeSeconds: 0 },
      pet: { visits: 0, activeSeconds: 0 },
      'princess-shop': { visits: 0, activeSeconds: 0 },
      'cat-badges': { visits: 0, activeSeconds: 0 },
      'child-profile': { visits: 0, activeSeconds: 0 },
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
    version: 7,
    parentPin: '1234',
    childName: '',
    locale: 'pl',
    ignoreDiacritics: true,
    unlockAllWordLevels: false,
    mathLevel: 1,
    crosswordKeyboard: 'easy',
    xp: 0,
    level: 1,
    stars: 15,
    activeSkinId: 'royal-pink',
    activeAvatarId: 'cat-badge-words',
    masteredWords: { pl: [], en: [], nl: [] },
    catBadgeTiers: {},
    princessCardTiers: {},
    unlockedShopItems: [],
    coloringCompletedIds: [],
    petRewardClaimedAt: 0,
    boostersOpened: 0,
    completedPackIds: [],
    crosswordsCompleted: 0,
    mathRoundsCompleted: 0,
    perfectRoundsCompleted: 0,
    equippedOutfit: {
      fur: 'fur-pink',
      head: 'head-crown',
      outfit: 'outfit-pink-dress',
      accessory: 'acc-none',
      scene: 'scene-palace',
    },
    dollhouseRooms: {
      living_wall: 'wall-pink',
      living_main: 'furn-sofa-pink',
      living_light: 'light-star',
      living_decor: 'decor-cat-tree',
      bedroom_wall: 'wall-lavender',
      bedroom_main: 'furn-bed-royal',
      bedroom_light: 'light-moon',
      bedroom_decor: 'decor-plush',
      kitchen_wall: 'wall-mint',
      kitchen_main: 'furn-table-cake',
      kitchen_light: 'light-heart',
      kitchen_decor: 'decor-tea',
      garden_wall: 'wall-sky',
      garden_main: 'furn-fountain',
      garden_light: 'light-lantern',
      garden_decor: 'decor-flowers',
    },
    pet: {
      name: 'Mruczka',
      speciesId: 'kitty-pink',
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

function sanitizeTierMap(
  raw: Record<string, unknown> | undefined,
  validIds: Record<string, unknown>
): Record<string, CardTier> {
  const out: Record<string, CardTier> = {};
  if (!raw || typeof raw !== 'object') return out;
  for (const [k, v] of Object.entries(raw)) {
    if (k in validIds && (v === 1 || v === 2 || v === 3 || v === 4)) {
      out[k] = v;
    }
  }
  return out;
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

  // Backfill masteredWords from stats.wordStats when migrating from v1-v6
  const masteredWords: Record<Locale, string[]> = {
    pl: Array.isArray(raw.masteredWords?.pl) ? [...raw.masteredWords!.pl] : [],
    en: Array.isArray(raw.masteredWords?.en) ? [...raw.masteredWords!.en] : [],
    nl: Array.isArray(raw.masteredWords?.nl) ? [...raw.masteredWords!.nl] : [],
  };
  for (const ws of Object.values(mergedStats.wordStats)) {
    if (ws.solved > 0 && !masteredWords[ws.locale].includes(ws.wordId)) {
      masteredWords[ws.locale].push(ws.wordId);
    }
  }

  const validAvatar =
    raw.activeAvatarId &&
    (raw.activeAvatarId in CAT_BADGE_BY_ID || raw.activeAvatarId in PRINCESS_BY_ID)
      ? raw.activeAvatarId
      : 'cat-badge-words';

  const catBadgeTiers = sanitizeTierMap(
    raw.catBadgeTiers as Record<string, unknown> | undefined,
    CAT_BADGE_BY_ID
  );
  const princessCardTiers = sanitizeTierMap(
    raw.princessCardTiers as Record<string, unknown> | undefined,
    PRINCESS_BY_ID
  );

  const migrated: PlayerProfile = {
    ...base,
    ...raw,
    version: 7,
    parentPin: raw.parentPin && raw.parentPin.length === 4 ? raw.parentPin : '1234',
    childName: typeof raw.childName === 'string' ? raw.childName : '',
    unlockAllWordLevels: Boolean(raw.unlockAllWordLevels),
    mathLevel: raw.mathLevel === 2 ? 2 : 1,
    crosswordKeyboard: raw.crosswordKeyboard === 'full' ? 'full' : 'easy',
    activeAvatarId: validAvatar,
    masteredWords,
    catBadgeTiers,
    princessCardTiers,
    unlockedShopItems: Array.isArray(raw.unlockedShopItems) ? raw.unlockedShopItems : [],
    coloringCompletedIds: Array.isArray(raw.coloringCompletedIds) ? raw.coloringCompletedIds : [],
    petRewardClaimedAt: typeof raw.petRewardClaimedAt === 'number' ? raw.petRewardClaimedAt : 0,
    boostersOpened: typeof raw.boostersOpened === 'number' ? raw.boostersOpened : 0,
    crosswordsCompleted: typeof raw.crosswordsCompleted === 'number' ? raw.crosswordsCompleted : 0,
    mathRoundsCompleted: typeof raw.mathRoundsCompleted === 'number' ? raw.mathRoundsCompleted : 0,
    perfectRoundsCompleted: typeof raw.perfectRoundsCompleted === 'number' ? raw.perfectRoundsCompleted : 0,
    equippedOutfit: { ...base.equippedOutfit, ...(raw.equippedOutfit ?? {}) },
    dollhouseRooms: { ...base.dollhouseRooms, ...(raw.dollhouseRooms ?? {}) },
    pet: { ...base.pet, ...(raw.pet ?? {}) },
    stats: mergedStats,
  };

  for (const badge of CAT_BADGES) {
    const progress = getCatBadgeProgress(badge.id, migrated);
    const targetTier = computeTargetTier(progress, badge.thresholds);
    if (targetTier > (migrated.catBadgeTiers[badge.id] ?? 0)) {
      migrated.catBadgeTiers[badge.id] = targetTier as CardTier;
    }
  }

  return migrated;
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
