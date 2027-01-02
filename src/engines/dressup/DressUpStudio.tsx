import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Ban,
  Camera,
  Check,
  Dices,
  Gift,
  Lock,
  Minus,
  Plus,
  RotateCcw,
  Sparkles,
  Star,
  UserCheck,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CardTier,
  DressItemDef,
  DressSlot,
  EquippedOutfit,
  FashionBoosterRollResult,
  ItemFinish,
  PlayerProfile,
} from '../../core/types';
import { CAT_CARD_BY_ID, CAT_CARDS } from '../../content/catAlbum';
import {
  DEFAULT_EQUIPPED_OUTFIT,
  DRESS_ITEM_BY_ID,
  DRESS_ITEMS,
  FASHION_BOOSTER_COST,
  SINGLE_ITEM_COST,
  getItemsBySlots,
  isDressItemOwned,
} from '../../content/fashionCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';
import { GameButton } from '../../shared/components/GameButton';
import { getTierBadgeClasses, getTierLabel } from '../../shared/components/CardFrame';
import { sfx } from '../../shared/utils/audio';
import { ITEM_FINISH_BY_ID } from '../../content/itemFinishes';

interface Props {
  profile: PlayerProfile;
  initialMode?: 'wardrobe' | 'shop';
  onChangeOutfit: (next: EquippedOutfit) => void;
  onSetCustomAvatar: () => void;
  onUnlockSingleItem: (itemId: string, cost: number) => void;
  onBuyAnyFashionBooster: () => FashionBoosterRollResult | null;
  onSaveOutfitToGallery: (outfit: EquippedOutfit, title: string) => void;
  onChangeItemFinish: (itemId: string, finish: ItemFinish) => void;
  onExit: () => void;
}

type StudioTab =
  | 'cats'
  | 'face'
  | 'head'
  | 'dress'
  | 'top'
  | 'bottom'
  | 'shoes'
  | 'extras'
  | 'scenes';

const TABS: { id: StudioTab; emoji: string; slots?: DressSlot[]; removable?: boolean }[] = [
  { id: 'cats', emoji: '🐱' },
  { id: 'face', emoji: '😊', slots: ['eyes', 'mouth'] },
  { id: 'head', emoji: '👑', slots: ['head'], removable: true },
  { id: 'dress', emoji: '👗', slots: ['dress'], removable: true },
  { id: 'top', emoji: '👕', slots: ['top'], removable: true },
  { id: 'bottom', emoji: '👖', slots: ['bottom'], removable: true },
  { id: 'shoes', emoji: '👟', slots: ['shoes'], removable: true },
  { id: 'extras', emoji: '✨', slots: ['glasses', 'wings', 'handheld', 'neck', 'aura'], removable: true },
  { id: 'scenes', emoji: '🏞️', slots: ['scene'], removable: true },
];

const SLOT_VIEWBOX: Record<DressSlot, string> = {
  head: '46 8 148 140',
  eyes: '64 56 112 92',
  mouth: '64 56 112 92',
  glasses: '64 56 112 92',
  dress: '56 126 128 114',
  top: '60 124 120 84',
  bottom: '68 164 104 68',
  shoes: '70 198 100 50',
  wings: '12 104 216 126',
  neck: '72 118 96 58',
  handheld: '134 126 92 100',
  aura: '16 20 208 228',
  scene: '0 0 240 260',
};

const BASE_PREVIEW_OUTFIT: EquippedOutfit = {
  catId: 'cat-classic-1',
  eyes: 'eyes-happy',
  mouth: 'mouth-smile',
  head: '',
  top: '',
  bottom: '',
  dress: '',
  shoes: '',
  glasses: '',
  wings: '',
  handheld: '',
  neck: '',
  aura: '',
  scene: '',
};

const ItemThumbnail = React.memo<{
  item: DressItemDef;
  finish?: ItemFinish;
}>(({ item, finish }) => {
  const previewOutfit = useMemo<EquippedOutfit>(() => {
    if (item.slot === 'eyes') return { ...BASE_PREVIEW_OUTFIT, eyes: item.id };
    if (item.slot === 'mouth') return { ...BASE_PREVIEW_OUTFIT, mouth: item.id };
    if (item.slot === 'scene') return { ...BASE_PREVIEW_OUTFIT, scene: item.id };
    return {
      ...BASE_PREVIEW_OUTFIT,
      [item.slot]: item.id,
    };
  }, [item.id, item.slot]);

  const finishes = useMemo<Record<string, ItemFinish> | undefined>(
    () => (finish && finish !== 'none' ? { [item.id]: finish } : undefined),
    [item.id, finish]
  );

  return (
    <AnimatedKitty
      outfit={previewOutfit}
      catTier={1}
      itemFinishes={finishes}
      showScene={item.slot === 'scene'}
      sceneOnly={item.slot === 'scene'}
      animate={false}
      disableScale
      viewBoxOverride={SLOT_VIEWBOX[item.slot]}
      className="w-full h-full"
    />
  );
});

export const DressUpStudio: React.FC<Props> = ({
  profile,
  initialMode = 'wardrobe',
  onChangeOutfit,
  onSetCustomAvatar,
  onUnlockSingleItem,
  onBuyAnyFashionBooster,
  onSaveOutfitToGallery,
  onChangeItemFinish,
  onExit,
}) => {
  const locale = profile.locale;
  const outfit = profile.equippedOutfit;
  const unlockedFashion = profile.unlockedFashionIds ?? [];
  const unlockedCats = CAT_CARDS.filter((c) => (profile.catCardTiers?.[c.id] ?? 0) > 0);
  const currentCat = CAT_CARD_BY_ID[outfit.catId] ?? CAT_CARDS[0];
  const currentCatMaxTier: CardTier = (profile.catCardTiers?.[currentCat.id] ?? 1) as CardTier;
  const activeCatTier: CardTier = outfit.catTierOverride
    ? (Math.min(outfit.catTierOverride, currentCatMaxTier) as CardTier)
    : currentCatMaxTier;
  const displayName = (profile.childName && profile.childName.trim()) || currentCat.name[locale];

  const [tab, setTab] = useState<StudioTab>('dress');
  const [bounceKey, setBounceKey] = useState(0);
  const [showHearts, setShowHearts] = useState(false);
  const [justSnapped, setJustSnapped] = useState(false);
  const [boosterModalOpen, setBoosterModalOpen] = useState(initialMode === 'shop');
  const [wonBooster, setWonBooster] = useState<FashionBoosterRollResult | null>(null);
  const [lastSelectedItemId, setLastSelectedItemId] = useState<string>('');
  const [tryOn, setTryOn] = useState<Partial<EquippedOutfit>>({});

  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const stageBoxRef = useRef<HTMLDivElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const dragOriginRef = useRef<{ x: number; y: number; panX: number; panY: number; moved: boolean } | null>(null);
  const pinchOriginRef = useRef<{ dist: number; zoom: number } | null>(null);

  const clampZoom = (z: number) => Math.min(2.6, Math.max(1, Math.round(z * 100) / 100));
  const clampPan = (nx: number, ny: number, z: number) => {
    const box = stageBoxRef.current;
    if (!box || z <= 1.01) return { x: 0, y: 0 };
    const maxX = ((z - 1) * box.clientWidth) / 2;
    const maxY = ((z - 1) * box.clientHeight) / 2;
    return {
      x: Math.max(-maxX, Math.min(maxX, nx)),
      y: Math.max(-maxY, Math.min(maxY, ny)),
    };
  };

  const applyZoom = (nextZ: number) => {
    const clamped = clampZoom(nextZ);
    setZoom(clamped);
    setPan((prev) => clampPan(prev.x, prev.y, clamped));
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (wonBooster) setWonBooster(null);
        else if (boosterModalOpen) setBoosterModalOpen(false);
        else if (Object.keys(tryOn).length > 0) setTryOn({});
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [wonBooster, boosterModalOpen, tryOn, onExit]);

  const pulseKitty = () => setBounceKey((k) => k + 1);

  const handleTapKitty = () => {
    sfx.pop();
    pulseKitty();
    setShowHearts(true);
    window.setTimeout(() => setShowHearts(false), 750);
  };

  const stageOutfit: EquippedOutfit = useMemo(() => {
    const merged: EquippedOutfit = { ...outfit, ...tryOn };
    if (tryOn.dress) {
      merged.top = '';
      merged.bottom = '';
    } else if (tryOn.top || tryOn.bottom) {
      merged.dress = '';
    }
    return merged;
  }, [outfit, tryOn]);

  const pendingTryOnIds = useMemo(() => {
    const ids = new Set<string>();
    const slots: DressSlot[] = [
      'eyes', 'mouth', 'head', 'dress', 'top', 'bottom', 'shoes',
      'glasses', 'wings', 'handheld', 'neck', 'aura', 'scene',
    ];
    for (const s of slots) {
      const val = tryOn[s];
      if (val && !isDressItemOwned(val, unlockedFashion)) {
        ids.add(val);
      }
    }
    return Array.from(ids);
  }, [tryOn, unlockedFashion]);

  const totalTryOnCost = pendingTryOnIds.length * SINGLE_ITEM_COST;

  const isItemActiveOnStage = (item: DressItemDef): boolean => {
    return stageOutfit[item.slot] === item.id;
  };

  const applyItemToOutfit = (base: EquippedOutfit, item: DressItemDef): EquippedOutfit => {
    const next: EquippedOutfit = { ...base };
    if (item.slot === 'eyes') next.eyes = item.id;
    else if (item.slot === 'mouth') next.mouth = item.id;
    else if (item.slot === 'dress') {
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
    return next;
  };

  const handleClickItem = (item: DressItemDef) => {
    const owned = isDressItemOwned(item.id, unlockedFashion);
    sfx.pop();
    pulseKitty();
    setLastSelectedItemId(item.id);

    if (owned) {
      setTryOn((prev) => {
        const copy = { ...prev };
        delete copy[item.slot];
        if (item.slot === 'dress') {
          delete copy.top;
          delete copy.bottom;
        } else if (item.slot === 'top' || item.slot === 'bottom') {
          delete copy.dress;
        }
        return copy;
      });
      onChangeOutfit(applyItemToOutfit(outfit, item));
    } else {
      setTryOn((prev) => {
        const copy = { ...prev };
        if (copy[item.slot] === item.id) {
          delete copy[item.slot];
        } else {
          copy[item.slot] = item.id;
          if (item.slot === 'dress') {
            delete copy.top;
            delete copy.bottom;
          } else if (item.slot === 'top' || item.slot === 'bottom') {
            delete copy.dress;
          }
        }
        return copy;
      });
    }
  };

  const handleRemoveCurrentCategory = () => {
    const tabMeta = TABS.find((t) => t.id === tab);
    if (!tabMeta?.slots) return;
    sfx.back();
    pulseKitty();
    const nextOutfit: EquippedOutfit = { ...outfit };
    const nextTryOn: Partial<EquippedOutfit> = { ...tryOn };
    for (const s of tabMeta.slots) {
      if (s === 'eyes' || s === 'mouth') continue;
      nextOutfit[s] = '';
      delete nextTryOn[s];
    }
    setTryOn(nextTryOn);
    onChangeOutfit(nextOutfit);
  };

  const handleBuyAllTryOn = () => {
    if (pendingTryOnIds.length === 0 || profile.stars < totalTryOnCost) {
      sfx.error();
      return;
    }
    sfx.fanfare();
    for (const id of pendingTryOnIds) {
      onUnlockSingleItem(id, SINGLE_ITEM_COST);
    }
    onChangeOutfit(stageOutfit);
    setTryOn({});
    pulseKitty();
  };

  const handleRandomize = () => {
    sfx.pop();
    pulseKitty();
    setTryOn({});
    const pickOwned = (slot: DressSlot): string => {
      const items = DRESS_ITEMS.filter((i) => i.slot === slot && isDressItemOwned(i.id, unlockedFashion));
      if (items.length === 0) return '';
      return items[Math.floor(Math.random() * items.length)].id;
    };
    const useDress = Math.random() > 0.35;
    const randCat = unlockedCats[Math.floor(Math.random() * unlockedCats.length)] ?? currentCat;
    const next: EquippedOutfit = {
      catId: randCat.id,
      eyes: pickOwned('eyes') || 'eyes-happy',
      mouth: pickOwned('mouth') || 'mouth-cat',
      head: Math.random() > 0.2 ? pickOwned('head') : '',
      dress: useDress ? pickOwned('dress') : '',
      top: !useDress ? pickOwned('top') : '',
      bottom: !useDress ? pickOwned('bottom') : '',
      shoes: pickOwned('shoes'),
      glasses: Math.random() > 0.5 ? pickOwned('glasses') : '',
      wings: Math.random() > 0.4 ? pickOwned('wings') : '',
      handheld: Math.random() > 0.4 ? pickOwned('handheld') : '',
      neck: Math.random() > 0.45 ? pickOwned('neck') : '',
      aura: Math.random() > 0.45 ? pickOwned('aura') : '',
      scene: pickOwned('scene'),
    };
    onChangeOutfit(next);
  };

  const handleReset = () => {
    sfx.back();
    pulseKitty();
    setTryOn({});
    onChangeOutfit({ ...DEFAULT_EQUIPPED_OUTFIT, catId: outfit.catId });
  };

  const handleSnapPhoto = () => {
    sfx.fanfare();
    setJustSnapped(true);
    const title = `${displayName} · ${new Date().toLocaleDateString(locale)}`;
    onSaveOutfitToGallery(outfit, title);
    window.setTimeout(() => setJustSnapped(false), 650);
  };

  const handleOpenBooster = () => {
    const res = onBuyAnyFashionBooster();
    if (!res) {
      sfx.error();
      return;
    }
    sfx.fanfare();
    setWonBooster(res);
  };

  const handleEquipWonBooster = () => {
    if (!wonBooster) return;
    sfx.pop();
    pulseKitty();
    const item = wonBooster.item;
    setTryOn((prev) => {
      const copy = { ...prev };
      delete copy[item.slot];
      return copy;
    });
    onChangeOutfit(applyItemToOutfit(outfit, item));
    setWonBooster(null);
    setBoosterModalOpen(false);
  };

  const activeTabMeta = TABS.find((t) => t.id === tab)!;
  const tabItems = useMemo(() => {
    if (!activeTabMeta.slots) return [];
    const list = getItemsBySlots(activeTabMeta.slots);
    const owned = list.filter((i) => isDressItemOwned(i.id, unlockedFashion));
    const locked = list.filter((i) => !isDressItemOwned(i.id, unlockedFashion));
    return [...owned, ...locked];
  }, [activeTabMeta, unlockedFashion]);

  const activeSelectedDef = lastSelectedItemId ? DRESS_ITEM_BY_ID[lastSelectedItemId] : undefined;
  const selectedFinishes = lastSelectedItemId
    ? profile.unlockedItemFinishes?.[lastSelectedItemId] ?? []
    : [];
  const activeSelectedFinish: ItemFinish = lastSelectedItemId
    ? profile.itemFinishes?.[lastSelectedItemId] ?? 'none'
    : 'none';

  const ownedCount = DRESS_ITEMS.filter((i) => isDressItemOwned(i.id, unlockedFashion)).length;

  return (
    <div className="flex flex-col h-full w-full max-w-full md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-2.5 md:px-6 lg:px-8 pb-2.5 md:pb-4 pt-1 overflow-hidden">
      <div className="flex items-center justify-between gap-2 mb-1.5 md:mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton
            variant="gold"
            onClick={() => {
              sfx.pop();
              setBoosterModalOpen(true);
            }}
            className="px-3 py-2 text-xs md:text-sm font-extrabold"
          >
            <Gift className="w-4 h-4" />
            <span className="hidden sm:inline">
              {locale === 'pl' ? 'Boostery' : locale === 'nl' ? 'Boosters' : 'Boosters'}
            </span>
          </GameButton>

          <GameButton
            variant="pink"
            onClick={handleSnapPhoto}
            className="px-2.5 md:px-3 py-2"
            aria-label={locale === 'pl' ? 'Zapisz zdjęcie do Galerii' : locale === 'nl' ? 'Foto opslaan' : 'Save photo'}
          >
            <Camera className="w-4 h-4" />
          </GameButton>

          <GameButton
            variant="purple"
            onClick={handleRandomize}
            className="px-2.5 md:px-3 py-2"
            aria-label={locale === 'pl' ? 'Losuj stylówkę' : locale === 'nl' ? 'Willekeurig' : 'Randomize'}
          >
            <Dices className="w-4 h-4" />
          </GameButton>

          <GameButton
            variant="dark"
            onClick={handleReset}
            className="px-2.5 md:px-3 py-2"
            aria-label={locale === 'pl' ? 'Wyczyść' : locale === 'nl' ? 'Reset' : 'Reset'}
          >
            <RotateCcw className="w-4 h-4 text-purple-200" />
          </GameButton>

          <GameButton
            variant={profile.activeAvatarId === 'custom-kitty' ? 'mint' : 'dark'}
            onClick={() => {
              sfx.success();
              onSetCustomAvatar();
            }}
            className="px-2.5 md:px-3 py-2"
            aria-label={locale === 'pl' ? 'Ustaw jako awatar' : locale === 'nl' ? 'Als avatar' : 'Set as avatar'}
          >
            <UserCheck className="w-4 h-4" />
          </GameButton>
        </div>
      </div>

      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0 gap-2">
        {/* Left / Top: Animated Kitty Live Stage */}
        <div className="md:col-span-5 flex flex-col items-center justify-center shrink-0 gap-1.5 md:gap-2.5">
          <div className="relative pt-2.5 select-none hidden sm:block">
            <svg
              viewBox="0 0 180 28"
              className="w-36 md:w-44 h-6 absolute -top-0.5 left-1/2 -translate-x-1/2 pointer-events-none drop-shadow"
              aria-hidden="true"
            >
              <path
                d="M28 28 C25 10 33 2 44 5 C53 8 61 17 65 28 Z"
                fill="#2B1B45"
                stroke="#F472B6"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M36 25 C35 15 39 10 45 12 C50 14 54 19 56 25 Z" fill="#F9A8D4" />
              <path
                d="M152 28 C155 10 147 2 136 5 C127 8 119 17 115 28 Z"
                fill="#2B1B45"
                stroke="#F472B6"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path d="M144 25 C145 15 141 10 135 12 C130 14 126 19 124 25 Z" fill="#F9A8D4" />
            </svg>
            <div className="p-[2.5px] rounded-full bg-gradient-to-r from-candy-pink via-pink-300 to-candy-gold shadow-lg">
              <div className="bg-plum-900 rounded-full px-5 py-1 md:py-1.5 flex items-center gap-2.5">
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-pink-300 shrink-0" fill="currentColor" aria-hidden="true">
                  <circle cx="6.5" cy="9" r="2.2" />
                  <circle cx="10.2" cy="6" r="2.2" />
                  <circle cx="14.2" cy="6" r="2.2" />
                  <circle cx="17.8" cy="9" r="2.2" />
                  <path d="M12 10.5 C8.8 10.5 6.8 13.4 7.5 16.2 C8 18.2 10 19 12 19 C14 19 16 18.2 16.5 16.2 C17.2 13.4 15.2 10.5 12 10.5 Z" />
                </svg>
                <span className="text-sm md:text-lg font-extrabold text-white tracking-wide truncate max-w-[180px] md:max-w-[240px]">
                  {displayName}
                </span>
                <svg viewBox="0 0 24 24" className="w-4 h-4 text-pink-300 shrink-0" fill="currentColor" aria-hidden="true">
                  <circle cx="6.5" cy="9" r="2.2" />
                  <circle cx="10.2" cy="6" r="2.2" />
                  <circle cx="14.2" cy="6" r="2.2" />
                  <circle cx="17.8" cy="9" r="2.2" />
                  <path d="M12 10.5 C8.8 10.5 6.8 13.4 7.5 16.2 C8 18.2 10 19 12 19 C14 19 16 18.2 16.5 16.2 C17.2 13.4 15.2 10.5 12 10.5 Z" />
                </svg>
              </div>
            </div>
          </div>

          <div
            ref={stageBoxRef}
            onWheel={(e) => {
              e.preventDefault();
              const delta = e.deltaY < 0 ? 0.2 : -0.2;
              applyZoom(zoom + delta);
            }}
            onPointerDown={(e) => {
              (e.currentTarget as HTMLDivElement).setPointerCapture(e.pointerId);
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2) {
                const pts = Array.from(pointersRef.current.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                pinchOriginRef.current = { dist: Math.max(1, dist), zoom };
                dragOriginRef.current = null;
              } else if (pointersRef.current.size === 1) {
                dragOriginRef.current = {
                  x: e.clientX,
                  y: e.clientY,
                  panX: pan.x,
                  panY: pan.y,
                  moved: false,
                };
              }
            }}
            onPointerMove={(e) => {
              if (!pointersRef.current.has(e.pointerId)) return;
              pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
              if (pointersRef.current.size === 2 && pinchOriginRef.current) {
                const pts = Array.from(pointersRef.current.values());
                const dist = Math.hypot(pts[0].x - pts[1].x, pts[0].y - pts[1].y);
                const nextZ = clampZoom(pinchOriginRef.current.zoom * (dist / pinchOriginRef.current.dist));
                setZoom(nextZ);
                setPan((prev) => clampPan(prev.x, prev.y, nextZ));
              } else if (pointersRef.current.size === 1 && dragOriginRef.current) {
                const dx = e.clientX - dragOriginRef.current.x;
                const dy = e.clientY - dragOriginRef.current.y;
                if (Math.hypot(dx, dy) > 7) {
                  dragOriginRef.current.moved = true;
                }
                if (zoom > 1.01) {
                  setPan(clampPan(dragOriginRef.current.panX + dx, dragOriginRef.current.panY + dy, zoom));
                }
              }
            }}
            onPointerUp={(e) => {
              const wasTap =
                pointersRef.current.size === 1 &&
                dragOriginRef.current &&
                !dragOriginRef.current.moved;
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchOriginRef.current = null;
              if (pointersRef.current.size === 0) dragOriginRef.current = null;
              if (wasTap) handleTapKitty();
            }}
            onPointerCancel={(e) => {
              pointersRef.current.delete(e.pointerId);
              if (pointersRef.current.size < 2) pinchOriginRef.current = null;
              if (pointersRef.current.size === 0) dragOriginRef.current = null;
            }}
            className={`relative w-full max-w-[240px] sm:max-w-[300px] md:max-w-[500px] lg:max-w-[560px] max-h-[36vh] md:max-h-[72vh] aspect-[12/13] rounded-[2rem] md:rounded-[2.2rem] border-4 border-white/75 shadow-2xl overflow-hidden bg-plum-900 select-none touch-none ${
              zoom > 1.01 ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
            }`}
          >
            <motion.div
              key={bounceKey}
              initial={{ scale: 0.96 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 360, damping: 18 }}
              className="w-full h-full"
            >
              <div
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: dragOriginRef.current?.moved || pinchOriginRef.current ? 'none' : 'transform 160ms ease-out',
                }}
                className="w-full h-full origin-center"
              >
                <AnimatedKitty
                  outfit={stageOutfit}
                  catTier={activeCatTier}
                  itemFinishes={profile.itemFinishes}
                  showScene
                  animate
                  className="w-full h-full"
                />
              </div>
            </motion.div>

            <div
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="absolute bottom-2.5 right-2.5 z-20 flex items-center gap-1 p-1 rounded-2xl bg-plum-950/85 border-2 border-white/35 shadow-lg backdrop-blur-sm"
            >
              <button
                type="button"
                disabled={zoom <= 1.01}
                onClick={() => {
                  sfx.pop();
                  applyZoom(zoom - 0.35);
                }}
                aria-label="Zoom out"
                className="w-7 h-7 rounded-xl bg-plum-800 hover:bg-plum-700 disabled:opacity-35 text-white flex items-center justify-center active:scale-90 transition-transform"
              >
                <Minus className="w-4 h-4" />
              </button>

              {zoom > 1.01 ? (
                <button
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setZoom(1);
                    setPan({ x: 0, y: 0 });
                  }}
                  aria-label="Reset zoom"
                  className="px-2 h-7 rounded-xl bg-candy-pink text-white text-[11px] font-extrabold active:scale-90 transition-transform"
                >
                  {Math.round(zoom * 100)}%
                </button>
              ) : (
                <span className="px-1.5 text-candy-gold flex items-center justify-center">
                  <ZoomIn className="w-4 h-4" />
                </span>
              )}

              <button
                type="button"
                disabled={zoom >= 2.59}
                onClick={() => {
                  sfx.pop();
                  applyZoom(zoom + 0.35);
                }}
                aria-label="Zoom in"
                className="w-7 h-7 rounded-xl bg-plum-800 hover:bg-plum-700 disabled:opacity-35 text-white flex items-center justify-center active:scale-90 transition-transform"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <AnimatePresence>
              {justSnapped && (
                <motion.div
                  initial={{ opacity: 0.85 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45 }}
                  className="absolute inset-0 bg-white pointer-events-none"
                />
              )}
            </AnimatePresence>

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
          </div>

          <AnimatePresence>
            {pendingTryOnIds.length > 0 && (
              <motion.div
                initial={{ opacity: 0, y: 10, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 10, scale: 0.96 }}
                className="w-full max-w-[300px] md:max-w-[500px] bg-plum-900/95 border-2 border-candy-gold/75 rounded-2xl p-2 shadow-2xl flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => {
                    sfx.back();
                    setTryOn({});
                  }}
                  aria-label="Clear try-on"
                  className="w-10 h-10 rounded-xl bg-plum-800 hover:bg-plum-700 text-purple-200 flex items-center justify-center shrink-0 active:scale-90 transition-transform"
                >
                  <X className="w-5 h-5" />
                </button>

                <GameButton
                  variant="gold"
                  disabled={profile.stars < totalTryOnCost}
                  onClick={handleBuyAllTryOn}
                  className="flex-1 py-2 text-sm md:text-base font-extrabold text-plum-950"
                >
                  <span>
                    {profile.stars >= totalTryOnCost
                      ? locale === 'pl'
                        ? `Kup i załóż`
                        : locale === 'nl'
                        ? `Koop & draag`
                        : `Buy & Wear`
                      : locale === 'pl'
                      ? `Za mało gwiazdek`
                      : locale === 'nl'
                      ? `Te weinig sterren`
                      : `Not enough stars`}
                  </span>
                  <span className="inline-flex items-center gap-1 bg-plum-950/20 px-2 py-0.5 rounded-lg">
                    <Star className="w-4 h-4 fill-plum-950 text-plum-950" />
                    {totalTryOnCost}
                  </span>
                </GameButton>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right / Bottom: Mobile-Game Unified Wardrobe Drawer */}
        <div className="md:col-span-7 bg-plum-900/95 border-2 border-white/20 rounded-3xl p-2.5 md:p-4 lg:p-5 shadow-2xl flex flex-col gap-2.5 min-h-0 flex-1 md:h-full md:max-h-[82vh]">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5 shrink-0">
            {TABS.map((t) => {
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setTab(t.id);
                  }}
                  className={`flex-1 min-w-[44px] py-2 px-2 rounded-2xl text-xl md:text-2xl flex items-center justify-center transition-all active:scale-95 ${
                    active
                      ? 'bg-candy-pink text-white shadow-lg ring-2 ring-white/60 scale-[1.03]'
                      : 'bg-plum-950/80 text-purple-200 hover:bg-plum-800 border border-white/10'
                  }`}
                >
                  <span>{t.emoji}</span>
                </button>
              );
            })}
          </div>

          <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {tab === 'cats' ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {unlockedCats.map((cat) => {
                  const selected = outfit.catId === cat.id;
                  const maxTier = (profile.catCardTiers?.[cat.id] ?? 1) as CardTier;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => {
                        sfx.pop();
                        pulseKitty();
                        onChangeOutfit({ ...outfit, catId: cat.id, catTierOverride: undefined });
                      }}
                      className={`relative aspect-square rounded-2xl p-1.5 border-2 flex flex-col items-center justify-center transition-all active:scale-95 ${
                        selected
                          ? 'bg-candy-purple/40 border-candy-mint ring-2 ring-candy-mint/50 shadow-lg'
                          : 'bg-plum-950/75 border-white/10 hover:border-candy-pink/60'
                      }`}
                    >
                      <NeocatArt visual={cat.visual} finish={profile.itemFinishes?.[cat.id]} className="w-full h-full rounded-xl" />
                      {maxTier > 1 && (
                        <span
                          className={`absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold ${getTierBadgeClasses(maxTier)}`}
                        >
                          {getTierLabel(maxTier, locale)}
                        </span>
                      )}
                      {selected && (
                        <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-4 sm:grid-cols-5 xl:grid-cols-6 gap-2 md:gap-2.5">
                {activeTabMeta.removable && (
                  <button
                    type="button"
                    onClick={handleRemoveCurrentCategory}
                    aria-label={locale === 'pl' ? 'Zdejmij' : locale === 'nl' ? 'Uitdoen' : 'Remove'}
                    className="aspect-square rounded-2xl border-2 border-dashed border-white/25 bg-plum-950/60 hover:bg-plum-800/80 hover:border-rose-400/70 flex items-center justify-center text-purple-300 hover:text-rose-300 transition-all active:scale-95"
                  >
                    <Ban className="w-7 h-7 md:w-8 md:h-8" />
                  </button>
                )}

                {tabItems.map((item) => {
                  const owned = isDressItemOwned(item.id, unlockedFashion);
                  const active = isItemActiveOnStage(item);
                  const isTrying = !owned && active;
                  const finish = profile.itemFinishes?.[item.id];
                  const finishMeta = finish && finish !== 'none' ? ITEM_FINISH_BY_ID[finish] : null;

                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleClickItem(item)}
                      title={item.label[locale]}
                      className={`relative aspect-square rounded-2xl p-1.5 border-2 flex items-center justify-center overflow-hidden transition-all active:scale-95 ${
                        isTrying
                          ? 'bg-amber-500/20 border-candy-gold ring-2 ring-candy-gold/60 shadow-lg'
                          : active
                          ? 'bg-candy-purple/40 border-candy-mint ring-2 ring-candy-mint/50 shadow-lg'
                          : owned
                          ? 'bg-plum-950/80 border-white/15 hover:border-candy-pink/70'
                          : 'bg-plum-950/55 border-white/10 hover:border-candy-gold/70'
                      }`}
                    >
                      <div className={`w-full h-full ${!owned && !isTrying ? 'opacity-85' : ''}`}>
                        <ItemThumbnail item={item} finish={finish} />
                      </div>

                      {owned && finishMeta && (
                        <span
                          className={`absolute top-1 left-1 w-4 h-4 rounded-full border shadow ${finishMeta.badgeBg}`}
                        />
                      )}

                      {owned && active && (
                        <span className="absolute top-1 right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow">
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>
                      )}

                      {!owned && (
                        <span
                          className={`absolute bottom-1 right-1 px-1.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-0.5 shadow ${
                            isTrying
                              ? 'bg-candy-gold text-plum-950'
                              : 'bg-plum-950/90 text-candy-gold border border-candy-gold/40'
                          }`}
                        >
                          <Lock className="w-2.5 h-2.5" />
                          {SINGLE_ITEM_COST}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 shrink-0 min-h-[34px]">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar flex-1">
              {tab === 'cats' ? (
                <>
                  <span className="text-xs font-extrabold text-white shrink-0 mr-1">
                    {currentCat.name[locale]}:
                  </span>
                  {currentCatMaxTier > 1 && ([1, 2, 3, 4] as CardTier[])
                    .filter((tier) => tier <= currentCatMaxTier)
                    .map((tier) => (
                      <button
                        key={tier}
                        type="button"
                        onClick={() => {
                          sfx.pop();
                          onChangeOutfit({ ...outfit, catTierOverride: tier });
                        }}
                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 transition-transform active:scale-95 ${
                          activeCatTier === tier
                            ? `${getTierBadgeClasses(tier)} ring-2 ring-white`
                            : 'bg-plum-950 text-purple-200 border border-white/15'
                        }`}
                      >
                        {getTierLabel(tier, locale)}
                      </button>
                    ))}
                  {profile.catSkinFinishes?.map((finish) => {
                    const meta = ITEM_FINISH_BY_ID[finish];
                    if (!meta) return null;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => {
                          sfx.pop();
                          onChangeItemFinish(currentCat.id, finish);
                        }}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border shrink-0 ${meta.badgeBg} ${profile.itemFinishes?.[currentCat.id] === finish ? 'ring-2 ring-white/90' : 'opacity-85'}`}
                      >
                        {meta.emoji}
                      </button>
                    );
                  })}
                </>
              ) : activeSelectedDef ? (
                <>
                  <span className="text-xs font-extrabold text-white truncate max-w-[140px] sm:max-w-[200px] shrink-0">
                    {activeSelectedDef.label[locale]}
                  </span>
                  {selectedFinishes.length > 0 && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.pop();
                          onChangeItemFinish(activeSelectedDef.id, 'none');
                        }}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                          activeSelectedFinish === 'none'
                            ? 'bg-white text-plum-950 border-white'
                            : 'bg-plum-950 text-purple-200 border-white/20'
                        }`}
                      >
                        {locale === 'pl' ? 'Zwykły' : locale === 'nl' ? 'Normaal' : 'Normal'}
                      </button>
                      {selectedFinishes.map((fin) => {
                        const meta = ITEM_FINISH_BY_ID[fin];
                        if (!meta) return null;
                        return (
                          <button
                            key={fin}
                            type="button"
                            onClick={() => {
                              sfx.pop();
                              onChangeItemFinish(activeSelectedDef.id, fin);
                            }}
                            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${meta.badgeBg} ${
                              activeSelectedFinish === fin
                                ? 'ring-2 ring-white/90'
                                : 'opacity-85'
                            }`}
                          >
                            {meta.label[locale]}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </>
              ) : (
                <span className="text-xs text-purple-300 font-bold">
                  ✨ {ownedCount}/{DRESS_ITEMS.length}
                </span>
              )}
            </div>

            <div className="text-[11px] font-extrabold text-purple-200 shrink-0 flex items-center gap-2">
              <span>👗 {ownedCount}/{DRESS_ITEMS.length}</span>
              <span>🐱 {unlockedCats.length}/{CAT_CARDS.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dedicated Booster Pack Modal */}
      <AnimatePresence>
        {boosterModalOpen && !wonBooster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBoosterModalOpen(false)}
            className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 16 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-sm bg-gradient-to-b from-plum-800 to-plum-950 border-2 border-candy-gold/75 rounded-[2rem] p-6 text-center shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setBoosterModalOpen(false)}
                className="absolute top-3 right-3 w-8 h-8 rounded-full bg-plum-900 text-purple-200 flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-candy-pink via-candy-purple to-candy-gold flex items-center justify-center text-5xl shadow-xl mb-3">
                🎁
              </div>

              <h3 className="text-xl font-extrabold text-white mb-1">
                {locale === 'pl' ? 'Paczka Niespodzianka' : locale === 'nl' ? 'Verrassingspakket' : 'Surprise Booster'}
              </h3>
              <p className="text-xs text-purple-200 mb-5">
                {locale === 'pl'
                  ? 'Wylosuj nowy ciuszek lub magiczny efekt (Brokat, Złoto, Tęcza, Galaktyka)!'
                  : locale === 'nl'
                  ? 'Win een nieuw kledingstuk of magisch effect (Glitter, Goud, Regenboog)!'
                  : 'Win a new outfit item or a magic finish (Glitter, Gold, Rainbow, Galaxy)!'}
              </p>

              <GameButton
                variant="gold"
                disabled={profile.stars < FASHION_BOOSTER_COST}
                onClick={handleOpenBooster}
                className="w-full py-3.5 text-base font-extrabold text-plum-950"
              >
                <Sparkles className="w-5 h-5" />
                <span>
                  {locale === 'pl' ? 'Otwórz paczkę' : locale === 'nl' ? 'Open pakket' : 'Open Pack'}
                </span>
                <span className="inline-flex items-center gap-1 bg-plum-950/20 px-2 py-0.5 rounded-lg">
                  <Star className="w-4 h-4 fill-plum-950 text-plum-950" />
                  {FASHION_BOOSTER_COST}
                </span>
              </GameButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Booster Unboxing Reveal Modal */}
      <AnimatePresence>
        {wonBooster && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setWonBooster(null)}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.7, rotate: -6 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm bg-gradient-to-b from-plum-800 to-plum-950 border-3 border-candy-gold rounded-[2rem] p-6 text-center shadow-2xl"
            >
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-candy-gold text-plum-950 text-xs font-extrabold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                {wonBooster.isNewItem
                  ? locale === 'pl' ? 'NOWY CIUSZEK!' : locale === 'nl' ? 'NIEUW ITEM!' : 'NEW ITEM!'
                  : locale === 'pl' ? 'MAGICZNY EFEKT!' : locale === 'nl' ? 'MAGISCH EFFECT!' : 'MAGIC FINISH!'}
              </div>

              <div className="w-32 h-32 mx-auto rounded-3xl bg-plum-950 border-2 border-white/25 p-2 mb-3 shadow-inner">
                <ItemThumbnail item={wonBooster.item} finish={wonBooster.finish} />
              </div>

              <h3 className="text-xl font-extrabold text-white mb-1">
                {wonBooster.item.label[locale]}
              </h3>

              {wonBooster.finish !== 'none' && ITEM_FINISH_BY_ID[wonBooster.finish] && (
                <div
                  className={`inline-block px-3 py-0.5 rounded-full text-xs font-extrabold border mb-4 ${ITEM_FINISH_BY_ID[wonBooster.finish].badgeBg}`}
                >
                  ✨ {ITEM_FINISH_BY_ID[wonBooster.finish].label[locale]}
                </div>
              )}

              <div className="flex gap-2 mt-2">
                <GameButton
                  variant="dark"
                  onClick={() => setWonBooster(null)}
                  className="px-4 py-3"
                >
                  <X className="w-5 h-5" />
                </GameButton>
                <GameButton
                  variant="mint"
                  onClick={handleEquipWonBooster}
                  className="flex-1 py-3 font-extrabold"
                >
                  <Check className="w-5 h-5 stroke-[3]" />
                  <span>{locale === 'pl' ? 'Załóż teraz!' : locale === 'nl' ? 'Nu dragen!' : 'Wear now!'}</span>
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
