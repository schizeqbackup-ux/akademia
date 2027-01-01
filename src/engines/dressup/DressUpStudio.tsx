import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Dices,
  Gift,
  Lock,
  RotateCcw,
  ShoppingBag,
  Sparkles,
  Star,
  UserCheck,
  X,
} from 'lucide-react';
import {
  DressItemDef,
  EquippedOutfit,
  PlayerProfile,
} from '../../core/types';
import { CAT_CARDS } from '../../content/catAlbum';
import {
  DEFAULT_EQUIPPED_OUTFIT,
  DRESS_ITEMS,
  FASHION_BOOSTER_COST,
  SINGLE_ITEM_COST,
  getItemsBySlots,
  isDressItemOwned,
} from '../../content/fashionCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  initialMode?: 'wardrobe' | 'shop';
  onChangeOutfit: (next: EquippedOutfit) => void;
  onSetCustomAvatar: () => void;
  onUnlockSingleItem: (itemId: string, cost: number) => void;
  onBuyAnyFashionBooster: () => DressItemDef | null;
  onExit: () => void;
}

type StudioTab = 'cats' | 'face' | 'head' | 'clothes' | 'extras' | 'scenes';

const TABS: { id: StudioTab; emoji: string }[] = [
  { id: 'cats', emoji: '🐱' },
  { id: 'face', emoji: '😊' },
  { id: 'head', emoji: '👑' },
  { id: 'clothes', emoji: '👗' },
  { id: 'extras', emoji: '🪄' },
  { id: 'scenes', emoji: '🏰' },
];

export const DressUpStudio: React.FC<Props> = ({
  profile,
  initialMode = 'wardrobe',
  onChangeOutfit,
  onSetCustomAvatar,
  onUnlockSingleItem,
  onBuyAnyFashionBooster,
  onExit,
}) => {
  const locale = profile.locale;
  const outfit = profile.equippedOutfit;
  const unlockedFashion = profile.unlockedFashionIds ?? [];
  const unlockedCats = CAT_CARDS.filter((c) => (profile.catCardTiers?.[c.id] ?? 0) > 0);

  const [mode, setMode] = useState<'wardrobe' | 'shop'>(initialMode);
  const [tab, setTab] = useState<StudioTab>('clothes');
  const [bounceKey, setBounceKey] = useState(0);
  const [showHearts, setShowHearts] = useState(false);
  const [buyPreviewItem, setBuyPreviewItem] = useState<DressItemDef | null>(null);
  const [wonBoosterItem, setWonBoosterItem] = useState<DressItemDef | null>(null);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (buyPreviewItem) setBuyPreviewItem(null);
        else if (wonBoosterItem) setWonBoosterItem(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [buyPreviewItem, wonBoosterItem, onExit]);

  const pulseKitty = () => {
    setBounceKey((k) => k + 1);
  };

  const handleTapKitty = () => {
    sfx.success();
    pulseKitty();
    setShowHearts(true);
    window.setTimeout(() => setShowHearts(false), 800);
  };

  const applyItemToOutfit = (item: DressItemDef) => {
    const next: EquippedOutfit = { ...outfit };
    if (item.slot === 'eyes' || item.slot === 'mouth' || item.slot === 'scene') {
      next[item.slot] = item.id;
    } else if (item.slot === 'dress') {
      if (next.dress === item.id) {
        next.dress = '';
      } else {
        next.dress = item.id;
        next.top = '';
        next.bottom = '';
      }
    } else if (item.slot === 'top' || item.slot === 'bottom') {
      if (next[item.slot] === item.id) {
        next[item.slot] = '';
      } else {
        next[item.slot] = item.id;
        next.dress = '';
      }
    } else {
      next[item.slot] = next[item.slot] === item.id ? '' : item.id;
    }
    onChangeOutfit(next);
  };

  const handleToggleItem = (item: DressItemDef) => {
    if (!isDressItemOwned(item.id, unlockedFashion)) {
      sfx.pop();
      setBuyPreviewItem(item);
      return;
    }
    sfx.pop();
    pulseKitty();
    applyItemToOutfit(item);
  };

  const handleBuyPreview = (equipNow: boolean) => {
    if (!buyPreviewItem) return;
    if (profile.stars < SINGLE_ITEM_COST) {
      sfx.error();
      return;
    }
    sfx.fanfare();
    onUnlockSingleItem(buyPreviewItem.id, SINGLE_ITEM_COST);
    if (equipNow) {
      pulseKitty();
      applyItemToOutfit(buyPreviewItem);
    }
    setBuyPreviewItem(null);
  };

  const handleOpenUnifiedBooster = () => {
    if (profile.stars < FASHION_BOOSTER_COST) {
      sfx.error();
      return;
    }
    const won = onBuyAnyFashionBooster();
    if (!won) {
      sfx.error();
      return;
    }
    sfx.fanfare();
    setWonBoosterItem(won);
  };

  const handleRandomize = () => {
    sfx.success();
    pulseKitty();
    const pickOwned = (slot: DressItemDef['slot']) => {
      const owned = DRESS_ITEMS.filter(
        (i) => i.slot === slot && isDressItemOwned(i.id, unlockedFashion)
      );
      if (owned.length === 0) return '';
      return owned[Math.floor(Math.random() * owned.length)].id;
    };

    const useDress = Math.random() > 0.35;
    const randomCat =
      unlockedCats[Math.floor(Math.random() * unlockedCats.length)]?.id ?? outfit.catId;

    onChangeOutfit({
      catId: randomCat,
      eyes: pickOwned('eyes') || 'eyes-sparkle',
      mouth: pickOwned('mouth') || 'mouth-cat',
      head: pickOwned('head'),
      glasses: Math.random() > 0.5 ? pickOwned('glasses') : '',
      neck: Math.random() > 0.5 ? pickOwned('neck') : '',
      dress: useDress ? pickOwned('dress') : '',
      top: useDress ? '' : pickOwned('top'),
      bottom: useDress ? '' : pickOwned('bottom'),
      shoes: pickOwned('shoes'),
      wings: Math.random() > 0.4 ? pickOwned('wings') : '',
      handheld: Math.random() > 0.35 ? pickOwned('handheld') : '',
      aura: Math.random() > 0.45 ? pickOwned('aura') : '',
      scene: pickOwned('scene') || 'scene-palace',
    });
  };

  const handleClear = () => {
    sfx.back();
    pulseKitty();
    onChangeOutfit({
      ...DEFAULT_EQUIPPED_OUTFIT,
      catId: outfit.catId,
    });
  };

  const rawTabItems: DressItemDef[] =
    tab === 'face'
      ? getItemsBySlots(['eyes', 'mouth'])
      : tab === 'head'
      ? getItemsBySlots(['head'])
      : tab === 'clothes'
      ? getItemsBySlots(['dress', 'top', 'bottom', 'shoes'])
      : tab === 'extras'
      ? getItemsBySlots(['glasses', 'wings', 'handheld', 'neck', 'aura'])
      : tab === 'scenes'
      ? getItemsBySlots(['scene'])
      : [];

  const displayItems =
    mode === 'shop'
      ? rawTabItems.filter((i) => !isDressItemOwned(i.id, unlockedFashion))
      : [...rawTabItems].sort((a, b) => {
          const ao = isDressItemOwned(a.id, unlockedFashion) ? 0 : 1;
          const bo = isDressItemOwned(b.id, unlockedFashion) ? 0 : 1;
          return ao - bo;
        });

  const totalUnowned = DRESS_ITEMS.filter((i) => !isDressItemOwned(i.id, unlockedFashion)).length;
  const totalOwned = DRESS_ITEMS.length - totalUnowned;
  const isCustomAvatar = profile.activeAvatarId === 'custom-kitty';

  const stageOutfit: EquippedOutfit = buyPreviewItem
    ? {
        ...outfit,
        [buyPreviewItem.slot]: buyPreviewItem.id,
        ...(buyPreviewItem.slot === 'dress' ? { top: '', bottom: '' } : {}),
        ...(buyPreviewItem.slot === 'top' || buyPreviewItem.slot === 'bottom' ? { dress: '' } : {}),
      }
    : outfit;

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Compact Top Bar: Single Back + Studio Tools */}
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton
            variant="purple"
            onClick={handleRandomize}
            className="px-3 py-2"
            aria-label="Randomize"
          >
            <Dices className="w-5 h-5" />
          </GameButton>
          <GameButton
            variant="dark"
            onClick={handleClear}
            className="px-3 py-2"
            aria-label="Clear"
          >
            <RotateCcw className="w-5 h-5" />
          </GameButton>
          <GameButton
            variant={isCustomAvatar ? 'mint' : 'dark'}
            onClick={() => {
              sfx.success();
              onSetCustomAvatar();
            }}
            className="px-3 py-2"
            aria-label="Set as avatar"
          >
            <UserCheck className="w-5 h-5" />
          </GameButton>
        </div>
      </div>

      {/* Main 2-Column Layout */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Animated Chibi Kitty Stage */}
        <div className="md:col-span-5 flex items-center justify-center my-1">
          <motion.button
            type="button"
            key={bounceKey}
            initial={{ scale: 0.96 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            onClick={handleTapKitty}
            className="relative w-full max-w-[260px] md:max-w-[420px] aspect-[12/13] rounded-[2.2rem] border-4 border-white/70 shadow-2xl overflow-hidden cursor-pointer focus:outline-none bg-plum-900"
          >
            <AnimatedKitty outfit={stageOutfit} showScene animate className="w-full h-full" />

            <AnimatePresence>
              {showHearts && (
                <motion.div
                  initial={{ y: 20, opacity: 0, scale: 0.7 }}
                  animate={{ y: -30, opacity: 1, scale: 1.25 }}
                  exit={{ opacity: 0 }}
                  className="absolute top-8 left-1/2 -translate-x-1/2 text-3xl pointer-events-none"
                >
                  💖✨💖
                </motion.div>
              )}
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Unified Wardrobe & Shop Panel */}
        <div className="md:col-span-7 bg-plum-900/95 border-2 border-white/20 rounded-3xl p-3 md:p-4 shadow-2xl flex flex-col gap-2.5 min-h-0 flex-1 md:max-h-[540px]">
          {/* Mode Switcher: Szafa <-> Sklep */}
          <div className="grid grid-cols-2 gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode('wardrobe');
              }}
              className={`py-2 rounded-2xl text-xs md:text-sm font-extrabold border-2 flex items-center justify-center gap-1.5 transition-all ${
                mode === 'wardrobe'
                  ? 'bg-candy-pink text-white border-pink-200 shadow-md'
                  : 'bg-plum-950/80 text-purple-200 border-white/10 hover:border-white/25'
              }`}
            >
              <span>👗</span>
              <span>{locale === 'pl' ? 'Szafa' : locale === 'nl' ? 'Kast' : 'Wardrobe'}</span>
              <span className="text-[10px] opacity-85">({totalOwned})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sfx.pop();
                setMode('shop');
                if (tab === 'cats') setTab('clothes');
              }}
              className={`py-2 rounded-2xl text-xs md:text-sm font-extrabold border-2 flex items-center justify-center gap-1.5 transition-all ${
                mode === 'shop'
                  ? 'bg-candy-gold text-plum-950 border-yellow-100 shadow-md'
                  : 'bg-plum-950/80 text-purple-200 border-white/10 hover:border-white/25'
              }`}
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{locale === 'pl' ? 'Sklep' : locale === 'nl' ? 'Winkel' : 'Shop'}</span>
              <span className="text-[10px] opacity-85">({totalUnowned})</span>
            </button>
          </div>

          {/* Unified Single Booster Banner in Shop Mode (no 4-series split!) */}
          {mode === 'shop' && totalUnowned > 0 && (
            <button
              type="button"
              onClick={handleOpenUnifiedBooster}
              disabled={profile.stars < FASHION_BOOSTER_COST}
              className="shrink-0 w-full rounded-2xl p-2.5 bg-gradient-to-r from-candy-pink via-candy-purple to-indigo-500 border-2 border-white/40 shadow-lg flex items-center justify-between gap-2 active:scale-[0.98] transition-transform disabled:opacity-50"
            >
              <div className="flex items-center gap-2 text-left">
                <span className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center text-xl">
                  🎁
                </span>
                <div>
                  <div className="text-xs md:text-sm font-extrabold text-white leading-tight">
                    {locale === 'pl'
                      ? 'Losowy Booster Mody'
                      : locale === 'nl'
                      ? 'Willekeurige Mode Booster'
                      : 'Random Fashion Booster'}
                  </div>
                  <div className="text-[10px] text-pink-100">
                    {locale === 'pl'
                      ? '1 nowy ciuszek ze wszystkich kategorii (bez duplikatów)'
                      : locale === 'nl'
                      ? '1 nieuw item uit alle categorieën'
                      : '1 new item from all categories (no duplicates)'}
                  </div>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 bg-plum-950/80 text-candy-gold font-extrabold text-xs px-2.5 py-1.5 rounded-xl border border-candy-gold/40">
                <Star className="w-3.5 h-3.5 fill-candy-gold" />
                {FASHION_BOOSTER_COST}
              </span>
            </button>
          )}

          {/* Category Tabs */}
          <div className="grid grid-cols-6 gap-1.5 shrink-0">
            {TABS.map((tb) => {
              if (mode === 'shop' && tb.id === 'cats') {
                return (
                  <div
                    key={tb.id}
                    className="py-2 rounded-2xl text-xl flex items-center justify-center bg-plum-950/30 border-2 border-white/5 opacity-30"
                  >
                    {tb.emoji}
                  </div>
                );
              }
              const active = tab === tb.id;
              return (
                <button
                  key={tb.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setTab(tb.id);
                  }}
                  className={`py-2 rounded-2xl text-xl md:text-2xl flex items-center justify-center border-2 transition-all ${
                    active
                      ? 'bg-candy-pink border-pink-200 shadow scale-105'
                      : 'bg-plum-950/75 border-white/10 opacity-75 hover:opacity-100'
                  }`}
                >
                  {tb.emoji}
                </button>
              );
            })}
          </div>

          {/* Grid of Cats or Wardrobe/Shop Items */}
          <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {mode === 'wardrobe' && tab === 'cats' ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {unlockedCats.map((cat) => {
                  const selected = outfit.catId === cat.id;
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => {
                        sfx.pop();
                        pulseKitty();
                        onChangeOutfit({ ...outfit, catId: cat.id });
                      }}
                      className={`relative rounded-2xl p-2 flex flex-col items-center border-2 transition-all ${
                        selected
                          ? 'bg-candy-purple/40 border-candy-mint shadow-md'
                          : 'bg-plum-950/80 border-white/10 hover:border-candy-pink/50'
                      }`}
                    >
                      {selected && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                      <NeocatArt visual={cat.visual} className="w-14 h-14" />
                      <span className="text-[11px] font-bold text-white truncate w-full text-center mt-1">
                        {cat.name[locale]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            ) : displayItems.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-8 text-purple-200/80 gap-2">
                <Sparkles className="w-8 h-8 text-candy-gold" />
                <p className="text-sm font-bold">
                  {locale === 'pl'
                    ? 'Masz już wszystko z tej kategorii!'
                    : locale === 'nl'
                    ? 'Je hebt alles uit deze categorie!'
                    : 'You own everything in this category!'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {displayItems.map((item) => {
                  const owned = isDressItemOwned(item.id, unlockedFashion);
                  const equipped = outfit[item.slot] === item.id;
                  return (
                    <motion.button
                      key={item.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => handleToggleItem(item)}
                      className={`relative rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1 border-2 transition-all ${
                        equipped
                          ? 'bg-candy-purple/45 border-candy-mint shadow-md'
                          : owned
                          ? 'bg-plum-950/80 border-white/15 hover:border-candy-pink/50'
                          : 'bg-plum-950/65 border-candy-gold/25 hover:border-candy-gold/70'
                      }`}
                    >
                      {equipped && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                      {!owned && (
                        <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-plum-900/95 border border-candy-gold/50 text-candy-gold text-[9px] font-extrabold flex items-center gap-0.5">
                          <Lock className="w-2.5 h-2.5" />
                          <span>{SINGLE_ITEM_COST}⭐</span>
                        </div>
                      )}

                      <span
                        className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl shadow-inner border border-white/10"
                        style={{ backgroundColor: item.color ? `${item.color}33` : 'rgba(255,255,255,0.06)' }}
                      >
                        {item.emoji}
                      </span>
                      <span className="text-[11px] font-bold text-white truncate w-full text-center">
                        {item.label[locale]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-between text-[11px] font-bold text-purple-200/80 shrink-0 px-1">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-candy-gold" />
              {totalOwned} / {DRESS_ITEMS.length} 👗
            </span>
            <span>{unlockedCats.length} / {CAT_CARDS.length} 🐱</span>
          </div>
        </div>
      </div>

      {/* Inline Purchase Modal (stays inside DressUpStudio!) */}
      <AnimatePresence>
        {buyPreviewItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setBuyPreviewItem(null)}
          >
            <motion.div
              initial={{ scale: 0.9, y: 12 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-plum-900 border-2 border-candy-gold/50 rounded-3xl p-5 shadow-2xl text-center relative"
            >
              <button
                type="button"
                onClick={() => setBuyPreviewItem(null)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-plum-800 text-purple-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
              <div
                className="w-16 h-16 mx-auto rounded-2xl flex items-center justify-center text-4xl border-2 border-white/20 mb-3"
                style={{ backgroundColor: buyPreviewItem.color ? `${buyPreviewItem.color}44` : '#2B1B45' }}
              >
                {buyPreviewItem.emoji}
              </div>
              <h3 className="text-lg font-extrabold text-white mb-1">
                {buyPreviewItem.label[locale]}
              </h3>
              <p className="text-xs text-purple-200 mb-4">
                {locale === 'pl'
                  ? `Masz ⭐ ${profile.stars}`
                  : locale === 'nl'
                  ? `Je hebt ⭐ ${profile.stars}`
                  : `You have ⭐ ${profile.stars}`}
              </p>
              <GameButton
                variant="gold"
                onClick={() => handleBuyPreview(true)}
                disabled={profile.stars < SINGLE_ITEM_COST}
                className="w-full py-3 text-sm font-extrabold"
              >
                {profile.stars >= SINGLE_ITEM_COST
                  ? locale === 'pl'
                    ? `Kup i załóż (⭐ ${SINGLE_ITEM_COST})`
                    : locale === 'nl'
                    ? `Koop & draag (⭐ ${SINGLE_ITEM_COST})`
                    : `Buy & Wear (⭐ ${SINGLE_ITEM_COST})`
                  : locale === 'pl'
                  ? `Potrzebujesz ⭐ ${SINGLE_ITEM_COST}`
                  : `Need ⭐ ${SINGLE_ITEM_COST}`}
              </GameButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Unified Booster Reveal Modal */}
      <AnimatePresence>
        {wonBoosterItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setWonBoosterItem(null)}
          >
            <motion.div
              initial={{ scale: 0.8, rotate: -4 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-plum-900 border-2 border-candy-pink rounded-3xl p-5 shadow-2xl text-center"
            >
              <div className="inline-flex items-center gap-1 bg-candy-gold text-plum-950 text-xs font-extrabold px-3 py-1 rounded-full mb-3">
                <Gift className="w-3.5 h-3.5" />
                {locale === 'pl' ? 'NOWY CIUSZEK!' : locale === 'nl' ? 'NIEUW ITEM!' : 'NEW ITEM!'}
              </div>
              <div
                className="w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-5xl border-2 border-white/30 mb-3"
                style={{ backgroundColor: wonBoosterItem.color ? `${wonBoosterItem.color}44` : '#2B1B45' }}
              >
                {wonBoosterItem.emoji}
              </div>
              <h3 className="text-lg font-extrabold text-white mb-4">
                {wonBoosterItem.label[locale]}
              </h3>
              <div className="flex gap-2">
                <GameButton
                  variant="mint"
                  onClick={() => {
                    pulseKitty();
                    applyItemToOutfit(wonBoosterItem);
                    setWonBoosterItem(null);
                  }}
                  className="flex-1 py-2.5 text-sm font-extrabold"
                >
                  {locale === 'pl' ? 'Załóż teraz!' : locale === 'nl' ? 'Draag nu!' : 'Wear now!'}
                </GameButton>
                <GameButton
                  variant="dark"
                  onClick={() => setWonBoosterItem(null)}
                  className="px-4 py-2.5 text-sm"
                >
                  OK
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
