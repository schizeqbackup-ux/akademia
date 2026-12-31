import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  Dices,
  Gift,
  Lock,
  RotateCcw,
  Sparkles,
  UserCheck,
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
  getItemsBySlots,
  isDressItemOwned,
} from '../../content/fashionCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onChangeOutfit: (next: EquippedOutfit) => void;
  onSetCustomAvatar: () => void;
  onOpenFashionShop: () => void;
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
  onChangeOutfit,
  onSetCustomAvatar,
  onOpenFashionShop,
  onExit,
}) => {
  const locale = profile.locale;
  const outfit = profile.equippedOutfit;
  const unlockedFashion = profile.unlockedFashionIds ?? [];
  const unlockedCats = CAT_CARDS.filter((c) => (profile.catCardTiers?.[c.id] ?? 0) > 0);

  const [tab, setTab] = useState<StudioTab>('clothes');
  const [bounceKey, setBounceKey] = useState(0);
  const [showHearts, setShowHearts] = useState(false);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  const pulseKitty = () => {
    setBounceKey((k) => k + 1);
  };

  const handleTapKitty = () => {
    sfx.success();
    pulseKitty();
    setShowHearts(true);
    window.setTimeout(() => setShowHearts(false), 800);
  };

  const handleToggleItem = (item: DressItemDef) => {
    if (!isDressItemOwned(item.id, unlockedFashion)) {
      sfx.error();
      onOpenFashionShop();
      return;
    }

    sfx.pop();
    pulseKitty();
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
      // Independent toggle ON/OFF: head, shoes, glasses, wings, handheld, neck, aura
      next[item.slot] = next[item.slot] === item.id ? '' : item.id;
    }

    onChangeOutfit(next);
  };

  const handleRandomize = () => {
    sfx.fanfare();
    pulseKitty();
    const pickOwned = (slot: DressItemDef['slot'], allowEmpty = false): string => {
      const owned = DRESS_ITEMS.filter(
        (i) => i.slot === slot && isDressItemOwned(i.id, unlockedFashion)
      );
      if (owned.length === 0) return '';
      if (allowEmpty && Math.random() < 0.35) return '';
      return owned[Math.floor(Math.random() * owned.length)].id;
    };

    const useDress = Math.random() < 0.6;
    const randCat =
      unlockedCats[Math.floor(Math.random() * unlockedCats.length)]?.id ?? outfit.catId;

    onChangeOutfit({
      catId: randCat,
      eyes: pickOwned('eyes'),
      mouth: pickOwned('mouth'),
      head: pickOwned('head', true),
      dress: useDress ? pickOwned('dress') : '',
      top: useDress ? '' : pickOwned('top'),
      bottom: useDress ? '' : pickOwned('bottom'),
      shoes: pickOwned('shoes', true),
      glasses: pickOwned('glasses', true),
      wings: pickOwned('wings', true),
      handheld: pickOwned('handheld', true),
      neck: pickOwned('neck', true),
      aura: pickOwned('aura', true),
      scene: pickOwned('scene'),
    });
  };

  const handleClear = () => {
    sfx.back();
    pulseKitty();
    onChangeOutfit({
      ...DEFAULT_EQUIPPED_OUTFIT,
      catId: outfit.catId,
      head: '',
      dress: '',
      top: '',
      bottom: '',
      shoes: '',
      glasses: '',
      wings: '',
      handheld: '',
      neck: '',
      aura: '',
      scene: outfit.scene,
    });
  };

  const tabItems: DressItemDef[] =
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

  const isCustomAvatar = profile.activeAvatarId === 'custom-kitty';

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-6xl mx-auto px-3 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Compact Icon Header */}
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
          <GameButton
            variant="gold"
            onClick={() => {
              sfx.pop();
              onOpenFashionShop();
            }}
            className="px-3 py-2"
            aria-label="Fashion Boosters"
          >
            <Gift className="w-5 h-5" />
          </GameButton>
        </div>
      </div>

      {/* Main 2-Column PC Layout */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Animated Chibi Kitty Stage */}
        <div className="md:col-span-6 flex items-center justify-center my-1">
          <motion.button
            type="button"
            key={bounceKey}
            initial={{ scale: 0.96 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            onClick={handleTapKitty}
            className="relative w-full max-w-[300px] md:max-w-[460px] aspect-[12/13] rounded-[2.2rem] border-4 border-white/25 shadow-2xl overflow-hidden cursor-pointer focus:outline-none"
          >
            <AnimatedKitty outfit={outfit} showScene animate className="w-full h-full" />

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

        {/* Multi-Slot Wardrobe Panel */}
        <div className="md:col-span-6 bg-plum-900/90 border border-white/10 rounded-3xl p-3 md:p-4 shadow-xl flex flex-col gap-3 min-h-0 flex-1 md:max-h-[500px]">
          {/* 6 Big Emoji Tabs */}
          <div className="grid grid-cols-6 gap-1.5 shrink-0">
            {TABS.map((tb) => {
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

          {/* Grid of Cats or Wardrobe Items */}
          <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {tab === 'cats' ? (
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
            ) : (
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {tabItems.map((item) => {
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
                          : 'bg-plum-950/50 border-white/5 opacity-60'
                      }`}
                    >
                      {equipped && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                      {!owned && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-black/50 text-candy-gold flex items-center justify-center">
                          <Lock className="w-3 h-3" />
                        </div>
                      )}

                      <span className="text-3xl">{item.emoji}</span>
                      <span className="text-[11px] font-bold text-white truncate w-full text-center">
                        {item.label[locale]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-purple-300/80 shrink-0">
            <Sparkles className="w-3.5 h-3.5 text-candy-gold" />
            <span>{unlockedCats.length} / {CAT_CARDS.length} 🐱</span>
          </div>
        </div>
      </div>
    </div>
  );
};
