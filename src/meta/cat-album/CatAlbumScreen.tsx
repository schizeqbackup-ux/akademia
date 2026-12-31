import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Gift,
  Lock,
  Shirt,
  Sparkles,
  UserCheck,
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
  CAT_SERIES,
  CAT_SERIES_BY_ID,
  getCatSeriesCards,
  isCatSeriesMaxed,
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
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onOpenCatBooster: (seriesId: CatSeriesId) => CatBoosterRollResult | null;
  onDressCat: (catId: string) => void;
  onSelectAvatar: (catId: string) => void;
  onBack: () => void;
}

export const CatAlbumScreen: React.FC<Props> = ({
  profile,
  onOpenCatBooster,
  onDressCat,
  onSelectAvatar,
  onBack,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const tiers = profile.catCardTiers ?? {};

  const [activeSeries, setActiveSeries] = useState<CatSeriesId>('royal');
  const [selectedCard, setSelectedCard] = useState<CatCardDef | null>(null);
  const [unboxResult, setUnboxResult] = useState<CatBoosterRollResult | null>(null);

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

  const seriesMeta = CAT_SERIES_BY_ID[activeSeries];
  const cards = getCatSeriesCards(activeSeries);
  const seriesMaxed = isCatSeriesMaxed(activeSeries, tiers);
  const ownedTotal = Object.keys(tiers).length;
  const boosters = profile.catBoosters ?? 0;

  const handleOpenBooster = () => {
    if (boosters <= 0 || seriesMaxed) {
      sfx.error();
      return;
    }
    const res = onOpenCatBooster(activeSeries);
    if (res) {
      sfx.pop();
      setUnboxResult(res);
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pb-4 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="text-center">
          <h1 className="text-xl font-bold text-white flex items-center justify-center gap-1.5">
            🐱 {t.btnCatAlbum}
          </h1>
          <p className="text-xs text-purple-300 font-bold">
            {ownedTotal} / {CAT_CARDS.length}
          </p>
        </div>

        <div className="flex items-center gap-1 bg-plum-900 border-2 border-candy-gold/60 rounded-2xl px-3 py-1.5 text-candy-gold font-extrabold text-sm">
          <Gift className="w-4 h-4" />
          <span>{boosters}</span>
        </div>
      </div>

      {/* 4 Series Tabs */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5 shrink-0">
        {CAT_SERIES.map((s) => {
          const active = activeSeries === s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setActiveSeries(s.id);
              }}
              className={`py-2 px-1 rounded-2xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1 border-2 transition-all ${
                active
                  ? `bg-gradient-to-r ${s.packGradient} text-white border-white/70 shadow`
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <span className="text-base">{s.emoji}</span>
              <span className="truncate">{s.title[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Open Cat Booster CTA */}
      <div className="mb-3 shrink-0">
        <GameButton
          variant={boosters > 0 && !seriesMaxed ? 'gold' : 'dark'}
          disabled={boosters <= 0 || seriesMaxed}
          onClick={handleOpenBooster}
          className="w-full py-3 text-base"
        >
          <Gift className="w-5 h-5" />
          {seriesMaxed
            ? t.seriesAllRainbow
            : boosters > 0
            ? `${t.buyBoosterBtn} (🎁 ${boosters})`
            : t.catBoosterEarnHint}
        </GameButton>
      </div>

      {/* 8 Cats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {cards.map((card) => {
          const tier = tiers[card.id];
          const owned = Boolean(tier);

          if (!owned) {
            return (
              <div
                key={card.id}
                className="rounded-3xl bg-plum-950/70 border-2 border-dashed border-white/15 p-4 flex flex-col items-center justify-center gap-2 min-h-[152px] opacity-60"
              >
                <Lock className="w-8 h-8 text-purple-400" />
                <span className="text-xs font-bold text-purple-300">???</span>
              </div>
            );
          }

          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                setSelectedCard(card);
              }}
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
                  <div className="font-bold text-sm text-white mt-1.5 truncate w-full">
                    {card.name[locale]}
                  </div>
                </div>
              </CardFrame>
            </motion.button>
          );
        })}
      </div>

      {/* Inspect Cat Card Modal */}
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
              initial={{ scale: 0.85 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85 }}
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
                  <NeocatArt
                    visual={selectedCard.visual}
                    isGoldRing={tiers[selectedCard.id] >= 3}
                    className="w-32 h-32"
                  />
                  <h2 className="text-2xl font-bold text-white mt-3">
                    {selectedCard.name[locale]}
                  </h2>
                  <p className="text-xs text-pink-200 mt-0.5">
                    {selectedCard.tagline[locale]}
                  </p>

                  <div className="w-full space-y-2 mt-4">
                    <GameButton
                      variant="pink"
                      onClick={() => {
                        sfx.pop();
                        setSelectedCard(null);
                        onDressCat(selectedCard.id);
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
            canOpenAnother={(profile.catBoosters ?? 0) > 0 && !isCatSeriesMaxed(activeSeries, profile.catCardTiers ?? {})}
            onOpenAnother={handleOpenBooster}
            onClose={() => setUnboxResult(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
