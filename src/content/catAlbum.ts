import {
  CardTier,
  CatBoosterRollResult,
  CatCardDef,
  CatSeriesId,
  CatSeriesMeta,
} from '../core/types';

export const CAT_SERIES: CatSeriesMeta[] = [
  {
    id: 'royal',
    emoji: '👑',
    packGradient: 'from-pink-500 via-fuchsia-500 to-purple-600',
    borderAccent: 'border-candy-pink',
    title: { pl: 'Królewskie', en: 'Royal Cats', nl: 'Koninklijk' },
  },
  {
    id: 'sweet',
    emoji: '🧁',
    packGradient: 'from-rose-400 via-amber-400 to-pink-500',
    borderAccent: 'border-candy-gold',
    title: { pl: 'Słodkie', en: 'Sweet Cats', nl: 'Zoete Katjes' },
  },
  {
    id: 'magic',
    emoji: '✨',
    packGradient: 'from-indigo-500 via-purple-600 to-fuchsia-600',
    borderAccent: 'border-candy-purple',
    title: { pl: 'Magiczne', en: 'Magic Cats', nl: 'Magisch' },
  },
  {
    id: 'cozy',
    emoji: '🌸',
    packGradient: 'from-emerald-400 via-teal-500 to-sky-500',
    borderAccent: 'border-candy-mint',
    title: { pl: 'Przytulne', en: 'Cozy Cats', nl: 'Knusse Katjes' },
  },
];

export const CAT_SERIES_BY_ID: Record<CatSeriesId, CatSeriesMeta> = Object.fromEntries(
  CAT_SERIES.map((s) => [s.id, s])
) as Record<CatSeriesId, CatSeriesMeta>;

export const CAT_CARDS: CatCardDef[] = [
  // === 1. ROYAL (8) ===
  {
    id: 'cat-royal-1',
    series: 'royal',
    name: { pl: 'Kicia', en: 'Rosie', nl: 'Roosje' },
    tagline: { pl: 'Różowa księżniczka', en: 'Pink princess', nl: 'Roze prinsesje' },
    visual: { fur: '#FFE4F0', furShade: '#F472B6', earInner: '#FF5CA8', blush: '#FB7185', bg: '#2B1638', pattern: 'solid', eyes: 'sparkle', mouth: 'cat', accessory: 'crown', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-2',
    series: 'royal',
    name: { pl: 'Perełka', en: 'Pearl', nl: 'Parel' },
    tagline: { pl: 'Śnieżna dama', en: 'Snowy lady', nl: 'Sneeuwwitte dame' },
    visual: { fur: '#FFFFFF', furShade: '#CBD5E1', earInner: '#F9A8D4', blush: '#FDA4AF', bg: '#1E1B4B', pattern: 'heart', eyes: 'happy', mouth: 'smile', accessory: 'tiara', prop: 'hearts' },
  },
  {
    id: 'cat-royal-3',
    series: 'royal',
    name: { pl: 'Złotka', en: 'Goldie', nl: 'Goudje' },
    tagline: { pl: 'Złoty pyszczek', en: 'Golden kitty', nl: 'Gouden katje' },
    visual: { fur: '#FEF08A', furShade: '#EAB308', earInner: '#F472B6', blush: '#FB7185', bg: '#3B1E0E', pattern: 'tabby', eyes: 'star', mouth: 'cat', accessory: 'crown', prop: 'star-badge' },
  },
  {
    id: 'cat-royal-4',
    series: 'royal',
    name: { pl: 'Aksamitka', en: 'Velvet', nl: 'Fluweel' },
    tagline: { pl: 'Królowa balu', en: 'Ball queen', nl: 'Balkoningin' },
    visual: { fur: '#DDD6FE', furShade: '#8B5CF6', earInner: '#FF5CA8', blush: '#F472B6', bg: '#2E1065', pattern: 'tuxedo', eyes: 'wink', mouth: 'smile', accessory: 'bow', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-5',
    series: 'royal',
    name: { pl: 'Rubinka', en: 'Ruby', nl: 'Robijn' },
    tagline: { pl: 'Czerwone serce', en: 'Ruby heart', nl: 'Robijnen hart' },
    visual: { fur: '#FECDD3', furShade: '#E11D48', earInner: '#FB7185', blush: '#F43F5E', bg: '#3B0A1D', pattern: 'heart', eyes: 'heart', mouth: 'cat', accessory: 'tiara', prop: 'hearts' },
  },
  {
    id: 'cat-royal-6',
    series: 'royal',
    name: { pl: 'Szafirka', en: 'Sapphire', nl: 'Saffier' },
    tagline: { pl: 'Błękitny dwór', en: 'Blue court', nl: 'Blauw hof' },
    visual: { fur: '#BAE6FD', furShade: '#0284C7', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0C2D48', pattern: 'siamese', eyes: 'sparkle', mouth: 'smile', accessory: 'crown', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-7',
    series: 'royal',
    name: { pl: 'Marmurka', en: 'Marble', nl: 'Marmer' },
    tagline: { pl: 'Łaciaty arystokrata', en: 'Calico royal', nl: 'Lapjeskat' },
    visual: { fur: '#FFF7ED', furShade: '#EA580C', earInner: '#F9A8D4', blush: '#FB7185', bg: '#2B1B3D', pattern: 'calico', eyes: 'smug', mouth: 'cat', accessory: 'laurel', prop: 'trophy' },
  },
  {
    id: 'cat-royal-8',
    series: 'royal',
    name: { pl: 'Księżna', en: 'Duchess', nl: 'Hertogin' },
    tagline: { pl: 'Tęczowa korona', en: 'Rainbow crown', nl: 'Regenboogkroon' },
    visual: { fur: '#F5D0FE', furShade: '#C026D3', earInner: '#FF5CA8', blush: '#FB7185', bg: '#2E1065', pattern: 'spots', eyes: 'star', mouth: 'open', accessory: 'crown', prop: 'rainbow' },
  },

  // === 2. SWEET (8) ===
  {
    id: 'cat-sweet-1',
    series: 'sweet',
    name: { pl: 'Babeczka', en: 'Cupcake', nl: 'Cupcake' },
    tagline: { pl: 'Słodki krem', en: 'Sweet frosting', nl: 'Zoete room' },
    visual: { fur: '#FCE7F3', furShade: '#EC4899', earInner: '#FF5CA8', blush: '#FB7185', bg: '#3B122B', pattern: 'spots', eyes: 'happy', mouth: 'blep', accessory: 'berry', prop: 'cupcake' },
  },
  {
    id: 'cat-sweet-2',
    series: 'sweet',
    name: { pl: 'Pączuś', en: 'Donut', nl: 'Donut' },
    tagline: { pl: 'Z posypką', en: 'Sprinkle kitty', nl: 'Met spikkels' },
    visual: { fur: '#FED7AA', furShade: '#D97706', earInner: '#F472B6', blush: '#FB7185', bg: '#3B1F0E', pattern: 'tabby', eyes: 'sparkle', mouth: 'open', accessory: 'chef-hat', prop: 'donut' },
  },
  {
    id: 'cat-sweet-3',
    series: 'sweet',
    name: { pl: 'Lodziara', en: 'Sundae', nl: 'IJsje' },
    tagline: { pl: 'Miętowe lody', en: 'Mint scoop', nl: 'Muntijs' },
    visual: { fur: '#CCFBF1', furShade: '#0D9488', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0F2E2B', pattern: 'solid', eyes: 'wink', mouth: 'blep', accessory: 'bow', prop: 'icecream' },
  },
  {
    id: 'cat-sweet-4',
    series: 'sweet',
    name: { pl: 'Karmelka', en: 'Caramel', nl: 'Karamel' },
    tagline: { pl: 'Ciepły karmel', en: 'Warm caramel', nl: 'Warme karamel' },
    visual: { fur: '#FDE68A', furShade: '#B45309', earInner: '#F9A8D4', blush: '#FB7185', bg: '#331A0A', pattern: 'siamese', eyes: 'happy', mouth: 'smile', accessory: 'flower', prop: 'teacup' },
  },
  {
    id: 'cat-sweet-5',
    series: 'sweet',
    name: { pl: 'Malinka', en: 'Berry', nl: 'Framboos' },
    tagline: { pl: 'Owocowy smak', en: 'Berry sweet', nl: 'Bessenzoet' },
    visual: { fur: '#FBCFE8', furShade: '#BE185D', earInner: '#FF5CA8', blush: '#F43F5E', bg: '#380C24', pattern: 'heart', eyes: 'heart', mouth: 'cat', accessory: 'berry', prop: 'hearts' },
  },
  {
    id: 'cat-sweet-6',
    series: 'sweet',
    name: { pl: 'Kakao', en: 'Cocoa', nl: 'Cacao' },
    tagline: { pl: 'Czekoladowy miś', en: 'Choco kitty', nl: 'Choco katje' },
    visual: { fur: '#D6B89C', furShade: '#78350F', earInner: '#F9A8D4', blush: '#FB7185', bg: '#261409', pattern: 'tuxedo', eyes: 'wide', mouth: 'o', accessory: 'chef-hat', prop: 'cupcake' },
  },
  {
    id: 'cat-sweet-7',
    series: 'sweet',
    name: { pl: 'Pianka', en: 'Mallow', nl: 'Spekje' },
    tagline: { pl: 'Miękka chmurka', en: 'Soft marshmallow', nl: 'Zacht spekje' },
    visual: { fur: '#FFF1F2', furShade: '#FDA4AF', earInner: '#FF5CA8', blush: '#FB7185', bg: '#2E1630', pattern: 'solid', eyes: 'sleepy', mouth: 'smile', accessory: 'bow', prop: 'confetti' },
  },
  {
    id: 'cat-sweet-8',
    series: 'sweet',
    name: { pl: 'Tęczusia', en: 'Sherbet', nl: 'Sorbet' },
    tagline: { pl: 'Owocowy sorbet', en: 'Rainbow treat', nl: 'Regenboog snoep' },
    visual: { fur: '#FEF3C7', furShade: '#EC4899', earInner: '#34D399', blush: '#FB7185', bg: '#2A133B', pattern: 'calico', eyes: 'star', mouth: 'blep', accessory: 'party-hat', prop: 'rainbow' },
  },

  // === 3. MAGIC (8) ===
  {
    id: 'cat-magic-1',
    series: 'magic',
    name: { pl: 'Luna', en: 'Luna', nl: 'Luna' },
    tagline: { pl: 'Księżycowa noc', en: 'Moonlight cat', nl: 'Maanlicht kat' },
    visual: { fur: '#312E81', furShade: '#6366F1', earInner: '#F472B6', blush: '#EC4899', bg: '#0F102B', pattern: 'galaxy', eyes: 'star', mouth: 'cat', accessory: 'witch-hat', prop: 'moon' },
  },
  {
    id: 'cat-magic-2',
    series: 'magic',
    name: { pl: 'Iskierka', en: 'Sparkle', nl: 'Vonkje' },
    tagline: { pl: 'Magiczna różdżka', en: 'Magic wand', nl: 'Toverstaf' },
    visual: { fur: '#E9D5FF', furShade: '#9333EA', earInner: '#FF5CA8', blush: '#F472B6', bg: '#240F42', pattern: 'spots', eyes: 'sparkle', mouth: 'open', accessory: 'unicorn', prop: 'wand' },
  },
  {
    id: 'cat-magic-3',
    series: 'magic',
    name: { pl: 'Anielka', en: 'Angel', nl: 'Engeltje' },
    tagline: { pl: 'Złota aureola', en: 'Golden halo', nl: 'Gouden kring' },
    visual: { fur: '#FFFFFF', furShade: '#E2E8F0', earInner: '#FBCFE8', blush: '#FDA4AF', bg: '#1E1B4B', pattern: 'solid', eyes: 'happy', mouth: 'smile', accessory: 'halo', prop: 'sparkles' },
  },
  {
    id: 'cat-magic-4',
    series: 'magic',
    name: { pl: 'Kometa', en: 'Comet', nl: 'Komeet' },
    tagline: { pl: 'Gwiezdny pył', en: 'Stardust kitty', nl: 'Sterrenstof' },
    visual: { fur: '#1E1B4B', furShade: '#A855F7', earInner: '#38BDF8', blush: '#F472B6', bg: '#09071A', pattern: 'galaxy', eyes: 'sparkle', mouth: 'cat', accessory: 'tiara', prop: 'sparkles' },
  },
  {
    id: 'cat-magic-5',
    series: 'magic',
    name: { pl: 'Wróżka', en: 'Pixie', nl: 'Elfenkat' },
    tagline: { pl: 'Leśny czar', en: 'Forest charm', nl: 'Bosmagie' },
    visual: { fur: '#D1FAE5', furShade: '#10B981', earInner: '#FF5CA8', blush: '#FB7185', bg: '#0A2E23', pattern: 'heart', eyes: 'wink', mouth: 'smile', accessory: 'flower', prop: 'wand' },
  },
  {
    id: 'cat-magic-6',
    series: 'magic',
    name: { pl: 'Czarek', en: 'Merlin', nl: 'Merlijn' },
    tagline: { pl: 'Mały czarodziej', en: 'Tiny wizard', nl: 'Kleine tovenaar' },
    visual: { fur: '#CBD5E1', furShade: '#475569', earInner: '#F9A8D4', blush: '#FB7185', bg: '#1A1633', pattern: 'tabby', eyes: 'glasses', mouth: 'cat', accessory: 'witch-hat', prop: 'book' },
  },
  {
    id: 'cat-magic-7',
    series: 'magic',
    name: { pl: 'Zorza', en: 'Aurora', nl: 'Aurora' },
    tagline: { pl: 'Północne niebo', en: 'Northern lights', nl: 'Noorderlicht' },
    visual: { fur: '#A5F3FC', furShade: '#8B5CF6', earInner: '#FF5CA8', blush: '#F472B6', bg: '#0F172A', pattern: 'galaxy', eyes: 'star', mouth: 'smile', accessory: 'unicorn', prop: 'rainbow' },
  },
  {
    id: 'cat-magic-8',
    series: 'magic',
    name: { pl: 'Kryształka', en: 'Crystal', nl: 'Kristal' },
    tagline: { pl: 'Lśniący klejnot', en: 'Shining gem', nl: 'Glinsterend' },
    visual: { fur: '#E0E7FF', furShade: '#4F46E5', earInner: '#F472B6', blush: '#FB7185', bg: '#17153B', pattern: 'siamese', eyes: 'wide', mouth: 'o', accessory: 'halo', prop: 'moon' },
  },

  // === 4. COZY (8) ===
  {
    id: 'cat-cozy-1',
    series: 'cozy',
    name: { pl: 'Mruczka', en: 'Purry', nl: 'Snorrie' },
    tagline: { pl: 'Mistrz drzemki', en: 'Nap champion', nl: 'Dutjes kampioen' },
    visual: { fur: '#FED7AA', furShade: '#EA580C', earInner: '#F9A8D4', blush: '#FB7185', bg: '#2B1914', pattern: 'tabby', eyes: 'sleepy', mouth: 'smile', accessory: 'sleep-cap', prop: 'zzz' },
  },
  {
    id: 'cat-cozy-2',
    series: 'cozy',
    name: { pl: 'Kłębek', en: 'Yarnie', nl: 'Bolletje' },
    tagline: { pl: 'Lubi włóczkę', en: 'Loves yarn', nl: 'Dol op wol' },
    visual: { fur: '#F3F4F6', furShade: '#6B7280', earInner: '#F9A8D4', blush: '#FB7185', bg: '#1F1D2E', pattern: 'tuxedo', eyes: 'wide', mouth: 'blep', accessory: 'none', prop: 'yarn' },
  },
  {
    id: 'cat-cozy-3',
    series: 'cozy',
    name: { pl: 'Nutka', en: 'Melody', nl: 'Melodie' },
    tagline: { pl: 'Słucha muzyki', en: 'Music lover', nl: 'Muziekfan' },
    visual: { fur: '#FDE68A', furShade: '#D97706', earInner: '#FF5CA8', blush: '#FB7185', bg: '#261738', pattern: 'spots', eyes: 'happy', mouth: 'open', accessory: 'headphones', prop: 'music' },
  },
  {
    id: 'cat-cozy-4',
    series: 'cozy',
    name: { pl: 'Kropka', en: 'Dotty', nl: 'Stipje' },
    tagline: { pl: 'Wesołe łatki', en: 'Happy spots', nl: 'Vrolijke stippen' },
    visual: { fur: '#FFFFFF', furShade: '#374151', earInner: '#F9A8D4', blush: '#FB7185', bg: '#1E293B', pattern: 'calico', eyes: 'wink', mouth: 'cat', accessory: 'flower', prop: 'hearts' },
  },
  {
    id: 'cat-cozy-5',
    series: 'cozy',
    name: { pl: 'Chmurka', en: 'Cloud', nl: 'Wolkje' },
    tagline: { pl: 'Puszyste futerko', en: 'Fluffy fur', nl: 'Zachte vacht' },
    visual: { fur: '#E0F2FE', furShade: '#38BDF8', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0E2439', pattern: 'solid', eyes: 'sleepy', mouth: 'cat', accessory: 'sleep-cap', prop: 'zzz' },
  },
  {
    id: 'cat-cozy-6',
    series: 'cozy',
    name: { pl: 'Mądryś', en: 'Clever', nl: 'Slimpie' },
    tagline: { pl: 'Czyta bajki', en: 'Reads stories', nl: 'Leest sprookjes' },
    visual: { fur: '#FDE68A', furShade: '#92400E', earInner: '#F9A8D4', blush: '#FB7185', bg: '#261A10', pattern: 'siamese', eyes: 'glasses', mouth: 'smile', accessory: 'bow', prop: 'book' },
  },
  {
    id: 'cat-cozy-7',
    series: 'cozy',
    name: { pl: 'Bąbelek', en: 'Bubble', nl: 'Bubbel' },
    tagline: { pl: 'Zawsze wesoły', en: 'Always joyful', nl: 'Altijd blij' },
    visual: { fur: '#FCE7F3', furShade: '#F472B6', earInner: '#FF5CA8', blush: '#FB7185', bg: '#2E1436', pattern: 'heart', eyes: 'happy', mouth: 'blep', accessory: 'party-hat', prop: 'confetti' },
  },
  {
    id: 'cat-cozy-8',
    series: 'cozy',
    name: { pl: 'Lisek', en: 'Foxy', nl: 'Vosje' },
    tagline: { pl: 'Rudy spryciarz', en: 'Ginger friend', nl: 'Oranje vriend' },
    visual: { fur: '#FDBA74', furShade: '#C2410C', earInner: '#FDE68A', blush: '#FB7185', bg: '#2E180B', pattern: 'tuxedo', eyes: 'smug', mouth: 'smile', accessory: 'laurel', prop: 'yarn' },
  },
];

export const CAT_CARD_BY_ID: Record<string, CatCardDef> = Object.fromEntries(
  CAT_CARDS.map((c) => [c.id, c])
);

export function getCatSeriesCards(series: CatSeriesId): CatCardDef[] {
  return CAT_CARDS.filter((c) => c.series === series);
}

export function isCatSeriesMaxed(
  series: CatSeriesId,
  tiers: Record<string, CardTier>
): boolean {
  return getCatSeriesCards(series).every((c) => (tiers[c.id] ?? 0) >= 4);
}

export function rollCatBooster(
  series: CatSeriesId,
  tiers: Record<string, CardTier>
): CatBoosterRollResult | null {
  const seriesCards = getCatSeriesCards(series);
  const unownedCards = seriesCards.filter((c) => (tiers[c.id] ?? 0) === 0);
  const candidates = unownedCards.length > 0
    ? unownedCards
    : seriesCards.filter((c) => (tiers[c.id] ?? 0) < 4);
  if (candidates.length === 0) return null;

  // Always unlock every cat in a series before boosters start upgrading duplicates.
  const card = candidates[Math.floor(Math.random() * candidates.length)];
  const prev = (tiers[card.id] ?? 0) as 0 | CardTier;

  if (prev === 0) {
    // ~8% lucky bonus on brand new cat!
    const lucky = Math.random() < 0.08;
    const newTier: CardTier = lucky ? (Math.random() < 0.35 ? 3 : 2) : 1;
    return {
      card,
      previousTier: 0,
      newTier,
      isNew: true,
      isUpgrade: false,
      isLuckyBonus: lucky,
    };
  }

  const nextTier = Math.min(4, prev + 1) as CardTier;
  return {
    card,
    previousTier: prev,
    newTier: nextTier,
    isNew: false,
    isUpgrade: true,
    isLuckyBonus: false,
  };
}
