import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Sparkles,
  Star,
  Lock,
  Palette,
  Shirt,
  Cat,
  CheckCircle2,
  Gift,
  Play,
  Save,
  Check,
} from 'lucide-react';
import {
  CatBoosterRollResult,
  DressItemDef,
  FashionBoosterRollResult,
  EngineResult,
  EquippedOutfit,
  FashionSeriesId,
  ItemFinish,
  Locale,
  PlayerProfile,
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
import { CAT_CARDS, rollCatBooster } from './content/catAlbum';
import { getClaimableAchievementKeys } from './content/achievements';
import {
  FASHION_BOOSTER_COST,
  rollFashionBooster,
  rollUpgradedFashionBooster,
} from './content/fashionCatalog';
import { AvatarArt } from './shared/components/AvatarArt';
import { TopBar } from './shared/components/TopBar';
import { GameButton } from './shared/components/GameButton';
import { GameTileArtwork } from './shared/components/GameTileArtwork';
import { WordScrambleEngine } from './engines/word-scramble/WordScrambleEngine';
import { ReadingModeEngine } from './engines/word-scramble/ReadingModeEngine';
import { CrosswordEngine } from './engines/crossword/CrosswordEngine';
import { MathEngine } from './engines/math/MathEngine';
import { MemoEngine } from './engines/memo/MemoEngine';
import { DictionaryScreen } from './engines/dictionary/DictionaryScreen';
import { ColoringEngine } from './engines/coloring/ColoringEngine';
import { DressUpStudio } from './engines/dressup/DressUpStudio';
import { CatAlbumScreen } from './meta/cat-album/CatAlbumScreen';
import { FashionShopScreen } from './meta/fashion-shop/FashionShopScreen';
import { ChildProfile } from './meta/child-profile/ChildProfile';
import { GalleryScreen } from './meta/gallery/GalleryScreen';
import { ParentPanel } from './meta/parent-panel/ParentPanel';
import { sfx } from './shared/utils/audio';
import { saveBackupToDevice } from './shared/utils/backup';

type Screen =
  | 'home'
  | 'word-modes'
  | 'scramble-levels'
  | 'play-scramble'
  | 'play-reading'
  | 'play-crossword'
  | 'play-math'
  | 'play-memo'
  | 'dictionary'
  | 'coloring'
  | 'dressup'
  | 'cat-album'
  | 'fashion-shop'
  | 'child-profile'
  | 'gallery'
  | 'parent';

function screenToModule(screen: Screen): TrackedModuleId | null {
  if (screen === 'play-scramble' || screen === 'scramble-levels' || screen === 'word-modes') return 'word-scramble';
  if (screen === 'play-reading') return 'word-scramble';
  if (screen === 'play-crossword') return 'crossword';
  if (screen === 'play-math') return 'math';
  if (screen === 'dictionary') return 'dictionary';
  if (screen === 'coloring') return 'coloring';
  if (screen === 'dressup') return 'dressup';
  if (screen === 'cat-album') return 'cat-album';
  if (screen === 'fashion-shop') return 'fashion-shop';
  if (screen === 'child-profile') return 'child-profile';
  if (screen === 'gallery') return 'gallery';
  if (screen === 'home') return 'home';
  return null;
}

type RewardMode = 'scramble' | 'reading' | 'crossword' | 'math' | 'memo';

function isPerfectResult(result: EngineResult): boolean {
  if (result.isPerfect !== undefined) return result.isPerfect;
  return (
    result.hintsUsed === 0 &&
    result.wordEvents.every((event) => event.mistakes === 0 && !event.skipped) &&
    (result.mathEvents ?? []).every((event) => event.mistakes === 0 && !event.skipped)
  );
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [activePack, setActivePack] = useState<WordPack | null>(null);
  const [activeWordLevel, setActiveWordLevel] = useState<WordDifficulty>(1);
  const [runKey, setRunKey] = useState(0);
  const [justSavedBackup, setJustSavedBackup] = useState(false);
  const [rewardCatUnbox, setRewardCatUnbox] = useState<CatBoosterRollResult | null>(null);

  const [rewardSummary, setRewardSummary] = useState<{
    mode: RewardMode;
    result: EngineResult;
  } | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;
  const saveFeedbackTimerRef = useRef<number | null>(null);

  useEffect(() => {
    loadProfile().then(setProfile);
    return () => {
      if (saveFeedbackTimerRef.current) window.clearTimeout(saveFeedbackTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!profile) return;
    const claimable = getClaimableAchievementKeys(profile);
    if (claimable.length === 0) return;

    setProfile((prev) => {
      if (!prev) return prev;
      const newClaims = getClaimableAchievementKeys(prev);
      if (newClaims.length === 0) return prev;
      const next: PlayerProfile = {
        ...prev,
        stars: prev.stars + newClaims.length * 5,
        claimedAchievements: [...(prev.claimedAchievements ?? []), ...newClaims],
      };
      saveProfile(next);
      return next;
    });
  }, [profile]);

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
    setRewardCatUnbox(null);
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
  const catsOwned = Object.keys(profile.catCardTiers ?? {}).length;
  const catBoosters = profile.catBoosters ?? 0;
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

  // Every completed task awards +1 Cat Booster.
  const handleGameComplete = (mode: RewardMode, result: EngineResult) => {
    if (mode === 'scramble' && !activePack) return;

    let updated = applyRewards(
      profile,
      result.xpEarned,
      Math.max(5, Math.round(result.starsEarned / 5) * 5)
    );
    updated = mode === 'math'
      ? recordMathEvents(updated, result.mathEvents)
      : recordWordEvents(updated, result.wordEvents);
    updated = {
      ...updated,
      catBoosters: (updated.catBoosters ?? 0) + 1,
      perfectRoundsCompleted:
        (updated.perfectRoundsCompleted ?? 0) + (isPerfectResult(result) ? 1 : 0),
      ...(mode === 'crossword' && {
        crosswordsCompleted: (updated.crosswordsCompleted ?? 0) + 1,
      }),
      ...(mode === 'math' && {
        mathRoundsCompleted: (updated.mathRoundsCompleted ?? 0) + 1,
      }),
    };
    updateProfile(updated);
    setRewardSummary({ mode, result });
  };

  const handlePackComplete = (result: EngineResult) => handleGameComplete('scramble', result);
  const handleCrosswordComplete = (result: EngineResult) => handleGameComplete('crossword', result);
  const handleMathComplete = (result: EngineResult) => handleGameComplete('math', result);

  const handleOpenCatBooster = (): CatBoosterRollResult | null => {
    if ((profile.catBoosters ?? 0) <= 0) return null;
    const roll = rollCatBooster(profile.catCardTiers ?? {});
    if (!roll) return null;

    updateProfile({
      ...profile,
      catBoosters: Math.max(0, (profile.catBoosters ?? 0) - 1),
      boostersOpened: (profile.boostersOpened ?? 0) + 1,
      catCardTiers: {
        ...(profile.catCardTiers ?? {}),
        [roll.card.id]: roll.newTier,
      },
    });
    return roll;
  };

  const handleBuyFashionBooster = (seriesId: FashionSeriesId): DressItemDef | null => {
    if (profile.stars < FASHION_BOOSTER_COST) return null;
    const item = rollFashionBooster(seriesId, profile.unlockedFashionIds ?? []);
    if (!item) return null;

    updateProfile({
      ...profile,
      stars: profile.stars - FASHION_BOOSTER_COST,
      boostersOpened: (profile.boostersOpened ?? 0) + 1,
      unlockedFashionIds: Array.from(new Set([...(profile.unlockedFashionIds ?? []), item.id])),
    });
    return item;
  };

  const handleBuyAnyFashionBooster = (): FashionBoosterRollResult | null => {
    if (profile.stars < FASHION_BOOSTER_COST) return null;
    const roll = rollUpgradedFashionBooster(
      profile.unlockedFashionIds ?? [],
      profile.unlockedItemFinishes ?? {}
    );
    if (!roll) return null;

    setProfile((prev) => {
      if (!prev || prev.stars < FASHION_BOOSTER_COST) return prev;
      const prevFinishes = prev.unlockedItemFinishes?.[roll.item.id] ?? [];
      const nextUnlockedFinishes: Record<string, ItemFinish[]> = {
        ...(prev.unlockedItemFinishes ?? {}),
        [roll.item.id]: Array.from(new Set([...prevFinishes, roll.finish])),
      };
      const next: PlayerProfile = {
        ...prev,
        stars: prev.stars - FASHION_BOOSTER_COST,
        boostersOpened: (prev.boostersOpened ?? 0) + 1,
        unlockedFashionIds: Array.from(new Set([...(prev.unlockedFashionIds ?? []), roll.item.id])),
        unlockedItemFinishes: nextUnlockedFinishes,
        itemFinishes: {
          ...(prev.itemFinishes ?? {}),
          [roll.item.id]: roll.finish,
        },
      };
      saveProfile(next);
      return next;
    });
    return roll;
  };

  const handleChangeItemFinish = (itemId: string, finish: ItemFinish) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        itemFinishes: { ...(prev.itemFinishes ?? {}), [itemId]: finish },
      };
      saveProfile(next);
      return next;
    });
  };

  const handleClaimAchievement = (key: string, rewardStars: number) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const claimed = new Set(prev.claimedAchievements ?? []);
      if (claimed.has(key)) return prev;
      claimed.add(key);
      const roundedStars = Math.round(rewardStars / 5) * 5;
      const next: PlayerProfile = {
        ...prev,
        stars: prev.stars + roundedStars,
        claimedAchievements: Array.from(claimed),
      };
      saveProfile(next);
      return next;
    });
  };

  const handleFinishColoring = (pageId: string, fills: Record<string, string>) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const already = (prev.coloringCompletedIds ?? []).includes(pageId);
      let updated = applyRewards(prev, already ? 10 : 25, already ? 5 : 10);
      const newEntry = {
        id: `col-${Date.now()}`,
        createdAt: Date.now(),
        pageId,
        fills: { ...fills },
      };
      updated = {
        ...updated,
        coloringCompletedIds: already
          ? updated.coloringCompletedIds ?? []
          : [...(updated.coloringCompletedIds ?? []), pageId],
        savedColorings: [newEntry, ...(updated.savedColorings ?? [])].slice(0, 40),
      };
      saveProfile(updated);
      return updated;
    });
  };

  const handleSaveOutfitToGallery = (outfitToSave: EquippedOutfit, title: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const newEntry = {
        id: `out-${Date.now()}`,
        createdAt: Date.now(),
        title,
        outfit: { ...outfitToSave },
      };
      const next: PlayerProfile = {
        ...prev,
        savedOutfits: [newEntry, ...(prev.savedOutfits ?? [])].slice(0, 40),
      };
      saveProfile(next);
      return next;
    });
  };

  const handleDeleteSavedOutfit = (id: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        savedOutfits: (prev.savedOutfits ?? []).filter((o) => o.id !== id),
      };
      saveProfile(next);
      return next;
    });
  };

  const handleDeleteSavedColoring = (id: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        savedColorings: (prev.savedColorings ?? []).filter((c) => c.id !== id),
      };
      saveProfile(next);
      return next;
    });
  };

  const handleChangeOutfit = (nextOutfit: EquippedOutfit) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = { ...prev, equippedOutfit: nextOutfit };
      saveProfile(next);
      return next;
    });
  };

  const handleDressSpecificCat = (catId: string) => {
    setProfile((prev) => {
      if (!prev) return prev;
      const next: PlayerProfile = {
        ...prev,
        equippedOutfit: { ...prev.equippedOutfit, catId },
      };
      saveProfile(next);
      return next;
    });
    navigateTo('dressup');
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

  const handleUnlockSingleItem = (itemId: string, cost: number) => {
    setProfile((prev) => {
      if (!prev || prev.stars < cost) return prev;
      const next: PlayerProfile = {
        ...prev,
        stars: prev.stars - cost,
        unlockedFashionIds: Array.from(new Set([...(prev.unlockedFashionIds ?? []), itemId])),
      };
      saveProfile(next);
      return next;
    });
  };

  const creativeModules: {
    id: Screen;
    label: string;
    icon: typeof Palette;
    border: string;
    iconColor: string;
  }[] = [
    { id: 'coloring', label: t.soonColoring, icon: Palette, border: 'border-candy-pink/55', iconColor: 'text-candy-pink' },
    { id: 'dressup', label: t.soonDressup, icon: Shirt, border: 'border-candy-gold/55', iconColor: 'text-candy-gold' },
  ];

  return (
    <div className="app-shell h-full w-full bg-magic-radial flex flex-col overflow-hidden relative">
      {screen !== 'parent' && (
        <TopBar
          profile={profile}
          onChangeLocale={(loc) => updateProfile({ ...profile, locale: loc })}
          onOpenChildProfile={() => navigateTo('child-profile')}
          onOpenShop={() => navigateTo('fashion-shop')}
          onOpenParent={() => navigateTo('parent')}
        />
      )}

      <main className="flex-1 overflow-hidden relative">
        {/* HOME MENU: 4 Learning Tiles + 3 Creative Tiles */}
        {screen === 'home' && (
          <div className="h-full w-full max-w-md md:max-w-6xl mx-auto px-4 md:px-6 pb-4 pt-1 flex flex-col justify-start gap-3 overflow-y-auto no-scrollbar">
            {/* Slim Collection Bar */}
            <div className="flex items-center justify-between gap-2 bg-plum-900/90 border border-candy-pink/35 rounded-2xl px-3 py-2 shadow-md shrink-0">
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  navigateTo('cat-album');
                }}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-plum-800/90 hover:bg-plum-700 text-white text-xs md:text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <span>🐱</span>
                <span>{catsOwned}/{CAT_CARDS.length}</span>
                {catBoosters > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-candy-gold text-plum-950 text-[10px]">🎁 {catBoosters}</span>
                )}
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  navigateTo('dressup');
                }}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-plum-800/90 hover:bg-plum-700 text-white text-xs md:text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <span>👗</span>
                <span>{(profile.unlockedFashionIds ?? []).length}</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  sfx.pop();
                  navigateTo('child-profile');
                }}
                className="flex-1 py-1.5 px-2.5 rounded-xl bg-plum-800/90 hover:bg-plum-700 text-candy-gold text-xs md:text-sm font-extrabold flex items-center justify-center gap-1.5"
              >
                <span>🏆</span>
                <span>{(profile.claimedAchievements ?? []).length}</span>
              </button>
            </div>

            {/* Uniform 8-Tile Grid (2 cols mobile, 4 cols desktop) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 my-1.5 pb-2">
              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('word-modes');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="words" className="w-20 h-20 sm:w-24 sm:h-24" />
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
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-gold/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="crossword" className="w-20 h-20 sm:w-24 sm:h-24" />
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
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-mint/55 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="math" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileMath}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-memo');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-purple/65 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="memo" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileMemo}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('dictionary');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-purple/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="dictionary" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">{t.tileDictionary}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('coloring');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="coloring" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">{t.soonColoring}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('dressup');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-gold/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="dressup" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">{t.soonDressup}</span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('gallery');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-sky-400/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="gallery" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">
                  {profile.locale === 'pl' ? 'Galeria' : profile.locale === 'nl' ? 'Galerij' : 'Gallery'}
                </span>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  sfx.pop();
                  navigateTo('parent');
                }}
                className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-purple-400/60 rounded-[2rem] p-3.5 min-h-[138px] md:min-h-[168px] flex flex-col items-center justify-center gap-1.5 shadow-xl"
              >
                <GameTileArtwork game="settings" className="w-20 h-20 sm:w-24 sm:h-24" />
                <span className="text-base md:text-lg font-bold text-white">
                  {profile.locale === 'pl' ? 'Ustawienia' : profile.locale === 'nl' ? 'Instellingen' : 'Settings'}
                </span>
              </motion.button>
            </div>
          </div>
        )}

        {screen === 'word-modes' && (
          <div className="h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-5 pt-2 flex flex-col">
            <div className="flex items-center justify-between mb-5">
              <GameButton variant="dark" onClick={() => { sfx.back(); navigateTo('home'); }} className="px-3 py-2">
                <ArrowLeft className="w-5 h-5" />
              </GameButton>
              <h2 className="text-xl md:text-2xl font-extrabold text-white">
                {locale === 'pl' ? 'Jak chcesz ćwiczyć?' : locale === 'nl' ? 'Hoe wil je oefenen?' : 'How would you like to practice?'}
              </h2>
              <span className="text-2xl">🐱</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 flex-1 content-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => { sfx.pop(); navigateTo('scramble-levels'); }}
                className="min-h-48 rounded-[2rem] border-2 border-candy-pink/70 bg-gradient-to-br from-plum-800 to-plum-950 p-6 text-white shadow-xl flex flex-col items-center justify-center gap-3"
              >
                <span className="text-6xl">✍️</span>
                <span className="text-2xl font-extrabold">{locale === 'pl' ? 'Pisanie' : locale === 'nl' ? 'Schrijven' : 'Writing'}</span>
                <span className="text-sm text-purple-100">{locale === 'pl' ? 'Ułóż słowo z literek' : locale === 'nl' ? 'Maak het woord met letters' : 'Build a word with letters'}</span>
              </motion.button>
              <motion.button
                type="button"
                whileTap={{ scale: 0.97 }}
                onClick={() => { sfx.pop(); setRunKey((k) => k + 1); navigateTo('play-reading'); }}
                className="min-h-48 rounded-[2rem] border-2 border-candy-mint/70 bg-gradient-to-br from-plum-800 to-plum-950 p-6 text-white shadow-xl flex flex-col items-center justify-center gap-3"
              >
                <span className="text-6xl">📖</span>
                <span className="text-2xl font-extrabold">{locale === 'pl' ? 'Czytanie' : locale === 'nl' ? 'Lezen' : 'Reading'}</span>
                <span className="text-sm text-purple-100">{locale === 'pl' ? 'Przeczytaj słowo i wybierz obrazek' : locale === 'nl' ? 'Lees het woord en kies het plaatje' : 'Read the word and pick the picture'}</span>
              </motion.button>
            </div>
          </div>
        )}

        {/* 3 SEQUENTIAL WORD SCRAMBLE LEVELS (Symbol-first) */}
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
              <div className="text-2xl">🔤</div>
              <div className="w-20" />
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

                    <div className="text-3xl font-extrabold text-white">{lvl}</div>

                    <div className="text-sm font-bold text-purple-200 mt-1 flex items-center gap-1">
                      {prog.isComplete && <CheckCircle2 className="w-4 h-4 text-candy-mint" />}
                      <span>
                        {prog.mastered} / {prog.total}
                      </span>
                    </div>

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
                      className={`w-full py-2.5 rounded-2xl font-bold text-sm flex items-center justify-center ${
                        isUnlocked
                          ? 'bg-candy-pink text-white shadow'
                          : 'bg-plum-900 text-purple-400'
                      }`}
                    >
                      {isUnlocked ? (
                        <Play className="w-5 h-5 fill-current" />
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

        {screen === 'play-reading' && (
          <ReadingModeEngine
            key={runKey}
            locale={locale}
            masteredIds={profile.masteredWords?.[locale] ?? []}
            unlockAllOverride={profile.unlockAllWordLevels}
            onComplete={(result) => handleGameComplete('reading', result)}
            onExit={() => {
              sfx.back();
              navigateTo('word-modes');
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

        {screen === 'play-memo' && (
          <MemoEngine
            key={runKey}
            locale={locale}
            onComplete={(result) => handleGameComplete('memo', result)}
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

        {(screen === 'dressup' || screen === 'fashion-shop') && (
          <DressUpStudio
            profile={profile}
            initialMode={screen === 'fashion-shop' ? 'shop' : 'wardrobe'}
            onChangeOutfit={handleChangeOutfit}
            onSetCustomAvatar={() =>
              updateProfile({ ...profile, activeAvatarId: 'custom-kitty' })
            }
            onUnlockSingleItem={handleUnlockSingleItem}
            onBuyAnyFashionBooster={handleBuyAnyFashionBooster}
            onSaveOutfitToGallery={handleSaveOutfitToGallery}
            onChangeItemFinish={handleChangeItemFinish}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}



                {screen === 'gallery' && (
          <GalleryScreen
            profile={profile}
            onWearOutfit={(savedOutfit) => {
              handleChangeOutfit(savedOutfit);
              navigateTo('dressup');
            }}
            onDeleteOutfit={handleDeleteSavedOutfit}
            onDeleteColoring={handleDeleteSavedColoring}
            onGoDressUp={() => navigateTo('dressup')}
            onGoColoring={() => navigateTo('coloring')}
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'cat-album' && (
          <CatAlbumScreen
            profile={profile}
            rewardUnboxResult={rewardCatUnbox}
            onRewardUnboxHandled={() => setRewardCatUnbox(null)}
            onOpenCatBooster={handleOpenCatBooster}
            onDressCat={handleDressSpecificCat}
            onSelectAvatar={(catId) =>
              updateProfile({ ...profile, activeAvatarId: catId })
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
            onUpdateName={(name) => updateProfile({ ...profile, childName: name })}
            onClaimAchievement={handleClaimAchievement}
            onOpenCatAlbum={() => navigateTo('cat-album')}
            onOpenFashionShop={() => navigateTo('fashion-shop')}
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

      {/* Reward Modal (Awards +XP, +Stars, AND +1 Cat Booster!) */}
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
              <div className="text-4xl mb-2">🎉🐱✨</div>

              <div className="flex flex-wrap items-center justify-center gap-2 my-4">
                <div className="bg-plum-950 border border-candy-purple/40 rounded-2xl px-3 py-2 font-bold text-purple-200 text-sm">
                  +{rewardSummary.result.xpEarned} XP
                </div>
                <div className="bg-plum-950 border border-candy-gold/40 rounded-2xl px-3 py-2 font-bold text-candy-gold text-sm flex items-center gap-1">
                  +{rewardSummary.result.starsEarned}{' '}
                  <Star className="w-4 h-4 fill-candy-gold" />
                </div>
                <div className="bg-plum-950 border border-candy-pink/50 rounded-2xl px-3 py-2 font-bold text-pink-200 text-sm flex items-center gap-1">
                  +1 🎁
                </div>
              </div>

              <div className="space-y-2">
                <GameButton
                  variant="gold"
                  onClick={() => {
                    sfx.pop();
                    setRewardSummary(null);
                    setActivePack(null);
                    const opened = handleOpenCatBooster();
                    setRewardCatUnbox(opened);
                    navigateTo('cat-album');
                  }}
                  className="w-full py-2.5 text-base"
                >
                  <Gift className="w-5 h-5" />
                  {t.buyBoosterBtn} (🐱)
                </GameButton>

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
                    <Play className="w-5 h-5 fill-current" />
                  </GameButton>
                )}

                {rewardSummary.mode === 'reading' && (
                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    {t.play}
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
                    <Play className="w-5 h-5 fill-current" />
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
                    <Play className="w-5 h-5 fill-current" />
                  </GameButton>
                )}

                {rewardSummary.mode === 'memo' && (
                  <GameButton
                    variant="purple"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-2.5 text-base"
                  >
                    <Play className="w-5 h-5 fill-current" />
                    {t.play}
                  </GameButton>
                )}

                <GameButton
                  variant="pink"
                  onClick={() => {
                    sfx.pop();
                    setRewardSummary(null);
                    setActivePack(null);
                    navigateTo(
                      rewardSummary.mode === 'scramble' || rewardSummary.mode === 'reading'
                        ? (rewardSummary.mode === 'reading' ? 'word-modes' : 'scramble-levels')
                        : 'home'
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
