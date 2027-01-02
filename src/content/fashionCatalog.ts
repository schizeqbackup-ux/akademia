import {
  DressItemDef,
  DressSlot,
  EquippedOutfit,
  FashionBoosterRollResult,
  FashionSeriesId,
  FashionSeriesMeta,
  ItemFinish,
  CatAccessory,
  CatProp,
  CatCardDef,
} from '../core/types';

export const FASHION_BOOSTER_COST = 15;
export const SINGLE_ITEM_COST = 10;

export const UPGRADE_FINISHES: Exclude<ItemFinish, 'none'>[] = [
  'foil',
  'glitter',
  'gold',
  'neon',
  'rainbow',
  'crystal',
  'pearl',
  'galaxy',
  'bubbles',
  'candy',
  'hearts',
  'sunset',
];

export const FASHION_SERIES: FashionSeriesMeta[] = [
  {
    id: 'royal',
    emoji: '👑',
    packGradient: 'from-pink-500 via-rose-500 to-amber-400',
    borderAccent: 'border-candy-pink',
    title: { pl: 'Królewskie', en: 'Royal', nl: 'Koninklijk' },
  },
  {
    id: 'magic',
    emoji: '✨',
    packGradient: 'from-purple-600 via-fuchsia-500 to-cyan-400',
    borderAccent: 'border-candy-purple',
    title: { pl: 'Magiczne', en: 'Magic', nl: 'Magisch' },
  },
  {
    id: 'casual',
    emoji: '🎀',
    packGradient: 'from-sky-400 via-emerald-400 to-pink-400',
    borderAccent: 'border-candy-mint',
    title: { pl: 'Codzienne', en: 'Casual', nl: 'Dagelijks' },
  },
  {
    id: 'scenes',
    emoji: '🏰',
    packGradient: 'from-indigo-500 via-purple-500 to-pink-500',
    borderAccent: 'border-candy-gold',
    title: { pl: 'Tła i Sceny', en: 'Scenes', nl: 'Achtergronden' },
  },
];

export const FASHION_SERIES_BY_ID: Record<FashionSeriesId, FashionSeriesMeta> = Object.fromEntries(
  FASHION_SERIES.map((s) => [s.id, s])
) as Record<FashionSeriesId, FashionSeriesMeta>;

export const LEGACY_FASHION_ID_MAP: Record<string, string> = {
  crown_gold: 'head-crown',
  hat_wizard: 'head-witch',
  hat_beret_red: 'head-beret',
  bow_neon: 'head-bow',
  halo_sun: 'head-halo',
  dress_ball_pink: 'dress-pink-ball',
  dress_ball_gold: 'dress-gold-queen',
  dress_ice_queen: 'dress-ice',
  dress_mermaid_aqua: 'dress-mermaid',
  top_hoodie_mint: 'top-mint-hoodie',
  bot_tutu_pink: 'bot-tutu',
  bot_jeans_sky: 'bot-jeans',
  shoes_ballet_pink: 'shoes-ballet',
  shoes_sneakers_red: 'shoes-sneakers',
  shoes_boots_frost: 'shoes-boots',
  shoes_slippers_cat: 'shoes-slippers',
  glasses_heart: 'glass-hearts',
  glasses_star: 'glass-stars',
  glasses_round: 'glass-round',
  wings_angel_snow: 'wings-angel',
  wings_butterfly_pink: 'wings-butterfly',
  wings_fairy_mint: 'wings-fairy',
  prop_wand_star: 'hand-wand',
  prop_icecream: 'hand-icecream',
  scene_candy_land: 'scene-candy',
};

export function resolveLegacyFashionId(id: string): string {
  return LEGACY_FASHION_ID_MAP[id] ?? id;
}

const EXTRA_VARIANTS_LIST: DressItemDef[] = [
  ...([
    ['crown_rose', '🌹', 'Korona Różana', 'Rose Crown', 'Rozenkroon', '#FB7185', 'royal'],
    ['crown_ice', '❄️', 'Tiara Lodowa', 'Ice Tiara', 'IJstiara', '#38BDF8', 'royal'],
    ['crown_violet', '👑', 'Korona Fioletowa', 'Violet Crown', 'Paarse Kroon', '#A855F7', 'royal'],
    ['tiara_star', '⭐', 'Diadem Gwiazd', 'Star Diadem', 'Sterrendiadeem', '#FDE047', 'magic'],
    ['ears_cat_pink', '🐱', 'Uszka Różowe', 'Pink Cat Ears', 'Roze Kattenoren', '#FF5CA8', 'casual'],
    ['ears_cat_mint', '🐾', 'Uszka Miętowe', 'Mint Cat Ears', 'Munt Kattenoren', '#34D399', 'casual'],
    ['ears_bunny', '🐰', 'Uszka Króliczka', 'Bunny Ears', 'Konijnenoren', '#F9A8D4', 'casual'],
    ['hat_snow', '🧶', 'Czapka Śnieżna', 'Snow Beanie', 'Sneeuwmuts', '#BAE6FD', 'scenes'],
    ['band_berry', '🍓', 'Opaska Jagodowa', 'Berry Band', 'Bessenband', '#DB2777', 'casual'],
    ['band_galaxy', '🪐', 'Opaska Galaktyka', 'Galaxy Band', 'Melkwegband', '#6366F1', 'magic'],
    ['visor_cyber', '🧢', 'Daszek Retro', 'Retro Visor', 'Retro Vizier', '#22D3EE', 'casual'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'head' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  ...([
    ['dress_mermaid_plum', '🧜‍♀️', 'Syrenka Śliwka', 'Plum Mermaid', 'Pruimen Zeemeermin', '#C084FC', 'magic'],
    ['dress_fairy_mint', '🧚‍♀️', 'Suknia Wróżki', 'Mint Fairy Dress', 'Muntfee Jurk', '#6EE7B7', 'magic'],
    ['dress_starlight', '✨', 'Suknia Gwiezdna', 'Starlight Dress', 'Sterrenjurk', '#818CF8', 'magic'],
    ['dress_polka', '🔴', 'Sukienka Grochy', 'Polka Dress', 'Stippenjurk', '#FB7185', 'casual'],
    ['dress_autumn', '🍂', 'Suknia Jesienna', 'Autumn Dress', 'Herfstjurk', '#EA580C', 'scenes'],
    ['dress_sakura', '🌸', 'Suknia Sakura', 'Sakura Dress', 'Sakurajurk', '#FDA4AF', 'scenes'],
    ['dress_galaxy', '🌌', 'Suknia Kosmos', 'Cosmos Dress', 'Kosmosjurk', '#4F46E5', 'magic'],
    ['dress_lemon', '🍋', 'Sukienka Cytryna', 'Lemon Dress', 'Citroenjurk', '#FEF08A', 'casual'],
    ['dress_velvet_red', '🌹', 'Aksamitna Czerwień', 'Velvet Red Gown', 'Fluwelen Rode Jurk', '#E11D48', 'royal'],
    ['dress_cloud', '☁️', 'Suknia Chmurka', 'Cloud Dress', 'Wolkjesjurk', '#E0F2FE', 'scenes'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'dress' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  ...([
    ['top_sweater_cream', '🧶', 'Sweter Kremowy', 'Cream Sweater', 'Crème Trui', '#FDE68A', 'casual'],
    ['top_jacket_sky', '🧥', 'Kurtka Błękit', 'Sky Jacket', 'Lichtblauwe Jas', '#38BDF8', 'casual'],
    ['top_vest_berry', '🦺', 'Kamizelka Jagoda', 'Berry Vest', 'Bessenvest', '#C026D3', 'royal'],
    ['top_tee_coral', '👕', 'Koszulka Koral', 'Coral Tee', 'Koraalshirt', '#FB7185', 'casual'],
    ['top_cape_gold', '🦸', 'Peleryna Złota', 'Gold Cape', 'Gouden Cape', '#EAB308', 'royal'],
    ['bot_skirt_plaid', '👗', 'Spódniczka Kratka', 'Plaid Skirt', 'Ruitjesrok', '#F43F5E', 'casual'],
    ['bot_leggings_neon', '👖', 'Leginsy Neon', 'Neon Leggings', 'Neon Legging', '#A3E635', 'magic'],
    ['bot_shorts_mint', '🩳', 'Spodenki Mięta', 'Mint Shorts', 'Muntbroekje', '#5EEAD4', 'casual'],
    ['bot_snow_pants', '⛷️', 'Spodnie Śnieżne', 'Snow Pants', 'Sneeuwbroek', '#CBD5E1', 'scenes'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: id.startsWith('top_') ? ('top' as const) : ('bottom' as const),
    series: series as FashionSeriesId, emoji, label: { pl, en, nl }, color,
  })),

  ...([
    ['wings_butterfly_blue', '🦋', 'Motyl Błękit', 'Blue Butterfly', 'Blauwe Vlinder', '#38BDF8', 'magic'],
    ['wings_dragon_gold', '🐉', 'Smocze Złoto', 'Gold Dragon', 'Gouden Draak', '#FACC15', 'royal'],
    ['wings_nebula', '🌌', 'Mgławica', 'Nebula Wings', 'Nevelvleugels', '#A855F7', 'magic'],
    ['wings_sunset', '🌅', 'Zachód Słońca', 'Sunset Wings', 'Zonsondergang', '#FB923C', 'scenes'],
    ['wings_frost', '❄️', 'Szronowe', 'Frost Wings', 'Vorstvleugels', '#7DD3FC', 'scenes'],
    ['wings_cherry', '🌸', 'Wiśniowe', 'Cherry Wings', 'Kersenvleugels', '#FB7185', 'casual'],
    ['wings_prism', '🌈', 'Pryzmatyczne', 'Prism Wings', 'Prismavleugels', '#EC4899', 'magic'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'wings' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  ...([
    ['shoes_boots_snow', '🥾', 'Śniegowce', 'Snow Boots', 'Sneeuwlaarzen', '#93C5FD', 'scenes'],
    ['shoes_heels_gold', '👠', 'Pantofelki Złoto', 'Gold Heels', 'Gouden Hakken', '#FACC15', 'royal'],
    ['shoes_roller_mint', '🛼', 'Wrotki Mięta', 'Mint Skates', 'Munt Rolschaatsen', '#34D399', 'casual'],
    ['shoes_loafers_plum', '👞', 'Mokasyny Śliwka', 'Plum Loafers', 'Pruimen Loafers', '#A855F7', 'royal'],
    ['shoes_sandals_sun', '🩴', 'Sandałki Słońce', 'Sun Sandals', 'Zonsandalen', '#FDE047', 'scenes'],
    ['shoes_glow_neon', '⚡', 'Neonowe Buty', 'Neon Shoes', 'Neonschoenen', '#22D3EE', 'magic'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'shoes' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  ...([
    ['prop_mic', '🎤', 'Mikrofon', 'Microphone', 'Microfoon', '#A855F7', 'casual'],
    ['prop_bouquet', '💐', 'Bukiet Kwiatów', 'Flower Bouquet', 'Bloemenboeket', '#FB7185', 'royal'],
    ['prop_cupcake', '🧁', 'Babeczka', 'Cupcake', 'Cupcake', '#F9A8D4', 'casual'],
    ['scene_snow_peaks', '🏔️', 'Góry Śnieżne', 'Snow Peaks', 'Sneeuwbergen', '#7DD3FC', 'scenes'],
    ['scene_rainbow_sky', '🌈', 'Tęczowe Niebo', 'Rainbow Sky', 'Regenbooglucht', '#F472B6', 'scenes'],
    ['scene_castle_night', '🏰', 'Zamek Nocą', 'Night Castle', 'Nachtkasteel', '#6366F1', 'royal'],
    ['scene_sakura_park', '🌸', 'Park Wiśni', 'Sakura Park', 'Sakurapark', '#FDA4AF', 'scenes'],
    ['scene_aurora_camp', '🏕️', 'Zorza Polarna', 'Aurora Camp', 'Noorderlicht', '#2DD4BF', 'scenes'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id,
    slot: id.startsWith('prop_') ? ('handheld' as const) : ('scene' as const),
    series: series as FashionSeriesId, emoji, label: { pl, en, nl }, color,
  })),

  // Fresh coordinated costumes, accessories and scenes for the dress-up shop.
  { id: 'dress_owl_suit', slot: 'dress', series: 'magic', emoji: '🦉', color: '#A78BFA', label: { pl: 'Kostium Sówki', en: 'Little Owl Costume', nl: 'Uilenkostuum' } },
  { id: 'dress_lamb_suit', slot: 'dress', series: 'casual', emoji: '🐑', color: '#F8FAFC', label: { pl: 'Kostium Owieczki', en: 'Lamb Costume', nl: 'Lamskostuum' } },
  { id: 'dress_dragon_suit', slot: 'dress', series: 'royal', emoji: '🐉', color: '#FB7185', label: { pl: 'Kostium Smoczka', en: 'Little Dragon Costume', nl: 'Draakjeskostuum' } },
  { id: 'dress_unicorn_suit', slot: 'dress', series: 'magic', emoji: '🦄', color: '#F0ABFC', label: { pl: 'Kostium Jednorożca', en: 'Unicorn Costume', nl: 'Eenhoornkostuum' } },
  { id: 'top_rainbow_cardigan', slot: 'top', series: 'casual', emoji: '🧶', color: '#F9A8D4', label: { pl: 'Tęczowy Kardigan', en: 'Rainbow Cardigan', nl: 'Regenboogvest' } },
  { id: 'top_star_jacket', slot: 'top', series: 'royal', emoji: '🧥', color: '#818CF8', label: { pl: 'Kurtka Gwiezdna', en: 'Star Jacket', nl: 'Sterrenjasje' } },
  { id: 'bot_flower_skirt', slot: 'bottom', series: 'casual', emoji: '🌼', color: '#FDE047', label: { pl: 'Spódniczka Kwiatowa', en: 'Flower Skirt', nl: 'Bloemenrok' } },
  { id: 'bot_cloud_pants', slot: 'bottom', series: 'magic', emoji: '☁️', color: '#BAE6FD', label: { pl: 'Spodnie Chmurki', en: 'Cloud Pants', nl: 'Wolkenbroek' } },
  { id: 'hood-owl', slot: 'head', series: 'magic', emoji: '🦉', color: '#A78BFA', label: { pl: 'Kaptur Sówka', en: 'Owl Hood', nl: 'Uilenkap' } },
  { id: 'hood-lamb', slot: 'head', series: 'casual', emoji: '🐑', color: '#F8FAFC', label: { pl: 'Kaptur Owieczka', en: 'Lamb Hood', nl: 'Lamskap' } },
  { id: 'hood-dragon', slot: 'head', series: 'royal', emoji: '🐉', color: '#FB7185', label: { pl: 'Kaptur Smoczek', en: 'Dragon Hood', nl: 'Draakjeskap' } },
  { id: 'head-flower-crown', slot: 'head', series: 'scenes', emoji: '🌼', color: '#FACC15', label: { pl: 'Wianek Polnych Kwiatów', en: 'Wildflower Crown', nl: 'Bloemenkrans' } },
  { id: 'head-rainbow-bow', slot: 'head', series: 'magic', emoji: '🎀', color: '#EC4899', label: { pl: 'Tęczowa Kokarda', en: 'Rainbow Bow', nl: 'Regenboogstrik' } },
  { id: 'hand-bubble-wand', slot: 'handheld', series: 'magic', emoji: '🫧', color: '#38BDF8', label: { pl: 'Różdżka Baniek', en: 'Bubble Wand', nl: 'Bellenblaasstok' } },
  { id: 'hand-flower-basket', slot: 'handheld', series: 'scenes', emoji: '🧺', color: '#F9A8D4', label: { pl: 'Koszyk Kwiatów', en: 'Flower Basket', nl: 'Bloemenmand' } },
  { id: 'neck-bell', slot: 'neck', series: 'casual', emoji: '🔔', color: '#FACC15', label: { pl: 'Dzwoneczek', en: 'Little Bell', nl: 'Belletje' } },
  { id: 'aura-fireflies', slot: 'aura', series: 'magic', emoji: '🌟', color: '#A3E635', label: { pl: 'Świetliki', en: 'Fireflies', nl: 'Vuurvliegjes' } },
  { id: 'scene-flower-garden', slot: 'scene', series: 'scenes', emoji: '🌷', color: '#F9A8D4', label: { pl: 'Ogród Tulipanów', en: 'Tulip Garden', nl: 'Tulpentuin' } },
  { id: 'scene-moon-garden', slot: 'scene', series: 'scenes', emoji: '🌙', color: '#818CF8', label: { pl: 'Księżycowy Ogród', en: 'Moon Garden', nl: 'Maantuin' } },
  { id: 'scene-pink-castle', slot: 'scene', series: 'royal', emoji: '🏰', color: '#F472B6', label: { pl: 'Różowy Zamek', en: 'Pink Castle', nl: 'Roze Kasteel' } },
  { id: 'scene-jellyfish-bay', slot: 'scene', series: 'scenes', emoji: '🪼', color: '#38BDF8', label: { pl: 'Zatoka Meduz', en: 'Jellyfish Bay', nl: 'Kwallenbaai' } },
  { id: 'scene-autumn-cabin', slot: 'scene', series: 'scenes', emoji: '🍁', color: '#FB923C', label: { pl: 'Jesienna Chatka', en: 'Autumn Cabin', nl: 'Herfsthuisje' } },
  { id: 'scene-berry-picnic', slot: 'scene', series: 'scenes', emoji: '🍓', color: '#F43F5E', label: { pl: 'Piknik Jagodowy', en: 'Berry Picnic', nl: 'Bessenpicknick' } },
  { id: 'scene-cloud-castle', slot: 'scene', series: 'scenes', emoji: '☁️', color: '#C4B5FD', label: { pl: 'Zamek z Chmur', en: 'Cloud Castle', nl: 'Wolkenkasteel' } },
  { id: 'scene-dino-valley', slot: 'scene', series: 'scenes', emoji: '🦕', color: '#34D399', label: { pl: 'Dolina Dinozaurów', en: 'Dino Valley', nl: 'Dino-vallei' } },
];

export const generatedVariants_082 = EXTRA_VARIANTS_LIST.length;

export const DRESS_ITEMS: DressItemDef[] = [
  // === EYES (20) ===
  { id: 'eyes-sparkle', slot: 'eyes', series: 'casual', starter: true, emoji: '✨', label: { pl: 'Błysk', en: 'Sparkle', nl: 'Glans' } },
  { id: 'eyes-happy', slot: 'eyes', series: 'casual', starter: true, emoji: '😊', label: { pl: 'Wesołe', en: 'Happy', nl: 'Blij' } },
  { id: 'eyes-wink', slot: 'eyes', series: 'casual', starter: true, emoji: '😉', label: { pl: 'Mrug', en: 'Wink', nl: 'Knipoog' } },
  { id: 'eyes-heart', slot: 'eyes', series: 'royal', emoji: '😍', label: { pl: 'Serduszka', en: 'Hearts', nl: 'Hartjes' } },
  { id: 'eyes-star', slot: 'eyes', series: 'magic', emoji: '🤩', label: { pl: 'Gwiazdki', en: 'Stars', nl: 'Sterren' } },
  { id: 'eyes-sleepy', slot: 'eyes', series: 'casual', emoji: '😴', label: { pl: 'Śpioch', en: 'Sleepy', nl: 'Slaperig' } },
  { id: 'eyes-giggle', slot: 'eyes', series: 'casual', starter: true, emoji: '😆', label: { pl: 'Chichot', en: 'Giggle', nl: 'Giechel' } },
  { id: 'eyes-anime', slot: 'eyes', series: 'magic', starter: true, emoji: '🥺', label: { pl: 'Kawaii', en: 'Kawaii', nl: 'Kawaii' } },
  { id: 'eyes-cat-slit', slot: 'eyes', series: 'casual', starter: true, emoji: '😼', label: { pl: 'Kocie', en: 'Feline', nl: 'Kattenogen' } },
  { id: 'eyes-dizzy', slot: 'eyes', series: 'magic', starter: true, emoji: '😵‍💫', label: { pl: 'Zakręcone', en: 'Dizzy', nl: 'Duizelig' } },
  { id: 'eyes-cool', slot: 'eyes', series: 'royal', emoji: '😏', label: { pl: 'Pewne', en: 'Cool', nl: 'Stoer' } },
  { id: 'eyes-joy', slot: 'eyes', series: 'casual', emoji: '😂', label: { pl: 'Łezki', en: 'Joy Tears', nl: 'Tranendal' } },
  { id: 'eyes-dreamy', slot: 'eyes', series: 'magic', emoji: '🥰', label: { pl: 'Rozmarzone', en: 'Dreamy', nl: 'Dromerig' } },
  { id: 'eyes-curious', slot: 'eyes', series: 'casual', emoji: '🧐', label: { pl: 'Ciekawe', en: 'Curious', nl: 'Nieuwsgierig' } },
  { id: 'eyes-grumpy', slot: 'eyes', series: 'casual', emoji: '😠', label: { pl: 'Naburmuszone', en: 'Grumpy', nl: 'Knorrig' } },
  { id: 'eyes-lashes', slot: 'eyes', series: 'royal', emoji: '💅', label: { pl: 'Z Rzęsami', en: 'Lashes', nl: 'Wimpers' } },
  { id: 'eyes-uwu-sparkle', slot: 'eyes', series: 'magic', emoji: '🥹', label: { pl: 'Wzruszone', en: 'Touched', nl: 'Ontroerd' } },
  { id: 'eyes-rainbow', slot: 'eyes', series: 'magic', emoji: '🌈', label: { pl: 'Tęczowe', en: 'Rainbow', nl: 'Regenboog' } },
  { id: 'eyes-shy', slot: 'eyes', series: 'casual', emoji: '🫣', label: { pl: 'Nieśmiałe', en: 'Shy', nl: 'Verlegen' } },
  { id: 'eyes-wink-star', slot: 'eyes', series: 'royal', emoji: '🌟', label: { pl: 'Gwiazdkowy Mrug', en: 'Star Wink', nl: 'Ster Knipoog' } },

  // === MOUTH (18) ===
  { id: 'mouth-cat', slot: 'mouth', series: 'casual', starter: true, emoji: '🐱', label: { pl: 'Kocia', en: 'Kitty', nl: 'Katje' } },
  { id: 'mouth-smile', slot: 'mouth', series: 'casual', starter: true, emoji: '😄', label: { pl: 'Uśmiech', en: 'Smile', nl: 'Lach' } },
  { id: 'mouth-blep', slot: 'mouth', series: 'casual', emoji: '😛', label: { pl: 'Języczek', en: 'Blep', nl: 'Tongetje' } },
  { id: 'mouth-o', slot: 'mouth', series: 'magic', emoji: '😮', label: { pl: 'Zdziwiona', en: 'Surprised', nl: 'Verrast' } },
  { id: 'mouth-grin', slot: 'mouth', series: 'casual', starter: true, emoji: '😁', label: { pl: 'Śmiech', en: 'Big Grin', nl: 'Grote Lach' } },
  { id: 'mouth-fang', slot: 'mouth', series: 'casual', starter: true, emoji: '😺', label: { pl: 'Ząbek', en: 'Cute Fang', nl: 'Tandje' } },
  { id: 'mouth-kiss', slot: 'mouth', series: 'royal', starter: true, emoji: '😗', label: { pl: 'Buziak', en: 'Kiss', nl: 'Kusje' } },
  { id: 'mouth-yum', slot: 'mouth', series: 'casual', starter: true, emoji: '😋', label: { pl: 'Mniam', en: 'Yummy', nl: 'Lekker' } },
  { id: 'mouth-smirk', slot: 'mouth', series: 'royal', emoji: '😼', label: { pl: 'Psotna', en: 'Smirk', nl: 'Ondeugend' } },
  { id: 'mouth-whistle', slot: 'mouth', series: 'magic', emoji: '😙', label: { pl: 'Gwizdek', en: 'Whistle', nl: 'Fluitje' } },
  { id: 'mouth-yawn', slot: 'mouth', series: 'casual', emoji: '🥱', label: { pl: 'Ziew', en: 'Yawn', nl: 'Gaap' } },
  { id: 'mouth-uwu', slot: 'mouth', series: 'magic', emoji: '😸', label: { pl: 'Słodka', en: 'Sweet', nl: 'Lief' } },
  { id: 'mouth-pout', slot: 'mouth', series: 'casual', emoji: '😤', label: { pl: 'Dąsik', en: 'Pout', nl: 'Pruil' } },
  { id: 'mouth-bubble', slot: 'mouth', series: 'magic', emoji: '🫧', label: { pl: 'Balon z Gumy', en: 'Bubblegum', nl: 'Kauwgom' } },
  { id: 'mouth-lollipop', slot: 'mouth', series: 'casual', emoji: '🍭', label: { pl: 'Lizak', en: 'Lollipop', nl: 'Lolly' } },
  { id: 'mouth-sing', slot: 'mouth', series: 'royal', emoji: '🎶', label: { pl: 'Śpiewa', en: 'Singing', nl: 'Zingen' } },
  { id: 'mouth-mustache', slot: 'mouth', series: 'royal', emoji: '🥸', label: { pl: 'Wąsiki', en: 'Mustache', nl: 'Snor' } },
  { id: 'mouth-oops', slot: 'mouth', series: 'casual', emoji: '😬', label: { pl: 'Ups!', en: 'Oops!', nl: 'Oeps!' } },

  // === BASE HEADGEAR ===
  { id: 'head-crown', slot: 'head', series: 'royal', starter: true, emoji: '👑', color: '#FACC15', label: { pl: 'Korona Złota', en: 'Gold Crown', nl: 'Gouden Kroon' } },
  { id: 'head-bow', slot: 'head', series: 'casual', starter: true, emoji: '🎀', color: '#FF5CA8', label: { pl: 'Kokarda', en: 'Bow', nl: 'Strik' } },
  { id: 'head-flower', slot: 'head', series: 'scenes', starter: true, emoji: '🌺', color: '#FB7185', label: { pl: 'Kwiatek', en: 'Flower', nl: 'Bloem' } },
  { id: 'head-tiara', slot: 'head', series: 'royal', emoji: '💎', color: '#E2E8F0', label: { pl: 'Tiara Srebrna', en: 'Silver Tiara', nl: 'Zilveren Tiara' } },
  { id: 'head-witch', slot: 'head', series: 'magic', emoji: '🧙', color: '#6D28D9', label: { pl: 'Kapelusz Maga', en: 'Wizard Hat', nl: 'Tovenaarshoed' } },
  { id: 'head-unicorn', slot: 'head', series: 'magic', emoji: '🦄', color: '#FDE047', label: { pl: 'Róg Jednorożca', en: 'Unicorn Horn', nl: 'Eenhoornhoorn' } },
  { id: 'head-halo', slot: 'head', series: 'magic', emoji: '😇', color: '#FACC15', label: { pl: 'Aureola', en: 'Halo', nl: 'Kring' } },
  { id: 'head-beret', slot: 'head', series: 'royal', emoji: '🎨', color: '#F43F5E', label: { pl: 'Beret Malarza', en: 'Artist Beret', nl: 'Kunstenaarsbaret' } },
  { id: 'head-headphones', slot: 'head', series: 'casual', emoji: '🎧', color: '#38BDF8', label: { pl: 'Słuchawki', en: 'Headphones', nl: 'Koptelefoon' } },
  { id: 'head-party', slot: 'head', series: 'casual', emoji: '🎉', color: '#34D399', label: { pl: 'Czapeczka', en: 'Party Hat', nl: 'Feesthoed' } },
  { id: 'head-chef', slot: 'head', series: 'casual', emoji: '👨‍🍳', color: '#F8FAFC', label: { pl: 'Czapka Szefa Kuchni', en: 'Chef Hat', nl: 'Koksmuts' } },
  { id: 'head-berry', slot: 'head', series: 'casual', emoji: '🫐', color: '#7C3AED', label: { pl: 'Opaska Jagódki', en: 'Berry Headband', nl: 'Bessenband' } },
  { id: 'head-laurel', slot: 'head', series: 'royal', emoji: '🌿', color: '#34D399', label: { pl: 'Wieniec Laurowy', en: 'Laurel Wreath', nl: 'Laurierkrans' } },
  { id: 'head-pirate', slot: 'head', series: 'scenes', emoji: '🏴‍☠️', color: '#1E293B', label: { pl: 'Kapelusz Piratki', en: 'Pirate Hat', nl: 'Piratenhoed' } },
  { id: 'head-astro', slot: 'head', series: 'magic', emoji: '🚀', color: '#CBD5E1', label: { pl: 'Hełm Kosmiczny', en: 'Space Helmet', nl: 'Ruimtehelm' } },
  { id: 'head-sleep-cap', slot: 'head', series: 'casual', emoji: '🌙', color: '#818CF8', label: { pl: 'Czepek do Spania', en: 'Sleep Cap', nl: 'Slaapmuts' } },
  { id: 'head-labubu-pink', slot: 'head', series: 'magic', color: '#F472B6', emoji: '🧸', label: { pl: 'Labubu Róż', en: 'Labubu Pink', nl: 'Labubu Roze' } },
  { id: 'head-labubu-mint', slot: 'head', series: 'magic', color: '#34D399', emoji: '🧸', label: { pl: 'Labubu Mięta', en: 'Labubu Mint', nl: 'Labubu Munt' } },
  { id: 'head-labubu-sky', slot: 'head', series: 'magic', color: '#38BDF8', emoji: '🧸', label: { pl: 'Labubu Niebo', en: 'Labubu Sky', nl: 'Labubu Blauw' } },
  { id: 'head-labubu-lilac', slot: 'head', series: 'magic', color: '#C084FC', emoji: '🧸', label: { pl: 'Labubu Liliowy', en: 'Labubu Lilac', nl: 'Labubu Lila' } },
  { id: 'head-labubu-caramel', slot: 'head', series: 'royal', color: '#D97706', emoji: '🧸', label: { pl: 'Labubu Karmel', en: 'Labubu Caramel', nl: 'Labubu Karamel' } },
  { id: 'head-labubu-rainbow', slot: 'head', series: 'scenes', color: '#FB7185', emoji: '🌈', label: { pl: 'Labubu Tęcza', en: 'Labubu Rainbow', nl: 'Labubu Regenboog' } },
  { id: 'hood-sheep', slot: 'head', series: 'casual', color: '#FFFBEB', emoji: '🐑', label: { pl: 'Kaptur Owieczka', en: 'Sheep Hood', nl: 'Schaap Capuchon' } },
  { id: 'hood-frog', slot: 'head', series: 'casual', color: '#4ADE80', emoji: '🐸', label: { pl: 'Kaptur Żabka', en: 'Frog Hood', nl: 'Kikker Capuchon' } },
  { id: 'hood-bear', slot: 'head', series: 'casual', color: '#B45309', emoji: '🧸', label: { pl: 'Kaptur Miś', en: 'Bear Hood', nl: 'Beer Capuchon' } },
  { id: 'hood-panda', slot: 'head', series: 'casual', color: '#F8FAFC', emoji: '🐼', label: { pl: 'Kaptur Panda', en: 'Panda Hood', nl: 'Panda Capuchon' } },
  { id: 'hood-dino', slot: 'head', series: 'magic', color: '#34D399', emoji: '🦖', label: { pl: 'Kaptur Dino', en: 'Dino Hood', nl: 'Dino Capuchon' } },
  { id: 'hood-bee', slot: 'head', series: 'casual', color: '#FACC15', emoji: '🐝', label: { pl: 'Kaptur Pszczółka', en: 'Bee Hood', nl: 'Bij Capuchon' } },
  { id: 'hood-fox', slot: 'head', series: 'scenes', color: '#FB923C', emoji: '🦊', label: { pl: 'Kaptur Lisek', en: 'Fox Hood', nl: 'Vos Capuchon' } },
  { id: 'hood-unicorn', slot: 'head', series: 'magic', color: '#F9A8D4', emoji: '🦄', label: { pl: 'Kaptur Jednorożec', en: 'Unicorn Hood', nl: 'Eenhoorn Capuchon' } },
  { id: 'hood-sunflower', slot: 'head', series: 'scenes', color: '#FACC15', emoji: '🌻', label: { pl: 'Kapturek Słonecznik', en: 'Sunflower Hood', nl: 'Zonnebloemkapje' } },

  // === BASE DRESSES ===
  { id: 'dress-pink-ball', slot: 'dress', series: 'royal', starter: true, emoji: '👗', color: '#FF5CA8', label: { pl: 'Suknia Balowa', en: 'Ball Gown', nl: 'Baljurk' } },
  { id: 'dress-purple-cape', slot: 'dress', series: 'royal', starter: true, emoji: '🟣', color: '#7C3AED', label: { pl: 'Peleryna', en: 'Royal Cape', nl: 'Cape' } },
  { id: 'dress-ice', slot: 'dress', series: 'magic', emoji: '❄️', color: '#38BDF8', label: { pl: 'Suknia Lodowa', en: 'Ice Gown', nl: 'IJsjurk' } },
  { id: 'dress-mermaid', slot: 'dress', series: 'magic', emoji: '🧜‍♀️', color: '#2DD4BF', label: { pl: 'Syrenka Turkus', en: 'Aqua Mermaid', nl: 'Turquoise Zeemeermin' } },
  { id: 'dress-rainbow', slot: 'dress', series: 'casual', emoji: '🌈', color: '#F472B6', label: { pl: 'Tęczowa', en: 'Rainbow', nl: 'Regenboog' } },
  { id: 'dress_dino_suit', slot: 'dress', series: 'magic', emoji: '🦖', color: '#34D399', label: { pl: 'Kostium Dino', en: 'Dino Costume', nl: 'Dino-kostuum' } },
  { id: 'dress_bee_suit', slot: 'dress', series: 'casual', emoji: '🐝', color: '#FACC15', label: { pl: 'Kostium Pszczółki', en: 'Bee Costume', nl: 'Bijen-kostuum' } },
  { id: 'dress_fox_suit', slot: 'dress', series: 'scenes', emoji: '🦊', color: '#FB923C', label: { pl: 'Kostium Liska', en: 'Fox Costume', nl: 'Vossen-kostuum' } },
  { id: 'dress_panda_suit', slot: 'dress', series: 'casual', emoji: '🐼', color: '#F8FAFC', label: { pl: 'Kostium Pandy', en: 'Panda Costume', nl: 'Panda-kostuum' } },
  { id: 'dress-gold-queen', slot: 'dress', series: 'royal', emoji: '🌟', color: '#FACC15', label: { pl: 'Suknia Złota', en: 'Gold Gown', nl: 'Gouden Jurk' } },
  { id: 'dress-pajama', slot: 'dress', series: 'casual', emoji: '🌙', color: '#818CF8', label: { pl: 'Piżamka', en: 'Pajamas', nl: 'Pyjama' } },

  // === BASE TOPS ===
  { id: 'top-heart-tee', slot: 'top', series: 'casual', starter: true, emoji: '👕', color: '#FF5CA8', label: { pl: 'Bluzka Serce', en: 'Heart Tee', nl: 'Shirtje' } },
  { id: 'top-mint-hoodie', slot: 'top', series: 'casual', emoji: '🧥', color: '#34D399', label: { pl: 'Bluza Mięta', en: 'Mint Hoodie', nl: 'Munt Hoodie' } },
  { id: 'top-star-sweater', slot: 'top', series: 'magic', emoji: '⭐', color: '#7C3AED', label: { pl: 'Sweterek Gwiazda', en: 'Star Sweater', nl: 'Stertrui' } },
  { id: 'top-royal-vest', slot: 'top', series: 'royal', emoji: '🧥', color: '#F43F5E', label: { pl: 'Żakiet Królewski', en: 'Royal Jacket', nl: 'Koninklijk Jasje' } },

  // === BASE BOTTOMS ===
  { id: 'bot-tutu', slot: 'bottom', series: 'royal', starter: true, emoji: '🩰', color: '#F9A8D4', label: { pl: 'Tiul Tutu', en: 'Pink Tutu', nl: 'Roze Tutu' } },
  { id: 'bot-jeans', slot: 'bottom', series: 'casual', starter: true, emoji: '👖', color: '#3B82F6', label: { pl: 'Spodenki Jeans', en: 'Jeans Shorts', nl: 'Jeans Broekje' } },
  { id: 'bot-star-skirt', slot: 'bottom', series: 'magic', emoji: '✨', color: '#8B5CF6', label: { pl: 'Spódniczka Gwiazd', en: 'Star Skirt', nl: 'Sterrenrok' } },
  { id: 'bot-rainbow-skirt', slot: 'bottom', series: 'casual', emoji: '🌈', color: '#FF5CA8', label: { pl: 'Spódniczka Tęcza', en: 'Rainbow Skirt', nl: 'Regenboogrok' } },

  // === BASE SHOES ===
  { id: 'shoes-ballet', slot: 'shoes', series: 'royal', starter: true, emoji: '🩰', color: '#FF5CA8', label: { pl: 'Baletki Róż', en: 'Pink Ballet', nl: 'Roze Ballet' } },
  { id: 'shoes-sneakers', slot: 'shoes', series: 'casual', starter: true, emoji: '👟', color: '#38BDF8', label: { pl: 'Trampki Błękit', en: 'Blue Sneakers', nl: 'Blauwe Gympen' } },
  { id: 'shoes-boots', slot: 'shoes', series: 'royal', emoji: '👢', color: '#8B5CF6', label: { pl: 'Kozaczki', en: 'Boots', nl: 'Laarsjes' } },
  { id: 'shoes-slippers', slot: 'shoes', series: 'casual', emoji: '🐾', color: '#FDE047', label: { pl: 'Kapcie Łapki', en: 'Paw Slippers', nl: 'Poot Slofjes' } },

  // === GLASSES ===
  { id: 'glass-round', slot: 'glasses', series: 'casual', starter: true, emoji: '👓', color: '#94A3B8', label: { pl: 'Okrągłe', en: 'Round Glasses', nl: 'Ronde Bril' } },
  { id: 'glass-hearts', slot: 'glasses', series: 'royal', emoji: '🩷', color: '#FF5CA8', label: { pl: 'Okulary Serca', en: 'Heart Glasses', nl: 'Hartjesbril' } },
  { id: 'glass-stars', slot: 'glasses', series: 'magic', emoji: '⭐', color: '#FACC15', label: { pl: 'Okulary Gwiazdy', en: 'Star Shades', nl: 'Sterrenbril' } },
  { id: 'glass-cat', slot: 'glasses', series: 'casual', emoji: '🐱', color: '#C084FC', label: { pl: 'Kocie Okulary', en: 'Kitty Glasses', nl: 'Kattenbril' } },
  { id: 'glass-sun', slot: 'glasses', series: 'scenes', emoji: '🕶️', color: '#38BDF8', label: { pl: 'Okulary Słoneczne', en: 'Sunglasses', nl: 'Zonnebril' } },

  // === WINGS ===
  { id: 'wings-butterfly', slot: 'wings', series: 'magic', emoji: '🦋', color: '#F472B6', label: { pl: 'Motyla Róż', en: 'Pink Butterfly', nl: 'Roze Vlinder' } },
  { id: 'wings-angel', slot: 'wings', series: 'royal', emoji: '🪽', color: '#F8FAFC', label: { pl: 'Anioła', en: 'Angel', nl: 'Engel' } },
  { id: 'wings-fairy', slot: 'wings', series: 'magic', emoji: '🧚', color: '#67E8F9', label: { pl: 'Wróżki', en: 'Fairy', nl: 'Elfje' } },

  // === HANDHELD ===
  { id: 'hand-wand', slot: 'handheld', series: 'magic', starter: true, emoji: '🪄', color: '#FACC15', label: { pl: 'Różdżka', en: 'Wand', nl: 'Toverstaf' } },
  { id: 'hand-bag', slot: 'handheld', series: 'royal', emoji: '👜', color: '#FF5CA8', label: { pl: 'Torebka', en: 'Handbag', nl: 'Tasje' } },
  { id: 'hand-icecream', slot: 'handheld', series: 'casual', emoji: '🍦', color: '#F472B6', label: { pl: 'Lody', en: 'Ice Cream', nl: 'IJsje' } },
  { id: 'hand-teddy', slot: 'handheld', series: 'scenes', emoji: '🧸', color: '#B45309', label: { pl: 'Miś', en: 'Teddy', nl: 'Beer' } },
  { id: 'hand-guitar', slot: 'handheld', series: 'casual', emoji: '🎸', color: '#FF5CA8', label: { pl: 'Gitara', en: 'Guitar', nl: 'Gitaar' } },
  { id: 'hand-mouse', slot: 'handheld', series: 'casual', emoji: '🐭', color: '#CBD5E1', label: { pl: 'Mała Myszka', en: 'Little Mouse', nl: 'Klein Muisje' } },
  { id: 'prop_donut', slot: 'handheld', series: 'casual', emoji: '🍩', color: '#F472B6', label: { pl: 'Pączek', en: 'Donut', nl: 'Donut' } },
  { id: 'prop_trophy', slot: 'handheld', series: 'royal', emoji: '🏆', color: '#FACC15', label: { pl: 'Trofeum', en: 'Trophy', nl: 'Trofee' } },
  { id: 'hand-yarn', slot: 'handheld', series: 'casual', emoji: '🧶', color: '#F472B6', label: { pl: 'Kłębek Włóczki', en: 'Ball of Yarn', nl: 'Bol Wol' } },
  { id: 'hand-teacup', slot: 'handheld', series: 'scenes', emoji: '🍵', color: '#F8FAFC', label: { pl: 'Filiżanka Herbaty', en: 'Cup of Tea', nl: 'Kopje Thee' } },
  { id: 'hand-book', slot: 'handheld', series: 'casual', emoji: '📖', color: '#38BDF8', label: { pl: 'Kocia Książka', en: 'Kitty Book', nl: 'Kattenboek' } },

  // === NECK ===
  { id: 'neck-bowtie', slot: 'neck', series: 'royal', starter: true, emoji: '🎀', color: '#FF5CA8', label: { pl: 'Muszka', en: 'Bowtie', nl: 'Strikje' } },
  { id: 'neck-pearls', slot: 'neck', series: 'royal', emoji: '📿', color: '#FFFFFF', label: { pl: 'Perły', en: 'Pearls', nl: 'Parels' } },
  { id: 'neck-scarf', slot: 'neck', series: 'scenes', emoji: '🧣', color: '#F43F5E', label: { pl: 'Szalik', en: 'Scarf', nl: 'Sjaal' } },

  // === AURA ===
  { id: 'aura-sparkles', slot: 'aura', series: 'magic', starter: true, emoji: '✨', color: '#FACC15', label: { pl: 'Iskierki', en: 'Sparkles', nl: 'Sterretjes' } },
  { id: 'aura-hearts', slot: 'aura', series: 'royal', emoji: '💖', color: '#FF5CA8', label: { pl: 'Serduszka', en: 'Hearts', nl: 'Hartjes' } },
  { id: 'aura-rainbow', slot: 'aura', series: 'scenes', emoji: '🌈', color: '#34D399', label: { pl: 'Tęcza', en: 'Rainbow', nl: 'Regenboog' } },
  { id: 'aura-moon', slot: 'aura', series: 'magic', emoji: '🌙', color: '#FDE68A', label: { pl: 'Księżycowa Aura', en: 'Moon Aura', nl: 'Maan Aura' } },

  // === SCENES (24 base + 5 extra = 29 unique drawn SVG scenes) ===
  { id: 'scene-palace', slot: 'scene', series: 'scenes', starter: true, emoji: '🏰', color: '#701A75', label: { pl: 'Pałac', en: 'Palace', nl: 'Paleis' } },
  { id: 'scene-meadow', slot: 'scene', series: 'scenes', starter: true, emoji: '🌼', color: '#4ADE80', label: { pl: 'Łąka', en: 'Meadow', nl: 'Weide' } },
  { id: 'scene-cosmos', slot: 'scene', series: 'scenes', emoji: '🌌', color: '#312E81', label: { pl: 'Kosmos', en: 'Cosmos', nl: 'Ruimte' } },
  { id: 'scene-beach', slot: 'scene', series: 'scenes', emoji: '🏖️', color: '#38BDF8', label: { pl: 'Plaża', en: 'Beach', nl: 'Strand' } },
  { id: 'scene-ice', slot: 'scene', series: 'scenes', emoji: '❄️', color: '#7DD3FC', label: { pl: 'Kraina Lodu', en: 'Ice Land', nl: 'IJsland' } },
  { id: 'scene-clouds', slot: 'scene', series: 'scenes', emoji: '☁️', color: '#C084FC', label: { pl: 'Chmurki', en: 'Clouds', nl: 'Wolken' } },
  { id: 'scene-room', slot: 'scene', series: 'scenes', emoji: '🛋️', color: '#F9A8D4', label: { pl: 'Koci Pokoik', en: 'Kitty Room', nl: 'Kattenkamer' } },
  { id: 'scene-cafe', slot: 'scene', series: 'scenes', emoji: '🧁', color: '#FDA4AF', label: { pl: 'Kawiarnia', en: 'Cupcake Cafe', nl: 'Cafétje' } },
  { id: 'scene-stage', slot: 'scene', series: 'scenes', emoji: '🎤', color: '#A855F7', label: { pl: 'Scena', en: 'Stage', nl: 'Podium' } },
  { id: 'scene-library', slot: 'scene', series: 'scenes', emoji: '📚', color: '#B45309', label: { pl: 'Biblioteka', en: 'Library', nl: 'Bibliotheek' } },
  { id: 'scene-picnic', slot: 'scene', series: 'scenes', emoji: '🧺', color: '#22C55E', label: { pl: 'Piknik', en: 'Picnic', nl: 'Picknick' } },
  { id: 'scene-fair', slot: 'scene', series: 'scenes', emoji: '🎡', color: '#EC4899', label: { pl: 'Wesołe Miasteczko', en: 'Fairground', nl: 'Kermis' } },
  { id: 'scene-autumn', slot: 'scene', series: 'scenes', emoji: '🍂', color: '#EA580C', label: { pl: 'Jesienny Park', en: 'Autumn Park', nl: 'Herfstpark' } },
  { id: 'scene-snowman', slot: 'scene', series: 'scenes', emoji: '⛄', color: '#BAE6FD', label: { pl: 'Zimowy Bałwan', en: 'Snowman', nl: 'Sneeuwpop' } },
  { id: 'scene-lavender', slot: 'scene', series: 'scenes', emoji: '💜', color: '#A855F7', label: { pl: 'Lawendowe Pole', en: 'Lavender Field', nl: 'Lavendelveld' } },
  { id: 'scene-sunflowers', slot: 'scene', series: 'scenes', emoji: '🌻', color: '#FACC15', label: { pl: 'Słoneczniki', en: 'Sunflowers', nl: 'Zonnebloemen' } },
  { id: 'scene-island', slot: 'scene', series: 'scenes', emoji: '🌴', color: '#2DD4BF', label: { pl: 'Wyspa', en: 'Island', nl: 'Eiland' } },
  { id: 'scene-sunset', slot: 'scene', series: 'scenes', emoji: '🌅', color: '#FB923C', label: { pl: 'Zachód Słońca', en: 'Sunset Sea', nl: 'Zonsondergang' } },
  { id: 'scene-reef', slot: 'scene', series: 'scenes', emoji: '🐠', color: '#0EA5E9', label: { pl: 'Podwodna Rafa', en: 'Coral Reef', nl: 'Koraalrif' } },
  { id: 'scene-woods', slot: 'scene', series: 'scenes', emoji: '🍄', color: '#10B981', label: { pl: 'Zaczarowany Las', en: 'Magic Woods', nl: 'Sprookjesbos' } },
  { id: 'scene-skycastle', slot: 'scene', series: 'scenes', emoji: '🏰', color: '#93C5FD', label: { pl: 'Zamek w Chmurach', en: 'Sky Castle', nl: 'Wolkenkasteel' } },
  { id: 'scene-candy', slot: 'scene', series: 'scenes', emoji: '🍭', color: '#EC4899', label: { pl: 'Cukierkowa Kraina', en: 'Candy Land', nl: 'Snoepjesland' } },
  { id: 'scene-waterfall', slot: 'scene', series: 'scenes', emoji: '🌊', color: '#38BDF8', label: { pl: 'Tęczowy Wodospad', en: 'Rainbow Falls', nl: 'Regenboogval' } },
  { id: 'scene-station', slot: 'scene', series: 'scenes', emoji: '🪐', color: '#6366F1', label: { pl: 'Stacja Kosmiczna', en: 'Space Station', nl: 'Ruimtestation' } },

  ...(EXTRA_VARIANTS_LIST as DressItemDef[]),
];

export const DRESS_ITEM_BY_ID: Record<string, DressItemDef> = Object.fromEntries(
  DRESS_ITEMS.map((item) => [item.id, item])
);

const CAT_ACCESSORY_FASHION_ID: Partial<Record<CatAccessory, string>> = {
  crown: 'head-crown', tiara: 'head-tiara', bow: 'head-bow', flower: 'head-flower',
  'witch-hat': 'head-witch', halo: 'head-halo', 'party-hat': 'head-party',
  headphones: 'head-headphones', 'sleep-cap': 'head-sleep-cap', unicorn: 'head-unicorn',
  berry: 'head-berry', 'chef-hat': 'head-chef', laurel: 'head-laurel', pirate: 'head-pirate',
  astro: 'head-astro', dino: 'hood-dino',
};
const CAT_PROP_FASHION_ID: Partial<Record<CatProp, string>> = {
  sparkles: 'aura-sparkles', hearts: 'aura-hearts', cupcake: 'prop_cupcake', donut: 'prop_donut',
  icecream: 'hand-icecream', wand: 'hand-wand', moon: 'aura-moon', yarn: 'hand-yarn',
  teacup: 'hand-teacup', music: 'prop_mic', confetti: 'aura-sparkles', zzz: 'aura-moon',
  trophy: 'prop_trophy', 'star-badge': 'prop_trophy', book: 'hand-book', rainbow: 'aura-rainbow',
};

export function getFashionIdsForCatCard(card: CatCardDef): string[] {
  const candidates = [CAT_ACCESSORY_FASHION_ID[card.visual.accessory], CAT_PROP_FASHION_ID[card.visual.prop]];
  return Array.from(new Set(candidates.filter((id): id is string => Boolean(id && DRESS_ITEM_BY_ID[id] && !DRESS_ITEM_BY_ID[id].starter))));
}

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

export function rollAnyFashionBooster(unlockedIds: string[]): DressItemDef | null {
  const unowned = DRESS_ITEMS.filter((i) => !isDressItemOwned(i.id, unlockedIds));
  if (unowned.length === 0) return null;
  return unowned[Math.floor(Math.random() * unowned.length)];
}

export function rollUpgradedFashionBooster(
  unlockedIds: string[],
  unlockedFinishes: Record<string, ItemFinish[]>
): FashionBoosterRollResult | null {
  const eligibleSlots: DressSlot[] = [
    'head', 'dress', 'top', 'bottom', 'shoes', 'glasses', 'wings', 'handheld', 'neck', 'aura', 'scene',
  ];
  const eligibleItems = DRESS_ITEMS.filter((item) => eligibleSlots.includes(item.slot));
  const unownedCandidates = eligibleItems.filter((item) => !isDressItemOwned(item.id, unlockedIds));
  const upgradeableOwned = eligibleItems.filter((item) => {
    if (!isDressItemOwned(item.id, unlockedIds)) return false;
    const ownedFinishes = unlockedFinishes[item.id] ?? [];
    return UPGRADE_FINISHES.some((f) => !ownedFinishes.includes(f));
  });

  if (unownedCandidates.length === 0 && upgradeableOwned.length === 0) return null;

  let pickUnowned = unownedCandidates.length > 0;
  if (unownedCandidates.length > 0 && upgradeableOwned.length > 0) {
    pickUnowned = Math.random() < 0.72;
  }

  const pool = pickUnowned ? unownedCandidates : upgradeableOwned;
  const item = pool[Math.floor(Math.random() * pool.length)];
  const alreadyOwnedFinishes = unlockedFinishes[item.id] ?? [];
  const availableFinishes = UPGRADE_FINISHES.filter((f) => !alreadyOwnedFinishes.includes(f));
  const finish = availableFinishes[Math.floor(Math.random() * availableFinishes.length)] ?? 'glitter';

  return {
    item,
    finish,
    isNewItem: !isDressItemOwned(item.id, unlockedIds),
    isNewFinish: !alreadyOwnedFinishes.includes(finish),
  };
}
