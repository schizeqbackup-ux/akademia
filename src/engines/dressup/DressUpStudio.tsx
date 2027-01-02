import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Camera,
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
  Minus,
  Plus,
  ZoomIn,
} from 'lucide-react';
import {
  CardTier,
  DressItemDef,
  EquippedOutfit,
  FashionBoosterRollResult,
  ItemFinish,
  PlayerProfile,
} from '../../core/types';
import { CAT_CARD_BY_ID, CAT_CARDS } from '../../content/catAlbum';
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

  const [mode, setMode] = useState<'wardrobe' | 'shop'>(initialMode);
  const [tab, setTab] = useState<StudioTab>('clothes');
  const [bounceKey, setBounceKey] = useState(0);
  const [showHearts, setShowHearts] = useState(false);
  const [justSnapped, setJustSnapped] = useState(false);
  const [buyPreviewItem, setBuyPreviewItem] = useState<DressItemDef | null>(null);
  const [wonBooster, setWonBooster] = useState<FashionBoosterRollResult | null>(null);
  const [lastSelectedItemId, setLastSelectedItemId] = useState<string>('');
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
    setMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (buyPreviewItem) setBuyPreviewItem(null);
        else if (wonBooster) setWonBooster(null);
        else onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [buyPreviewItem, wonBooster, onExit]);

  const pulseKitty = () => setBounceKey((k) => k + 1);

  const handleTapKitty = () => {
    sfx.success();
    pulseKitty();
    setShowHearts(true);
    window.setTimeout(() => setShowHearts(false), 800);
  };

  const handleSnapToGallery = () => {
    sfx.fanfare();
    pulseKitty();
    onSaveOutfitToGallery(outfit, displayName);
    setJustSnapped(true);
    window.setTimeout(() => setJustSnapped(false), 1800);
  };

  const applyItemToOutfit = (item: DressItemDef, forceEquip = false) => {
    const next: EquippedOutfit = { ...outfit };
    if (item.slot === 'eyes') {
      next.eyes = !forceEquip && next.eyes === item.id ? 'eyes-sparkle' : item.id;
    } else if (item.slot === 'mouth') {
      next.mouth = !forceEquip && next.mouth === item.id ? 'mouth-cat' : item.id;
    } else if (item.slot === 'scene') {
      next.scene = item.id;
    } else if (item.slot === 'dress') {
      if (!forceEquip && next.dress === item.id) {
        next.dress = '';
      } else {
        next.dress = item.id;
        next.top = '';
        next.bottom = '';
      }
    } else if (item.slot === 'top' || item.slot === 'bottom') {
      if (!forceEquip && next[item.slot] === item.id) {
        next[item.slot] = '';
      } else {
        next[item.slot] = item.id;
        next.dress = '';
      }
    } else {
      next[item.slot] = !forceEquip && next[item.slot] === item.id ? '' : item.id;
    }
    onChangeOutfit(next);
    setLastSelectedItemId(item.id);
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
      applyItemToOutfit(buyPreviewItem, true);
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
    setWonBooster(won);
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

  const sortOrFilter = (items: DressItemDef[]) =>
    mode === 'shop'
      ? items.filter((i) => !isDressItemOwned(i.id, unlockedFashion))
      : [...items].sort((a, b) => {
          const ao = isDressItemOwned(a.id, unlockedFashion) ? 0 : 1;
          const bo = isDressItemOwned(b.id, unlockedFashion) ? 0 : 1;
          return ao - bo;
        });

  const eyeItems = sortOrFilter(getItemsBySlots(['eyes']));
  const mouthItems = sortOrFilter(getItemsBySlots(['mouth']));

  const rawTabItems: DressItemDef[] =
    tab === 'head'
      ? getItemsBySlots(['head'])
      : tab === 'clothes'
      ? getItemsBySlots(['dress', 'top', 'bottom', 'shoes'])
      : tab === 'extras'
      ? getItemsBySlots(['glasses', 'wings', 'handheld', 'neck', 'aura'])
      : tab === 'scenes'
      ? getItemsBySlots(['scene'])
      : [];

  const displayItems = sortOrFilter(rawTabItems);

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

  // Determine if the currently selected/equipped item in this tab has unlocked booster finishes
  const tabEquippedIds: string[] =
    tab === 'head'
      ? [outfit.head]
      : tab === 'clothes'
      ? [outfit.dress, outfit.top, outfit.bottom, outfit.shoes]
      : tab === 'extras'
      ? [outfit.glasses, outfit.wings, outfit.handheld, outfit.neck, outfit.aura]
      : tab === 'scenes'
      ? [outfit.scene]
      : [];

  const activeVariantItemId =
    (lastSelectedItemId && tabEquippedIds.includes(lastSelectedItemId) && (profile.unlockedItemFinishes?.[lastSelectedItemId]?.length ?? 0) > 0
      ? lastSelectedItemId
      : tabEquippedIds.find((id) => id && (profile.unlockedItemFinishes?.[id]?.length ?? 0) > 0)) ?? '';

  const activeItemUnlockedFinishes: ItemFinish[] = activeVariantItemId
    ? ['none', ...(profile.unlockedItemFinishes?.[activeVariantItemId] ?? [])]
    : [];

  const renderItemTile = (item: DressItemDef) => {
    const owned = isDressItemOwned(item.id, unlockedFashion);
    const equipped = outfit[item.slot] === item.id;
    const unlockedFinishes = profile.unlockedItemFinishes?.[item.id] ?? [];
    const curFinish = (profile.itemFinishes?.[item.id] ?? 'none') as ItemFinish;
    const finishMeta = curFinish !== 'none' ? ITEM_FINISH_BY_ID[curFinish] : null;

    return (
      <motion.button
        key={item.id}
        type="button"
        whileTap={{ scale: 0.93 }}
        onClick={() => handleToggleItem(item)}
        className={`relative rounded-2xl p-2 flex flex-col items-center justify-center gap-1 border-2 transition-all ${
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
        {owned && unlockedFinishes.length > 0 && (
          <div
            className={`absolute top-1 left-1 px-1 py-0.5 rounded-full text-[9px] font-extrabold border ${
              finishMeta ? finishMeta.badgeBg : 'bg-plum-800 text-candy-gold border-candy-gold/40'
            }`}
          >
            {finishMeta ? finishMeta.emoji : '✨'}
          </div>
        )}
        {!owned && (
          <div className="absolute top-1 right-1 px-1.5 py-0.5 rounded-full bg-plum-900/95 border border-candy-gold/50 text-candy-gold text-[9px] font-extrabold flex items-center gap-0.5">
            <Lock className="w-2.5 h-2.5" />
            <span>{SINGLE_ITEM_COST}⭐</span>
          </div>
        )}

        <span
          className={`w-11 h-11 lg:w-12 lg:h-12 rounded-xl flex items-center justify-center text-2xl lg:text-3xl shadow-inner border border-white/10 ${finishMeta?.glowCss ?? ''}`}
          style={{ backgroundColor: item.color ? `${item.color}33` : 'rgba(255,255,255,0.06)' }}
        >
          {item.emoji}
        </span>
        <span className="text-[11px] lg:text-xs font-bold text-white truncate w-full text-center">
          {item.label[locale]}
        </span>
      </motion.button>
    );
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-3 md:px-6 lg:px-8 pb-4 pt-1 overflow-hidden">
      {/* Compact Top Bar */}
      <div className="flex items-center justify-between gap-2 mb-1.5 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>

        <div className="flex items-center gap-1.5">
          <GameButton
            variant={justSnapped ? 'mint' : 'pink'}
            onClick={handleSnapToGallery}
            className="px-3 py-2"
            aria-label="Save to Gallery"
          >
            {justSnapped ? <Check className="w-5 h-5 stroke-[3]" /> : <Camera className="w-5 h-5" />}
          </GameButton>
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
        {/* Left: Animated Kitty Stage */}
        <div className="md:col-span-5 flex flex-col items-center justify-center my-1 gap-2.5">
          {/* Cute Cat-Eared Nameplate with Rounded Plush Ears & Crisp Paw Prints */}
          <div className="relative pt-3 select-none">
            <svg
              viewBox="0 0 180 28"
              className="w-36 md:w-44 h-6 absolute -top-0.5 left-1/2 -translate-x-1/2 pointer-events-none drop-shadow"
              aria-hidden="true"
            >
              {/* Soft rounded left ear */}
              <path
                d="M28 28 C25 10 33 2 44 5 C53 8 61 17 65 28 Z"
                fill="#2B1B45"
                stroke="#F472B6"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M36 25 C35 15 39 10 45 12 C50 14 54 19 56 25 Z"
                fill="#F9A8D4"
              />
              {/* Soft rounded right ear */}
              <path
                d="M152 28 C155 10 147 2 136 5 C127 8 119 17 115 28 Z"
                fill="#2B1B45"
                stroke="#F472B6"
                strokeWidth="3"
                strokeLinejoin="round"
              />
              <path
                d="M144 25 C145 15 141 10 135 12 C130 14 126 19 124 25 Z"
                fill="#F9A8D4"
              />
            </svg>
            <div className="p-[2.5px] rounded-full bg-gradient-to-r from-candy-pink via-pink-300 to-candy-gold shadow-lg">
              <div className="bg-plum-900 rounded-full px-5 py-1.5 flex items-center gap-2.5">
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

          {/* Interactive Free-Zoom & Pan Kitty Stage */}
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
            className={`relative w-full max-w-[255px] md:max-w-[500px] lg:max-w-[560px] max-h-[74vh] aspect-[12/13] rounded-[2.2rem] border-4 border-white/75 shadow-2xl overflow-hidden bg-plum-900 select-none touch-none ${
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

            {/* Compact Free-Zoom Controls (− / + / 1:1) */}
            <div
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="absolute bottom-3 right-3 z-20 flex items-center gap-1 p-1 rounded-2xl bg-plum-950/85 border-2 border-white/35 shadow-lg backdrop-blur-sm"
            >
              <button
                type="button"
                disabled={zoom <= 1.01}
                onClick={() => {
                  sfx.pop();
                  applyZoom(zoom - 0.35);
                }}
                aria-label={locale === 'pl' ? 'Oddal' : locale === 'nl' ? 'Uitzoomen' : 'Zoom out'}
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
                aria-label={locale === 'pl' ? 'Przybliż' : locale === 'nl' ? 'Inzoomen' : 'Zoom in'}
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
        </div>

        {/* Right: Wardrobe & Shop Panel */}
        <div className="md:col-span-7 bg-plum-900/95 border-2 border-white/20 rounded-3xl p-3 md:p-5 lg:p-6 shadow-2xl flex flex-col gap-3 min-h-0 flex-1 md:h-full md:max-h-[82vh]">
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

          {/* 15-star Upgraded Fashion Booster CTA */}
          {mode === 'shop' && (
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
                      ? 'Booster Ulepszonych Ciuszków ✨'
                      : locale === 'nl'
                      ? 'Speciale Mode Booster ✨'
                      : 'Upgraded Fashion Booster ✨'}
                  </div>
                  <div className="text-[10px] text-pink-100">
                    {locale === 'pl'
                      ? 'Losuje wersję Foil, Brokat, Złoto, Tęcza lub Neon!'
                      : locale === 'nl'
                      ? 'Geeft een Foil, Glitter, Goud of Regenboog versie!'
                      : 'Rolls Foil, Glitter, Gold, Rainbow or Neon edition!'}
                  </div>
                </div>
              </div>
              <span className="shrink-0 inline-flex items-center gap-1 bg-plum-950/80 text-candy-gold font-extrabold text-xs px-2.5 py-1.5 rounded-xl border border-candy-gold/40">
                <Star className="w-3.5 h-3.5 fill-candy-gold" />
                {FASHION_BOOSTER_COST}
              </span>
            </button>
          )}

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

          {/* Cat Card Rank Fur Effect Switcher (only shown if selected cat has Tier >= 2) */}
          {mode === 'wardrobe' && tab === 'cats' && currentCatMaxTier >= 2 && (
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 px-2 rounded-2xl bg-plum-950/85 border border-candy-gold/30 shrink-0">
              <span className="text-[10px] font-extrabold text-candy-gold shrink-0">
                ✨ {locale === 'pl' ? 'Futerko:' : locale === 'nl' ? 'Vacht:' : 'Fur:'}
              </span>
              {([1, 2, 3, 4] as CardTier[])
                .filter((tier) => tier <= currentCatMaxTier)
                .map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      pulseKitty();
                      onChangeOutfit({ ...outfit, catTierOverride: tier });
                    }}
                    className={`shrink-0 px-2.5 py-1 rounded-xl text-[10px] font-extrabold border transition-all ${
                      activeCatTier === tier
                        ? `${getTierBadgeClasses(tier)} border-white scale-105`
                        : 'bg-plum-900 text-purple-200 border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {getTierLabel(tier, locale)}
                  </button>
                ))}
            </div>
          )}

          <div className="flex-1 overflow-y-auto no-scrollbar pr-0.5">
            {mode === 'wardrobe' && tab === 'cats' ? (
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {unlockedCats.map((cat) => {
                  const selected = outfit.catId === cat.id;
                  const tier = (profile.catCardTiers?.[cat.id] ?? 1) as CardTier;
                  return (
                    <motion.button
                      key={cat.id}
                      type="button"
                      whileTap={{ scale: 0.93 }}
                      onClick={() => {
                        sfx.pop();
                        pulseKitty();
                        onChangeOutfit({ ...outfit, catId: cat.id, catTierOverride: undefined });
                      }}
                      className={`relative rounded-2xl p-2 flex flex-col items-center border-2 transition-all ${
                        selected
                          ? 'bg-candy-purple/40 border-candy-mint shadow-md'
                          : 'bg-plum-950/80 border-white/10 hover:border-candy-pink/50'
                      }`}
                    >
                      {tier >= 2 && (
                        <span className={`absolute top-1 left-1 text-[8px] uppercase px-1.5 py-0.5 rounded-full ${getTierBadgeClasses(tier)}`}>
                          {getTierLabel(tier, locale)}
                        </span>
                      )}
                      {selected && (
                        <div className="absolute top-1 right-1 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                          <Check className="w-3 h-3 stroke-[3]" />
                        </div>
                      )}
                      <NeocatArt visual={cat.visual} isGoldRing={tier >= 3} className="w-14 h-14" />
                      <span className="text-[11px] lg:text-xs font-bold text-white truncate w-full text-center mt-1">
                        {cat.name[locale]}
                      </span>
                    </motion.button>
                  );
                })}
              </div>
            ) : tab === 'face' ? (
              eyeItems.length === 0 && mouthItems.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-8 text-purple-200/80 gap-2">
                  <Sparkles className="w-8 h-8 text-candy-gold" />
                  <p className="text-sm font-bold">
                    {locale === 'pl' ? 'Masz już wszystkie minki!' : 'You own all expressions!'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {eyeItems.length > 0 && (
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-200 mb-1.5 px-1">
                        👀 {locale === 'pl' ? 'Oczy' : locale === 'nl' ? 'Ogen' : 'Eyes'}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                        {eyeItems.map(renderItemTile)}
                      </div>
                    </div>
                  )}
                  {mouthItems.length > 0 && (
                    <div>
                      <div className="text-[11px] font-extrabold uppercase tracking-wider text-pink-200 mb-1.5 px-1">
                        👄 {locale === 'pl' ? 'Buzia' : locale === 'nl' ? 'Mondje' : 'Mouth'}
                      </div>
                      <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                        {mouthItems.map(renderItemTile)}
                      </div>
                    </div>
                  )}
                </div>
              )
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
              <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2.5">
                {displayItems.map(renderItemTile)}
              </div>
            )}
          </div>

          {/* Unlocked Booster Finish Switcher (ONLY shown when an equipped item has won booster variants) */}
          {mode === 'wardrobe' && activeVariantItemId && activeItemUnlockedFinishes.length > 1 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar py-1 px-2 rounded-2xl bg-plum-950/90 border border-candy-pink/35 shrink-0">
              <span className="text-[10px] font-extrabold text-pink-200 shrink-0 mr-1">
                ✨ {DRESS_ITEMS.find((i) => i.id === activeVariantItemId)?.label[locale]}:
              </span>
              {activeItemUnlockedFinishes.map((fid) => {
                const f = ITEM_FINISH_BY_ID[fid];
                const cur = (profile.itemFinishes?.[activeVariantItemId] ?? 'none') as ItemFinish;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      pulseKitty();
                      onChangeItemFinish(activeVariantItemId, fid);
                    }}
                    className={`shrink-0 px-2 py-1 rounded-xl text-[10px] font-extrabold border transition-all ${
                      cur === fid
                        ? `${f.badgeBg} scale-105`
                        : 'bg-plum-900/80 text-purple-200 border-white/10 opacity-75 hover:opacity-100'
                    }`}
                  >
                    {f.emoji} {fid === 'none' ? (locale === 'pl' ? 'Zwykła' : locale === 'nl' ? 'Basis' : 'Base') : f.label[locale]}
                  </button>
                );
              })}
            </div>
          )}

          <div className="flex items-center justify-between text-[11px] font-bold text-purple-200/80 shrink-0 px-1">
            <span className="inline-flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-candy-gold" />
              {totalOwned} / {DRESS_ITEMS.length} 👗
            </span>
            <span>{unlockedCats.length} / {CAT_CARDS.length} 🐱</span>
          </div>
        </div>
      </div>

      {/* Inline Base Purchase Modal (10 ⭐) */}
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
              className="w-full max-w-xs md:max-w-lg bg-plum-900 border-2 border-candy-gold/50 rounded-3xl p-5 md:p-6 shadow-2xl text-center relative"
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
                  ? `Wersja podstawowa · Masz ⭐ ${profile.stars}`
                  : locale === 'nl'
                  ? `Basisversie · Je hebt ⭐ ${profile.stars}`
                  : `Base edition · You have ⭐ ${profile.stars}`}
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

      {/* Inline Upgraded Booster Reveal Modal (15 ⭐) */}
      <AnimatePresence>
        {wonBooster && (() => {
          const finishMeta = ITEM_FINISH_BY_ID[wonBooster.finish];
          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/65 backdrop-blur-sm flex items-center justify-center p-4"
              onClick={() => setWonBooster(null)}
            >
              <motion.div
                initial={{ scale: 0.8, rotate: -4 }}
                animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0.85, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs bg-plum-900 border-2 border-candy-pink rounded-3xl p-5 shadow-2xl text-center"
              >
                <div className="inline-flex items-center gap-1 bg-candy-gold text-plum-950 text-xs font-extrabold px-3 py-1 rounded-full mb-2">
                  <Gift className="w-3.5 h-3.5" />
                  {wonBooster.isNewItem
                    ? locale === 'pl' ? 'NOWA WERSJA SPECJALNA!' : locale === 'nl' ? 'NIEUWE SPECIALE EDITIE!' : 'NEW SPECIAL EDITION!'
                    : locale === 'pl' ? 'ULEPSZENIE CIUSZKA!' : locale === 'nl' ? 'ITEM UPGRADE!' : 'ITEM UPGRADE!'}
                </div>

                <div className="mb-3">
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-extrabold border ${finishMeta.badgeBg}`}>
                    {finishMeta.emoji} {finishMeta.label[locale]}
                  </span>
                </div>

                <div
                  className={`w-20 h-20 mx-auto rounded-2xl flex items-center justify-center text-5xl border-2 border-white/40 mb-3 ${finishMeta.glowCss}`}
                  style={{ backgroundColor: wonBooster.item.color ? `${wonBooster.item.color}44` : '#2B1B45' }}
                >
                  {wonBooster.item.emoji}
                </div>
                <h3 className="text-lg font-extrabold text-white mb-4">
                  {wonBooster.item.label[locale]}
                </h3>
                <div className="flex gap-2">
                  <GameButton
                    variant="mint"
                    onClick={() => {
                      pulseKitty();
                      applyItemToOutfit(wonBooster.item, true);
                      setWonBooster(null);
                    }}
                    className="flex-1 py-2.5 text-sm font-extrabold"
                  >
                    {locale === 'pl' ? 'Załóż teraz!' : locale === 'nl' ? 'Draag nu!' : 'Wear now!'}
                  </GameButton>
                  <GameButton
                    variant="dark"
                    onClick={() => setWonBooster(null)}
                    className="px-4 py-2.5 text-sm"
                  >
                    OK
                  </GameButton>
                </div>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
