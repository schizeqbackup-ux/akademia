import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  Star,
  Lock,
  Play,
  BookOpen,
  Palette,
  Crown,
  Home,
  Cat,
  Grid2x2,
  CheckCircle2,
  Calculator,
  Puzzle,
} from 'lucide-react';
import {
  CollectibleCard,
  EngineResult,
  Locale,
  PlayerProfile,
  TrackedModuleId,
  WordCategoryId,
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
import { getWordsForPool, WORD_CATEGORIES } from './content/dictionary';
import { buildWordPackForCategory, CARDS_CATALOG } from './content/packs';
import { TopBar } from './shared/components/TopBar';
import { GameButton } from './shared/components/GameButton';
import { Illustration } from './content/illustrations';
import { WordScrambleEngine } from './engines/word-scramble/WordScrambleEngine';
import { CrosswordEngine } from './engines/crossword/CrosswordEngine';
import { MathEngine } from './engines/math/MathEngine';
import { RebusEngine } from './engines/rebus/RebusEngine';
import { CardAlbum } from './meta/card-album/CardAlbum';
import { ChildProfile } from './meta/child-profile/ChildProfile';
import { ParentPanel } from './meta/parent-panel/ParentPanel';
import { sfx } from './shared/utils/audio';

type Screen =
  | 'home'
  | 'play-scramble'
  | 'play-crossword'
  | 'play-math'
  | 'play-rebus'
  | 'album'
  | 'child-profile'
  | 'parent';

function screenToModule(screen: Screen): TrackedModuleId | null {
  if (screen === 'play-scramble') return 'word-scramble';
  if (screen === 'play-crossword') return 'crossword';
  if (screen === 'play-math') return 'math';
  if (screen === 'play-rebus') return 'rebus';
  if (screen === 'album') return 'album';
  if (screen === 'child-profile') return 'child-profile';
  if (screen === 'home') return 'home';
  return null;
}

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [activePack, setActivePack] = useState<WordPack | null>(null);
  const [crosswordCategory, setCrosswordCategory] = useState<WordCategoryId | 'all'>('all');
  const [runKey, setRunKey] = useState(0);

  const [rewardSummary, setRewardSummary] = useState<{
    mode: 'scramble' | 'crossword' | 'math' | 'rebus';
    result: EngineResult;
    newCard: CollectibleCard | null;
  } | null>(null);

  const lastActivityRef = useRef<number>(Date.now());
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;

  useEffect(() => {
    loadProfile().then(setProfile);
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
    setScreen('home');
  };

  const wordStatsRef = profile?.stats.wordStats;
  const currentLocale = profile?.locale ?? 'pl';
  const currentMaxWordLevel = profile?.maxWordLevel ?? 1;

  const trickyWordIds = useMemo(() => {
    if (!wordStatsRef) return [];
    return Object.values(wordStatsRef)
      .filter((w) => w.locale === currentLocale && (w.mistakes > 0 || w.skips > 0))
      .sort((a, b) => b.mistakes + b.skips * 2 - (a.mistakes + a.skips * 2))
      .slice(0, 6)
      .map((w) => w.wordId);
  }, [wordStatsRef, currentLocale]);

  const crosswordPool = useMemo(() => {
    let pool = getWordsForPool(currentLocale, currentMaxWordLevel, crosswordCategory);
    if (pool.length < 8) {
      pool = getWordsForPool(currentLocale, 2, crosswordCategory);
    }
    if (pool.length < 6) {
      pool = getWordsForPool(currentLocale, currentMaxWordLevel, 'all');
    }
    return pool;
  }, [currentLocale, currentMaxWordLevel, crosswordCategory]);

  if (!profile) {
    return (
      <div className="h-full w-full bg-magic-radial flex items-center justify-center">
        <Sparkles className="w-10 h-10 text-candy-pink animate-pulse" />
      </div>
    );
  }

  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];

  const crosswordCategoryTitle =
    crosswordCategory === 'all'
      ? t.crosswordMixAll
      : WORD_CATEGORIES.find((c) => c.id === crosswordCategory)?.title[locale] ?? t.crosswordMixAll;

  const grantFirstTimeCard = (
    updated: PlayerProfile,
    eligible: boolean
  ): { profile: PlayerProfile; newCard: CollectibleCard | null } => {
    if (!eligible) return { profile: updated, newCard: null };
    const locked = CARDS_CATALOG.filter(
      (c) => !updated.unlockedCardIds.includes(c.id)
    );
    if (locked.length === 0) return { profile: updated, newCard: null };
    const newCard = locked[Math.floor(Math.random() * locked.length)];
    return {
      profile: {
        ...updated,
        unlockedCardIds: [...updated.unlockedCardIds, newCard.id],
      },
      newCard,
    };
  };

  const handlePackComplete = (result: EngineResult) => {
    if (!activePack) return;

    const alreadyDone = profile.completedPackIds.includes(activePack.id);
    const awardedStars = alreadyDone
      ? Math.max(1, Math.round(result.starsEarned * 0.5))
      : result.starsEarned;

    let updated = applyRewards(profile, result.xpEarned, awardedStars);
    updated = recordWordEvents(updated, result.wordEvents);

    if (!alreadyDone) {
      updated = {
        ...updated,
        completedPackIds: [...updated.completedPackIds, activePack.id],
      };
    }

    const granted = grantFirstTimeCard(updated, !alreadyDone);
    updateProfile(granted.profile);
    setRewardSummary({
      mode: 'scramble',
      result: { ...result, starsEarned: awardedStars },
      newCard: granted.newCard,
    });
  };

  const handleCrosswordComplete = (result: EngineResult) => {
    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordWordEvents(updated, result.wordEvents);
    const nextCount = (updated.crosswordsCompleted ?? 0) + 1;
    updated = { ...updated, crosswordsCompleted: nextCount };

    const granted = grantFirstTimeCard(updated, nextCount === 1);
    updateProfile(granted.profile);
    setRewardSummary({
      mode: 'crossword',
      result,
      newCard: granted.newCard,
    });
  };

  const handleMathComplete = (result: EngineResult) => {
    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordMathEvents(updated, result.mathEvents);
    const nextCount = (updated.mathRoundsCompleted ?? 0) + 1;
    updated = { ...updated, mathRoundsCompleted: nextCount };

    const granted = grantFirstTimeCard(updated, nextCount === 1);
    updateProfile(granted.profile);
    setRewardSummary({
      mode: 'math',
      result,
      newCard: granted.newCard,
    });
  };

  const handleRebusComplete = (result: EngineResult) => {
    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    updated = recordWordEvents(updated, result.wordEvents);
    const nextCount = (updated.rebusRoundsCompleted ?? 0) + 1;
    updated = { ...updated, rebusRoundsCompleted: nextCount };

    const granted = grantFirstTimeCard(updated, nextCount === 1);
    updateProfile(granted.profile);
    setRewardSummary({
      mode: 'rebus',
      result,
      newCard: granted.newCard,
    });
  };

  const handleUnlockRandomCard = (cost: number): CollectibleCard | null => {
    const locked = CARDS_CATALOG.filter(
      (c) => !profile.unlockedCardIds.includes(c.id)
    );
    if (locked.length === 0 || profile.stars < cost) return null;

    const won = locked[Math.floor(Math.random() * locked.length)];
    const updated: PlayerProfile = {
      ...profile,
      stars: profile.stars - cost,
      unlockedCardIds: [...profile.unlockedCardIds, won.id],
    };
    updateProfile(updated);
    return won;
  };

  const comingSoonModules = [
    { id: 'coloring', label: t.soonColoring, icon: Palette },
    { id: 'dressup', label: t.soonDressup, icon: Crown },
    { id: 'dollhouse', label: t.soonDollhouse, icon: Home },
    { id: 'pet', label: t.soonPet, icon: Cat },
  ];

  return (
    <div className="app-shell h-full w-full bg-magic-radial flex flex-col overflow-hidden">
      {screen !== 'parent' && (
        <TopBar
          profile={profile}
          onChangeLocale={(loc) => updateProfile({ ...profile, locale: loc })}
          onOpenChildProfile={() => navigateTo('child-profile')}
          onOpenParent={() => navigateTo('parent')}
        />
      )}

      <main className="flex-1 overflow-hidden relative">
        {screen === 'home' && (
          <div className="h-full w-full max-w-md mx-auto px-4 pb-5 pt-1 flex flex-col overflow-y-auto no-scrollbar">
            <div className="relative bg-gradient-to-br from-plum-800 via-plum-900 to-plum-950 border-2 border-candy-pink/40 rounded-[2rem] p-4 mb-4 flex items-center justify-between shadow-xl overflow-hidden shrink-0">
              <div className="z-10">
                <div className="inline-flex items-center gap-1 bg-candy-pink/20 text-candy-pink text-xs font-bold px-2.5 py-0.5 rounded-full mb-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  PL • EN • NL
                </div>
                <h1 className="text-2xl font-bold text-white leading-tight">
                  {t.appTitle}
                </h1>
                <GameButton
                  variant="purple"
                  onClick={() => {
                    sfx.pop();
                    navigateTo('album');
                  }}
                  className="mt-3 px-4 py-2 text-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  {t.album} ({profile.unlockedCardIds.length}/{CARDS_CATALOG.length})
                </GameButton>
              </div>
              <Illustration id="card-kitty-princess" className="w-24 h-24 shrink-0 z-10" />
            </div>

            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300 mb-2 px-1">
              {t.gamesHubTitle}
            </h2>
            <div className="grid grid-cols-2 gap-2.5 mb-4 shrink-0">
              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-math');
                }}
                className="bg-gradient-to-br from-pink-900/60 via-plum-900 to-plum-950 border-2 border-candy-pink/55 rounded-3xl p-3.5 text-left shadow-xl flex flex-col justify-between"
              >
                <div className="w-11 h-11 rounded-2xl bg-candy-pink/20 border border-candy-pink/40 flex items-center justify-center mb-2">
                  <Calculator className="w-6 h-6 text-candy-pink" />
                </div>
                <div>
                  <div className="font-bold text-base text-white leading-tight">
                    {t.mathTitle}
                  </div>
                  <p className="text-[11px] text-purple-200/80 mt-0.5 leading-snug">
                    {t.mathCardSub}
                  </p>
                </div>
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 0.96 }}
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-rebus');
                }}
                className="bg-gradient-to-br from-purple-900/70 via-plum-900 to-plum-950 border-2 border-candy-purple/60 rounded-3xl p-3.5 text-left shadow-xl flex flex-col justify-between"
              >
                <div className="w-11 h-11 rounded-2xl bg-candy-purple/25 border border-candy-purple/40 flex items-center justify-center mb-2">
                  <Puzzle className="w-6 h-6 text-purple-200" />
                </div>
                <div>
                  <div className="font-bold text-base text-white leading-tight">
                    {t.rebusTitle}
                  </div>
                  <p className="text-[11px] text-purple-200/80 mt-0.5 leading-snug">
                    {t.rebusCardSub}
                  </p>
                </div>
              </motion.button>
            </div>

            <div className="bg-gradient-to-br from-purple-900/80 via-plum-900 to-plum-950 border-2 border-candy-gold/50 rounded-3xl p-4 mb-5 shadow-xl shrink-0">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <div className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider text-candy-gold mb-0.5">
                    <Grid2x2 className="w-3.5 h-3.5" />
                    100 {t.wordsCount}
                  </div>
                  <h2 className="text-xl font-bold text-white leading-tight">
                    {t.crosswordHeroTitle}
                  </h2>
                  <p className="text-xs text-purple-200/80 mt-0.5">
                    {t.crosswordHeroSub}
                  </p>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-candy-gold/20 border border-candy-gold/40 flex items-center justify-center shrink-0">
                  <Grid2x2 className="w-7 h-7 text-candy-gold" />
                </div>
              </div>

              <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2.5 mb-1">
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setCrosswordCategory('all');
                  }}
                  className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                    crosswordCategory === 'all'
                      ? 'bg-candy-gold text-plum-950 border-white'
                      : 'bg-plum-950/70 text-purple-200 border-white/10'
                  }`}
                >
                  🎲 {t.crosswordMixAll}
                </button>
                {WORD_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setCrosswordCategory(cat.id);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap border transition-all ${
                      crosswordCategory === cat.id
                        ? 'bg-candy-pink text-white border-pink-200'
                        : 'bg-plum-950/70 text-purple-200 border-white/10'
                    }`}
                  >
                    {cat.title[locale]}
                  </button>
                ))}
              </div>

              <GameButton
                variant="gold"
                onClick={() => {
                  sfx.pop();
                  setRunKey((k) => k + 1);
                  navigateTo('play-crossword');
                }}
                className="w-full py-2.5 text-base"
              >
                <Play className="w-5 h-5 fill-current" />
                {t.crosswordPlayBtn}
              </GameButton>
            </div>

            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300 mb-2 px-1">
              {t.packsTitle}
            </h2>
            <div className="space-y-2.5 mb-5">
              {WORD_CATEGORIES.map((cat) => {
                const packId = `pack-${cat.id}`;
                const done = profile.completedPackIds.includes(packId);
                const wordCount =
                  getWordsForPool(locale, profile.maxWordLevel, cat.id).length ||
                  getWordsForPool(locale, 2, cat.id).length;
                return (
                  <motion.button
                    key={cat.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      sfx.pop();
                      const pack = buildWordPackForCategory(
                        cat.id,
                        locale,
                        profile.maxWordLevel,
                        5
                      );
                      setActivePack(pack);
                      navigateTo('play-scramble');
                    }}
                    className={`w-full rounded-3xl p-3 flex items-center gap-3 text-left border-2 transition-all shadow-lg ${
                      cat.accent === 'pink'
                        ? 'bg-gradient-to-r from-plum-900 to-plum-800 border-candy-pink/40'
                        : 'bg-gradient-to-r from-plum-900 to-plum-800 border-candy-purple/40'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-2xl bg-plum-950/60 border border-white/10 p-2 flex items-center justify-center shrink-0">
                      <Illustration id={cat.iconId} className="w-11 h-11" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-base text-white truncate">
                          {cat.title[locale]}
                        </span>
                        {done && (
                          <CheckCircle2 className="w-4 h-4 text-candy-mint shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-purple-200/75 truncate">
                        {cat.subtitle[locale]}
                      </p>
                      <span className="inline-block mt-1 text-[11px] font-bold text-candy-gold bg-plum-950/70 px-2 py-0.5 rounded-full">
                        {wordCount} {t.wordsCount} • ⭐
                      </span>
                    </div>
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                        cat.accent === 'pink'
                          ? 'bg-candy-pink text-white'
                          : 'bg-candy-purple text-white'
                      }`}
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300/70 mb-2 px-1">
              {t.soonTitle}
            </h2>
            <div className="grid grid-cols-2 gap-2.5 pb-4">
              {comingSoonModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.id}
                    className="bg-plum-900/50 border border-white/5 rounded-2xl p-3 flex items-center gap-2.5 opacity-65"
                  >
                    <div className="relative">
                      <Icon className="w-6 h-6 text-purple-300" />
                      <Lock className="w-3 h-3 text-candy-pink absolute -top-1 -right-1.5" />
                    </div>
                    <div>
                      <div className="text-xs font-bold text-purple-100 leading-tight">
                        {mod.label}
                      </div>
                      <div className="text-[10px] text-purple-400">
                        {t.comingSoon}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {screen === 'play-scramble' && activePack && (
          <WordScrambleEngine
            pack={activePack}
            locale={locale}
            ignoreDiacritics={profile.ignoreDiacritics}
            onComplete={handlePackComplete}
            onExit={() => {
              sfx.back();
              setActivePack(null);
              navigateTo('home');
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
            categoryTitle={crosswordCategoryTitle}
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

        {screen === 'play-rebus' && (
          <RebusEngine
            key={runKey}
            locale={locale}
            ignoreDiacritics={profile.ignoreDiacritics}
            onComplete={handleRebusComplete}
            onExit={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'album' && (
          <CardAlbum
            profile={profile}
            onUnlockRandomCard={handleUnlockRandomCard}
            onBack={() => {
              sfx.back();
              navigateTo('home');
            }}
          />
        )}

        {screen === 'child-profile' && (
          <ChildProfile
            profile={profile}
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

              {rewardSummary.newCard && (
                <div className="bg-plum-950/90 border-2 border-candy-gold/60 rounded-2xl p-3 mb-4 flex flex-col items-center">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-candy-gold mb-1">
                    {t.newCardUnlocked}
                  </span>
                  <Illustration
                    id={rewardSummary.newCard.illustrationId}
                    className="w-20 h-20"
                  />
                  <span className="font-bold text-white text-sm mt-1">
                    {rewardSummary.newCard.name[locale]}
                  </span>
                </div>
              )}

              <div className="space-y-2">
                {rewardSummary.mode === 'crossword' && (
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-3 text-base"
                  >
                    {t.playAgainCrossword}
                  </GameButton>
                )}

                {rewardSummary.mode === 'math' && (
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-3 text-base"
                  >
                    {t.playAgainMath}
                  </GameButton>
                )}

                {rewardSummary.mode === 'rebus' && (
                  <GameButton
                    variant="gold"
                    onClick={() => {
                      sfx.pop();
                      setRewardSummary(null);
                      setRunKey((k) => k + 1);
                    }}
                    className="w-full py-3 text-base"
                  >
                    {t.playAgainRebus}
                  </GameButton>
                )}

                <GameButton
                  variant="pink"
                  onClick={() => {
                    sfx.pop();
                    setRewardSummary(null);
                    setActivePack(null);
                    navigateTo('home');
                  }}
                  className="w-full py-3 text-base"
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
