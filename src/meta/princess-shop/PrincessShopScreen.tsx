import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Crown, Lock, Sparkles, Star, UserCheck } from 'lucide-react';
import {
  BoosterRollResult,
  CardTier,
  Locale,
  PlayerProfile,
  PrincessCardDef,
  PrincessSeriesId,
} from '../../core/types';
import {
  BOOSTER_COST,
  getSeriesCards,
  isSeriesMaxed,
  PRINCESS_CARDS,
  PRINCESS_SERIES,
  PRINCESS_SERIES_BY_ID,
} from '../../content/princessCatalog';
import { PrincessArt } from '../../content/PrincessArt';
import {
  CardFrame,
  getTierBadgeClasses,
  getTierLabel,
} from '../../shared/components/CardFrame';
import { BoosterUnboxModal } from './BoosterUnboxModal';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onBuyBooster: (seriesId: PrincessSeriesId) => BoosterRollResult | null;
  onSelectAvatar: (cardId: string) => void;
  onBack: () => void;
}

export const PrincessShopScreen: React.FC<Props> = ({
  profile,
  onBuyBooster,
  onSelectAvatar,
  onBack,
}) => {
  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];

  const [activeSeriesId, setActiveSeriesId] = useState<PrincessSeriesId>('palace');
  const [selectedCard, setSelectedCard] = useState<PrincessCardDef | null>(null);
  const [unboxResult, setUnboxResult] = useState<BoosterRollResult | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !unboxResult) {
        if (selectedCard) setSelectedCard(null);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCard, unboxResult, onBack]);

  const activeSeries = PRINCESS_SERIES_BY_ID[activeSeriesId];
  const seriesCards = useMemo(() => getSeriesCards(activeSeriesId), [activeSeriesId]);
  const ownedTotal = Object.keys(profile.princessCardTiers ?? {}).length;
  const maxedSeries = isSeriesMaxed(activeSeriesId, profile.princessCardTiers ?? {});
  const canBuy = !maxedSeries && profile.stars >= BOOSTER_COST;

  const handleBuy = () => {
    const res = onBuyBooster(activeSeriesId);
    if (res) {
      setUnboxResult(res);
    } else {
      sfx.error();
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center justify-center gap-1.5">
            <Crown className="w-5 h-5 text-candy-gold" />
            {t.princessShopTitle}
          </h1>
          <p className="text-xs text-purple-300 font-bold">
            {ownedTotal} / {PRINCESS_CARDS.length}
          </p>
        </div>
        <div className="w-11" />
      </div>

      {/* 4 Booster Pack Series Shelf */}
      <div className="grid grid-cols-4 gap-2 md:gap-3 mb-2.5 shrink-0">
        {PRINCESS_SERIES.map((series) => {
          const cards = getSeriesCards(series.id);
          const owned = cards.filter((c) => (profile.princessCardTiers?.[c.id] ?? 0) > 0).length;
          const active = activeSeriesId === series.id;
          return (
            <motion.button
              key={series.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                setActiveSeriesId(series.id);
              }}
              className={`relative rounded-2xl p-2 md:p-2.5 bg-gradient-to-b ${series.packGradient} border-2 flex flex-col items-center justify-center text-center transition-all overflow-hidden ${
                active
                  ? 'border-white shadow-lg scale-[1.02] ring-2 ring-candy-gold/70'
                  : 'border-white/15 opacity-70 hover:opacity-95'
              }`}
            >
              <span className="text-2xl md:text-3xl drop-shadow">{series.emoji}</span>
              <span className="text-[10px] md:text-xs font-extrabold text-white leading-tight mt-1 line-clamp-1">
                {series.title[locale]}
              </span>
              <span className="text-[9px] md:text-[10px] font-bold bg-black/30 text-white/95 px-1.5 py-0.5 rounded-full mt-1">
                {owned}/{cards.length}
              </span>
            </motion.button>
          );
        })}
      </div>

      {/* Buy Booster CTA for Active Series */}
      <div className="mb-2.5 shrink-0">
        {maxedSeries ? (
          <div className="bg-plum-800/85 border-2 border-candy-gold/60 rounded-2xl p-2.5 text-center text-sm font-bold text-candy-gold">
            {t.seriesAllRainbow} 🌈👑
          </div>
        ) : (
          <GameButton
            variant={canBuy ? 'gold' : 'dark'}
            disabled={!canBuy}
            onClick={handleBuy}
            className="w-full py-2.5 md:py-3 text-base"
          >
            <Sparkles className="w-5 h-5" />
            <span>
              {t.buyBoosterBtn}: {activeSeries.title[locale]}
            </span>
            <span className="flex items-center gap-1 bg-black/20 px-2.5 py-0.5 rounded-full text-sm">
              {BOOSTER_COST} <Star className="w-3.5 h-3.5 fill-current" />
            </span>
          </GameButton>
        )}
      </div>

      {/* 10 Princess Cards Grid (2 cols mobile, 5 cols PC -> fits cleanly in 2 rows!) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5 md:gap-3 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {seriesCards.map((card) => {
          const tier = (profile.princessCardTiers?.[card.id] ?? 0) as 0 | CardTier;
          const unlocked = tier > 0;
          const equipped = profile.activeAvatarId === card.id;

          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={unlocked ? { scale: 0.96 } : undefined}
              onClick={() => {
                if (unlocked) {
                  sfx.pop();
                  setSelectedCard(card);
                }
              }}
              className="text-left focus:outline-none"
            >
              <CardFrame tier={tier} locale={locale} className="h-full">
                <div className="relative z-10 p-2.5 flex flex-col items-center justify-between text-center h-full w-full">
                  {equipped && (
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow border border-white">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  <span
                    className={`text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full mb-1.5 ${
                      unlocked
                        ? getTierBadgeClasses(tier as CardTier)
                        : 'bg-plum-800 text-purple-400 font-bold'
                    }`}
                  >
                    {unlocked ? getTierLabel(tier as CardTier, locale) : '???'}
                  </span>

                  <div className="my-1">
                    {unlocked ? (
                      <PrincessArt card={card} className="w-20 h-20 md:w-24 md:h-24" />
                    ) : (
                      <div className="w-20 h-20 rounded-full bg-plum-900/90 flex items-center justify-center border border-white/5">
                        <Lock className="w-7 h-7 text-purple-400/45" />
                      </div>
                    )}
                  </div>

                  <div className="font-bold text-xs text-white leading-tight mt-1 line-clamp-2">
                    {unlocked ? card.name[locale] : '???'}
                  </div>
                </div>
              </CardFrame>
            </motion.button>
          );
        })}
      </div>

      {/* Inspect Unlocked Princess Modal */}
      <AnimatePresence>
        {selectedCard && (() => {
          const tier = (profile.princessCardTiers?.[selectedCard.id] ?? 1) as CardTier;
          const isCurrentAvatar = profile.activeAvatarId === selectedCard.id;
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedCard(null)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
            >
              <motion.div
                initial={{ scale: 0.78, rotateY: 70 }}
                animate={{ scale: 1, rotateY: 0 }}
                exit={{ scale: 0.85, opacity: 0 }}
                transition={{ type: 'spring', stiffness: 250, damping: 20 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs"
              >
                <CardFrame tier={tier} locale={locale} className="w-full">
                  <div className="relative z-10 p-6 flex flex-col items-center text-center w-full">
                    <span
                      className={`text-[11px] uppercase tracking-wider px-3 py-0.5 rounded-full mb-3 ${getTierBadgeClasses(
                        tier
                      )}`}
                    >
                      {getTierLabel(tier, locale)}
                    </span>

                    <PrincessArt card={selectedCard} className="w-36 h-36" />

                    <h2 className="text-2xl font-bold text-white mt-3">
                      {selectedCard.name[locale]}
                    </h2>
                    <p className="text-sm text-pink-200 mt-1">
                      {selectedCard.tagline[locale]}
                    </p>

                    <div className="w-full space-y-2 mt-5">
                      <GameButton
                        variant={isCurrentAvatar ? 'mint' : 'purple'}
                        onClick={() => {
                          sfx.success();
                          onSelectAvatar(selectedCard.id);
                        }}
                        className="w-full py-2.5 text-sm"
                      >
                        <UserCheck className="w-4 h-4" />
                        {isCurrentAvatar ? t.activeAvatarBadge : t.setAsAvatar}
                      </GameButton>

                      <GameButton
                        variant="pink"
                        onClick={() => setSelectedCard(null)}
                        className="w-full py-2.5 text-sm"
                      >
                        OK ✨
                      </GameButton>
                    </div>
                  </div>
                </CardFrame>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

      {/* Interactive Booster Unboxing Modal */}
      <AnimatePresence>
        {unboxResult && (
          <BoosterUnboxModal
            series={activeSeries}
            result={unboxResult}
            locale={locale}
            canBuyAnother={
              !isSeriesMaxed(activeSeriesId, profile.princessCardTiers ?? {}) &&
              profile.stars >= BOOSTER_COST
            }
            isCurrentAvatar={profile.activeAvatarId === unboxResult.card.id}
            onSelectAvatar={onSelectAvatar}
            onBuyAnother={handleBuy}
            onClose={() => setUnboxResult(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
