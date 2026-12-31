import {
  DressItemDef,
  DressSlot,
  EquippedOutfit,
  FashionSeriesId,
  FashionSeriesMeta,
} from '../core/types';

export const FASHION_BOOSTER_COST = 15;

export const FASHION_SERIES: FashionSeriesMeta[] = [
  {
    id: 'royal',
    emoji: '👑',
    packGradient: 'from-pink-500 via-rose-500 to-fuchsia-600',
    borderAccent: 'border-candy-pink',
    title: { pl: 'Królewski Bal', en: 'Royal Ball', nl: 'Koninklijk Bal' },
  },
  {
    id: 'magic',
    emoji: '🪄',
    packGradient: 'from-indigo-500 via-purple-600 to-pink-500',
    borderAccent: 'border-candy-purple',
    title: { pl: 'Magia i Wróżki', en: 'Magic & Fairies', nl: 'Magie & Elfen' },
  },
  {
    id: 'casual',
    emoji: '🌈',
    packGradient: 'from-amber-400 via-pink-500 to-violet-500',
    borderAccent: 'border-candy-gold',
    title: { pl: 'Tęczowy Luz', en: 'Rainbow Style', nl: 'Regenboog Stijl' },
  },
  {
    id: 'scenes',
    emoji: '🏰',
    packGradient: 'from-sky-400 via-teal-500 to-emerald-500',
    borderAccent: 'border-candy-mint',
    title: { pl: 'Bajkowe Sceny', en: 'Fairy Scenes', nl: 'Sprookjes Scènes' },
  },
];

export const FASHION_SERIES_BY_ID: Record<FashionSeriesId, FashionSeriesMeta> = Object.fromEntries(
  FASHION_SERIES.map((s) => [s.id, s])
) as Record<FashionSeriesId, FashionSeriesMeta>;


// Expanded color & style variants for v0.8.2 (multiplies shop & wardrobe variety)
const EXTRA_VARIANTS: DressItemDef[] = [
  ...(['pink', 'gold', 'sky', 'mint', 'violet', 'coral'] as const).map((tone, idx) => ({
    id: `crown_var_${tone}`,
    slot: 'head' as const,
    series: 'royal' as FashionSeriesId,
    emoji: idx % 2 === 0 ? '👑' : '💎',
    label: { pl: `Korona ${tone}`, en: `${tone} Crown`, nl: `${tone} Kroon` },
    color: tone === 'gold' ? '#FACC15' : tone === 'pink' ? '#FF5CA8' : tone === 'sky' ? '#38BDF8' : tone === 'mint' ? '#34D399' : tone === 'violet' ? '#A855F7' : '#FB7185',
  })),
  ...(['rose', 'ice', 'berry', 'sun', 'aurora', 'midnight'] as const).map((tone, idx) => ({
    id: `dress_var_${tone}`,
    slot: 'dress' as const,
    series: 'magic' as FashionSeriesId,
    emoji: idx % 3 === 0 ? '👗' : idx % 3 === 1 ? '🧜‍♀️' : '🧚‍♀️',
    label: { pl: `Kreacja ${tone}`, en: `${tone} Gown`, nl: `${tone} Jurk` },
    color: tone === 'ice' ? '#7DD3FC' : tone === 'sun' ? '#FDE047' : tone === 'berry' ? '#E879F9' : '#F472B6',
  })),
  ...(['cloud', 'star', 'neon', 'galaxy', 'sakura', 'frost'] as const).map((tone, idx) => ({
    id: `wings_var_${tone}`,
    slot: 'wings' as const,
    series: 'casual' as FashionSeriesId,
    emoji: idx % 2 === 0 ? '🪽' : '🦋',
    label: { pl: `Skrzydła ${tone}`, en: `${tone} Wings`, nl: `${tone} Vleugels` },
    color: tone === 'frost' ? '#93C5FD' : tone === 'galaxy' ? '#C084FC' : '#F9A8D4',
  })),
  ...(['candy', 'mint', 'peach', 'sky', 'lilac', 'lemon'] as const).map((tone, idx) => ({
    id: `shoes_var_${tone}`,
    slot: 'shoes' as const,
    series: 'royal' as FashionSeriesId,
    emoji: idx % 2 === 0 ? '🥿' : '👟',
    label: { pl: `Buciki ${tone}`, en: `${tone} Shoes`, nl: `${tone} Schoenen` },
    color: tone === 'mint' ? '#6EE7B7' : tone === 'lemon' ? '#FEF08A' : '#FDA4AF',
  })),
  ...(['rainbow', 'cotton', 'snow', 'sunset', 'berry', 'mint'] as const).map((tone, idx) => ({
    id: `scene_var_${tone}`,
    slot: 'scene' as const,
    series: 'royal' as FashionSeriesId,
    emoji: idx % 2 === 0 ? '🌈' : '🏔️',
    label: { pl: `Scena ${tone}`, en: `${tone} Scene`, nl: `${tone} Scène` },
    color: tone === 'snow' ? '#BAE6FD' : '#F5D0FE',
  })),
];

export const generatedVariants_082 = EXTRA_VARIANTS.length;

export const DRESS_ITEMS: DressItemDef[] = [
  ...(EXTRA_VARIANTS as DressItemDef[]),
  // === EYES (6) ===
  { id: 'eyes-sparkle', slot: 'eyes', series: 'casual', starter: true, emoji: '✨', label: { pl: 'Błysk', en: 'Sparkle', nl: 'Glans' } },
  { id: 'eyes-happy', slot: 'eyes', series: 'casual', starter: true, emoji: '😊', label: { pl: 'Wesołe', en: 'Happy', nl: 'Blij' } },
  { id: 'eyes-wink', slot: 'eyes', series: 'casual', starter: true, emoji: '😉', label: { pl: 'Mrug', en: 'Wink', nl: 'Knipoog' } },
  { id: 'eyes-heart', slot: 'eyes', series: 'royal', emoji: '😍', label: { pl: 'Serduszka', en: 'Hearts', nl: 'Hartjes' } },
  { id: 'eyes-star', slot: 'eyes', series: 'magic', emoji: '🤩', label: { pl: 'Gwiazdki', en: 'Stars', nl: 'Sterren' } },
  { id: 'eyes-sleepy', slot: 'eyes', series: 'casual', emoji: '😴', label: { pl: 'Śpioch', en: 'Sleepy', nl: 'Slaperig' } },

  // === MOUTH (4) ===
  { id: 'mouth-cat', slot: 'mouth', series: 'casual', starter: true, emoji: '🐱', label: { pl: 'Kocia', en: 'Kitty', nl: 'Katje' } },
  { id: 'mouth-smile', slot: 'mouth', series: 'casual', starter: true, emoji: '😄', label: { pl: 'Uśmiech', en: 'Smile', nl: 'Lach' } },
  { id: 'mouth-blep', slot: 'mouth', series: 'casual', emoji: '😛', label: { pl: 'Języczek', en: 'Blep', nl: 'Tongetje' } },
  { id: 'mouth-o', slot: 'mouth', series: 'magic', emoji: '😮', label: { pl: 'Zdziwiona', en: 'Surprised', nl: 'Verrast' } },

  // === HEADGEAR (10) ===
  { id: 'head-crown', slot: 'head', series: 'royal', starter: true, emoji: '👑', label: { pl: 'Korona', en: 'Crown', nl: 'Kroon' } },
  { id: 'head-bow', slot: 'head', series: 'casual', starter: true, emoji: '🎀', label: { pl: 'Kokarda', en: 'Bow', nl: 'Strik' } },
  { id: 'head-flower', slot: 'head', series: 'scenes', starter: true, emoji: '🌺', label: { pl: 'Kwiatek', en: 'Flower', nl: 'Bloem' } },
  { id: 'head-tiara', slot: 'head', series: 'royal', emoji: '💎', label: { pl: 'Tiara', en: 'Tiara', nl: 'Tiara' } },
  { id: 'head-witch', slot: 'head', series: 'magic', emoji: '🧙', label: { pl: 'Kapelusz', en: 'Wizard', nl: 'Hoed' } },
  { id: 'head-unicorn', slot: 'head', series: 'magic', emoji: '🦄', label: { pl: 'Róg', en: 'Horn', nl: 'Hoorn' } },
  { id: 'head-halo', slot: 'head', series: 'magic', emoji: '😇', label: { pl: 'Aureola', en: 'Halo', nl: 'Kring' } },
  { id: 'head-beret', slot: 'head', series: 'royal', emoji: '🎨', label: { pl: 'Beret', en: 'Beret', nl: 'Baret' } },
  { id: 'head-headphones', slot: 'head', series: 'casual', emoji: '🎧', label: { pl: 'Słuchawki', en: 'Headphones', nl: 'Koptelefoon' } },
  { id: 'head-party', slot: 'head', series: 'casual', emoji: '🎉', label: { pl: 'Czapeczka', en: 'Party Hat', nl: 'Feesthoed' } },

  // === FULL DRESSES (7) ===
  { id: 'dress-pink-ball', slot: 'dress', series: 'royal', starter: true, emoji: '👗', label: { pl: 'Balowa', en: 'Ball Gown', nl: 'Baljurk' } },
  { id: 'dress-purple-cape', slot: 'dress', series: 'royal', starter: true, emoji: '🟣', label: { pl: 'Peleryna', en: 'Royal Cape', nl: 'Cape' } },
  { id: 'dress-ice', slot: 'dress', series: 'magic', emoji: '❄️', label: { pl: 'Lodowa', en: 'Ice Gown', nl: 'IJsjurk' } },
  { id: 'dress-mermaid', slot: 'dress', series: 'magic', emoji: '🧜‍♀️', label: { pl: 'Syrenka', en: 'Mermaid', nl: 'Zeemeermin' } },
  { id: 'dress-rainbow', slot: 'dress', series: 'casual', emoji: '🌈', label: { pl: 'Tęczowa', en: 'Rainbow', nl: 'Regenboog' } },
  { id: 'dress-gold-queen', slot: 'dress', series: 'royal', emoji: '🌟', label: { pl: 'Złota', en: 'Gold Gown', nl: 'Gouden Jurk' } },
  { id: 'dress-pajama', slot: 'dress', series: 'casual', emoji: '🌙', label: { pl: 'Piżamka', en: 'Pajamas', nl: 'Pyjama' } },

  // === TOPS (4) ===
  { id: 'top-heart-tee', slot: 'top', series: 'casual', starter: true, emoji: '👕', label: { pl: 'Bluzka', en: 'Heart Tee', nl: 'Shirtje' } },
  { id: 'top-mint-hoodie', slot: 'top', series: 'casual', emoji: '🧥', label: { pl: 'Bluza', en: 'Hoodie', nl: 'Trui' } },
  { id: 'top-star-sweater', slot: 'top', series: 'magic', emoji: '⭐', label: { pl: 'Sweterek', en: 'Sweater', nl: 'Stertrui' } },
  { id: 'top-royal-vest', slot: 'top', series: 'royal', emoji: '🎀', label: { pl: 'Żakiet', en: 'Jacket', nl: 'Jasje' } },

  // === BOTTOMS (4) ===
  { id: 'bot-tutu', slot: 'bottom', series: 'royal', starter: true, emoji: '🩰', label: { pl: 'Tutu', en: 'Tutu', nl: 'Tutu' } },
  { id: 'bot-jeans', slot: 'bottom', series: 'casual', starter: true, emoji: '👖', label: { pl: 'Spodenki', en: 'Shorts', nl: 'Broekje' } },
  { id: 'bot-star-skirt', slot: 'bottom', series: 'magic', emoji: '✨', label: { pl: 'Spódniczka', en: 'Star Skirt', nl: 'Rokje' } },
  { id: 'bot-rainbow-skirt', slot: 'bottom', series: 'casual', emoji: '🌈', label: { pl: 'Tęczowa', en: 'Rainbow', nl: 'Regenboog' } },

  // === SHOES (4) ===
  { id: 'shoes-ballet', slot: 'shoes', series: 'royal', starter: true, emoji: '🩰', label: { pl: 'Baletki', en: 'Ballet', nl: 'Ballet' } },
  { id: 'shoes-sneakers', slot: 'shoes', series: 'casual', starter: true, emoji: '👟', label: { pl: 'Trampki', en: 'Sneakers', nl: 'Gympen' } },
  { id: 'shoes-boots', slot: 'shoes', series: 'royal', emoji: '👢', label: { pl: 'Kozaczki', en: 'Boots', nl: 'Laarsjes' } },
  { id: 'shoes-slippers', slot: 'shoes', series: 'casual', emoji: '🐾', label: { pl: 'Kapcie', en: 'Slippers', nl: 'Slofjes' } },

  // === GLASSES (3 - independent!) ===
  { id: 'glass-round', slot: 'glasses', series: 'casual', starter: true, emoji: '👓', label: { pl: 'Okulary', en: 'Glasses', nl: 'Bril' } },
  { id: 'glass-hearts', slot: 'glasses', series: 'royal', emoji: '🩷', label: { pl: 'Serca', en: 'Hearts', nl: 'Hartjes' } },
  { id: 'glass-stars', slot: 'glasses', series: 'magic', emoji: '🕶️', label: { pl: 'Gwiazdy', en: 'Star Shades', nl: 'Sterbril' } },

  // === WINGS (3 - independent!) ===
  { id: 'wings-butterfly', slot: 'wings', series: 'magic', emoji: '🦋', label: { pl: 'Motyla', en: 'Butterfly', nl: 'Vlinder' } },
  { id: 'wings-angel', slot: 'wings', series: 'royal', emoji: '🕊️', label: { pl: 'Anioła', en: 'Angel', nl: 'Engel' } },
  { id: 'wings-fairy', slot: 'wings', series: 'magic', emoji: '🧚', label: { pl: 'Wróżki', en: 'Fairy', nl: 'Elfje' } },

  // === HANDHELD (5 - independent, held in paw!) ===
  { id: 'hand-wand', slot: 'handheld', series: 'magic', starter: true, emoji: '🪄', label: { pl: 'Różdżka', en: 'Wand', nl: 'Toverstaf' } },
  { id: 'hand-bag', slot: 'handheld', series: 'royal', emoji: '👜', label: { pl: 'Torebka', en: 'Handbag', nl: 'Tasje' } },
  { id: 'hand-icecream', slot: 'handheld', series: 'casual', emoji: '🍦', label: { pl: 'Lody', en: 'Ice Cream', nl: 'IJsje' } },
  { id: 'hand-teddy', slot: 'handheld', series: 'scenes', emoji: '🧸', label: { pl: 'Miś', en: 'Teddy', nl: 'Beer' } },
  { id: 'hand-guitar', slot: 'handheld', series: 'casual', emoji: '🎸', label: { pl: 'Gitara', en: 'Guitar', nl: 'Gitaar' } },

  // === NECK (3 - independent!) ===
  { id: 'neck-bowtie', slot: 'neck', series: 'royal', starter: true, emoji: '🎀', label: { pl: 'Muszka', en: 'Bowtie', nl: 'Strikje' } },
  { id: 'neck-pearls', slot: 'neck', series: 'royal', emoji: '📿', label: { pl: 'Perły', en: 'Pearls', nl: 'Parels' } },
  { id: 'neck-scarf', slot: 'neck', series: 'scenes', emoji: '🧣', label: { pl: 'Szalik', en: 'Scarf', nl: 'Sjaal' } },

  // === AURA (3 - independent!) ===
  { id: 'aura-sparkles', slot: 'aura', series: 'magic', starter: true, emoji: '✨', label: { pl: 'Iskierki', en: 'Sparkles', nl: 'Sterretjes' } },
  { id: 'aura-hearts', slot: 'aura', series: 'royal', emoji: '💖', label: { pl: 'Serduszka', en: 'Hearts', nl: 'Hartjes' } },
  { id: 'aura-rainbow', slot: 'aura', series: 'scenes', emoji: '🌈', label: { pl: 'Tęcza', en: 'Rainbow', nl: 'Regenboog' } },

  // === DRAWN SVG SCENES (6) ===
  { id: 'scene-palace', slot: 'scene', series: 'scenes', starter: true, emoji: '🏰', label: { pl: 'Pałac', en: 'Palace', nl: 'Paleis' } },
  { id: 'scene-meadow', slot: 'scene', series: 'scenes', starter: true, emoji: '🌼', label: { pl: 'Łąka', en: 'Meadow', nl: 'Weide' } },
  { id: 'scene-cosmos', slot: 'scene', series: 'scenes', emoji: '🌌', label: { pl: 'Kosmos', en: 'Cosmos', nl: 'Ruimte' } },
  { id: 'scene-beach', slot: 'scene', series: 'scenes', emoji: '🏖️', label: { pl: 'Plaża', en: 'Beach', nl: 'Strand' } },
  { id: 'scene-ice', slot: 'scene', series: 'scenes', emoji: '❄️', label: { pl: 'Kraina Lodu', en: 'Ice Land', nl: 'IJsland' } },
  { id: 'scene-clouds', slot: 'scene', series: 'scenes', emoji: '☁️', label: { pl: 'Chmurki', en: 'Clouds', nl: 'Wolken' } },
];

export const DRESS_ITEM_BY_ID: Record<string, DressItemDef> = Object.fromEntries(
  DRESS_ITEMS.map((item) => [item.id, item])
);

export const DEFAULT_EQUIPPED_OUTFIT: EquippedOutfit = {
  catId: 'cat-royal-1',
  eyes: 'eyes-sparkle',
  mouth: 'mouth-cat',
  head: 'head-crown',
  top: '',
  bottom: '',
  dress: 'dress-pink-ball',
  shoes: 'shoes-ballet',
  glasses: '',
  wings: '',
  handheld: 'hand-wand',
  neck: '',
  aura: 'aura-sparkles',
  scene: 'scene-palace',
};

export function isDressItemOwned(itemId: string, unlockedIds: string[]): boolean {
  const item = DRESS_ITEM_BY_ID[itemId];
  if (!item) return false;
  return Boolean(item.starter) || unlockedIds.includes(itemId);
}

export function getLockedFashionInSeries(
  series: FashionSeriesId,
  unlockedIds: string[]
): DressItemDef[] {
  return DRESS_ITEMS.filter(
    (item) => item.series === series && !item.starter && !unlockedIds.includes(item.id)
  );
}

export function getFashionSeriesCounts(
  series: FashionSeriesId,
  unlockedIds: string[]
): { owned: number; total: number } {
  const all = DRESS_ITEMS.filter((i) => i.series === series && !i.starter);
  const owned = all.filter((i) => unlockedIds.includes(i.id)).length;
  return { owned, total: all.length };
}

/**
 * 100% guaranteed NEW item (zero duplicates!).
 */
export function rollFashionBooster(
  series: FashionSeriesId,
  unlockedIds: string[]
): DressItemDef | null {
  const locked = getLockedFashionInSeries(series, unlockedIds);
  if (locked.length === 0) return null;
  return locked[Math.floor(Math.random() * locked.length)];
}

export function getItemsBySlots(slots: DressSlot[]): DressItemDef[] {
  return DRESS_ITEMS.filter((i) => slots.includes(i.slot));
}
