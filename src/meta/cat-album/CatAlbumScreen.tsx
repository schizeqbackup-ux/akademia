import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Gift,
  Lock,
  Shirt,
  Sparkles,
  UserCheck,
  Volume2,
  X,
} from 'lucide-react';
import {
  CatBoosterRollResult,
  CatCardDef,
  CatSeriesId,
  PlayerProfile,
} from '../../core/types';
import {
  CAT_CARDS,
  CAT_SERIES_BY_ID,
  getCatSeriesCards,
  rollCatBooster,
} from '../../content/catAlbum';
import { NeocatArt } from '../../content/NeocatArt';
import {
  CardFrame,
  getTierBadgeClasses,
  getTierLabel,
} from '../../shared/components/CardFrame';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { BoosterUnboxModal } from '../boosters/BoosterUnboxModal';
import { sfx, speakWord } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  rewardUnboxResult?: CatBoosterRollResult | null;
  onRewardUnboxHandled?: () => void;
  onOpenCatBooster: (seriesId: CatSeriesId) => CatBoosterRollResult | null;
  onDressCat: (catId: string) => void;
  onSelectAvatar: (catId: string) => void;
  onBack: () => void;
}

export const CatAlbumScreen: React.FC<Props> = ({
  profile,
  rewardUnboxResult,
  onRewardUnboxHandled,
  onOpenCatBooster,
  onDressCat,
  onSelectAvatar,
  onBack,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const tiers = profile.catCardTiers ?? {};

  const [selectedCard, setSelectedCard] = useState<CatCardDef | null>(null);
  const [unboxResult, setUnboxResult] = useState<CatBoosterRollResult | null>(null);
  const [petTapKey, setPetTapKey] = useState(0);

  useEffect(() => {
    if (!rewardUnboxResult) return;
    setUnboxResult(rewardUnboxResult);
    onRewardUnboxHandled?.();
  }, [rewardUnboxResult]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !unboxResult) {
        e.preventDefault();
        if (selectedCard) setSelectedCard(null);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCard, unboxResult, onBack]);

  const ownedTotal = Object.keys(tiers).length;
  const boosters = profile.catBoosters ?? 0;
  const allMaxed = CAT_CARDS.every((c) => (tiers[c.id] ?? 0) >= 4);

  const pickSeriesWithSpace = (): CatSeriesId => {
    const seriesOrder: CatSeriesId[] = ['royal', 'sweet', 'magic', 'cozy'];
    // Collect every new cat across all series before spending task boosters on upgrades.
    for (const series of seriesOrder) {
      if (getCatSeriesCards(series).some((card) => !tiers[card.id])) {
        return series;
      }
    }
    for (const s of seriesOrder) {
      if (rollCatBooster(s, tiers) !== null) return s;
    }
    return 'royal';
  };

  const activeSeriesForModal = unboxResult?.card.series ?? pickSeriesWithSpace();
  const seriesMeta = CAT_SERIES_BY_ID[activeSeriesForModal];

  const handleOpenBooster = () => {
    if (boosters <= 0 || allMaxed) {
      sfx.error();
      return;
    }
    const res = onOpenCatBooster(pickSeriesWithSpace());
    if (res) {
      sfx.pop();
      setUnboxResult(res);
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="text-center bg-plum-900/90 border border-white/20 rounded-2xl px-4 py-1.5 shadow-md">
          <h1 className="text-lg md:text-xl font-bold text-white flex items-center justify-center gap-1.5 leading-tight">
            🐱 {t.btnCatAlbum}
          </h1>
          <p className="text-xs text-pink-200 font-bold">
            {ownedTotal} / {CAT_CARDS.length}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-plum-900 border-2 border-candy-gold/60 rounded-2xl px-3 py-1.5 text-candy-gold font-extrabold text-sm">
          <Gift className="w-4 h-4" />
          <span>{boosters}</span>
        </div>
      </div>

      {/* Open Cat Booster CTA */}
      <div className="mb-3 shrink-0">
        <GameButton
          variant={boosters > 0 && !allMaxed ? 'gold' : 'dark'}
          disabled={boosters <= 0 || allMaxed}
          onClick={handleOpenBooster}
          className="w-full py-3 text-base"
        >
          <Gift className="w-5 h-5" />
          {allMaxed
            ? t.seriesAllRainbow
            : boosters > 0
            ? `${t.buyBoosterBtn} (🎁 ${boosters})`
            : t.catBoosterEarnHint}
        </GameButton>
      </div>

      {/* Continuous 32-Cat Grid (no artificial category tabs!) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {CAT_CARDS.map((card) => {
          const tier = tiers[card.id];
          const owned = Boolean(tier);

          if (!owned) {
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => speakWord(card.name[locale], locale)}
                aria-label={`${card.name[locale]} — ${locale === 'pl' ? 'odsłuchaj imię' : locale === 'nl' ? 'luister naar de naam' : 'hear the name'}`}
                className="rounded-3xl bg-plum-950/70 border-2 border-dashed border-white/20 p-3 flex flex-col items-center justify-center gap-2 min-h-[152px] hover:border-candy-purple/70 transition-colors"
              >
                <Lock className="w-7 h-7 text-purple-300" aria-hidden="true" />
                <span className="text-sm font-bold text-white text-center">{card.name[locale]}</span>
                <Volume2 className="w-4 h-4 text-candy-mint" aria-hidden="true" />
              </button>
            );
          }

          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                speakWord(card.name[locale], locale);
                setSelectedCard(card);
              }}
              aria-label={`${card.name[locale]} — ${locale === 'pl' ? 'odsłuchaj imię i otwórz' : locale === 'nl' ? 'luister naar de naam en open' : 'hear the name and open'}`}
              className="text-left"
            >
              <CardFrame tier={tier} locale={locale} className="w-full">
                <div className="relative z-10 p-3 flex flex-col items-center text-center">
                  <span className={`text-[10px] uppercase px-2 py-0.5 rounded-full mb-1.5 ${getTierBadgeClasses(tier)}`}>
                    {getTierLabel(tier, locale)}
                  </span>
                  <NeocatArt
                    visual={card.visual}
                    isGoldRing={tier >= 3}
                    className="w-20 h-20"
                  />
                  <div className="flex items-center justify-center gap-1 font-bold text-sm text-white mt-1.5 w-full">
                    {card.name[locale]}
                    <Volume2 className="w-3.5 h-3.5 shrink-0 text-candy-mint" aria-hidden="true" />
                  </div>
                </div>
              </CardFrame>
            </motion.button>
          );
        })}
      </div>

      {/* Animated Inspect Cat Card Modal */}
      <AnimatePresence>
        {selectedCard && tiers[selectedCard.id] && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedCard(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
          >
            <motion.div
              initial={{ scale: 0.82, y: 24 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 280, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs relative"
            >
              <button
                type="button"
                onClick={() => setSelectedCard(null)}
                className="absolute -top-3 -right-3 z-20 w-9 h-9 rounded-full bg-plum-900 border border-white/20 text-white flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>

              <CardFrame tier={tiers[selectedCard.id]} locale={locale} className="w-full">
                <div className="relative z-10 p-6 flex flex-col items-center text-center">
                  <motion.button
                    type="button"
                    key={petTapKey}
                    onClick={() => {
                      sfx.success();
                      setPetTapKey((k) => k + 1);
                    }}
                    animate={{ y: [0, -6, 0], scale: [1, 1.06, 1] }}
                    transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
                    className="relative cursor-pointer focus:outline-none"
                  >
                    <NeocatArt
                      visual={selectedCard.visual}
                      isGoldRing={tiers[selectedCard.id] >= 3}
                      className="w-32 h-32"
                    />
                    <Sparkles className="w-5 h-5 text-candy-gold absolute -top-1 -right-2 animate-pulse" />
                  </motion.button>

                  <div className="flex items-center justify-center gap-2 mt-3">
                    <h2 className="text-2xl font-bold text-white">
                      {selectedCard.name[locale]}
                    </h2>
                    <button
                      type="button"
                      onClick={() => speakWord(selectedCard.name[locale], locale)}
                      aria-label={locale === 'pl' ? 'Odczytaj imię kotka' : locale === 'nl' ? 'Lees de kattennaam voor' : 'Read the cat name aloud'}
                      className="w-9 h-9 rounded-full bg-plum-950/80 border border-candy-mint/60 text-candy-mint flex items-center justify-center hover:bg-plum-800"
                    >
                      <Volume2 className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </div>
                  <p className="text-xs text-pink-200 mt-0.5">
                    {selectedCard.tagline[locale]}
                  </p>

                  <div className="w-full space-y-2 mt-4">
                    <GameButton
                      variant="pink"
                      onClick={() => {
                        sfx.pop();
                        const id = selectedCard.id;
                        setSelectedCard(null);
                        onDressCat(id);
                      }}
                      className="w-full py-2.5 text-sm"
                    >
                      <Shirt className="w-4 h-4" />
                      {t.soonDressup}
                    </GameButton>

                    <GameButton
                      variant={profile.activeAvatarId === selectedCard.id ? 'mint' : 'purple'}
                      onClick={() => {
                        sfx.success();
                        onSelectAvatar(selectedCard.id);
                      }}
                      className="w-full py-2.5 text-sm"
                    >
                      <UserCheck className="w-4 h-4" />
                      {profile.activeAvatarId === selectedCard.id
                        ? t.activeAvatarBadge
                        : t.setAsAvatar}
                    </GameButton>
                  </div>
                </div>
              </CardFrame>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cat Booster Unboxing Modal */}
      <AnimatePresence>
        {unboxResult && (
          <BoosterUnboxModal
            pack={{
              emoji: seriesMeta.emoji,
              packGradient: seriesMeta.packGradient,
              title: seriesMeta.title[locale],
            }}
            catResult={unboxResult}
            locale={locale}
            canOpenAnother={(profile.catBoosters ?? 0) > 0 && !allMaxed}
            onOpenAnother={handleOpenBooster}
            onClose={() => setUnboxResult(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
