import { get, set } from 'idb-keyval';
import { PlayerProfile } from './types';

const PROFILE_KEY = 'kocia_akademia_profile_v1';

export function createDefaultProfile(): PlayerProfile {
  const now = Date.now();
  return {
    version: 1,
    locale: 'pl',
    ignoreDiacritics: true,
    xp: 0,
    level: 1,
    stars: 10,
    activeSkinId: 'royal-pink',
    activeAvatarId: 'kitty-princess',
    unlockedCardIds: ['card-kitty-princess'],
    completedPackIds: [],
    equippedOutfit: {},
    dollhouseRooms: {},
    pet: {
      name: 'Mruczka',
      speciesId: 'kitty-pink',
      lastFedAt: now,
      lastWashedAt: now,
      lastPlayedAt: now,
    },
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

export async function loadProfile(): Promise<PlayerProfile> {
  try {
    const saved = await get<PlayerProfile>(PROFILE_KEY);
    if (saved && typeof saved.version === 'number') {
      return { ...createDefaultProfile(), ...saved };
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
