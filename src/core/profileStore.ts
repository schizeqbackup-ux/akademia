import { get, set } from 'idb-keyval';
import {
  Locale,
  LocaleStats,
  MathAttemptRecord,
  MathOpStat,
  PlayerProfile,
  PlayerStats,
  TrackedModuleId,
  WordAttemptRecord,
} from './types';
import { CAT_BY_ID } from '../content/catsCatalog';

const PROFILE_KEY = 'kocia_akademia_profile_v1';

const LEGACY_CARD_MAP: Record<string, string> = {
  'card-kitty-princess': 'card-kitty-princess',
  'card-sylvanian-bunny': 'cat-royal-ribbon',
  'card-purple-castle': 'cat-royal-empress',
  'card-magic-tiara': 'cat-royal-tiara',
  'card-frog-prince': 'cat-party-mint',
  'card-puppy-knight': 'cat-royal-goldie',
  'card-teddy-royal': 'cat-cozy-yarn',
  'card-star-fairy': 'cat-magic-fairy',
};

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
      rebus: { visits: 0, activeSeconds: 0 },
      album: { visits: 0, activeSeconds: 0 },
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
    version: 5,
    parentPin: '1234',
    childName: '',
    locale: 'pl',
    ignoreDiacritics: true,
    maxWordLevel: 1,
    mathLevel: 1,
    crosswordKeyboard: 'easy',
    xp: 0,
    level: 1,
    stars: 10,
    activeSkinId: 'royal-pink',
    activeAvatarId: 'card-kitty-princess',
    unlockedCardIds: ['card-kitty-princess'],
    completedPackIds: [],
    crosswordsCompleted: 0,
    mathRoundsCompleted: 0,
    rebusRoundsCompleted: 0,
    perfectRoundsCompleted: 0,
    equippedOutfit: {},
    dollhouseRooms: {},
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
  }

  return {
    ...profile,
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

  // Remap legacy v0.1–v0.4 card IDs into the 48-cat Neocat collection
  const rawUnlocked = Array.isArray(raw.unlockedCardIds) ? raw.unlockedCardIds : ['card-kitty-princess'];
  const mappedUnlocked = Array.from(
    new Set(
      rawUnlocked
        .map((id) => LEGACY_CARD_MAP[id] ?? id)
        .filter((id) => id in CAT_BY_ID)
    )
  );
  if (mappedUnlocked.length === 0) {
    mappedUnlocked.push('card-kitty-princess');
  }

  const candidateAvatar = raw.activeAvatarId
    ? LEGACY_CARD_MAP[raw.activeAvatarId] ?? raw.activeAvatarId
    : 'card-kitty-princess';
  const validAvatar = candidateAvatar in CAT_BY_ID ? candidateAvatar : 'card-kitty-princess';

  return {
    ...base,
    ...raw,
    version: 5,
    parentPin: raw.parentPin && raw.parentPin.length === 4 ? raw.parentPin : '1234',
    childName: typeof raw.childName === 'string' ? raw.childName : '',
    maxWordLevel: raw.maxWordLevel === 2 ? 2 : 1,
    mathLevel: raw.mathLevel === 2 ? 2 : 1,
    crosswordKeyboard: raw.crosswordKeyboard === 'full' ? 'full' : 'easy',
    activeAvatarId: validAvatar,
    unlockedCardIds: mappedUnlocked,
    crosswordsCompleted: typeof raw.crosswordsCompleted === 'number' ? raw.crosswordsCompleted : 0,
    mathRoundsCompleted: typeof raw.mathRoundsCompleted === 'number' ? raw.mathRoundsCompleted : 0,
    rebusRoundsCompleted: typeof raw.rebusRoundsCompleted === 'number' ? raw.rebusRoundsCompleted : 0,
    perfectRoundsCompleted: typeof raw.perfectRoundsCompleted === 'number' ? raw.perfectRoundsCompleted : 0,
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
