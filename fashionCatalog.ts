import {
  DressItemDef,
  DressSlot,
  EquippedOutfit,
  FashionSeriesId,
  FashionSeriesMeta,
} from '../core/types';

export const FASHION_BOOSTER_COST = 15;
export const SINGLE_ITEM_COST = 10;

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


// Expanded color & style variants for v0.8.3 (large wardrobe/shop pool)
const EXTRA_VARIANTS_LIST: DressItemDef[] = [
  // Head (16 items)
  ...([
    ['crown_gold', '👑', 'Korona Złota', 'Gold Crown', 'Gouden Kroon', '#FACC15', 'royal'],
    ['crown_rose', '👑', 'Korona Różana', 'Rose Crown', 'Rozenkroon', '#FB7185', 'royal'],
    ['crown_ice', '💎', 'Tiara Lodowa', 'Ice Tiara', 'IJstiara', '#38BDF8', 'royal'],
    ['crown_violet', '👑', 'Korona Fioletowa', 'Violet Crown', 'Paarse Kroon', '#A855F7', 'royal'],
    ['tiara_star', '✨', 'Diadem Gwiazd', 'Star Diadem', 'Sterrendiadeem', '#FDE047', 'magic'],
    ['ears_cat_pink', '🐱', 'Uszka Różowe', 'Pink Cat Ears', 'Roze Kattenoren', '#FF5CA8', 'casual'],
    ['ears_cat_mint', '🐾', 'Uszka Miętowe', 'Mint Cat Ears', 'Munt Kattenoren', '#34D399', 'casual'],
    ['ears_bunny', '🐰', 'Uszka Króliczka', 'Bunny Ears', 'Konijnenoren', '#F9A8D4', 'casual'],
    ['hat_wizard', '🧙', 'Kapelusz Maga', 'Wizard Hat', 'Tovenaarshoed', '#7C3AED', 'magic'],
    ['hat_beret_red', '🎨', 'Beret Malarza', 'Artist Beret', 'Kunstenaarsbaret', '#EF4444', 'casual'],
    ['hat_snow', '❄️', 'Czapka Śnieżna', 'Snow Beanie', 'Sneeuwmuts', '#BAE6FD', 'scenes'],
    ['bow_neon', '🎀', 'Kokarda Neon', 'Neon Bow', 'Neonstrik', '#EC4899', 'magic'],
    ['halo_sun', '🌞', 'Aureola Słońca', 'Sun Halo', 'Zonhalo', '#FBBF24', 'magic'],
    ['band_berry', '🍓', 'Opaska Jagodowa', 'Berry Band', 'Bessenband', '#DB2777', 'casual'],
    ['band_galaxy', '🪐', 'Opaska Galaktyka', 'Galaxy Band', 'Melkwegband', '#6366F1', 'magic'],
    ['visor_cyber', '🕶️', 'Daszek Retro', 'Retro Visor', 'Retro Vizier', '#22D3EE', 'casual'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'head' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  // Dresses (14 items)
  ...([
    ['dress_ball_pink', '👗', 'Suknia Balowa Róż', 'Pink Ballgown', 'Roze Baljurk', '#F472B6', 'royal'],
    ['dress_ball_gold', '💃', 'Suknia Złota', 'Gold Gown', 'Gouden Jurk', '#FACC15', 'royal'],
    ['dress_ice_queen', '❄️', 'Suknia Szronu', 'Frost Gown', 'Vorstjurk', '#7DD3FC', 'scenes'],
    ['dress_mermaid_aqua', '🧜‍♀️', 'Syrenka Turkus', 'Aqua Mermaid', 'Turquoise Zeemeermin', '#2DD4BF', 'magic'],
    ['dress_mermaid_plum', '🧜', 'Syrenka Śliwka', 'Plum Mermaid', 'Pruimen Zeemeermin', '#C084FC', 'magic'],
    ['dress_fairy_mint', '🧚‍♀️', 'Suknia Wróżki Mięta', 'Mint Fairy Dress', 'Muntfee Jurk', '#6EE7B7', 'magic'],
    ['dress_starlight', '✨', 'Suknia Gwiezdna', 'Starlight Dress', 'Sterrenjurk', '#818CF8', 'magic'],
    ['dress_polka', '🎀', 'Sukienka Grochy', 'Polka Dress', 'Stippenjurk', '#FB7185', 'casual'],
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

  // Tops & Bottoms (12 items)
  ...([
    ['top_hoodie_mint', '🧥', 'Bluza Miętowa', 'Mint Hoodie', 'Munt Hoodie', '#34D399', 'casual'],
    ['top_sweater_cream', '🧶', 'Sweter Kremowy', 'Cream Sweater', 'Crème Trui', '#FDE68A', 'casual'],
    ['top_jacket_sky', '🦺', 'Kurtka Błękit', 'Sky Jacket', 'Lichtblauwe Jas', '#38BDF8', 'casual'],
    ['top_vest_berry', '👚', 'Kamizelka Jagoda', 'Berry Vest', 'Bessenvest', '#C026D3', 'royal'],
    ['top_tee_coral', '👕', 'Koszulka Koral', 'Coral Tee', 'Koraalshirt', '#FB7185', 'casual'],
    ['top_cape_gold', '🦸', 'Peleryna Złota', 'Gold Cape', 'Gouden Cape', '#EAB308', 'royal'],
    ['bot_skirt_plaid', '🩳', 'Spódniczka Kratka', 'Plaid Skirt', 'Ruitjesrok', '#F43F5E', 'casual'],
    ['bot_jeans_sky', '👖', 'Spodnie Jeans', 'Sky Jeans', 'Blauwe Jeans', '#60A5FA', 'casual'],
    ['bot_tutu_pink', '🩰', 'Tiul Różowy', 'Pink Tutu', 'Roze Tutu', '#F9A8D4', 'royal'],
    ['bot_leggings_neon', '🧘', 'Leginsy Neon', 'Neon Leggings', 'Neon Legging', '#A3E635', 'magic'],
    ['bot_shorts_mint', '🩳', 'Spodenki Mięta', 'Mint Shorts', 'Muntbroekje', '#5EEAD4', 'casual'],
    ['bot_snow_pants', '⛷️', 'Spodnie Śnieżne', 'Snow Pants', 'Sneeuwbroek', '#CBD5E1', 'scenes'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: id.startsWith('top_') ? ('top' as const) : ('bottom' as const),
    series: series as FashionSeriesId, emoji, label: { pl, en, nl }, color,
  })),

  // Wings (10 items)
  ...([
    ['wings_angel_snow', '🪽', 'Skrzydła Anioła', 'Angel Wings', 'Engelenvleugels', '#F8FAFC', 'magic'],
    ['wings_butterfly_pink', '🦋', 'Motyl Róż', 'Pink Butterfly', 'Roze Vlinder', '#F472B6', 'magic'],
    ['wings_butterfly_blue', '🦋', 'Motyl Błękit', 'Blue Butterfly', 'Blauwe Vlinder', '#38BDF8', 'magic'],
    ['wings_dragon_gold', '🐉', 'Smocze Złoto', 'Gold Dragon', 'Gouden Draak', '#FACC15', 'royal'],
    ['wings_fairy_mint', '🧚', 'Wróżka Mięta', 'Mint Fairy', 'Muntfee', '#34D399', 'magic'],
    ['wings_nebula', '🌌', 'Mgławica', 'Nebula Wings', 'Nevelvleugels', '#A855F7', 'magic'],
    ['wings_sunset', '🌅', 'Zachód Słońca', 'Sunset Wings', 'Zonsondergang', '#FB923C', 'scenes'],
    ['wings_frost', '❄️', 'Szronowe', 'Frost Wings', 'Vorstvleugels', '#7DD3FC', 'scenes'],
    ['wings_cherry', '🌸', 'Wiśniowe', 'Cherry Wings', 'Kersenvleugels', '#FB7185', 'casual'],
    ['wings_prism', '🌈', 'Pryzmatyczne', 'Prism Wings', 'Prismavleugels', '#EC4899', 'magic'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'wings' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  // Shoes (10 items)
  ...([
    ['shoes_ballet_pink', '🩰', 'Baletki Róż', 'Pink Ballet', 'Roze Balletschoenen', '#F9A8D4', 'royal'],
    ['shoes_sneakers_red', '👟', 'Trampki Czerwień', 'Red Sneakers', 'Rode Sneakers', '#EF4444', 'casual'],
    ['shoes_boots_snow', '🥾', 'Śniegowce', 'Snow Boots', 'Sneeuwlaarzen', '#93C5FD', 'scenes'],
    ['shoes_slippers_cat', '🐾', 'Kapcie Łapki', 'Paw Slippers', 'Pootpantoffels', '#FDBA74', 'casual'],
    ['shoes_heels_gold', '👠', 'Szpilki Złoto', 'Gold Heels', 'Gouden Hakken', '#FACC15', 'royal'],
    ['shoes_roller_mint', '🛼', 'Wrotki Mięta', 'Mint Skates', 'Munt Rolschaatsen', '#34D399', 'casual'],
    ['shoes_loafers_plum', '👞', 'Mokasyny Śliwka', 'Plum Loafers', 'Pruimen Loafers', '#A855F7', 'royal'],
    ['shoes_sandals_sun', '🩴', 'Klapki Słońce', 'Sun Sandals', 'Zonsandalen', '#FDE047', 'scenes'],
    ['shoes_boots_frost', '👢', 'Kozaki Lodowe', 'Frost Boots', 'IJspolarzen', '#38BDF8', 'scenes'],
    ['shoes_glow_neon', '⚡', 'Neonowe Buty', 'Neon Shoes', 'Neonschoenen', '#22D3EE', 'magic'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id, slot: 'shoes' as const, series: series as FashionSeriesId, emoji,
    label: { pl, en, nl }, color,
  })),

  // Eyewear & Hand Props & Scenes (14 items)
  ...([
    ['glasses_heart', '🕶️', 'Okulary Serca', 'Heart Glasses', 'Hartjesbril', '#FF5CA8', 'casual'],
    ['glasses_star', '🤓', 'Okulary Gwiazdy', 'Star Glasses', 'Sterrenbril', '#FACC15', 'magic'],
    ['glasses_round', '👓', 'Okrągłe Optyki', 'Round Glasses', 'Ronde Bril', '#94A3B8', 'casual'],
    ['prop_wand_star', '🪄', 'Różdżka Gwiazd', 'Star Wand', 'Sterrenstaf', '#FDE047', 'magic'],
    ['prop_icecream', '🍨', 'Lody Pucharek', 'Ice Cream', 'IJscoupe', '#F472B6', 'casual'],
    ['prop_mic', '🎤', 'Mikrofon', 'Microphone', 'Microfoon', '#A855F7', 'casual'],
    ['prop_bouquet', '💐', 'Bukiet Kwiatów', 'Flower Bouquet', 'Bloemenboeket', '#FB7185', 'royal'],
    ['prop_cupcake', '🧁', 'Babeczka', 'Cupcake', 'Cupcake', '#F9A8D4', 'casual'],
    ['scene_snow_peaks', '🏔️', 'Góry Śnieżne', 'Snow Peaks', 'Sneeuwbergen', '#7DD3FC', 'scenes'],
    ['scene_rainbow_sky', '🌈', 'Tęczowe Niebo', 'Rainbow Sky', 'Regenbooglucht', '#F472B6', 'scenes'],
    ['scene_castle_night', '🏰', 'Zamek Nocą', 'Night Castle', 'Nachtkasteel', '#6366F1', 'royal'],
    ['scene_sakura_park', '🌸', 'Park Wiśni', 'Sakura Park', 'Sakurapark', '#FDA4AF', 'scenes'],
    ['scene_candy_land', '🍭', 'Kraina Słodyczy', 'Candy Land', 'Snoepjesland', '#EC4899', 'magic'],
    ['scene_aurora_camp', '🏕️', 'Zorza Polarna', 'Aurora Camp', 'Noorderlicht', '#2DD4BF', 'scenes'],
  ] as const).map(([id, emoji, pl, en, nl, color, series]) => ({
    id,
    slot: id.startsWith('glasses_') ? ('glasses' as const) : id.startsWith('prop_') ? ('handheld' as const) : ('scene' as const),
    series: series as FashionSeriesId, emoji, label: { pl, en, nl }, color,
  })),
];

const EXTRA_VARIANTS: DressItemDef[] = EXTRA_VARIANTS_LIST;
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
  { id: 'eyes-giggle', slot: 'eyes', series: 'casual', starter: true, emoji: '😆', label: { pl: 'Chichot', en: 'Giggle', nl: 'Giechel' } },
  { id: 'eyes-anime', slot: 'eyes', series: 'magic', starter: true, emoji: '🥺', label: { pl: 'Kawaii', en: 'Kawaii', nl: 'Kawaii' } },
  { id: 'eyes-cat-slit', slot: 'eyes', series: 'casual', starter: true, emoji: '😼', label: { pl: 'Kocie', en: 'Feline', nl: 'Kattenogen' } },
  { id: 'eyes-dizzy', slot: 'eyes', series: 'magic', starter: true, emoji: '😵‍💫', label: { pl: 'Zakręcone', en: 'Dizzy', nl: 'Duizelig' } },
  { id: 'eyes-cool', slot: 'eyes', series: 'royal', emoji: '😏', label: { pl: 'Pewne', en: 'Cool', nl: 'Stoer' } },
  { id: 'eyes-joy', slot: 'eyes', series: 'casual', emoji: '😂', label: { pl: 'Łezki', en: 'Joy Tears', nl: 'Tranendal' } },
  { id: 'eyes-dreamy', slot: 'eyes', series: 'magic', emoji: '🥰', label: { pl: 'Rozmarzone', en: 'Dreamy', nl: 'Dromerig' } },
  { id: 'eyes-curious', slot: 'eyes', series: 'casual', emoji: '🧐', label: { pl: 'Ciekawe', en: 'Curious', nl: 'Nieuwsgierig' } },

  // === MOUTH (4) ===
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
  { id: 'head-labubu-pink', slot: 'head', series: 'magic', color: '#F472B6', emoji: '🧸', label: { pl: 'Labubu Róż', en: 'Labubu Pink', nl: 'Labubu Roze' } },
  { id: 'head-labubu-mint', slot: 'head', series: 'magic', color: '#34D399', emoji: '🧸', label: { pl: 'Labubu Mięta', en: 'Labubu Mint', nl: 'Labubu Munt' } },
  { id: 'head-labubu-sky', slot: 'head', series: 'magic', color: '#38BDF8', emoji: '🧸', label: { pl: 'Labubu Niebo', en: 'Labubu Sky', nl: 'Labubu Blauw' } },
  { id: 'head-labubu-lilac', slot: 'head', series: 'magic', color: '#C084FC', emoji: '🧸', label: { pl: 'Labubu Liliowy', en: 'Labubu Lilac', nl: 'Labubu Lila' } },
  { id: 'head-labubu-caramel', slot: 'head', series: 'royal', color: '#D97706', emoji: '🧸', label: { pl: 'Labubu Karmel', en: 'Labubu Caramel', nl: 'Labubu Karamel' } },
  { id: 'head-labubu-rainbow', slot: 'head', series: 'scenes', color: '#FB7185', emoji: '🧸', label: { pl: 'Labubu Tęcza', en: 'Labubu Rainbow', nl: 'Labubu Regenboog' } },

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
  { id: 'scene-room', slot: 'scene', series: 'scenes', emoji: '🛋️', label: { pl: 'Koci Pokoik', en: 'Kitty Room', nl: 'Kattenkamer' } },
  { id: 'scene-cafe', slot: 'scene', series: 'scenes', emoji: '🧁', label: { pl: 'Kawiarnia', en: 'Cupcake Cafe', nl: 'Cafétje' } },
  { id: 'scene-stage', slot: 'scene', series: 'scenes', emoji: '🎤', label: { pl: 'Scena', en: 'Stage', nl: 'Podium' } },
  { id: 'scene-library', slot: 'scene', series: 'scenes', emoji: '📚', label: { pl: 'Biblioteka', en: 'Library', nl: 'Bibliotheek' } },
  { id: 'scene-picnic', slot: 'scene', series: 'scenes', emoji: '🧺', label: { pl: 'Piknik', en: 'Picnic', nl: 'Picknick' } },
  { id: 'scene-fair', slot: 'scene', series: 'scenes', emoji: '🎡', label: { pl: 'Wesołe Miasteczko', en: 'Fairground', nl: 'Kermis' } },
  { id: 'scene-autumn', slot: 'scene', series: 'scenes', emoji: '🍂', label: { pl: 'Jesienny Park', en: 'Autumn Park', nl: 'Herfstpark' } },
  { id: 'scene-snowman', slot: 'scene', series: 'scenes', emoji: '⛄', label: { pl: 'Zimowy Bałwan', en: 'Snowman', nl: 'Sneeuwpop' } },
  { id: 'scene-lavender', slot: 'scene', series: 'scenes', emoji: '💜', label: { pl: 'Lawendowe Pole', en: 'Lavender Field', nl: 'Lavendelveld' } },
  { id: 'scene-sunflowers', slot: 'scene', series: 'scenes', emoji: '🌻', label: { pl: 'Słoneczniki', en: 'Sunflowers', nl: 'Zonnebloemen' } },
  { id: 'scene-island', slot: 'scene', series: 'scenes', emoji: '🌴', label: { pl: 'Wyspa', en: 'Island', nl: 'Eiland' } },
  { id: 'scene-sunset', slot: 'scene', series: 'scenes', emoji: '🌅', label: { pl: 'Zachód Słońca', en: 'Sunset Sea', nl: 'Zonsondergang' } },
  { id: 'scene-reef', slot: 'scene', series: 'scenes', emoji: '🐠', label: { pl: 'Podwodna Rafa', en: 'Coral Reef', nl: 'Koraalrif' } },
  { id: 'scene-woods', slot: 'scene', series: 'scenes', emoji: '🍄', label: { pl: 'Zaczarowany Las', en: 'Magic Woods', nl: 'Sprookjesbos' } },
  { id: 'scene-skycastle', slot: 'scene', series: 'scenes', emoji: '☁️', label: { pl: 'Zamek w Chmurach', en: 'Sky Castle', nl: 'Wolkenkasteel' } },
  { id: 'scene-candy', slot: 'scene', series: 'scenes', emoji: '🍭', label: { pl: 'Cukierkowa Kraina', en: 'Candy Land', nl: 'Snoepjesland' } },
  { id: 'scene-waterfall', slot: 'scene', series: 'scenes', emoji: '🌈', label: { pl: 'Tęczowy Wodospad', en: 'Rainbow Falls', nl: 'Regenboogval' } },
  { id: 'scene-station', slot: 'scene', series: 'scenes', emoji: '🪐', label: { pl: 'Stacja Kosmiczna', en: 'Space Station', nl: 'Ruimtestation' } },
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


export function rollAnyFashionBooster(unlockedIds: string[]): DressItemDef | null {
  const unowned = DRESS_ITEMS.filter((i) => !isDressItemOwned(i.id, unlockedIds));
  if (unowned.length === 0) return null;
  return unowned[Math.floor(Math.random() * unowned.length)];
}
