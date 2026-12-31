import React, { useEffect, useState } from 'react';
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
} from 'lucide-react';
import { CollectibleCard, EngineResult, Locale, PlayerProfile, WordPack } from './core/types';
import {
  applyRewards,
  createDefaultProfile,
  loadProfile,
  saveProfile,
} from './core/profileStore';
import { UI_TEXT } from './core/i18n';
import { CARDS_CATALOG, WORD_PACKS } from './content/packs';
import { TopBar } from './shared/components/TopBar';
import { GameButton } from './shared/components/GameButton';
import { Illustration } from './content/illustrations';
import { WordScrambleEngine } from './engines/word-scramble/WordScrambleEngine';
import { CardAlbum } from './meta/card-album/CardAlbum';
import { ParentModal } from './shared/components/ParentModal';
import { sfx } from './shared/utils/audio';

type Screen = 'home' | 'play' | 'album';

export default function App() {
  const [profile, setProfile] = useState<PlayerProfile | null>(null);
  const [screen, setScreen] = useState<Screen>('home');
  const [activePack, setActivePack] = useState<WordPack | null>(null);
  const [showParent, setShowParent] = useState(false);
  const [rewardSummary, setRewardSummary] = useState<{
    result: EngineResult;
    newCard: CollectibleCard | null;
  } | null>(null);

  useEffect(() => {
    loadProfile().then(setProfile);
  }, []);

  const updateProfile = (next: PlayerProfile) => {
    setProfile(next);
    saveProfile(next);
  };

  if (!profile) {
    return (
      <div className="h-full w-full bg-magic-radial flex items-center justify-center">
        <Sparkles className="w-10 h-10 text-candy-pink animate-pulse" />
      </div>
    );
  }

  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];

  const handlePackComplete = (result: EngineResult) => {
    if (!activePack) return;

    let updated = applyRewards(profile, result.xpEarned, result.starsEarned);
    const alreadyDone = updated.completedPackIds.includes(activePack.id);
    if (!alreadyDone) {
      updated = {
        ...updated,
        completedPackIds: [...updated.completedPackIds, activePack.id],
      };
    }

    // Grant 1 free random locked card on first completion (or every completion if cards remain)
    const locked = CARDS_CATALOG.filter(
      (c) => !updated.unlockedCardIds.includes(c.id)
    );
    let newCard: CollectibleCard | null = null;
    if (locked.length > 0) {
      newCard = locked[Math.floor(Math.random() * locked.length)];
      updated = {
        ...updated,
        unlockedCardIds: [...updated.unlockedCardIds, newCard.id],
      };
    }

    updateProfile(updated);
    setRewardSummary({ result, newCard });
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
    { id: 'crossword', label: t.soonCrossword, icon: Grid2x2 },
    { id: 'coloring', label: t.soonColoring, icon: Palette },
    { id: 'dressup', label: t.soonDressup, icon: Crown },
    { id: 'dollhouse', label: t.soonDollhouse, icon: Home },
    { id: 'pet', label: t.soonPet, icon: Cat },
  ];

  return (
    <div className="h-full w-full bg-magic-radial flex flex-col overflow-hidden">
      <TopBar
        profile={profile}
        onChangeLocale={(loc) => updateProfile({ ...profile, locale: loc })}
        onOpenParent={() => setShowParent(true)}
      />

      <main className="flex-1 overflow-hidden relative">
        {screen === 'home' && (
          <div className="h-full w-full max-w-md mx-auto px-4 pb-5 pt-1 flex flex-col overflow-y-auto no-scrollbar">
            {/* Hero Banner */}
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
                    setScreen('album');
                  }}
                  className="mt-3 px-4 py-2 text-sm"
                >
                  <BookOpen className="w-4 h-4" />
                  {t.album} ({profile.unlockedCardIds.length}/{CARDS_CATALOG.length})
                </GameButton>
              </div>
              <Illustration id="card-kitty-princess" className="w-24 h-24 shrink-0 z-10" />
            </div>

            {/* Playable Packs */}
            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300 mb-2 px-1">
              {t.packsTitle}
            </h2>
            <div className="space-y-3 mb-5">
              {WORD_PACKS.map((pack) => {
                const done = profile.completedPackIds.includes(pack.id);
                return (
                  <motion.button
                    key={pack.id}
                    type="button"
                    whileTap={{ scale: 0.97 }}
                    onClick={() => {
                      sfx.pop();
                      setActivePack(pack);
                      setScreen('play');
                    }}
                    className={`w-full rounded-3xl p-3.5 flex items-center gap-3.5 text-left border-2 transition-all shadow-lg ${
                      pack.accent === 'pink'
                        ? 'bg-gradient-to-r from-plum-900 to-plum-800 border-candy-pink/50'
                        : 'bg-gradient-to-r from-plum-900 to-plum-800 border-candy-purple/50'
                    }`}
                  >
                    <Illustration id={pack.iconId} className="w-16 h-16 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-bold text-lg text-white truncate">
                          {pack.title[locale]}
                        </span>
                        {done && (
                          <CheckCircle2 className="w-5 h-5 text-candy-mint shrink-0" />
                        )}
                      </div>
                      <p className="text-xs text-purple-200/80 truncate">
                        {pack.subtitle[locale]}
                      </p>
                      <span className="inline-block mt-1 text-[11px] font-bold text-candy-gold bg-plum-950/70 px-2 py-0.5 rounded-full">
                        {pack.entries.length} {t.wordsCount} • +15 ⭐
                      </span>
                    </div>
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 ${
                        pack.accent === 'pink'
                          ? 'bg-candy-pink text-white'
                          : 'bg-candy-purple text-white'
                      }`}
                    >
                      <Play className="w-5 h-5 fill-current ml-0.5" />
                    </div>
                  </motion.button>
                );
              })}
            </div>

            {/* Roadmap Coming Soon Teasers */}
            <h2 className="text-sm font-bold uppercase tracking-wider text-purple-300/70 mb-2 px-1">
              {t.soonTitle}
            </h2>
            <div className="grid grid-cols-3 gap-2.5 pb-4">
              {comingSoonModules.map((mod) => {
                const Icon = mod.icon;
                return (
                  <div
                    key={mod.id}
                    className="bg-plum-900/50 border border-white/5 rounded-2xl p-3 flex flex-col items-center justify-center text-center opacity-65"
                  >
                    <div className="relative mb-1.5">
                      <Icon className="w-6 h-6 text-purple-300" />
                      <Lock className="w-3 h-3 text-candy-pink absolute -top-1 -right-2" />
                    </div>
                    <span className="text-xs font-bold text-purple-100 leading-tight">
                      {mod.label}
                    </span>
                    <span className="text-[10px] text-purple-400 mt-0.5">
                      {t.comingSoon}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {screen === 'play' && activePack && (
          <WordScrambleEngine
            pack={activePack}
            locale={locale}
            ignoreDiacritics={profile.ignoreDiacritics}
            onComplete={handlePackComplete}
            onExit={() => {
              sfx.back();
              setScreen('home');
              setActivePack(null);
            }}
          />
        )}

        {screen === 'album' && (
          <CardAlbum
            profile={profile}
            onUnlockRandomCard={handleUnlockRandomCard}
            onBack={() => {
              sfx.back();
              setScreen('home');
            }}
          />
        )}
      </main>

      {/* Pack Complete Reward Modal */}
      <AnimatePresence>
        {rewardSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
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

              <GameButton
                variant="pink"
                onClick={() => {
                  sfx.pop();
                  setRewardSummary(null);
                  setActivePack(null);
                  setScreen('home');
                }}
                className="w-full py-3 text-base"
              >
                {t.backHome}
              </GameButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Parent Zone */}
      {showParent && (
        <ParentModal
          profile={profile}
          onUpdateProfile={updateProfile}
          onReset={() => updateProfile(createDefaultProfile())}
          onClose={() => setShowParent(false)}
        />
      )}
    </div>
  );
}
