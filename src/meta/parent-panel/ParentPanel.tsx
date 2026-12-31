import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  BarChart3,
  BookOpen,
  Clock,
  Database,
  Delete,
  Download,
  Lock,
  RotateCcw,
  Settings,
  Star,
  Upload,
  HardDrive,
} from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { migrateProfile } from '../../core/profileStore';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { FlagIcon } from '../../shared/components/FlagIcon';
import { ContentBrowser } from './ContentBrowser';
import { sfx } from '../../shared/utils/audio';
import {
  getLinkedBackupFileName,
  linkPersistentBackupFile,
  saveBackupToDevice,
  supportsFileSystemAccess,
  unlinkBackupFile,
} from '../../shared/utils/backup';

interface Props {
  profile: PlayerProfile;
  onUpdateProfile: (next: PlayerProfile) => void;
  onReset: () => void;
  onClose: () => void;
}

type Tab = 'stats' | 'content' | 'settings' | 'data';

function formatDuration(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const rem = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${rem}s`;
  return `${rem}s`;
}

const FLAG_BY_LOCALE: Record<Locale, string> = {
  pl: '🇵🇱',
  en: '🇬🇧',
  nl: '🇳🇱',
};

export const ParentPanel: React.FC<Props> = ({
  profile,
  onUpdateProfile,
  onReset,
  onClose,
}) => {
  const t = UI_TEXT[profile.locale];
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState(false);
  const [tab, setTab] = useState<Tab>('stats');

  // Settings local state
  const [newPin, setNewPin] = useState('');
  const [notice, setNotice] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const noticeTimerRef = useRef<number | null>(null);
  const pinTimerRef = useRef<number | null>(null);
  const [linkedFileName, setLinkedFileName] = useState<string | null>(null);

  useEffect(() => {
    getLinkedBackupFileName().then(setLinkedFileName);
    return () => {
      if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
      if (pinTimerRef.current !== null) window.clearTimeout(pinTimerRef.current);
    };
  }, []);

  // Physical keyboard support on PIN lock screen
  useEffect(() => {
    if (unlocked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key >= '0' && e.key <= '9') {
        e.preventDefault();
        handleDigit(e.key);
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const handleDigit = (digit: string) => {
    if (pinInput.length >= 4) return;
    sfx.pop();
    const next = pinInput + digit;
    setPinInput(next);
    setPinError(false);

    if (next.length === 4) {
      if (next === profile.parentPin) {
        sfx.success();
        setUnlocked(true);
      } else {
        sfx.error();
        setPinError(true);
        if (pinTimerRef.current !== null) window.clearTimeout(pinTimerRef.current);
        pinTimerRef.current = window.setTimeout(() => setPinInput(''), 400);
      }
    }
  };

  const handleBackspace = () => {
    if (pinInput.length === 0) return;
    sfx.back();
    setPinInput((p) => p.slice(0, -1));
    setPinError(false);
  };

  const showNotice = (msg: string) => {
    setNotice(msg);
    if (noticeTimerRef.current !== null) window.clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = window.setTimeout(() => setNotice(''), 2800);
  };

  const handleSavePin = () => {
    if (!/^\d{4}$/.test(newPin)) return;
    onUpdateProfile({ ...profile, parentPin: newPin });
    setNewPin('');
    showNotice(t.pinSaved);
  };

  const handleExport = async () => {
    await saveBackupToDevice(profile, { forceDownload: true });
    showNotice(t.backupSaved);
  };

  const handleLinkFile = async () => {
    const name = await linkPersistentBackupFile(profile);
    if (name) {
      sfx.success();
      setLinkedFileName(name);
      showNotice(t.backupSaved);
    }
  };

  const handleUnlinkFile = async () => {
    sfx.back();
    await unlinkBackupFile();
    setLinkedFileName(null);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<PlayerProfile>;
        if (parsed && typeof parsed.version === 'number') {
          sfx.success();
          onUpdateProfile(migrateProfile(parsed));
          showNotice(t.backupLoaded);
        } else {
          sfx.error();
          showNotice(t.backupInvalid);
        }
      } catch {
        sfx.error();
        showNotice(t.backupInvalid);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const moduleRows = useMemo(() => {
    const map: { id: string; label: string }[] = [
      { id: 'word-scramble', label: t.modWordScramble },
      { id: 'crossword', label: t.modCrossword },
      { id: 'math', label: t.modMath },
      { id: 'dictionary', label: t.modDictionary },
      { id: 'coloring', label: t.soonColoring },
      { id: 'dressup', label: t.soonDressup },
      { id: 'dollhouse', label: t.soonDollhouse },
      { id: 'pet', label: t.soonPet },
      { id: 'princess-shop', label: t.modPrincessShop },
      { id: 'cat-badges', label: t.modCatBadges },
      { id: 'child-profile', label: t.modChildProfile },
      { id: 'home', label: t.modHome },
    ];
    const items = map.map((m) => ({
      ...m,
      visits: profile.stats.byModule[m.id]?.visits ?? 0,
      seconds: profile.stats.byModule[m.id]?.activeSeconds ?? 0,
    }));
    const maxSec = Math.max(1, ...items.map((i) => i.seconds));
    return items.map((i) => ({
      ...i,
      pct: Math.round((i.seconds / maxSec) * 100),
    }));
  }, [profile.stats.byModule, t]);

  const difficultWords = useMemo(() => {
    return Object.values(profile.stats.wordStats)
      .filter((w) => w.mistakes > 0 || w.skips > 0)
      .sort((a, b) => b.mistakes + b.skips * 2 - (a.mistakes + a.skips * 2))
      .slice(0, 8);
  }, [profile.stats.wordStats]);

  // PIN Lock Screen
  if (!unlocked) {
    return (
      <div className="flex flex-col h-full w-full max-w-md mx-auto px-4 pb-6 pt-2 justify-between">
        <div className="flex items-center justify-between">
          <GameButton variant="dark" onClick={onClose} className="px-3 py-2">
            <ArrowLeft className="w-5 h-5" />
          </GameButton>
          <h1 className="text-lg font-bold text-white flex items-center gap-1.5">
            <Lock className="w-4 h-4 text-candy-purple" />
            {t.parentTitle}
          </h1>
          <div className="w-11" />
        </div>

        <div className="flex flex-col items-center my-auto">
          <p className="text-sm font-semibold text-purple-200 mb-4">{t.enterPin}</p>

          {/* PIN Dots */}
          <motion.div
            animate={pinError ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
            className="flex gap-4 mb-2"
          >
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className={`w-5 h-5 rounded-full border-2 transition-all ${
                  pinError
                    ? 'bg-rose-500 border-rose-400'
                    : i < pinInput.length
                    ? 'bg-candy-pink border-candy-pink scale-110'
                    : 'bg-plum-900 border-purple-400/40'
                }`}
              />
            ))}
          </motion.div>

          <div className="h-5 mb-4">
            {pinError && (
              <span className="text-xs font-bold text-rose-400">{t.wrongPin}</span>
            )}
          </div>

          {/* Numeric Keypad */}
          <div className="grid grid-cols-3 gap-3 w-full max-w-[260px]">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
              <GameButton
                key={d}
                variant="dark"
                onClick={() => handleDigit(d)}
                className="h-14 text-2xl"
              >
                {d}
              </GameButton>
            ))}
            <div />
            <GameButton
              variant="dark"
              onClick={() => handleDigit('0')}
              className="h-14 text-2xl"
            >
              0
            </GameButton>
            <GameButton
              variant="dark"
              onClick={handleBackspace}
              className="h-14"
            >
              <Delete className="w-6 h-6 text-purple-300" />
            </GameButton>
          </div>
        </div>
        <div className="h-4" />
      </div>
    );
  }

  // Unlocked Parent Dashboard
  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-5 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onClose} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <h1 className="text-lg font-bold text-white">{t.parentTitle}</h1>
        <div className="w-11" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-4 gap-1 bg-plum-900/90 border border-white/10 p-1 rounded-2xl mb-3 shrink-0">
        {(
          [
            { id: 'stats', label: t.tabStats, icon: BarChart3 },
            { id: 'content', label: t.tabContent, icon: BookOpen },
            { id: 'settings', label: t.tabSettings, icon: Settings },
            { id: 'data', label: t.tabData, icon: Database },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setTab(item.id);
              }}
              className={`py-2 px-2 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
                active
                  ? 'bg-candy-purple text-white shadow'
                  : 'text-purple-300 hover:text-white'
              }`}
            >
              <Icon className="w-4 h-4" />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pb-4">
        {tab === 'stats' && (
          <>
            {/* Active Time */}
            <div className="grid grid-cols-2 gap-2.5">
              <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-purple-300 mb-1">
                  <Clock className="w-3.5 h-3.5 text-candy-pink" />
                  {t.timeToday}
                </div>
                <div className="text-xl font-bold text-white">
                  {formatDuration(profile.stats.todayActiveSeconds)}
                </div>
              </div>
              <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3">
                <div className="flex items-center gap-1.5 text-xs text-purple-300 mb-1">
                  <Clock className="w-3.5 h-3.5 text-candy-purple" />
                  {t.timeTotal}
                </div>
                <div className="text-xl font-bold text-white">
                  {formatDuration(profile.stats.totalActiveSeconds)}
                </div>
              </div>
            </div>

            {/* Language Breakdown */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                {t.langBreakdown}
              </h3>
              {(['pl', 'en', 'nl'] as Locale[]).map((loc) => {
                const ls = profile.stats.byLocale[loc];
                return (
                  <div
                    key={loc}
                    className="bg-plum-950/70 rounded-xl p-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      <FlagIcon locale={loc} className="w-6 h-4" />
                      <div>
                        <div className="text-xs font-bold text-white uppercase">
                          {loc} • {formatDuration(ls.activeSeconds)}
                        </div>
                        <div className="text-[11px] text-purple-300">
                          {t.statHintsShort}: {ls.hints} • {t.statSkipsShort}: {ls.skips}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-bold text-candy-mint">
                        {ls.solved}
                      </span>
                      <div className="text-[10px] text-purple-300">
                        {t.statSolvedShort}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            
            {/* Math Breakdown */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                {t.mathStatsTitle}
              </h3>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { op: 'add', symbol: '+', label: t.mathModeAdd },
                    { op: 'sub', symbol: '−', label: t.mathModeSub },
                  ] as const
                ).map((row) => {
                  const st = profile.stats.mathByOp?.[row.op] ?? {
                    solved: 0,
                    mistakes: 0,
                    hints: 0,
                    skips: 0,
                  };
                  return (
                    <div
                      key={row.op}
                      className="bg-plum-950/70 rounded-xl p-2.5 flex flex-col gap-0.5"
                    >
                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                        <span className="text-candy-pink">{row.symbol}</span>
                        <span className="truncate">{row.label}</span>
                      </div>
                      <div className="text-base font-bold text-candy-mint">
                        {st.solved} {t.statSolvedShort.toLowerCase()}
                      </div>
                      <div className="text-[10px] text-purple-300">
                        {t.statMistakesShort}: {st.mistakes} • {t.statHintsShort}: {st.hints}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Module Popularity */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300">
                {t.modBreakdown}
              </h3>
              {moduleRows.map((m) => (
                <div key={m.id}>
                  <div className="flex justify-between text-xs font-semibold mb-1">
                    <span className="text-white">{m.label}</span>
                    <span className="text-purple-300">
                      {formatDuration(m.seconds)} ({m.visits} {t.visitsShort})
                    </span>
                  </div>
                  <div className="w-full h-2 bg-plum-950 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-candy-pink to-candy-purple rounded-full"
                      style={{ width: `${m.seconds > 0 ? Math.max(6, m.pct) : 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            {/* Difficult Words */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-purple-300 mb-2">
                {t.difficultWords}
              </h3>
              {difficultWords.length === 0 ? (
                <p className="text-xs text-purple-300/80">{t.noDifficultWords}</p>
              ) : (
                <div className="space-y-1.5">
                  {difficultWords.map((w) => (
                    <div
                      key={`${w.locale}:${w.wordId}`}
                      className="flex items-center justify-between bg-plum-950/70 rounded-xl px-3 py-2 text-xs"
                    >
                      <span className="font-bold text-white flex items-center gap-1.5">
                        <FlagIcon locale={w.locale} className="w-4 h-3" /> {w.wordText}
                      </span>
                      <span className="text-rose-300 font-semibold">
                        {t.statMistakesShort}: {w.mistakes} • {t.statSkipsShort}: {w.skips}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}

        {tab === 'content' && <ContentBrowser profile={profile} />}

        {tab === 'settings' && (
          <div className="space-y-3">
            {/* Child Name */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <label className="block text-xs font-bold text-purple-200">
                {t.childNameLabel}
              </label>
              <input
                type="text"
                maxLength={20}
                value={profile.childName}
                onChange={(e) =>
                  onUpdateProfile({ ...profile, childName: e.target.value })
                }
                placeholder={t.childNamePlaceholder}
                className="w-full px-3.5 py-2.5 rounded-xl bg-plum-950 border border-white/15 text-sm font-semibold text-white outline-none focus:border-candy-pink"
              />
            </div>

            
            {/* Pet Name */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <label className="block text-xs font-bold text-purple-200">
                {t.petNameLabel}
              </label>
              <input
                type="text"
                maxLength={20}
                value={profile.pet?.name ?? 'Mruczka'}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    pet: { ...profile.pet, name: e.target.value },
                  })
                }
                placeholder="Mruczka"
                className="w-full px-3.5 py-2.5 rounded-xl bg-plum-950 border border-white/15 text-sm font-semibold text-white outline-none focus:border-candy-pink"
              />
            </div>

            {/* Unlock all 3 word levels override */}
            <label className="flex items-center justify-between gap-3 bg-plum-900/90 border border-white/10 p-3.5 rounded-2xl cursor-pointer">
              <span className="text-sm text-purple-100">{t.unlockAllLevelsLabel}</span>
              <input
                type="checkbox"
                checked={profile.unlockAllWordLevels}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    unlockAllWordLevels: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-candy-pink"
              />
            </label>

            
            {/* Math Difficulty Level (1..10 vs 1..18) */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <label className="block text-xs font-bold text-purple-200">
                {t.mathLevelLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onUpdateProfile({ ...profile, mathLevel: 1 });
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    profile.mathLevel === 1
                      ? 'bg-candy-pink text-white border-pink-300 shadow'
                      : 'bg-plum-950 text-purple-300 border-white/10'
                  }`}
                >
                  {t.mathLevel1}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onUpdateProfile({ ...profile, mathLevel: 2 });
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    profile.mathLevel === 2
                      ? 'bg-candy-purple text-white border-purple-300 shadow'
                      : 'bg-plum-950 text-purple-300 border-white/10'
                  }`}
                >
                  {t.mathLevel2}
                </button>
              </div>
            </div>

            {/* Crossword Keyboard Mode */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <label className="block text-xs font-bold text-purple-200">
                {t.crosswordKbLabel}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onUpdateProfile({ ...profile, crosswordKeyboard: 'easy' });
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    profile.crosswordKeyboard === 'easy'
                      ? 'bg-candy-pink text-white border-pink-300 shadow'
                      : 'bg-plum-950 text-purple-300 border-white/10'
                  }`}
                >
                  {t.crosswordKbEasy}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    onUpdateProfile({ ...profile, crosswordKeyboard: 'full' });
                  }}
                  className={`py-2 px-2.5 rounded-xl text-xs font-bold border transition-all ${
                    profile.crosswordKeyboard === 'full'
                      ? 'bg-candy-purple text-white border-purple-300 shadow'
                      : 'bg-plum-950 text-purple-300 border-white/10'
                  }`}
                >
                  {t.crosswordKbFull}
                </button>
              </div>
            </div>

            {/* Diacritics Toggle */}
            <label className="flex items-center justify-between gap-3 bg-plum-900/90 border border-white/10 p-3.5 rounded-2xl cursor-pointer">
              <span className="text-sm text-purple-100">{t.diacriticsLabel}</span>
              <input
                type="checkbox"
                checked={profile.ignoreDiacritics}
                onChange={(e) =>
                  onUpdateProfile({
                    ...profile,
                    ignoreDiacritics: e.target.checked,
                  })
                }
                className="w-5 h-5 accent-candy-pink"
              />
            </label>

            {/* Change PIN */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2">
              <label className="block text-xs font-bold text-purple-200">
                {t.changePinLabel}
              </label>
              <div className="flex gap-2">
                <input
                  type="password"
                  inputMode="numeric"
                  maxLength={4}
                  value={newPin}
                  onChange={(e) =>
                    setNewPin(e.target.value.replace(/\D/g, '').slice(0, 4))
                  }
                  placeholder="••••"
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-plum-950 border border-white/15 text-center text-lg tracking-widest font-bold text-white outline-none focus:border-candy-pink"
                />
                <GameButton
                  variant="purple"
                  disabled={newPin.length !== 4}
                  onClick={handleSavePin}
                  className="px-4 text-xs"
                >
                  {t.savePin}
                </GameButton>
              </div>
            </div>
          </div>
        )}

        {tab === 'data' && (
          <div className="space-y-3">
            {/* Backup */}
            <div className="bg-plum-900/90 border border-white/10 rounded-2xl p-3.5 space-y-2.5">
              <GameButton
                variant="purple"
                onClick={handleExport}
                className="w-full py-2.5 text-sm"
              >
                <Download className="w-4 h-4" />
                {t.exportBackup}
              </GameButton>

              <GameButton
                variant="dark"
                onClick={() => fileRef.current?.click()}
                className="w-full py-2.5 text-sm"
              >
                <Upload className="w-4 h-4" />
                {t.importBackup}
              </GameButton>
              <input
                ref={fileRef}
                type="file"
                accept="application/json"
                onChange={handleImport}
                className="hidden"
              />

              {supportsFileSystemAccess() && (
                <div className="pt-2 border-t border-white/10 space-y-1.5">
                  <GameButton
                    variant="dark"
                    onClick={handleLinkFile}
                    className="w-full py-2 text-xs text-purple-100"
                  >
                    <HardDrive className="w-4 h-4 text-candy-mint" />
                    {linkedFileName ? `${t.linkedFileLabel}: ${linkedFileName}` : t.linkBackupFileBtn}
                  </GameButton>
                  {linkedFileName && (
                    <button
                      type="button"
                      onClick={handleUnlinkFile}
                      className="w-full text-[11px] text-purple-300 hover:text-rose-300 font-semibold py-0.5"
                    >
                      {t.unlinkBackupFileBtn}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Testing Tools */}
            <div className="bg-plum-900/90 border border-candy-gold/25 rounded-2xl p-3.5 space-y-2.5">
              <h3 className="text-xs font-bold uppercase tracking-wider text-candy-gold">
                {t.testToolsTitle}
              </h3>

              <GameButton
                variant="gold"
                onClick={() => {
                  sfx.success();
                  onUpdateProfile({ ...profile, stars: profile.stars + 50 });
                  showNotice(t.starsAdded);
                }}
                className="w-full py-2.5 text-sm"
              >
                <Star className="w-4 h-4 fill-current" />
                {t.addTestStars}
              </GameButton>

              {!confirmReset ? (
                <GameButton
                  variant="dark"
                  onClick={() => setConfirmReset(true)}
                  className="w-full py-2.5 text-sm text-rose-300"
                >
                  <RotateCcw className="w-4 h-4" />
                  {t.resetProgress}
                </GameButton>
              ) : (
                <div className="bg-rose-950/60 border border-rose-500/40 rounded-2xl p-3 space-y-2 text-center">
                  <p className="text-xs font-bold text-rose-200">
                    {t.resetConfirmTitle}
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <GameButton
                      variant="dark"
                      onClick={() => setConfirmReset(false)}
                      className="py-2 text-xs"
                    >
                      {t.resetConfirmNo}
                    </GameButton>
                    <GameButton
                      variant="pink"
                      onClick={() => {
                        setConfirmReset(false);
                        onReset();
                      }}
                      className="py-2 text-xs"
                    >
                      {t.resetConfirmYes}
                    </GameButton>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {notice && (
          <p className="text-center text-xs font-bold text-candy-mint pt-1">
            {notice}
          </p>
        )}
      </div>
    </div>
  );
};
