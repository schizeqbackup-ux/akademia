import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Gift, Lock, Shirt, Sparkles, Star, X } from 'lucide-react';
import {
  DressItemDef,
  EquippedOutfit,
  FashionSeriesId,
  PlayerProfile,
} from '../../core/types';
import {
  DRESS_ITEMS,
  FASHION_BOOSTER_COST,
  FASHION_SERIES,
  FASHION_SERIES_BY_ID,
  getFashionSeriesCounts,
  isDressItemOwned,
} from '../../content/fashionCatalog';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { BoosterUnboxModal } from '../boosters/BoosterUnboxModal';
import { sfx } from '../../shared/utils/audio';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';

interface Props {
  profile: PlayerProfile;
  onBuyFashionBooster: (seriesId: FashionSeriesId) => DressItemDef | null;
  onUnlockSingleItem: (itemId: string, cost: number) => void;
  onChangeOutfit: (next: EquippedOutfit) => void;
  onGoDressUp: () => void;
  onBack: () => void;
}

const ITEM_PRICE = 15;

export const FashionShopScreen: React.FC<Props> = ({
  profile,
  onBuyFashionBooster,
  onUnlockSingleItem,
  onChangeOutfit,
  onGoDressUp,
  onBack,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const unlocked = profile.unlockedFashionIds ?? [];
  const outfit = profile.equippedOutfit;

  const [activeSeries, setActiveSeries] = useState<FashionSeriesId>('royal');
  const [unboxItem, setUnboxItem] = useState<DressItemDef | null>(null);
  const [previewItem, setPreviewItem] = useState<DressItemDef | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !unboxItem) {
        e.preventDefault();
        if (previewItem) setPreviewItem(null);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [previewItem, unboxItem, onBack]);

  const seriesMeta = FASHION_SERIES_BY_ID[activeSeries];
  const counts = getFashionSeriesCounts(activeSeries, unlocked);
  const seriesComplete = counts.owned >= counts.total;
  const canAffordBooster = profile.stars >= FASHION_BOOSTER_COST;

  const seriesItems = DRESS_ITEMS.filter(
    (i) => i.series === activeSeries && !i.starter
  );

  const handleBuyBooster = () => {
    if (!canAffordBooster || seriesComplete) {
      sfx.error();
      return;
    }
    const item = onBuyFashionBooster(activeSeries);
    if (item) {
      sfx.pop();
      setUnboxItem(item);
    }
  };

  const handleEquipToggle = (item: DressItemDef) => {
    const next: EquippedOutfit = { ...outfit };
    if (item.slot === 'eyes' || item.slot === 'mouth' || item.slot === 'scene') {
      next[item.slot] = item.id;
    } else if (item.slot === 'dress') {
      next.dress = next.dress === item.id ? '' : item.id;
      if (next.dress) {
        next.top = '';
        next.bottom = '';
      }
    } else if (item.slot === 'top' || item.slot === 'bottom') {
      next[item.slot] = next[item.slot] === item.id ? '' : item.id;
      if (next[item.slot]) next.dress = '';
    } else {
      next[item.slot] = next[item.slot] === item.id ? '' : item.id;
    }
    onChangeOutfit(next);
  };

  const getPreviewOutfit = (item: DressItemDef): EquippedOutfit => {
    const next: EquippedOutfit = { ...outfit };
    if (item.slot === 'dress') {
      next.dress = item.id;
      next.top = '';
      next.bottom = '';
    } else if (item.slot === 'top' || item.slot === 'bottom') {
      next[item.slot] = item.id;
      next.dress = '';
    } else {
      next[item.slot] = item.id;
    }
    return next;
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

      {/* 4 Series Tabs with generous breathing room */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5 shrink-0">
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
              className={`py-2.5 px-3 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 border-2 transition-all ${
                active
                  ? `bg-gradient-to-r ${s.packGradient} text-white border-white/75 shadow`
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <span className="text-lg shrink-0">{s.emoji}</span>
              <span className="truncate">{s.title[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Buy Fashion Booster CTA */}
      <div className="mb-3 shrink-0">
        <GameButton
          variant={canAffordBooster && !seriesComplete ? 'gold' : 'dark'}
          disabled={!canAffordBooster || seriesComplete}
          onClick={handleBuyBooster}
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

      {/* Series Grid (tapping opens preview popup instead of instant buy!) */}
      <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {seriesItems.map((item) => {
          const owned = isDressItemOwned(item.id, unlocked);
          const equipped = outfit[item.slot] === item.id;
          return (
            <motion.button
              key={item.id}
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                setPreviewItem(item);
              }}
              className={`relative rounded-3xl p-3.5 flex flex-col items-center justify-center gap-1.5 border-2 transition-all ${
                equipped
                  ? 'bg-candy-purple/45 border-candy-mint shadow-lg'
                  : owned
                  ? 'bg-plum-900/90 border-candy-mint/45 shadow'
                  : 'bg-plum-950/75 border-white/10 hover:border-candy-gold/50'
              }`}
            >
              {equipped ? (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                  <Check className="w-3 h-3 stroke-[3]" />
                </div>
              ) : !owned ? (
                <div className="absolute top-2 right-2 w-5 h-5 rounded-full bg-black/55 text-candy-gold flex items-center justify-center">
                  <Lock className="w-3 h-3" />
                </div>
              ) : null}

              <span className="text-4xl">{item.emoji}</span>
              <span className="text-xs font-bold text-white truncate w-full text-center">
                {item.label[locale]}
              </span>
              {!owned && (
                <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-candy-gold bg-plum-950/90 px-2 py-0.5 rounded-full">
                  {ITEM_PRICE} <Star className="w-3 h-3 fill-current" />
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Item Preview Popup (Buy or Equip/Unequip) */}
      <AnimatePresence>
        {previewItem && (() => {
          const owned = isDressItemOwned(previewItem.id, unlocked);
          const equipped = outfit[previewItem.slot] === previewItem.id;
          const canBuy = profile.stars >= ITEM_PRICE;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setPreviewItem(null)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
            >
              <motion.div
                initial={{ scale: 0.85, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.85, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs bg-gradient-to-b from-plum-800 to-plum-950 border-4 border-candy-gold/70 rounded-[2rem] p-6 text-center shadow-2xl relative"
              >
                <button
                  type="button"
                  onClick={() => setPreviewItem(null)}
                  className="absolute -top-3 -right-3 w-9 h-9 rounded-full bg-plum-900 border border-white/20 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="w-40 h-40 mx-auto rounded-3xl bg-plum-950/85 border-2 border-candy-pink/60 p-2 shadow-inner overflow-hidden">
                  <AnimatedKitty
                    outfit={getPreviewOutfit(previewItem)}
                    catTier={profile.catCardTiers?.[outfit.catId] ?? 1}
                    itemFinishes={profile.itemFinishes}
                    showScene
                    sceneOnly={previewItem.slot === 'scene'}
                    animate={false}
                    className="w-full h-full"
                  />
                </div>

                <h2 className="text-2xl font-bold text-white mt-4">
                  {previewItem.label[locale]}
                </h2>

                <div className="mt-5 space-y-2">
                  {owned ? (
                    <GameButton
                      variant={equipped ? 'dark' : 'mint'}
                      onClick={() => {
                        sfx.success();
                        handleEquipToggle(previewItem);
                        setPreviewItem(null);
                      }}
                      className="w-full py-3 text-base"
                    >
                      <Sparkles className="w-5 h-5" />
                      {equipped ? '✕' : '✓'}
                    </GameButton>
                  ) : (
                    <GameButton
                      variant={canBuy ? 'gold' : 'dark'}
                      disabled={!canBuy}
                      onClick={() => {
                        sfx.fanfare();
                        onUnlockSingleItem(previewItem.id, ITEM_PRICE);
                        handleEquipToggle(previewItem);
                        setPreviewItem(null);
                      }}
                      className="w-full py-3 text-base"
                    >
                      <Star className="w-5 h-5 fill-current" />
                      {ITEM_PRICE}
                    </GameButton>
                  )}
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>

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
            onOpenAnother={handleBuyBooster}
            onClose={() => setUnboxItem(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
};
