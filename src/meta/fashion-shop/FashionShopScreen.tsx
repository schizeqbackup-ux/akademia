import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Gift, Lock, Shirt, Star } from 'lucide-react';
import {
  DressItemDef,
  FashionSeriesId,
  PlayerProfile,
} from '../../core/types';
import {
  DRESS_ITEMS,
  FASHION_BOOSTER_COST,
  FASHION_SERIES,
  FASHION_SERIES_BY_ID,
  getFashionSeriesCounts,
} from '../../content/fashionCatalog';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { BoosterUnboxModal } from '../boosters/BoosterUnboxModal';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onBuyFashionBooster: (seriesId: FashionSeriesId) => DressItemDef | null;
  onGoDressUp: () => void;
  onBack: () => void;
}

export const FashionShopScreen: React.FC<Props> = ({
  profile,
  onBuyFashionBooster,
  onGoDressUp,
  onBack,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const unlocked = profile.unlockedFashionIds ?? [];

  const [activeSeries, setActiveSeries] = useState<FashionSeriesId>('royal');
  const [unboxItem, setUnboxItem] = useState<DressItemDef | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !unboxItem) {
        e.preventDefault();
        onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [unboxItem, onBack]);

  const seriesMeta = FASHION_SERIES_BY_ID[activeSeries];
  const counts = getFashionSeriesCounts(activeSeries, unlocked);
  const seriesComplete = counts.owned >= counts.total;
  const canAfford = profile.stars >= FASHION_BOOSTER_COST;

  const seriesItems = DRESS_ITEMS.filter(
    (i) => i.series === activeSeries && !i.starter
  );

  const handleBuy = () => {
    if (!canAfford || seriesComplete) {
      sfx.error();
      return;
    }
    const item = onBuyFashionBooster(activeSeries);
    if (item) {
      sfx.pop();
      setUnboxItem(item);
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
            🎁 {t.btnFashionShop}
          </h1>
          <p className="text-xs text-purple-300 font-bold">
            {counts.owned} / {counts.total}
          </p>
        </div>

        <GameButton
          variant="purple"
          onClick={() => {
            sfx.pop();
            onGoDressUp();
          }}
          className="px-3 py-2"
          aria-label={t.soonDressup}
        >
          <Shirt className="w-5 h-5" />
        </GameButton>
      </div>

      {/* 4 Series Tabs */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5 shrink-0">
        {FASHION_SERIES.map((s) => {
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

      {/* Buy Fashion Booster CTA (15⭐, 0 duplicates!) */}
      <div className="mb-3 shrink-0">
        <GameButton
          variant={canAfford && !seriesComplete ? 'gold' : 'dark'}
          disabled={!canAfford || seriesComplete}
          onClick={handleBuy}
          className="w-full py-3 text-base"
        >
          <Gift className="w-5 h-5" />
          {seriesComplete ? (
            t.fashionSeriesDone
          ) : (
            <span className="inline-flex items-center gap-1.5">
              {t.buyBoosterBtn} ({FASHION_BOOSTER_COST}{' '}
              <Star className="w-4 h-4 fill-current inline" />)
            </span>
          )}
        </GameButton>
      </div>

      {/* Series Preview Grid */}
      <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-2.5 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {seriesItems.map((item) => {
          const owned = unlocked.includes(item.id);
          return (
            <div
              key={item.id}
              className={`relative rounded-3xl p-3 flex flex-col items-center justify-center gap-1.5 border-2 ${
                owned
                  ? 'bg-plum-900/90 border-candy-mint/55 shadow'
                  : 'bg-plum-950/60 border-white/10 opacity-55'
              }`}
            >
              {owned ? (
                <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              ) : (
                <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/50 text-purple-300 flex items-center justify-center">
                  <Lock className="w-3 h-3" />
                </div>
              )}
              <span className="text-4xl">{owned ? item.emoji : '🎁'}</span>
              <span className="text-xs font-bold text-white truncate w-full text-center">
                {owned ? item.label[locale] : '???'}
              </span>
            </div>
          );
        })}
      </div>

      {/* Fashion Booster Unboxing Modal */}
      <AnimatePresence>
        {unboxItem && (
          <BoosterUnboxModal
            pack={{
              emoji: seriesMeta.emoji,
              packGradient: seriesMeta.packGradient,
              title: seriesMeta.title[locale],
            }}
            fashionResult={unboxItem}
            locale={locale}
            canOpenAnother={
              profile.stars >= FASHION_BOOSTER_COST &&
              getFashionSeriesCounts(activeSeries, profile.unlockedFashionIds ?? []).owned <
                getFashionSeriesCounts(activeSeries, profile.unlockedFashionIds ?? []).total
            }
            anotherCostLabel={String(FASHION_BOOSTER_COST)}
            onOpenAnother={handleBuy}
            onClose={() => setUnboxItem(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
