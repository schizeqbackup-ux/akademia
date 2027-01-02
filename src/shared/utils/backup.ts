import { get, set, del } from 'idb-keyval';
import { PlayerProfile } from '../../core/types';

const FILE_HANDLE_KEY = 'kocia_akademia_backup_file_handle_v1';
const LAST_BACKUP_META_KEY = 'kocia_akademia_last_backup_meta_v1';
const COOLDOWN_MS = 60_000;

interface BackupMeta {
  fingerprint: string;
  timestamp: number;
}

interface WritableFileStreamLike {
  write: (data: string) => Promise<void>;
  close: () => Promise<void>;
}

interface FileHandleLike {
  name?: string;
  queryPermission?: (opts: { mode: 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  requestPermission?: (opts: { mode: 'readwrite' }) => Promise<'granted' | 'denied' | 'prompt'>;
  createWritable: () => Promise<WritableFileStreamLike>;
}

interface WindowWithFilePicker extends Window {
  showSaveFilePicker?: (options?: {
    suggestedName?: string;
    types?: { description: string; accept: Record<string, string[]> }[];
  }) => Promise<FileHandleLike>;
}

export function supportsFileSystemAccess(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof (window as WindowWithFilePicker).showSaveFilePicker === 'function'
  );
}

/**
 * Computes a lightweight fingerprint of meaningful player progress
 * (ignores passive activeSeconds ticks so clicking Save without playing doesn't spam files).
 */
export function buildProfileFingerprint(profile: PlayerProfile): string {
  return JSON.stringify({
    n: profile.childName,
    locale: profile.locale,
    ignoreDiacritics: profile.ignoreDiacritics,
    unlockAll: profile.unlockAllWordLevels,
    mathLevel: profile.mathLevel,
    crosswordKeyboard: profile.crosswordKeyboard,
    l: profile.level,
    xp: profile.xp,
    st: profile.stars,
    av: profile.activeAvatarId,
    mw: profile.masteredWords,
    stats: {
      ...profile.stats,
      totalActiveSeconds: undefined,
      todayActiveSeconds: undefined,
      byLocale: Object.fromEntries(
        Object.entries(profile.stats.byLocale).map(([locale, stats]) => [locale, {
          solved: stats.solved,
          hints: stats.hints,
          skips: stats.skips,
          mistakes: stats.mistakes,
        }])
      ),
      byModule: Object.fromEntries(
        Object.entries(profile.stats.byModule).map(([module, stats]) => [module, { visits: stats.visits }])
      ),
    },
    cc: profile.catCardTiers,
    cb: profile.catBoosters,
    uf: profile.unlockedFashionIds,
    cl: profile.coloringCompletedIds,
    sc: profile.savedColorings,
    so: profile.savedOutfits,
    finishes: profile.itemFinishes,
    unlockedFinishes: profile.unlockedItemFinishes,
    claimed: profile.claimedAchievements,
    eq: profile.equippedOutfit,
    cw: profile.crosswordsCompleted,
    mr: profile.mathRoundsCompleted,
    pr: profile.perfectRoundsCompleted,
    bo: profile.boostersOpened,
    pet: profile.pet,
    petRewardClaimedAt: profile.petRewardClaimedAt,
  });
}

function triggerJsonDownload(profile: PlayerProfile, filename?: string): void {
  const blob = new Blob([JSON.stringify(profile, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download =
    filename ?? `kocia-akademia-zapis-${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readLastMeta(): BackupMeta | null {
  try {
    const raw = window.localStorage.getItem(LAST_BACKUP_META_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<BackupMeta>;
    if (typeof parsed.fingerprint === 'string' && typeof parsed.timestamp === 'number') {
      return { fingerprint: parsed.fingerprint, timestamp: parsed.timestamp };
    }
  } catch {
    // Ignore storage errors
  }
  return null;
}

function writeLastMeta(meta: BackupMeta): void {
  try {
    window.localStorage.setItem(LAST_BACKUP_META_KEY, JSON.stringify(meta));
  } catch {
    // Ignore storage errors
  }
}

export async function getLinkedBackupFileName(): Promise<string | null> {
  try {
    const handle = await get<FileHandleLike>(FILE_HANDLE_KEY);
    return handle?.name ?? null;
  } catch {
    return null;
  }
}

export async function unlinkBackupFile(): Promise<void> {
  try {
    await del(FILE_HANDLE_KEY);
  } catch {
    // Ignore errors
  }
}

/**
 * Parent-facing action (Chrome/Edge on PC): links a single .json file on disk
 * so future clicks on "Zapisz" overwrite that same file without duplicates.
 */
export async function linkPersistentBackupFile(
  profile: PlayerProfile
): Promise<string | null> {
  const win = window as WindowWithFilePicker;
  if (typeof win.showSaveFilePicker !== 'function') return null;

  try {
    const handle = await win.showSaveFilePicker({
      suggestedName: 'kocia-akademia-zapis.json',
      types: [
        {
          description: 'Kocia Akademia Backup (JSON)',
          accept: { 'application/json': ['.json'] },
        },
      ],
    });
    const writable = await handle.createWritable();
    await writable.write(JSON.stringify(profile, null, 2));
    await writable.close();
    await set(FILE_HANDLE_KEY, handle);
    writeLastMeta({
      fingerprint: buildProfileFingerprint(profile),
      timestamp: Date.now(),
    });
    return handle.name ?? 'kocia-akademia-zapis.json';
  } catch {
    // User cancelled or browser denied
    return null;
  }
}

export type QuickSaveStatus = 'overwritten' | 'downloaded' | 'skipped-recent';

/**
 * Child-friendly 1-click Save from the Main Menu:
 * - Always feels instant and rewarding.
 * - If a persistent PC file is linked and permitted -> silently overwrites that single file.
 * - Otherwise -> downloads a JSON backup file, BUT skips duplicate downloads if nothing changed
 *   or if a backup was already downloaded within the last 60 seconds.
 */
export async function saveBackupToDevice(
  profile: PlayerProfile,
  options?: { forceDownload?: boolean }
): Promise<QuickSaveStatus> {
  const now = Date.now();
  const fp = buildProfileFingerprint(profile);
  const last = readLastMeta();

  // 1. Try overwriting linked persistent file first (PC Chrome/Edge)
  if (!options?.forceDownload) {
    try {
      const handle = await get<FileHandleLike>(FILE_HANDLE_KEY);
      if (handle && typeof handle.createWritable === 'function') {
        let perm = handle.queryPermission
          ? await handle.queryPermission({ mode: 'readwrite' })
          : 'granted';
        if (perm === 'prompt' && handle.requestPermission) {
          perm = await handle.requestPermission({ mode: 'readwrite' });
        }
        if (perm === 'granted') {
          const writable = await handle.createWritable();
          await writable.write(JSON.stringify(profile, null, 2));
          await writable.close();
          writeLastMeta({ fingerprint: fp, timestamp: now });
          return 'overwritten';
        }
      }
    } catch {
      // Fall through to standard download
    }
  }

  // 2. Anti-spam guard for child button: skip redundant download if unchanged or within 60s cooldown
  if (!options?.forceDownload && last) {
    const unchanged = last.fingerprint === fp;
    const withinCooldown = now - last.timestamp < COOLDOWN_MS;
    if (unchanged || withinCooldown) {
      return 'skipped-recent';
    }
  }

  // 3. Standard JSON file download (works on PC, Android, iOS)
  triggerJsonDownload(profile);
  writeLastMeta({ fingerprint: fp, timestamp: now });
  return 'downloaded';
}
