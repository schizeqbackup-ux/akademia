import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Sparkles,
  Star,
  Lock,
  Palette,
  Crown,
  Home,
  Cat,
  CheckCircle2,
  Trophy,
  Play,
  Save,
  Check,
} from 'lucide-react';
import {
  BadgeUpgradeEvent,
  BoosterRollResult,
  EngineResult,
  Locale,
  PetState,
  PlayerProfile,
  PrincessSeriesId,
  TrackedModuleId,
  WordDifficulty,
  WordPack,
} from './core/types';
import {
  applyRewards,
  createDefaultProfile,
  loadProfile,
  recordActiveSeconds,
  recordMathEvents,
  recordModuleVisit,
  recordWordEvents,
  saveProfile,
} from './core/profileStore';
import { UI_TEXT } from './core/i18n';
import {
  getLevelProgress,
  getUnlockedWordLevel,
  getUnlockedWordsPool,
} from './content/dictionary';
import { buildLevelWordPack } from './content/packs';
import { CAT_BADGES, evaluateCatBadgeUpgrades } from './content/catBadges';
import {
  BOOSTER_COST,
  PRINCESS_CARDS,
  rollBoosterCard,
} from './content/princessCatalog';
import { NeocatArt } from './content/NeocatArt';
import { AvatarArt } from './shared/components/AvatarArt';
import { getTierLabel } from './shared/components/CardFrame';
import { TopBar } from './shared/components/TopBar';
import { GameButton } from './shared/components/GameButton';
import { GameTileArtwork } from './shared/components/GameTileArtwork';
import { WordScrambleEngine } from './engines/word-scramble/WordScrambleEngine';
import { CrosswordEngine } from './engines/crossword/CrosswordEngine';
import { MathEngine } from './engines/math/MathEngine';
import { DictionaryScreen } from './engines/dictionary/DictionaryScreen';
import { ColoringEngine } from './engines/coloring/ColoringEngine';
import { DressUpStudio } from './engines/dressup/DressUpStudio';
import { DollhouseScreen } from './engines/dollhouse/DollhouseScreen';
import { KittyPetScreen } from './engines/pet/KittyPetScreen';
import { CatBadgesScreen } from './meta/cat-badges/CatBadgesScreen';
import { PrincessShopScreen } from './meta/princess-shop/PrincessShopScreen';
import { ChildProfile } from './meta/child-profile/ChildProfile';
import { ParentPanel } from './meta/parent-panel/ParentPanel';
import { sfx } from './shared/utils/audio';
import { saveBackupToDevice } from './shared/utils/backup';

type Screen =
  | 'home'
  | 'scramble-levels'
  | 'play-scramble'
  | 'play-crossword'
  | 'play-math'
  | 'dictionary'
  | 'coloring'
  | 'dressup'
  | 'dollhouse'
  | 'pet'
  | 'princess-shop'
  | 'cat-badges'
  | 'child-profile'
  | 'parent';

function screenToModule(screen: Screen): TrackedModuleId | null {
  if (screen === 'play-scramble' || screen === 'scramble-levels') return 'word-scramble';
  if (screen === 'play-crossword') return 'crossword';
  if (screen === 'play-math') return 'math';
  if (screen === 'dictionary') return 'dictionary';
  if (screen === 'coloring') return 'coloring';
  if (screen === 'dressup') return 'dressup';
  if (screen === 'dollhouse') return 'dollhouse';
  if (screen === 'pet') return 'pet';
  if (screen === 'princess-shop') return 'princess-shop';
  if (screen === 'cat-badges') return 'cat-badges';
  if (screen === 'child-profile') return 'child-profile';
  if (screen === 'home') return 'home';
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [activePack, setActivePack] = useState<WordPack | null>(null);
  const [activeWordLevel, setActiveWordLevel] = useState<WordDifficulty>(1);
  const [runKey, setRunKey] = useState(0);
  const [badgeToast, setBadgeToast] = useState<BadgeUpgradeEvent | null>(null);
  const [justSavedBackup, setJustSavedBackup] = useState(false);
  const saveFeedbackTimerRef = useRef<number | null>(null);

  const [rewardSummary, setRewardSummary] = useState<{
    mode: 'scramble' | 'crossword' | 'math';
    result: EngineResult;
    badgeUpgrade: BadgeUpgradeEvent | null;
  } | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadProfile().then(setProfile);
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveFeedbackTimerRef.current) window.clearTimeout(saveFeedbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const bump = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener('pointerdown', bump, { passive: true });
    window.addEventListener('keydown', bump, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', bump);
      window.removeEventListener('keydown', bump);
    };
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      if (document.hidden) return;
      if (Date.now() - lastActivityRef.current > 60_000) return;
      const mod = screenToModule(screenRef.current);
      if (!mod) return;

      setProfile((prev) => {
        if (!prev) return prev;
        const next = recordActiveSeconds(prev, 5, prev.locale, mod);
        saveProfile(next);
        return next;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && screenRef.current === 'scramble-levels') {
        sfx.back();
        setScreen('home');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showBadgeBanner = (ev: BadgeUpgradeEvent) => {
    setBadgeToast(ev);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setBadgeToast(null), 4500);
  };

  const commitProfileWithBadges = (
    candidate: PlayerProfile,
    suppressToast = false
  ): { profile: PlayerProfile; firstUpgrade: BadgeUpgradeEvent | null } => {
    const evalRes = evaluateCatBadgeUpgrades(candidate);
    let next = candidate;

    if (evalRes.upgrades.length > 0) {
      next = {
        ...candidate,
        catBadgeTiers: evalRes.nextTiers,
        stars: candidate.stars + evalRes.totalStarsReward,
      };
      if (!suppressToast) {
        showBadgeBanner(evalRes.upgrades[0]);
      }
    }

    setProfile(next);
    saveProfile(next);
    return { profile: next, firstUpgrade: evalRes.upgrades[0] ?? null };
  };

  const updateProfile = (next: PlayerProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  const navigateTo = (nextScreen: Screen) => {
    setScreen(nextScreen);
    const mod = screenToModule(nextScreen);
    if (mod) {
      setProfile((prev) => {
        if (!prev) return prev;
        const next = recordModuleVisit(prev, mod);
        saveProfile(next);
        return next;
      });
    }
  };

  const handleResetProfile = () => {
    const fresh = createDefaultProfile();
    setProfile(fresh);
    saveProfile(fresh);
    setActivePack(null);
    setRewardSummary(null);
    setBadgeToast(null);
    setScreen('home');
  };

  const wordStatsRef = profile?.stats.wordStats;
  const currentLocale = profile?.locale ?? 'pl';
  const masteredForLocale = profile?.masteredWords?.[currentLocale] ?? [];
  const unlockAllOverride = profile?.unlockAllWordLevels ?? false;

  const trickyWordIds = useMemo(() => {
    if (!wordStatsRef) return [];
    return Object.values(wordStatsRef)
      .filter((w) => w.locale === currentLocale && (w.mistakes > 0 || w.skips > 0))
      .sort((a, b) => b.mistakes + b.skips * 2 - (a.mistakes + a.skips * 2))
      .slice(0, 6)
      .map((w) => w.wordId);
  }, [wordStatsRef, currentLocale]);

  const crosswordPool = useMemo(() => {
    return getUnlockedWordsPool(currentLocale, masteredForLocale, unlockAllOverride, 'all');
  }, [currentLocale, masteredForLocale, unlockAllOverride]);

  if (!profile) {
    return (
      <div className="h-full w-full bg-magic-radial flex items-center justify-center">
        <Sparkles className="w-10 h-10 text-candy-pink animate-pulse" />
      </div>
    );
  }

  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];
  const princessCount = Object.keys(profile.princessCardTiers ?? {}).length;
  const badgeCount = Object.keys(profile.catBadgeTiers ?? {}).length;
  const unlockedWordLevel = getUnlockedWordLevel(
    locale,
    profile.masteredWords?.[locale] ?? [],
    profile.unlockAllWordLevels
  );

  const launchScrambleLevel = (lvl: WordDifficulty, sourceProfile: PlayerProfile = profile) => {
    const pack = buildLevelWordPack(
      lvl,
      sourceProfile.locale,
      sourceProfile.masteredWords?.[sourceProfile.locale] ?? [],
      sourceProfile.stats.wordStats,
      5
    );
    setActiveWordLevel(lvl);
    setActivePack(pack);
    setRunKey((k) => k + 1);
    navigateTo('play-scramble');
  };

  const handlePackComplete = (result: EngineResult) => {
    if (!activePack) return;

    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordWordEvents(updated, result.wordEvents);
    if (result.hintsUsed === 0) {
      updated = { ...updated, perfectRoundsCompleted: (updated.perfectRoundsCompleted ?? 0) + 1 };
    }

    const committed = commitProfileWithBadges(updated);
    setRewardSummary({
      mode: 'scramble',
      result,
      badgeUpgrade: committed.firstUpgrade,
    });
  };

  const handleCrosswordComplete = (result: EngineResult) => {
    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordWordEvents(updated, result.wordEvents);
    updated = {
      ...updated,
      crosswordsCompleted: (updated.crosswordsCompleted ?? 0) + 1,
      perfectRoundsCompleted:
        (updated.perfectRoundsCompleted ?? 0) + (result.hintsUsed === 0 ? 1 : 0),
    };

    const committed = commitProfileWithBadges(updated);
    setRewardSummary({
      mode: 'crossword',
      result,
      badgeUpgrade: committed.firstUpgrade,
    });
  };

  const handleMathComplete = (result: EngineResult) => {
    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordMathEvents(updated, result.mathEvents);
    updated = {
      ...updated,
      mathRoundsCompleted: (updated.mathRoundsCompleted ?? 0) + 1,
      perfectRoundsCompleted:
        (updated.perfectRoundsCompleted ?? 0) + (result.hintsUsed === 0 ? 1 : 0),
    };

    const committed = commitProfileWithBadges(updated);
    setRewardSummary({
      mode: 'math',
      result,
      badgeUpgrade: committed.firstUpgrade,
    });
  };

  const handleBuyBooster = (seriesId: PrincessSeriesId): BoosterRollResult | null => {
    if (profile.stars < BOOSTER_COST) return null;
    const roll = rollBoosterCard(seriesId, profile.princessCardTiers ?? {});
    if (!roll) return null;

    const updated: PlayerProfile = {
      ...profile,
      stars: profile.stars - BOOSTER_COST,
      boostersOpened: (profile.boostersOpened ?? 0) + 1,
      princessCardTiers: {
        ...(profile.princessCardTiers ?? {}),
        [roll.card.id]: roll.newTier,
      },
    };

    commitProfileWithBadges(updated);
    return roll;
  };

  const handleFinishColoring = (pageId: string) => {
    const already = (profile.coloringCompletedIds ?? []).includes(pageId);
    let updated = applyRewards(profile, already ? 10 : 25, already ? 2 : 6);
    if (!already) {
      updated = {
        ...updated,
        coloringCompletedIds: [...(updated.coloringCompletedIds ?? []), pageId],
      };
    }
    commitProfileWithBadges(updated);
  };

  const handleEquipOutfit = (slot: string, itemId: string) => {
    updateProfile({
      ...profile,
      equippedOutfit: { ...(profile.equippedOutfit ?? {}), [slot]: itemId },
    });
  };

  const handleBuyOutfitItem = (itemId: string, cost: number, slot: string): boolean => {
    if (profile.stars < cost) return false;
    updateProfile({
      ...profile,
      stars: profile.stars - cost,
      unlockedShopItems: Array.from(new Set([...(profile.unlockedShopItems ?? []), itemId])),
      equippedOutfit: { ...(profile.equippedOutfit ?? {}), [slot]: itemId },
    });
    return true;
  };

  const handlePlaceDollhouse = (roomKey: string, itemId: string) => {
    updateProfile({
      ...profile,
      dollhouseRooms: { ...(profile.dollhouseRooms ?? {}), [roomKey]: itemId },
    });
  };

  const handleBuyDollhouseItem = (itemId: string, cost: number, roomKey: string): boolean => {
    if (profile.stars < cost) return false;
    updateProfile({
      ...profile,
      stars: profile.stars - cost,
      unlockedShopItems: Array.from(new Set([...(profile.unlockedShopItems ?? []), itemId])),
      dollhouseRooms: { ...(profile.dollhouseRooms ?? {}), [roomKey]: itemId },
    });
    return true;
  };

  const handleChildQuickSave = async () => {
    await saveBackupToDevice(profile);
    sfx.success();
    setJustSavedBackup(true);
    if (saveFeedbackTimerRef.current) window.clearTimeout(saveFeedbackTimerRef.current);
    saveFeedbackTimerRef.current = window.setTimeout(() => {
      setJustSavedBackup(false);
    }, 2200);
  };

  const handleUpdatePet = (nextPet: PetState, claimBonus: boolean) => {
    let updated: PlayerProfile = {
      ...profile,
      pet: nextPet,
      petRewardClaimedAt: claimBonus ? Date.now() : profile.petRewardClaimedAt,
    };
    if (claimBonus) {
      updated = applyRewards(updated, 15, 4);
      commitProfileWithBadges(updated);
    } else {
      updateProfile(updated);
    }
  };

  const creativeModules: {
    id: Screen;
    label: string;
    icon: typeof Palette;
    border: string;
    iconColor: string;
  }[] = [
    { id: 'coloring', label: t.soonColoring, icon: Palette, border: 'border-candy-pink/55', iconColor: 'text-candy-pink' },
    { id: 'dressup', label: t.soonDressup, icon: Crown, border: 'border-candy-gold/55', iconColor: 'text-candy-gold' },
    { id: 'dollhouse', label: t.soonDollhouse, icon: Home, border: 'border-candy-mint/55', iconColor: 'text-candy-mint' },
    { id: 'pet', label: t.soonPet, icon: Cat, border: 'border-candy-purple/60', iconColor: 'text-purple-300' },
  ];

  return (
    <div className="app-shell h-full w-full bg-magic-radial flex flex-col overflow-hidden relative">
      {/* Scaling Cat Badge Upgrade Toast */}
      <AnimatePresence>
        {badgeToast && (
          <motion.div
            initial={{ y: -90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -90, opacity: 0 }}
            onClick={() => {
              setBadgeToast(null);
              navigateTo('cat-badges');
            }}
            className="no-print fixed top-3 left-1/2 -translate-x-1/2 z-50 w-[92%] max-w-sm bg-gradient-to-r from-amber-400 via-yellow-300 to-amber-400 text-plum-950 rounded-3xl p-2.5 shadow-2xl border-2 border-white flex items-center gap-3 cursor-pointer"
          >
            <NeocatArt
              visual={badgeToast.badge.visual}
              imageUrl={badgeToast.badge.imageUrl}
              isGoldRing={badgeToast.newTier >= 3}
              className="w-12 h-12 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5" />
                {t.badgeUpgradeToast} +{badgeToast.starsReward} ⭐
              </div>
              <div className="font-bold text-sm truncate">
                {badgeToast.badge.name[locale]} • {getTierLabel(badgeToast.newTier, locale)}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {screen !== 'parent' && (
        <TopBar
          profile={profile}
          onChangeLocale={(loc) => updateProfile({ ...profile, locale: loc })}
          onOpenChildProfile={() => navigateTo('child-profile')}
          onOpenShop={() => navigateTo('princess-shop')}
          onOpenParent={() => navigateTo('parent')}
        />
      )}

      <main className="flex-1 overflow-hidden relative">
        {/* MENU 2.0: 4 Learning Tiles + 4 Playable Creative Tiles */}
        {screen === 'home' && (
          <div className="h-full w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 md:px-6 pb-4 md:pb-6 pt-1 flex flex-col justify-between overflow-y-auto no-scrollbar">
            {/* Compact Hero: Title + Princesses Shop + Cat Badges + Avatar */}
            <div className="relative bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border-2 border-candy-pink/45 rounded-[2rem] px-4 py-3 flex items-center justify-between gap-3 shadow-xl shrink-0">
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-white leading-tight">
                  {t.appTitle}
                </h1>
                <div className="flex flex-wrap items-center gap-2 mt-2">
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      navigateTo('princess-shop');
                    }}
                    className="px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <Crown className="w-4 h-4" />
                    {t.btnPrincesses} ({princessCount}/{PRINCESS_CARDS.length})
                  </GameButton>

                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      navigateTo('cat-badges');
                    }}
                    className="px-3.5 py-2 text-xs sm:text-sm"
                  >
                    <Trophy className="w-4 h-4" />
                    {t.btnCatBadges} ({badgeCount}/{CAT_BADGES.length})
                  </GameButton>

                  <GameButton
                    variant={justSavedBackup ? 'mint' : 'dark'}
                    onClick={handleChildQuickSave}
                    className="px-3 py-2 text-xs sm:text-sm"
                  >
                    {justSavedBackup ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        {t.btnSavedDone}
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4 text-candy-mint" />
                        {t.btnSaveGame}
                      </>
                    )}
                  </GameButton>
                </div>
              </div>

              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('child-profile');
                }}
                aria-label={t.myProfile}
                className="shrink-0"
              >
                <AvatarArt avatarId={profile.activeAvatarId} className="w-16 h-16 sm:w-20 sm:h-20" />
              </motion.button>
            </div>

            {/* 4 Big Visual Learning Tiles (2x2 mobile, 4-in-a-row PC) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 my-2.5 md:my-4 flex-1 max-h-[360px] md:max-h-[260px]">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('scramble-levels');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/60 rounded-[2rem] p-3 flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="words" className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileWords}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-crossword');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-gold/60 rounded-[2rem] p-3 flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="crossword" className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileCrossword}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-math');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-mint/55 rounded-[2rem] p-3 flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="math" className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileMath}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('dictionary');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-purple/60 rounded-[2rem] p-3 flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="dictionary" className="w-20 h-20 sm:w-24 sm:h-24 lg:w-28 lg:h-28" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileDictionary}</span>
              </motion.button>
            </div>

            {/* 4 Playable Creative & Fun Modules! */}
            <div className="shrink-0">
              <div className="text-[11px] font-bold uppercase tracking-wider text-purple-300/80 mb-1.5 px-1">
                ✨ {t.creativeSectionTitle}
              </div>
              <div className="grid grid-cols-4 gap-2 md:gap-4">
                {creativeModules.map((mod) => {
                  const Icon = mod.icon;
                  return (
                    <motion.button
                      key={mod.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => {
                        sfx.pop();
                        navigateTo(mod.id);
                      }}
                      className={`bg-gradient-to-b from-plum-800 to-plum-900 border-2 ${mod.border} rounded-2xl md:rounded-3xl py-2.5 md:py-4 px-1 flex flex-col items-center justify-center text-center shadow-lg hover:brightness-110 transition-all`}
                    >
                      <Icon className={`w-6 h-6 md:w-8 md:h-8 ${mod.iconColor} mb-1`} />
                      <span className="text-[11px] md:text-sm font-bold text-white truncate w-full px-1">
                        {mod.label}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* 3 SEQUENTIAL WORD SCRAMBLE LEVELS */}
        {screen === 'scramble-levels' && (
          <div className="h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-4 pt-1 flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-4 shrink-0">
              <GameButton
                variant="dark"
                onClick={() => {
                  sfx.back();
                  navigateTo('home');
                }}
                className="px-3 py-2"
              >
                <ArrowLeft className="w-5 h-5" />
              </GameButton>
              <h1 className="text-xl md:text-2xl font-bold text-white">{t.levelsTitle}</h1>
              <div className="w-11" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5 md:gap-5 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
              {([1, 2, 3] as WordDifficulty[]).map((lvl) => {
                const prog = getLevelProgress(locale, lvl, profile.masteredWords?.[locale] ?? []);
                const isUnlocked = lvl <= unlockedWordLevel;
                const accent =
                  lvl === 1
                    ? 'border-candy-pink/60'
                    : lvl === 2
                    ? 'border-candy-purple/65'
                    : 'border-candy-gold/65';
                const emoji = lvl === 1 ? '🐱' : lvl === 2 ? '👑' : '🌟';

                return (
                  <motion.button
                    key={lvl}
                    type="button"
                    whileTap={isUnlocked ? { scale: 0.96 } : undefined}
                    disabled={!isUnlocked}
                    onClick={() => {
                      sfx.pop();
                      launchScrambleLevel(lvl);
                    }}
                    className={`relative rounded-[2rem] p-5 flex flex-col items-center justify-between text-center border-2 shadow-xl transition-all ${
                      isUnlocked
                        ? `bg-gradient-to-b from-plum-800 to-plum-900 ${accent}`
                        : 'bg-plum-950/70 border-white/10 opacity-60 cursor-not-allowed'
                    }`}
                  >
                    <div className="w-16 h-16 rounded-2xl bg-plum-950/80 border border-white/10 flex items-center justify-center text-4xl mb-2">
                      {isUnlocked ? emoji : <Lock className="w-8 h-8 text-purple-400" />}
                    </div>

                    <div className="text-xl font-extrabold text-white">
                      {t.levelCardTitle} {lvl}
                    </div>

                    {prog.isComplete ? (
                      <div className="inline-flex items-center gap-1 text-xs font-bold text-candy-mint mt-1">
                        <CheckCircle2 className="w-4 h-4" />
                        {t.levelCompletedBadge}
                      </div>
                    ) : !isUnlocked ? (
                      <div className="text-xs font-semibold text-purple-300 mt-1">
                        {t.levelLockedHint}
                      </div>
                    ) : (
                      <div className="text-xs font-semibold text-purple-200 mt-1">
                        {prog.mastered} / {prog.total} {t.levelMasteredWords}
                      </div>
                    )}

                    {/* Progress bar */}
                    <div className="w-full h-2.5 bg-plum-950 rounded-full overflow-hidden mt-3 mb-4">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          prog.isComplete
                            ? 'bg-candy-mint'
                            : lvl === 1
                            ? 'bg-candy-pink'
                            : lvl === 2
                            ? 'bg-candy-purple'
                            : 'bg-candy-gold'
                        }`}
                        style={{ width: `${prog.pct}%` }}
                      />
                    </div>

                    <div
                      className={`w-full py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center gap-1.5 ${
                        isUnlocked
                          ? 'bg-candy-pink text-white shadow'
                          : 'bg-plum-900 text-purple-400'
                      }`}
                    >
                      {isUnlocked ? (
                        <>
                          <Play className="w-4 h-4 fill-current" />
                          {t.play}
                        </>
                      ) : (
                        <Lock className="w-4 h-4" />
                      )}
                    </div>
                  </motion.button>
                );
              })}
            </div>
          </div>
        )}

        {screen === 'play-scramble' && activePack && (
          <WordScrambleEngine
            key={`${activePack.id}-${runKey}`}
            pack={activePack}
            locale={locale}
            ignoreDiacritics={profile.ignoreDiacritics}
            onComplete={handlePackComplete}
            onExit={() => {
              sfx.back();
              setActivePack(null);
              navigateTo('scramble-levels');
            }}
          />
        )}

        {screen === 'play-crossword' && (
          <CrosswordEngine
            key={runKey}
            pool={crosswordPool}
            locale={locale}
            ignoreDiacritics={profile.ignoreDiacritics}
            keyboardMode={profile.crosswordKeyboard}
            priorityWordIds={trickyWordIds}
            categoryTitle={t.crosswordMixAll}
            onComplete={handleCrosswordComplete}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'play-math' && (
          <MathEngine
            key={runKey}
            locale={locale}
            mathLevel={profile.mathLevel}
            onComplete={handleMathComplete}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'dictionary' && (
          <DictionaryScreen
            locale={locale}
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'coloring' && (
          <ColoringEngine
            locale={locale}
            completedIds={profile.coloringCompletedIds ?? []}
            onFinishPage={handleFinishColoring}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'dressup' && (
          <DressUpStudio
            profile={profile}
            onEquip={handleEquipOutfit}
            onBuyItem={handleBuyOutfitItem}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'dollhouse' && (
          <DollhouseScreen
            profile={profile}
            onPlaceItem={handlePlaceDollhouse}
            onBuyItem={handleBuyDollhouseItem}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'pet' && (
          <KittyPetScreen
            profile={profile}
            onUpdatePet={handleUpdatePet}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'princess-shop' && (
          <PrincessShopScreen
            profile={profile}
            onBuyBooster={handleBuyBooster}
            onSelectAvatar={(cardId) =>
              updateProfile({ ...profile, activeAvatarId: cardId })
            }
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'cat-badges' && (
          <CatBadgesScreen
            profile={profile}
            onSelectAvatar={(badgeId) =>
              updateProfile({ ...profile, activeAvatarId: badgeId })
            }
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'child-profile' && (
          <ChildProfile
            profile={profile}
            onOpenShop={() => navigateTo('princess-shop')}
            onOpenBadges={() => navigateTo('cat-badges')}
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'parent' && (
          <ParentPanel
            profile={profile}
            onUpdateProfile={updateProfile}
            onReset={handleResetProfile}
            onClose={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}
      </main>

      {/* Reward Modal */}
      <AnimatePresence>
        {rewardSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="no-print fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.75, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              className="w-full max-w-xs bg-gradient-to-b from-plum-800 to-plum-950 border-4 border-candy-pink rounded-[2rem] p-6 text-center shadow-2xl"
            >
              <div className="text-4xl mb-1">🎉👑✨</div>
              <h2 className="text-2xl font-bold text-white">{t.packDoneTitle}</h2>
              <p className="text-sm text-pink-200 mt-1">{t.packDoneSub}</p>

              <div className="flex items-center justify-center gap-3 my-4">
                <div className="bg-plum-950 border border-candy-purple/40 rounded-2xl px-4 py-2 font-bold text-purple-200">
                  +{rewardSummary.result.xpEarned} XP
                </div>
                <div className="bg-plum-950 border border-candy-gold/40 rounded-2xl px-4 py-2 font-bold text-candy-gold flex items-center gap-1">
                  +{rewardSummary.result.starsEarned}{' '}
                  <Star className="w-4 h-4 fill-candy-gold" />
                </div>
              </div>

              {rewardSummary.badgeUpgrade && (
                <div className="bg-plum-950/90 border-2 border-candy-gold/60 rounded-2xl p-3 mb-4 flex flex-col items-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-candy-gold mb-1">
                    🏆 {t.badgeUpgradeToast} (+{rewardSummary.badgeUpgrade.starsReward} ⭐)
                  </span>
                  <NeocatArt
                    visual={rewardSummary.badgeUpgrade.badge.visual}
                    isGoldRing={rewardSummary.badgeUpgrade.newTier >= 3}
                    className="w-20 h-20"
                  />
                  <span className="font-bold text-white text-sm mt-1">
                    {rewardSummary.badgeUpgrade.badge.name[locale]} •{' '}
                    {getTierLabel(rewardSummary.badgeUpgrade.newTier, locale)}
                  </span>
                </div>
              )}

              <div className="space-y-2">
                {profile.stars >= BOOSTER_COST && (
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setActivePack(null);
                      navigateTo('princess-shop');
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    {t.goBuyBooster}
                  </GameButton>
                )}

                {rewardSummary.mode === 'scramble' && (
                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      launchScrambleLevel(activeWordLevel, profile);
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    {t.playAgainWords}
                  </GameButton>
                )}

                {rewardSummary.mode === 'crossword' && (
                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    {t.playAgainCrossword}
                  </GameButton>
                )}

                {rewardSummary.mode === 'math' && (
                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    {t.playAgainMath}
                  </GameButton>
                )}

                <GameButton
                  variant="pink"
                  onClick={() => {
                    sfx.pop();
                    setRewardSummary(null);
                    setActivePack(null);
                    navigateTo(
                      rewardSummary.mode === 'scramble' ? 'scramble-levels' : 'home'
                    );
                  }}
                  className="w-full py-2.5 text-base"
                >
                  {t.backHome}
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
