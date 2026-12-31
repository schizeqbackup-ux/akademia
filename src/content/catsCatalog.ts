import {
  CardSeriesId,
  CollectibleCard,
  LocalizedText,
  PlayerProfile,
} from '../core/types';

export interface CatSeriesMeta {
  id: CardSeriesId;
  emoji: string;
  accent: string;
  title: LocalizedText;
}

export const CAT_SERIES_META: CatSeriesMeta[] = [
  { id: 'royal', emoji: '👑', accent: 'from-pink-500 to-purple-600', title: { pl: 'Królewskie', en: 'Royal', nl: 'Koninklijk' } },
  { id: 'sweet', emoji: '🧁', accent: 'from-rose-400 to-pink-500', title: { pl: 'Słodkie', en: 'Sweet', nl: 'Zoet' } },
  { id: 'magic', emoji: '✨', accent: 'from-violet-500 to-indigo-600', title: { pl: 'Magiczne', en: 'Magic', nl: 'Magisch' } },
  { id: 'cozy', emoji: '🌙', accent: 'from-purple-400 to-fuchsia-600', title: { pl: 'Śpiochy', en: 'Cozy', nl: 'Knus' } },
  { id: 'party', emoji: '🎉', accent: 'from-amber-400 to-pink-500', title: { pl: 'Imprezowe', en: 'Party', nl: 'Feest' } },
  { id: 'trophy', emoji: '🏆', accent: 'from-amber-300 to-yellow-500', title: { pl: 'Trofealne', en: 'Trophies', nl: 'Trofeeën' } },
];

export const CATS_CATALOG: CollectibleCard[] = [
  // ======================== 1. KRÓLEWSKIE (8) ========================
  {
    id: 'card-kitty-princess',
    series: 'royal',
    rarity: 'magic',
    illustrationId: 'card-kitty-princess',
    name: { pl: 'Księżniczka Mruczka', en: 'Princess Purr', nl: 'Prinses Snor' },
    tagline: { pl: 'Królowa różowych poduszek', en: 'Queen of pink pillows', nl: 'Koningin van roze kussens' },
    visual: { fur: '#FFE4F0', furShade: '#F9A8D4', earInner: '#FF5CA8', blush: '#FF85BD', bg: '#2B1B45', pattern: 'solid', eyes: 'sparkle', mouth: 'cat', accessory: 'crown', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-tiara',
    series: 'royal',
    rarity: 'rare',
    illustrationId: 'cat-royal-tiara',
    name: { pl: 'Królewna Lili', en: 'Princess Lily', nl: 'Prinses Lili' },
    tagline: { pl: 'Uwielbia fioletowe bale', en: 'Loves purple royal balls', nl: 'Houdt van paarse bals' },
    visual: { fur: '#F3E8FF', furShade: '#C084FC', earInner: '#E879F9', blush: '#F472B6', bg: '#31174E', pattern: 'heart', eyes: 'happy', mouth: 'smile', accessory: 'tiara', prop: 'hearts' },
  },
  {
    id: 'cat-royal-velvet',
    series: 'royal',
    rarity: 'magic',
    illustrationId: 'cat-royal-velvet',
    name: { pl: 'Książę Aksamit', en: 'Prince Velvet', nl: 'Prins Fluweel' },
    tagline: { pl: 'Czarny kot w złotej koronie', en: 'Midnight cat in gold', nl: 'Zwarte kat met gouden kroon' },
    visual: { fur: '#241B35', furShade: '#4C1D95', earInner: '#FF5CA8', blush: '#EC4899', bg: '#3B1E54', pattern: 'tuxedo', eyes: 'smug', mouth: 'cat', accessory: 'crown', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-ribbon',
    series: 'royal',
    rarity: 'common',
    illustrationId: 'cat-royal-ribbon',
    name: { pl: 'Dama Kokardka', en: 'Lady Ribbon', nl: 'Dame Strikje' },
    tagline: { pl: 'Zawsze w różowej kokardzie', en: 'Never without her bow', nl: 'Altijd met een roze strik' },
    visual: { fur: '#FFF7ED', furShade: '#FDBA74', earInner: '#FB7185', blush: '#F9A8D4', bg: '#2A1842', pattern: 'siamese', eyes: 'wink', mouth: 'cat', accessory: 'bow', prop: 'hearts' },
  },
  {
    id: 'cat-royal-rose',
    series: 'royal',
    rarity: 'common',
    illustrationId: 'cat-royal-rose',
    name: { pl: 'Różana Dama', en: 'Rose Duchess', nl: 'Rozen Hertogin' },
    tagline: { pl: 'Pachnie ogrodowymi kwiatami', en: 'Smells like castle roses', nl: 'Ruikt naar kasteelrozen' },
    visual: { fur: '#FCE7F3', furShade: '#F472B6', earInner: '#DB2777', blush: '#FB7185', bg: '#381645', pattern: 'solid', eyes: 'sparkle', mouth: 'smile', accessory: 'flower', prop: 'sparkles' },
  },
  {
    id: 'cat-royal-goldie',
    series: 'royal',
    rarity: 'rare',
    illustrationId: 'cat-royal-goldie',
    name: { pl: 'Złoty Lewuś', en: 'Golden Leo', nl: 'Gouden Leo' },
    tagline: { pl: 'Rudy strażnik skarbca', en: 'Ginger treasure guard', nl: 'Oranje schatbewaker' },
    visual: { fur: '#FDE68A', furShade: '#D97706', earInner: '#FB923C', blush: '#F472B6', bg: '#2E1947', pattern: 'tabby', eyes: 'wide', mouth: 'blep', accessory: 'crown', prop: 'star-badge' },
  },
  {
    id: 'cat-royal-pearl',
    series: 'royal',
    rarity: 'common',
    illustrationId: 'cat-royal-pearl',
    name: { pl: 'Perłowa Kicia', en: 'Pearl Kitty', nl: 'Parel Poes' },
    tagline: { pl: 'Lśni jak księżycowe perły', en: 'Shines like moon pearls', nl: 'Glanst als maanparels' },
    visual: { fur: '#F8FAFC', furShade: '#CBD5E1', earInner: '#F9A8D4', blush: '#FBCFE8', bg: '#1F1638', pattern: 'solid', eyes: 'happy', mouth: 'cat', accessory: 'tiara', prop: 'none' },
  },
  {
    id: 'cat-royal-empress',
    series: 'royal',
    rarity: 'magic',
    illustrationId: 'cat-royal-empress',
    name: { pl: 'Cesarzowa Aurora', en: 'Empress Aurora', nl: 'Keizerin Aurora' },
    tagline: { pl: 'Władczyni tęczowego pałacu', en: 'Ruler of the rainbow palace', nl: 'Heerser van het regenboogpaleis' },
    visual: { fur: '#E9D5FF', furShade: '#A855F7', earInner: '#FF5CA8', blush: '#F472B6', bg: '#2A144D', pattern: 'galaxy', eyes: 'star', mouth: 'smile', accessory: 'crown', prop: 'rainbow' },
  },

  // ======================== 2. SŁODKIE (8) ========================
  {
    id: 'cat-sweet-cupcake',
    series: 'sweet',
    rarity: 'rare',
    illustrationId: 'cat-sweet-cupcake',
    name: { pl: 'Babeczka', en: 'Cupcake Cat', nl: 'Cupcake Kat' },
    tagline: { pl: 'Słodka jak różowy krem', en: 'Sweet as pink frosting', nl: 'Zoet als roze glazuur' },
    visual: { fur: '#FFE4E6', furShade: '#FB7185', earInner: '#F43F5E', blush: '#FF5CA8', bg: '#3B1638', pattern: 'spots', eyes: 'sparkle', mouth: 'open', accessory: 'berry', prop: 'cupcake' },
  },
  {
    id: 'cat-sweet-donut',
    series: 'sweet',
    rarity: 'common',
    illustrationId: 'cat-sweet-donut',
    name: { pl: 'Pączuś', en: 'Donut Kitty', nl: 'Donut Poes' },
    tagline: { pl: 'Z posypką i lukrem!', en: 'Covered in sprinkles!', nl: 'Met spikkels en glazuur!' },
    visual: { fur: '#FED7AA', furShade: '#EA580C', earInner: '#F472B6', blush: '#FB7185', bg: '#2E1A3B', pattern: 'tabby', eyes: 'happy', mouth: 'blep', accessory: 'bow', prop: 'donut' },
  },
  {
    id: 'cat-sweet-icecream',
    series: 'sweet',
    rarity: 'common',
    illustrationId: 'cat-sweet-icecream',
    name: { pl: 'Lodziak', en: 'Scoop Kitty', nl: 'IJsje Kat' },
    tagline: { pl: 'Miętowo-malinowy chłodek', en: 'Mint and berry swirl', nl: 'Munt en frambozenijs' },
    visual: { fur: '#CCFBF1', furShade: '#14B8A6', earInner: '#FF5CA8', blush: '#F472B6', bg: '#1D253E', pattern: 'solid', eyes: 'wink', mouth: 'smile', accessory: 'none', prop: 'icecream' },
  },
  {
    id: 'cat-sweet-strawberry',
    series: 'sweet',
    rarity: 'rare',
    illustrationId: 'cat-sweet-strawberry',
    name: { pl: 'Truskaweczka', en: 'Berry Mew', nl: 'Aardbei Poes' },
    tagline: { pl: 'Prosto z letniego koszyka', en: 'Fresh from the berry basket', nl: 'Vers uit het fruitmandje' },
    visual: { fur: '#FECDD3', furShade: '#E11D48', earInner: '#22C55E', blush: '#FB7185', bg: '#3B1530', pattern: 'spots', eyes: 'heart', mouth: 'cat', accessory: 'berry', prop: 'hearts' },
  },
  {
    id: 'cat-sweet-chef',
    series: 'sweet',
    rarity: 'rare',
    illustrationId: 'cat-sweet-chef',
    name: { pl: 'Mistrz Cukiernik', en: 'Pastry Chef', nl: 'Bakker Kat' },
    tagline: { pl: 'Piecze najlepsze torty', en: 'Bakes the fluffiest cakes', nl: 'Bakt de lekkerste taarten' },
    visual: { fur: '#FEF3C7', furShade: '#F59E0B', earInner: '#F472B6', blush: '#FB923C', bg: '#2C1B3D', pattern: 'calico', eyes: 'sparkle', mouth: 'open', accessory: 'chef-hat', prop: 'cupcake' },
  },
  {
    id: 'cat-sweet-matcha',
    series: 'sweet',
    rarity: 'common',
    illustrationId: 'cat-sweet-matcha',
    name: { pl: 'Kotek Matcha', en: 'Matcha Mochi', nl: 'Matcha Mochi' },
    tagline: { pl: 'Mięciutki jak zielona chmurka', en: 'Soft as green mochi', nl: 'Zacht als een mochi' },
    visual: { fur: '#DCFCE7', furShade: '#22C55E', earInner: '#F9A8D4', blush: '#FF85BD', bg: '#1B2A35', pattern: 'solid', eyes: 'sleepy', mouth: 'cat', accessory: 'flower', prop: 'teacup' },
  },
  {
    id: 'cat-sweet-choco',
    series: 'sweet',
    rarity: 'common',
    illustrationId: 'cat-sweet-choco',
    name: { pl: 'Czekoladka', en: 'Cocoa Puff', nl: 'Choco Poes' },
    tagline: { pl: 'Pachnie gorącym kakao', en: 'Smells like warm cocoa', nl: 'Ruikt naar warme choco' },
    visual: { fur: '#D6B89C', furShade: '#78350F', earInner: '#F9A8D4', blush: '#FB7185', bg: '#281A33', pattern: 'siamese', eyes: 'wide', mouth: 'blep', accessory: 'none', prop: 'donut' },
  },
  {
    id: 'cat-sweet-cotton',
    series: 'sweet',
    rarity: 'magic',
    illustrationId: 'cat-sweet-cotton',
    name: { pl: 'Wata Cukrowa', en: 'Cotton Candy', nl: 'Suikerspin' },
    tagline: { pl: 'Puszysta różowa słodycz', en: 'Fluffy carnival cloud', nl: 'Pluizige kermiswolk' },
    visual: { fur: '#FBCFE8', furShade: '#C084FC', earInner: '#38BDF8', blush: '#FF5CA8', bg: '#2E1547', pattern: 'heart', eyes: 'star', mouth: 'open', accessory: 'bow', prop: 'rainbow' },
  },

  // ======================== 3. MAGICZNE (8) ========================
  {
    id: 'cat-magic-witch',
    series: 'magic',
    rarity: 'magic',
    illustrationId: 'cat-magic-witch',
    name: { pl: 'Czarodziejka Luna', en: 'Witch Luna', nl: 'Toverkat Luna' },
    tagline: { pl: 'Warzy eliksiry z brokatu', en: 'Brews glitter potions', nl: 'Brouwt glitterdrankjes' },
    visual: { fur: '#241B35', furShade: '#7C3AED', earInner: '#C084FC', blush: '#FF5CA8', bg: '#1E1136', pattern: 'galaxy', eyes: 'star', mouth: 'cat', accessory: 'witch-hat', prop: 'wand' },
  },
  {
    id: 'cat-magic-unicorn',
    series: 'magic',
    rarity: 'magic',
    illustrationId: 'cat-magic-unicorn',
    name: { pl: 'Kotorożec', en: 'Caticorn', nl: 'Eenhoorn Kat' },
    tagline: { pl: 'Zostawia tęczowy ślad', en: 'Leaves a rainbow trail', nl: 'Laat een regenboog achter' },
    visual: { fur: '#FDF4FF', furShade: '#E879F9', earInner: '#FF5CA8', blush: '#F472B6', bg: '#32174D', pattern: 'heart', eyes: 'sparkle', mouth: 'smile', accessory: 'unicorn', prop: 'rainbow' },
  },
  {
    id: 'cat-magic-angel',
    series: 'magic',
    rarity: 'rare',
    illustrationId: 'cat-magic-angel',
    name: { pl: 'Aniołek Miau', en: 'Angel Mew', nl: 'Engel Miauw' },
    tagline: { pl: 'Najgrzeczniejszy kotek świata', en: 'Sweetest kitty in the sky', nl: 'Liefste katje in de wolken' },
    visual: { fur: '#FFFFFF', furShade: '#E0E7FF', earInner: '#F9A8D4', blush: '#FBCFE8', bg: '#251D4A', pattern: 'solid', eyes: 'happy', mouth: 'smile', accessory: 'halo', prop: 'sparkles' },
  },
  {
    id: 'cat-magic-cosmos',
    series: 'magic',
    rarity: 'magic',
    illustrationId: 'cat-magic-cosmos',
    name: { pl: 'Kosmiczny Kot', en: 'Galaxy Cat', nl: 'Sterren Kat' },
    tagline: { pl: 'W futrze nosi cały wszechświat', en: 'Carries stars in its fur', nl: 'Draagt sterren in zijn vacht' },
    visual: { fur: '#1E1B4B', furShade: '#6366F1', earInner: '#38BDF8', blush: '#A855F7', bg: '#130D2E', pattern: 'galaxy', eyes: 'wide', mouth: 'o', accessory: 'none', prop: 'moon' },
  },
  {
    id: 'cat-magic-fairy',
    series: 'magic',
    rarity: 'rare',
    illustrationId: 'cat-magic-fairy',
    name: { pl: 'Wróżka Iskierka', en: 'Sparkle Fairy', nl: 'Vonkje Fee' },
    tagline: { pl: 'Spełnia kocie życzenia', en: 'Grants tiny wishes', nl: 'Laat wensen uitkomen' },
    visual: { fur: '#FCE7F3', furShade: '#EC4899', earInner: '#FACC15', blush: '#FF5CA8', bg: '#301445', pattern: 'solid', eyes: 'sparkle', mouth: 'cat', accessory: 'tiara', prop: 'wand' },
  },
  {
    id: 'cat-magic-crystal',
    series: 'magic',
    rarity: 'common',
    illustrationId: 'cat-magic-crystal',
    name: { pl: 'Kryształek', en: 'Crystal Kitty', nl: 'Kristal Kat' },
    tagline: { pl: 'Błyszczy jak diament', en: 'Sparkles like a gem', nl: 'Glinstert als een diamant' },
    visual: { fur: '#E0F2FE', furShade: '#38BDF8', earInner: '#818CF8', blush: '#F472B6', bg: '#182142', pattern: 'spots', eyes: 'wide', mouth: 'smile', accessory: 'none', prop: 'sparkles' },
  },
  {
    id: 'cat-magic-moon',
    series: 'magic',
    rarity: 'common',
    illustrationId: 'cat-magic-moon',
    name: { pl: 'Księżycówka', en: 'Moonbeam', nl: 'Maanlicht' },
    tagline: { pl: 'Tańczy po dachach nocą', en: 'Dances on rooftops at night', nl: 'Danst op daken in de nacht' },
    visual: { fur: '#EDE9FE', furShade: '#8B5CF6', earInner: '#FACC15', blush: '#C084FC', bg: '#1D1438', pattern: 'siamese', eyes: 'wink', mouth: 'cat', accessory: 'none', prop: 'moon' },
  },
  {
    id: 'cat-magic-potion',
    series: 'magic',
    rarity: 'rare',
    illustrationId: 'cat-magic-potion',
    name: { pl: 'Alchemik', en: 'Potion Cat', nl: 'Toverdrank Kat' },
    tagline: { pl: 'Miesza fioletowe bąbelki', en: 'Mixes purple bubbles', nl: 'Mengt paarse bubbels' },
    visual: { fur: '#D8B4FE', furShade: '#7E22CE', earInner: '#34D399', blush: '#F472B6', bg: '#22123A', pattern: 'tabby', eyes: 'glasses', mouth: 'blep', accessory: 'witch-hat', prop: 'sparkles' },
  },

  // ======================== 4. ŚPIOCHY / COZY (8) ========================
  {
    id: 'cat-cozy-sleepy',
    series: 'cozy',
    rarity: 'common',
    illustrationId: 'cat-cozy-sleepy',
    name: { pl: 'Śpioszek', en: 'Sleepyhead', nl: 'Slaapkop' },
    tagline: { pl: 'Drzemka to jego supermoc', en: 'Napping is a superpower', nl: 'Dutjes zijn zijn superkracht' },
    visual: { fur: '#EDE9FE', furShade: '#A78BFA', earInner: '#F9A8D4', blush: '#F472B6', bg: '#211538', pattern: 'solid', eyes: 'sleepy', mouth: 'o', accessory: 'sleep-cap', prop: 'zzz' },
  },
  {
    id: 'cat-cozy-yarn',
    series: 'cozy',
    rarity: 'common',
    illustrationId: 'cat-cozy-yarn',
    name: { pl: 'Kłębuszek', en: 'Yarn Ball', nl: 'Bolletje Wol' },
    tagline: { pl: 'Zaplątany w różową włóczkę', en: 'Tangled in pink yarn', nl: 'Verstrikte roze wol' },
    visual: { fur: '#FFEDD5', furShade: '#FB923C', earInner: '#F472B6', blush: '#FB7185', bg: '#2D193C', pattern: 'tabby', eyes: 'happy', mouth: 'cat', accessory: 'none', prop: 'yarn' },
  },
  {
    id: 'cat-cozy-tea',
    series: 'cozy',
    rarity: 'rare',
    illustrationId: 'cat-cozy-tea',
    name: { pl: 'Herbatnik', en: 'Teacup Cat', nl: 'Theekop Kat' },
    tagline: { pl: 'Kocha ciepłą herbatkę z miodem', en: 'Loves warm honey tea', nl: 'Houdt van warme honingthee' },
    visual: { fur: '#FEF9C3', furShade: '#EAB308', earInner: '#F9A8D4', blush: '#FB923C', bg: '#2B1B3B', pattern: 'calico', eyes: 'sleepy', mouth: 'smile', accessory: 'flower', prop: 'teacup' },
  },
  {
    id: 'cat-cozy-cloud',
    series: 'cozy',
    rarity: 'rare',
    illustrationId: 'cat-cozy-cloud',
    name: { pl: 'Chmurka', en: 'Cloud Puff', nl: 'Wolkje' },
    tagline: { pl: 'Najbardziej puszysty z całej akademii', en: 'Fluffiest in the academy', nl: 'Meest pluizige van allemaal' },
    visual: { fur: '#F1F5F9', furShade: '#94A3B8', earInner: '#F9A8D4', blush: '#F472B6', bg: '#1E2240', pattern: 'solid', eyes: 'sleepy', mouth: 'cat', accessory: 'none', prop: 'zzz' },
  },
  {
    id: 'cat-cozy-bookworm',
    series: 'cozy',
    rarity: 'rare',
    illustrationId: 'cat-cozy-bookworm',
    name: { pl: 'Kotek Czytelnik', en: 'Bookworm Cat', nl: 'Leeskat' },
    tagline: { pl: 'Czyta bajki przed snem', en: 'Reads bedtime stories', nl: 'Leest verhaaltjes voor' },
    visual: { fur: '#FDE68A', furShade: '#B45309', earInner: '#F472B6', blush: '#FB7185', bg: '#27193B', pattern: 'siamese', eyes: 'glasses', mouth: 'smile', accessory: 'none', prop: 'book' },
  },
  {
    id: 'cat-cozy-calico',
    series: 'cozy',
    rarity: 'common',
    illustrationId: 'cat-cozy-calico',
    name: { pl: 'Łatek', en: 'Patches', nl: 'Vlekje' },
    tagline: { pl: 'Trzy kolory na szczęście', en: 'Three colors for good luck', nl: 'Drie kleuren voor geluk' },
    visual: { fur: '#FFFBEB', furShade: '#F59E0B', earInner: '#FB7185', blush: '#F9A8D4', bg: '#2A193D', pattern: 'calico', eyes: 'sparkle', mouth: 'blep', accessory: 'none', prop: 'yarn' },
  },
  {
    id: 'cat-cozy-tux',
    series: 'cozy',
    rarity: 'common',
    illustrationId: 'cat-cozy-tux',
    name: { pl: 'Fraczek', en: 'Tuxedo Cat', nl: 'Smoking Kat' },
    tagline: { pl: 'Elegancki nawet w piżamie', en: 'Fancy even in pajamas', nl: 'Chique zelfs in pyjama' },
    visual: { fur: '#1F2937', furShade: '#4B5563', earInner: '#F472B6', blush: '#EC4899', bg: '#2A1B3F', pattern: 'tuxedo', eyes: 'happy', mouth: 'cat', accessory: 'sleep-cap', prop: 'zzz' },
  },
  {
    id: 'cat-cozy-lavender',
    series: 'cozy',
    rarity: 'magic',
    illustrationId: 'cat-cozy-lavender',
    name: { pl: 'Lawendowy Sen', en: 'Lavender Dream', nl: 'Lavendel Droom' },
    tagline: { pl: 'Przynosi kolorowe sny', en: 'Brings sweet dreams', nl: 'Brengt mooie dromen' },
    visual: { fur: '#DDD6FE', furShade: '#8B5CF6', earInner: '#FF5CA8', blush: '#F472B6', bg: '#1F113B', pattern: 'heart', eyes: 'sleepy', mouth: 'smile', accessory: 'sleep-cap', prop: 'moon' },
  },

  // ======================== 5. IMPREZOWE / FUN (8) ========================
  {
    id: 'cat-party-dj',
    series: 'party',
    rarity: 'magic',
    illustrationId: 'cat-party-dj',
    name: { pl: 'DJ Mruczek', en: 'DJ Purr', nl: 'DJ Snor' },
    tagline: { pl: 'Puszcza najlepsze kocie bity!', en: 'Drops the cutest beats!', nl: 'Draait de leukste muziek!' },
    visual: { fur: '#312E81', furShade: '#8B5CF6', earInner: '#34D399', blush: '#FF5CA8', bg: '#1E113A', pattern: 'galaxy', eyes: 'wink', mouth: 'open', accessory: 'headphones', prop: 'music' },
  },
  {
    id: 'cat-party-bday',
    series: 'party',
    rarity: 'rare',
    illustrationId: 'cat-party-bday',
    name: { pl: 'Urodzinowy Kotek', en: 'Birthday Cat', nl: 'Verjaardag Kat' },
    tagline: { pl: 'Każdy dzień to święto!', en: 'Every day is a party!', nl: 'Elke dag is een feestje!' },
    visual: { fur: '#FCE7F3', furShade: '#F472B6', earInner: '#FACC15', blush: '#FF5CA8', bg: '#321647', pattern: 'spots', eyes: 'happy', mouth: 'open', accessory: 'party-hat', prop: 'confetti' },
  },
  {
    id: 'cat-party-blep',
    series: 'party',
    rarity: 'common',
    illustrationId: 'cat-party-blep',
    name: { pl: 'Języczek', en: 'Blep Cat', nl: 'Tongetje Kat' },
    tagline: { pl: 'Zapomniał schować języczek', en: 'Forgot to put his tongue away', nl: 'Vergeet zijn tongetje in te trekken' },
    visual: { fur: '#FED7AA', furShade: '#F97316', earInner: '#FB7185', blush: '#FF85BD', bg: '#2C183E', pattern: 'tabby', eyes: 'wide', mouth: 'blep', accessory: 'none', prop: 'confetti' },
  },
  {
    id: 'cat-party-popstar',
    series: 'party',
    rarity: 'rare',
    illustrationId: 'cat-party-popstar',
    name: { pl: 'Gwiazda Pop', en: 'Popstar Kitty', nl: 'Popster Poes' },
    tagline: { pl: 'Śpiewa na różowej scenie', en: 'Sings on a pink stage', nl: 'Zingt op een roze podium' },
    visual: { fur: '#F5D0FE', furShade: '#D946EF', earInner: '#FF5CA8', blush: '#FB7185', bg: '#2F1347', pattern: 'solid', eyes: 'star', mouth: 'open', accessory: 'headphones', prop: 'music' },
  },
  {
    id: 'cat-party-smug',
    series: 'party',
    rarity: 'common',
    illustrationId: 'cat-party-smug',
    name: { pl: 'Cwaniaczek', en: 'Smug Cat', nl: 'Slimme Kat' },
    tagline: { pl: 'Wie, gdzie są ukryte smaczki', en: 'Knows where the treats are', nl: 'Weet waar de snoepjes zijn' },
    visual: { fur: '#E2E8F0', furShade: '#64748B', earInner: '#F472B6', blush: '#F9A8D4', bg: '#22183A', pattern: 'tabby', eyes: 'smug', mouth: 'smile', accessory: 'none', prop: 'sparkles' },
  },
  {
    id: 'cat-party-love',
    series: 'party',
    rarity: 'common',
    illustrationId: 'cat-party-love',
    name: { pl: 'Serduszkowy Kot', en: 'Heart Eyes', nl: 'Hartjes Kat' },
    tagline: { pl: 'Wysyła same buziaki', en: 'Sends hugs and kisses', nl: 'Stuurt alleen maar knuffels' },
    visual: { fur: '#FFE4E6', furShade: '#F43F5E', earInner: '#FF5CA8', blush: '#FB7185', bg: '#381538', pattern: 'heart', eyes: 'heart', mouth: 'cat', accessory: 'bow', prop: 'hearts' },
  },
  {
    id: 'cat-party-mint',
    series: 'party',
    rarity: 'common',
    illustrationId: 'cat-party-mint',
    name: { pl: 'Miętusek', en: 'Minty Vibe', nl: 'Munt Kat' },
    tagline: { pl: 'Zawsze w świetnym humorze', en: 'Always in a sunny mood', nl: 'Altijd vrolijk en blij' },
    visual: { fur: '#A7F3D0', furShade: '#059669', earInner: '#FF5CA8', blush: '#F472B6', bg: '#18283B', pattern: 'spots', eyes: 'wink', mouth: 'blep', accessory: 'party-hat', prop: 'confetti' },
  },
  {
    id: 'cat-party-disco',
    series: 'party',
    rarity: 'magic',
    illustrationId: 'cat-party-disco',
    name: { pl: 'Disco Kicia', en: 'Disco Kitty', nl: 'Disco Poes' },
    tagline: { pl: 'Król parkietu i brokatu', en: 'Sparkles on the dance floor', nl: 'Straalt op de dansvloer' },
    visual: { fur: '#FEF08A', furShade: '#F59E0B', earInner: '#EC4899', blush: '#FF5CA8', bg: '#2B134A', pattern: 'galaxy', eyes: 'star', mouth: 'open', accessory: 'party-hat', prop: 'music' },
  },

  // ======================== 6. TROFEALNE / ACZIKI (8) ========================
  {
    id: 'cat-trophy-polyglot',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-polyglot',
    name: { pl: 'Kotek Poliglota', en: 'Polyglot Cat', nl: 'Talen Kat' },
    tagline: { pl: 'Mówi po polsku, angielsku i holendersku!', en: 'Speaks PL, EN and NL!', nl: 'Spreekt PL, EN en NL!' },
    unlockHint: { pl: 'Rozwiąż min. 1 słowo w PL, EN i NL', en: 'Solve 1 word in PL, EN & NL', nl: 'Los 1 woord op in PL, EN & NL' },
    visual: { fur: '#FEF08A', furShade: '#CA8A04', earInner: '#FF5CA8', blush: '#FB7185', bg: '#3B2314', pattern: 'solid', eyes: 'glasses', mouth: 'smile', accessory: 'laurel', prop: 'book' },
  },
  {
    id: 'cat-trophy-eagle',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-eagle',
    name: { pl: 'Kotek Bystrzak', en: 'Clever Cat', nl: 'Slimmerik Kat' },
    tagline: { pl: 'Ukończył rundę bez podpowiedzi!', en: 'Finished a round with zero hints!', nl: 'Ronde af zonder tips!' },
    unlockHint: { pl: 'Ukończ dowolną grę bez podpowiedzi', en: 'Finish any game with 0 hints', nl: 'Voltooi een spel zonder tips' },
    visual: { fur: '#FFFFFF', furShade: '#FACC15', earInner: '#FF5CA8', blush: '#F472B6', bg: '#382210', pattern: 'heart', eyes: 'star', mouth: 'cat', accessory: 'crown', prop: 'trophy' },
  },
  {
    id: 'cat-trophy-crossword',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-crossword',
    name: { pl: 'Mistrz Krzyżówek', en: 'Crossword Champ', nl: 'Kruiswoord Kampioen' },
    tagline: { pl: 'Żadna siatka mu niestraszna!', en: 'Loves solving every grid!', nl: 'Lost elke puzzel op!' },
    unlockHint: { pl: 'Ukończ pierwszą krzyżówkę', en: 'Finish your first crossword', nl: 'Voltooi je eerste kruiswoord' },
    visual: { fur: '#E9D5FF', furShade: '#9333EA', earInner: '#FACC15', blush: '#FF5CA8', bg: '#331E12', pattern: 'tabby', eyes: 'sparkle', mouth: 'smile', accessory: 'laurel', prop: 'trophy' },
  },
  {
    id: 'cat-trophy-math',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-math',
    name: { pl: 'Kotek Matematyk', en: 'Math Genius', nl: 'Rekenkampioen' },
    tagline: { pl: 'Liczy szybciej niż kalkulator!', en: 'Counts faster than lightning!', nl: 'Telt razendsnel!' },
    unlockHint: { pl: 'Rozwiąż 10 działań z matematyki', en: 'Solve 10 math problems', nl: 'Los 10 rekensommen op' },
    visual: { fur: '#FCE7F3', furShade: '#EC4899', earInner: '#FACC15', blush: '#FF5CA8', bg: '#361D14', pattern: 'spots', eyes: 'glasses', mouth: 'open', accessory: 'crown', prop: 'star-badge' },
  },
  {
    id: 'cat-trophy-rebus',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-rebus',
    name: { pl: 'Kotek Detektyw', en: 'Detective Cat', nl: 'Detective Kat' },
    tagline: { pl: 'Rozszyfrowuje każdy rebus!', en: 'Cracks every secret rebus!', nl: 'Kraakt elke rebus!' },
    unlockHint: { pl: 'Ukończ pierwszą rundę rebusów', en: 'Finish a round of rebuses', nl: 'Voltooi een ronde rebussen' },
    visual: { fur: '#FED7AA', furShade: '#C2410C', earInner: '#FACC15', blush: '#FB7185', bg: '#331D14', pattern: 'siamese', eyes: 'wink', mouth: 'cat', accessory: 'laurel', prop: 'sparkles' },
  },
  {
    id: 'cat-trophy-starqueen',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-starqueen',
    name: { pl: 'Królowa Gwiazdek', en: 'Star Queen', nl: 'Sterrenkoningin' },
    tagline: { pl: 'Błyszczy jak całe niebo!', en: 'Shines brighter than the sky!', nl: 'Straalt als de sterrenhemel!' },
    unlockHint: { pl: 'Uzbieraj 50 gwiazdek na koncie', en: 'Hold 50 stars in your bank', nl: 'Spaar 50 sterren bij elkaar' },
    visual: { fur: '#FEF9C3', furShade: '#EAB308', earInner: '#FF5CA8', blush: '#F472B6', bg: '#3A240E', pattern: 'galaxy', eyes: 'star', mouth: 'open', accessory: 'crown', prop: 'star-badge' },
  },
  {
    id: 'cat-trophy-explorer',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-explorer',
    name: { pl: 'Kotek Odkrywca', en: 'Explorer Cat', nl: 'Ontdekker Kat' },
    tagline: { pl: 'Poznał już wiele kategorii słów!', en: 'Explored many word worlds!', nl: 'Ontdekte veel categorieën!' },
    unlockHint: { pl: 'Ukończ 3 kategorie Rozsypanki', en: 'Finish 3 Word Scramble packs', nl: 'Voltooi 3 woordpuzzels' },
    visual: { fur: '#CCFBF1', furShade: '#0D9488', earInner: '#FACC15', blush: '#FF5CA8', bg: '#2A2212', pattern: 'calico', eyes: 'sparkle', mouth: 'blep', accessory: 'laurel', prop: 'trophy' },
  },
  {
    id: 'cat-trophy-collector',
    series: 'trophy',
    rarity: 'trophy',
    illustrationId: 'cat-trophy-collector',
    name: { pl: 'Koci Kolekcjoner', en: 'Cat Collector', nl: 'Katten Verzamelaar' },
    tagline: { pl: 'Wielki przyjaciel wszystkich kotków!', en: 'Best friend of all kitties!', nl: 'Beste vriend van alle katjes!' },
    unlockHint: { pl: 'Zbierz 10 kotków w Albumie', en: 'Collect 10 cats in your Album', nl: 'Verzamel 10 katjes in je album' },
    visual: { fur: '#FBCFE8', furShade: '#DB2777', earInner: '#FACC15', blush: '#FF5CA8', bg: '#3A1F18', pattern: 'heart', eyes: 'heart', mouth: 'open', accessory: 'crown', prop: 'trophy' },
  },
];

export const CAT_BY_ID: Record<string, CollectibleCard> = Object.fromEntries(
  CATS_CATALOG.map((c) => [c.id, c])
);

export const REGULAR_CATS = CATS_CATALOG.filter((c) => c.series !== 'trophy');
export const TROPHY_CATS = CATS_CATALOG.filter((c) => c.series === 'trophy');

export function evaluateTrophyUnlocks(profile: PlayerProfile): CollectibleCard[] {
  const unlocked = new Set(profile.unlockedCardIds);
  const newlyUnlocked: CollectibleCard[] = [];

  const mathSolvedTotal =
    (profile.stats.mathByOp?.add?.solved ?? 0) +
    (profile.stats.mathByOp?.sub?.solved ?? 0) +
    (profile.stats.mathByOp?.mul?.solved ?? 0) +
    (profile.stats.mathByOp?.div?.solved ?? 0);

  const conditions: Record<string, boolean> = {
    'cat-trophy-polyglot':
      (profile.stats.byLocale?.pl?.solved ?? 0) >= 1 &&
      (profile.stats.byLocale?.en?.solved ?? 0) >= 1 &&
      (profile.stats.byLocale?.nl?.solved ?? 0) >= 1,
    'cat-trophy-eagle': (profile.perfectRoundsCompleted ?? 0) >= 1,
    'cat-trophy-crossword': (profile.crosswordsCompleted ?? 0) >= 1,
    'cat-trophy-math': mathSolvedTotal >= 10,
    'cat-trophy-rebus': (profile.rebusRoundsCompleted ?? 0) >= 1,
    'cat-trophy-starqueen': profile.stars >= 50,
    'cat-trophy-explorer': profile.completedPackIds.length >= 3,
    'cat-trophy-collector': profile.unlockedCardIds.length >= 10,
  };

  for (const cat of TROPHY_CATS) {
    if (!unlocked.has(cat.id) && conditions[cat.id]) {
      newlyUnlocked.push(cat);
    }
  }

  return newlyUnlocked;
}
