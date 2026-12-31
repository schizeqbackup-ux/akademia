import {
  BoosterRollResult,
  CardTier,
  PrincessCardDef,
  PrincessSeriesId,
  PrincessSeriesMeta,
} from '../core/types';

export const BOOSTER_COST = 15;

export const PRINCESS_SERIES: PrincessSeriesMeta[] = [
  {
    id: 'palace',
    style: 'lorelei',
    emoji: '👑',
    packGradient: 'from-pink-500 via-rose-500 to-purple-700',
    borderAccent: 'border-candy-pink',
    badgeColor: 'bg-candy-pink text-white',
    title: { pl: 'Różowy Pałac', en: 'Pink Palace', nl: 'Roze Paleis' },
  },
  {
    id: 'fairy',
    style: 'adventurer',
    emoji: '🧚',
    packGradient: 'from-emerald-400 via-teal-500 to-purple-700',
    borderAccent: 'border-candy-mint',
    badgeColor: 'bg-candy-mint text-plum-950',
    title: { pl: 'Kraina Wróżek', en: 'Fairy Garden', nl: 'Feeëntuin' },
  },
  {
    id: 'cosmic',
    style: 'avataaars',
    emoji: '🌙',
    packGradient: 'from-violet-600 via-indigo-700 to-fuchsia-700',
    borderAccent: 'border-candy-purple',
    badgeColor: 'bg-candy-purple text-white',
    title: { pl: 'Gwiezdna Magia', en: 'Star Magic', nl: 'Sterrenmagie' },
  },
  {
    id: 'mermaid',
    style: 'bigSmile',
    emoji: '🐚',
    packGradient: 'from-cyan-400 via-sky-500 to-indigo-700',
    borderAccent: 'border-sky-400',
    badgeColor: 'bg-sky-400 text-plum-950',
    title: { pl: 'Kraina Syrenek', en: 'Mermaid Bay', nl: 'Zeemeermin Baai' },
  },
];

export const PRINCESS_CARDS: PrincessCardDef[] = [
  // ================= 1. RÓŻOWY PAŁAC (DiceBear Lorelei — 10) =================
  { id: 'princess-palace-1', series: 'palace', seed: 'Aurora-Rose-Royal', bgGradient: 'from-pink-400/35 to-purple-900/80', crownType: 'crown', name: { pl: 'Księżniczka Róża', en: 'Princess Rose', nl: 'Prinses Roos' }, tagline: { pl: 'Królowa różanego ogrodu', en: 'Queen of the rose garden', nl: 'Koningin van de rozentuin' } },
  { id: 'princess-palace-2', series: 'palace', seed: 'Bella-Crown-Pink', bgGradient: 'from-rose-400/35 to-fuchsia-950/80', crownType: 'tiara', name: { pl: 'Królewna Bella', en: 'Princess Bella', nl: 'Prinses Bella' }, tagline: { pl: 'Kocha balowe suknie', en: 'Loves royal ball gowns', nl: 'Houdt van baljurken' } },
  { id: 'princess-palace-3', series: 'palace', seed: 'Lili-Velvet-Gold', bgGradient: 'from-fuchsia-400/35 to-plum-900/90', crownType: 'crown', name: { pl: 'Księżniczka Liliana', en: 'Princess Liliana', nl: 'Prinses Liliana' }, tagline: { pl: 'Tańczy na złotych schodach', en: 'Dances on golden stairs', nl: 'Danst op gouden trappen' } },
  { id: 'princess-palace-4', series: 'palace', seed: 'Zosia-Pearl-Castle', bgGradient: 'from-pink-300/35 to-indigo-950/85', crownType: 'tiara', name: { pl: 'Królewna Zosia', en: 'Princess Sophie', nl: 'Prinses Sofie' }, tagline: { pl: 'Przyjaciółka zamkowych kotków', en: 'Best friend of castle cats', nl: 'Vriendin van kasteelkatjes' } },
  { id: 'princess-palace-5', series: 'palace', seed: 'Klara-Diamond-Ball', bgGradient: 'from-amber-300/30 to-rose-950/85', crownType: 'crown', name: { pl: 'Księżniczka Klara', en: 'Princess Clara', nl: 'Prinses Clara' }, tagline: { pl: 'Nosi kryształowe pantofelki', en: 'Wears crystal slippers', nl: 'Draagt kristallen muiltjes' } },
  { id: 'princess-palace-6', series: 'palace', seed: 'Maja-Ribbon-Sweet', bgGradient: 'from-pink-500/30 to-purple-950/90', crownType: 'tiara', name: { pl: 'Królewna Maja', en: 'Princess Maya', nl: 'Prinses Maya' }, tagline: { pl: 'Wyprawia królewskie przyjęcia', en: 'Hosts royal tea parties', nl: 'Geeft koninklijke feestjes' } },
  { id: 'princess-palace-7', series: 'palace', seed: 'Hania-Ruby-Heart', bgGradient: 'from-rose-500/30 to-plum-950/90', crownType: 'crown', name: { pl: 'Księżniczka Hania', en: 'Princess Hannah', nl: 'Prinses Hanna' }, tagline: { pl: 'Ma serce ze złota', en: 'Has a heart of gold', nl: 'Heeft een hart van goud' } },
  { id: 'princess-palace-8', series: 'palace', seed: 'Elena-Ruby-Tiara', bgGradient: 'from-purple-400/35 to-rose-950/85', crownType: 'tiara', name: { pl: 'Królewna Elena', en: 'Princess Elena', nl: 'Prinses Elena' }, tagline: { pl: 'Śpiewa na zamkowym balkonie', en: 'Sings on the castle balcony', nl: 'Zingt op het balkon' } },
  { id: 'princess-palace-9', series: 'palace', seed: 'Nina-Velvet-Star', bgGradient: 'from-fuchsia-500/30 to-indigo-950/90', crownType: 'crown', name: { pl: 'Księżniczka Nina', en: 'Princess Nina', nl: 'Prinses Nina' }, tagline: { pl: 'Maluje bajkowe obrazy', en: 'Paints fairy tale portraits', nl: 'Schildert sprookjes' } },
  { id: 'princess-palace-10', series: 'palace', seed: 'Victoria-Empress-Gold', bgGradient: 'from-amber-400/35 to-fuchsia-950/90', crownType: 'crown', name: { pl: 'Cesarzowa Wiktoria', en: 'Empress Victoria', nl: 'Keizerin Victoria' }, tagline: { pl: 'Władczyni Różowego Pałacu', en: 'Ruler of the Pink Palace', nl: 'Heerser van het Roze Paleis' } },

  // ================= 2. KRAINA WRÓŻEK (DiceBear Adventurer — 10) =================
  { id: 'princess-fairy-1', series: 'fairy', seed: 'Flora-Petal-Bloom', bgGradient: 'from-emerald-400/35 to-teal-950/85', crownType: 'flower', name: { pl: 'Wróżka Flora', en: 'Fairy Flora', nl: 'Fee Flora' }, tagline: { pl: 'Budzi wiosenne kwiaty', en: 'Wakes up spring flowers', nl: 'Wekt lentebloemen' } },
  { id: 'princess-fairy-2', series: 'fairy', seed: 'Iskierka-Spark-Wing', bgGradient: 'from-lime-300/30 to-emerald-950/85', crownType: 'flower', name: { pl: 'Wróżka Iskierka', en: 'Fairy Sparkle', nl: 'Fee Vonkje' }, tagline: { pl: 'Sypie magicznym pyłkiem', en: 'Sprinkles fairy dust', nl: 'Strooit elfenstof' } },
  { id: 'princess-fairy-3', series: 'fairy', seed: 'Motylka-Mint-Leaf', bgGradient: 'from-teal-400/35 to-indigo-950/85', crownType: 'flower', name: { pl: 'Wróżka Motylka', en: 'Fairy Flutter', nl: 'Fee Vlinder' }, tagline: { pl: 'Lata z kolorowymi motylami', en: 'Flies with butterflies', nl: 'Vliegt met vlinders' } },
  { id: 'princess-fairy-4', series: 'fairy', seed: 'Malinka-Berry-Dew', bgGradient: 'from-rose-400/35 to-emerald-950/85', crownType: 'flower', name: { pl: 'Wróżka Malinka', en: 'Fairy Berry', nl: 'Fee Framboos' }, tagline: { pl: 'Zbiera leśne owoce', en: 'Gathers forest berries', nl: 'Plukt bosbessen' } },
  { id: 'princess-fairy-5', series: 'fairy', seed: 'Teczka-Rainbow-Mist', bgGradient: 'from-pink-400/30 to-teal-950/85', crownType: 'tiara', name: { pl: 'Wróżka Tęczka', en: 'Fairy Iris', nl: 'Fee Iris' }, tagline: { pl: 'Maluje tęczę po deszczu', en: 'Paints rainbows after rain', nl: 'Maakt regenbogen' } },
  { id: 'princess-fairy-6', series: 'fairy', seed: 'Rosa-Morning-Drop', bgGradient: 'from-cyan-400/30 to-emerald-950/85', crownType: 'flower', name: { pl: 'Wróżka Rosa', en: 'Fairy Dewdrop', nl: 'Fee Dauw' }, tagline: { pl: 'Lśni jak poranna rosa', en: 'Shines like morning dew', nl: 'Glanst als ochtenddauw' } },
  { id: 'princess-fairy-7', series: 'fairy', seed: 'Miodka-Honey-Bee', bgGradient: 'from-amber-300/35 to-emerald-950/85', crownType: 'flower', name: { pl: 'Wróżka Miódka', en: 'Fairy Honey', nl: 'Fee Honing' }, tagline: { pl: 'Przyjaciółka pszczółek', en: 'Best friend of honeybees', nl: 'Vriendin van de bijtjes' } },
  { id: 'princess-fairy-8', series: 'fairy', seed: 'Fiolek-Violet-Woods', bgGradient: 'from-purple-400/35 to-emerald-950/85', crownType: 'flower', name: { pl: 'Wróżka Fiołek', en: 'Fairy Violet', nl: 'Fee Viooltje' }, tagline: { pl: 'Mieszka w fioletowym dębie', en: 'Lives in a violet oak', nl: 'Woont in een paarse eik' } },
  { id: 'princess-fairy-9', series: 'fairy', seed: 'Zlotka-Sunbeam-Glade', bgGradient: 'from-yellow-300/35 to-teal-950/85', crownType: 'tiara', name: { pl: 'Wróżka Słoneczko', en: 'Fairy Sunny', nl: 'Fee Zonnetje' }, tagline: { pl: 'Rozjaśnia cały las', en: 'Lights up the whole forest', nl: 'Verlicht het hele bos' } },
  { id: 'princess-fairy-10', series: 'fairy', seed: 'Krolowa-Sylva-Magic', bgGradient: 'from-emerald-300/40 to-purple-950/90', crownType: 'crown', name: { pl: 'Królowa Wróżek Sylwia', en: 'Fairy Queen Sylva', nl: 'Feeënkoningin Sylva' }, tagline: { pl: 'Strażniczka Krainy Wróżek', en: 'Guardian of Fairy Garden', nl: 'Bewaker van de Feeëntuin' } },

  // ================= 3. GWIEZDNA MAGIA (DiceBear Avataaars — 10) =================
  { id: 'princess-cosmic-1', series: 'cosmic', seed: 'Luna-Moon-Starlight', bgGradient: 'from-indigo-500/40 to-plum-950/90', crownType: 'moon', name: { pl: 'Czarodziejka Luna', en: 'Sorceress Luna', nl: 'Tovenares Luna' }, tagline: { pl: 'Rozmawia z księżycem', en: 'Whispers to the moon', nl: 'Praat met de maan' } },
  { id: 'princess-cosmic-2', series: 'cosmic', seed: 'Stella-Comet-Gold', bgGradient: 'from-violet-500/40 to-slate-950/90', crownType: 'moon', name: { pl: 'Gwiezdna Stella', en: 'Starlight Stella', nl: 'Sterren Stella' }, tagline: { pl: 'Łapie spadające gwiazdy', en: 'Catches falling stars', nl: 'Vangt vallende sterren' } },
  { id: 'princess-cosmic-3', series: 'cosmic', seed: 'Nova-Galaxy-Pink', bgGradient: 'from-fuchsia-500/35 to-indigo-950/90', crownType: 'moon', name: { pl: 'Księżniczka Nova', en: 'Princess Nova', nl: 'Prinses Nova' }, tagline: { pl: 'Podróżuje po galaktyce', en: 'Travels across galaxies', nl: 'Reist door het heelal' } },
  { id: 'princess-cosmic-4', series: 'cosmic', seed: 'Astra-Nebula-Glow', bgGradient: 'from-purple-500/40 to-indigo-950/90', crownType: 'tiara', name: { pl: 'Czarodziejka Astra', en: 'Mage Astra', nl: 'Magische Astra' }, tagline: { pl: 'Rysuje konstelacje różdżką', en: 'Draws constellations', nl: 'Tekent sterrenbeelden' } },
  { id: 'princess-cosmic-5', series: 'cosmic', seed: 'Kometa-Spark-Sky', bgGradient: 'from-amber-400/35 to-indigo-950/90', crownType: 'moon', name: { pl: 'Królewna Kometa', en: 'Princess Comet', nl: 'Prinses Komeet' }, tagline: { pl: 'Biegnie szybciej niż światło', en: 'Races across the night sky', nl: 'Vliegt langs de sterren' } },
  { id: 'princess-cosmic-6', series: 'cosmic', seed: 'Zorza-Aurora-Night', bgGradient: 'from-emerald-400/30 to-indigo-950/90', crownType: 'tiara', name: { pl: 'Księżniczka Zorza', en: 'Princess Dawn', nl: 'Prinses Noorderlicht' }, tagline: { pl: 'Zapala zorzę polarną', en: 'Paints the northern lights', nl: 'Maakt het noorderlicht' } },
  { id: 'princess-cosmic-7', series: 'cosmic', seed: 'Selena-Dream-Cloud', bgGradient: 'from-sky-400/35 to-purple-950/90', crownType: 'moon', name: { pl: 'Królewna Selena', en: 'Princess Selena', nl: 'Prinses Selena' }, tagline: { pl: 'Pilnuje kolorowych snów', en: 'Guards sweet dreams', nl: 'Bewaakt mooie dromen' } },
  { id: 'princess-cosmic-8', series: 'cosmic', seed: 'Lyra-Music-Orbit', bgGradient: 'from-pink-500/35 to-violet-950/90', crownType: 'moon', name: { pl: 'Czarodziejka Lira', en: 'Star Lyra', nl: 'Sterren Lyra' }, tagline: { pl: 'Gra muzykę gwiazd', en: 'Plays music of the stars', nl: 'Speelt sterrenmuziek' } },
  { id: 'princess-cosmic-9', series: 'cosmic', seed: 'Vega-Crystal-Orbit', bgGradient: 'from-cyan-400/30 to-violet-950/90', crownType: 'tiara', name: { pl: 'Księżniczka Wega', en: 'Princess Vega', nl: 'Prinses Vega' }, tagline: { pl: 'Świeci najjaśniej nocą', en: 'Brightest star at night', nl: 'Helderste ster in de nacht' } },
  { id: 'princess-cosmic-10', series: 'cosmic', seed: 'Celestia-Cosmos-Queen', bgGradient: 'from-amber-300/40 to-indigo-950/95', crownType: 'crown', name: { pl: 'Królowa Celestia', en: 'Queen Celestia', nl: 'Koningin Celestia' }, tagline: { pl: 'Władczyni Gwiezdnej Magii', en: 'Queen of Star Magic', nl: 'Koningin van Sterrenmagie' } },

  // ================= 4. KRAINA SYRENEK (DiceBear Big Smile — 10) =================
  { id: 'princess-mermaid-1', series: 'mermaid', seed: 'Arielka-Wave-Pearl', bgGradient: 'from-cyan-400/40 to-blue-950/90', crownType: 'shell', name: { pl: 'Syrenka Perła', en: 'Mermaid Pearl', nl: 'Meermin Parel' }, tagline: { pl: 'Zbiera błyszczące muszelki', en: 'Collects shiny seashells', nl: 'Verzamelt schelpen' } },
  { id: 'princess-mermaid-2', series: 'mermaid', seed: 'Koralia-Reef-Pink', bgGradient: 'from-pink-400/35 to-cyan-950/90', crownType: 'shell', name: { pl: 'Syrenka Koralia', en: 'Mermaid Coral', nl: 'Meermin Koraal' }, tagline: { pl: 'Tańczy wśród rafy koralowej', en: 'Dances in coral reefs', nl: 'Danst bij het koraalrif' } },
  { id: 'princess-mermaid-3', series: 'mermaid', seed: 'Marina-Ocean-Blue', bgGradient: 'from-sky-400/40 to-indigo-950/90', crownType: 'shell', name: { pl: 'Syrenka Marina', en: 'Mermaid Marina', nl: 'Meermin Marina' }, tagline: { pl: 'Śpiewa z delfinami', en: 'Sings with dolphins', nl: 'Zingt met dolfijnen' } },
  { id: 'princess-mermaid-4', series: 'mermaid', seed: 'Sniezka-Frost-Ice', bgGradient: 'from-sky-200/40 to-indigo-950/90', crownType: 'tiara', name: { pl: 'Księżniczka Śnieżka', en: 'Princess Frost', nl: 'Prinses Sneeuw' }, tagline: { pl: 'Tworzy kryształowe płatki', en: 'Creates crystal snowflakes', nl: 'Maakt sneeuwvlokken' } },
  { id: 'princess-mermaid-5', series: 'mermaid', seed: 'Fala-Lagoon-Mint', bgGradient: 'from-teal-300/40 to-blue-950/90', crownType: 'shell', name: { pl: 'Syrenka Fala', en: 'Mermaid Wave', nl: 'Meermin Golfje' }, tagline: { pl: 'Pływa po błękitnej lagunie', en: 'Swims in the blue lagoon', nl: 'Zwemt in de lagune' } },
  { id: 'princess-mermaid-6', series: 'mermaid', seed: 'Krysia-Ice-Palace', bgGradient: 'from-cyan-300/40 to-purple-950/90', crownType: 'tiara', name: { pl: 'Królewna Kryształka', en: 'Princess Crystal', nl: 'Prinses Kristal' }, tagline: { pl: 'Mieszka w lodowym pałacu', en: 'Lives in an ice palace', nl: 'Woont in een ijspaleis' } },
  { id: 'princess-mermaid-7', series: 'mermaid', seed: 'Muszelka-Star-Sea', bgGradient: 'from-rose-300/35 to-sky-950/90', crownType: 'shell', name: { pl: 'Syrenka Muszelka', en: 'Mermaid Shelly', nl: 'Meermin Schelpje' }, tagline: { pl: 'Gra na morskiej harfie', en: 'Plays the ocean harp', nl: 'Speelt op een zeeharp' } },
  { id: 'princess-mermaid-8', series: 'mermaid', seed: 'Bursztynka-Gold-Sea', bgGradient: 'from-amber-300/35 to-cyan-950/90', crownType: 'shell', name: { pl: 'Syrenka Bursztynka', en: 'Mermaid Amber', nl: 'Meermin Amber' }, tagline: { pl: 'Szuka zatopionych skarbów', en: 'Finds ocean treasures', nl: 'Vindt zeeschatten' } },
  { id: 'princess-mermaid-9', series: 'mermaid', seed: 'Lazurowa-Aqua-Dream', bgGradient: 'from-blue-400/40 to-fuchsia-950/90', crownType: 'tiara', name: { pl: 'Księżniczka Lazuria', en: 'Princess Azure', nl: 'Prinses Azuur' }, tagline: { pl: 'Przyjaciółka koników morskich', en: 'Friend of seahorses', nl: 'Vriendin van zeepaardjes' } },
  { id: 'princess-mermaid-10', series: 'mermaid', seed: 'Oceania-Sea-Queen', bgGradient: 'from-cyan-300/45 to-indigo-950/95', crownType: 'crown', name: { pl: 'Królowa Oceania', en: 'Queen Oceania', nl: 'Koningin Oceania' }, tagline: { pl: 'Władczyni Krainy Syrenek', en: 'Queen of Mermaid Bay', nl: 'Koningin van de Zee' } },
];

export const PRINCESS_BY_ID: Record<string, PrincessCardDef> = Object.fromEntries(
  PRINCESS_CARDS.map((p) => [p.id, p])
);

export const PRINCESS_SERIES_BY_ID: Record<PrincessSeriesId, PrincessSeriesMeta> = Object.fromEntries(
  PRINCESS_SERIES.map((s) => [s.id, s])
) as Record<PrincessSeriesId, PrincessSeriesMeta>;

export function getSeriesCards(seriesId: PrincessSeriesId): PrincessCardDef[] {
  return PRINCESS_CARDS.filter((c) => c.series === seriesId);
}

export function isSeriesMaxed(
  seriesId: PrincessSeriesId,
  princessCardTiers: Record<string, CardTier>
): boolean {
  return getSeriesCards(seriesId).every((c) => (princessCardTiers[c.id] ?? 0) >= 4);
}

/**
 * Rolls 1 Princess card from a specific Booster Series:
 * - Only considers cards not yet maxed at Rainbow (tier < 4).
 * - If both unowned and upgradeable cards exist: 65% chance to pick unowned, 35% chance to upgrade an owned card.
 * - NEW card Lucky Bonus (~8% total, ~1 in 12.5 pulls):
 *   - 0.5% -> Rainbow (Tier 4)
 *   - 2.0% -> Gold (Tier 3)
 *   - 5.5% -> Foil (Tier 2)
 *   - 92%  -> Common (Tier 1)
 * - DUPLICATE card: upgrades tier by +1 (Common -> Foil -> Gold -> Rainbow).
 */
export function rollBoosterCard(
  seriesId: PrincessSeriesId,
  princessCardTiers: Record<string, CardTier>
): BoosterRollResult | null {
  const cards = getSeriesCards(seriesId);
  const unowned = cards.filter((c) => !(c.id in princessCardTiers));
  const upgradeable = cards.filter((c) => {
    const t = princessCardTiers[c.id] ?? 0;
    return t >= 1 && t < 4;
  });

  if (unowned.length === 0 && upgradeable.length === 0) {
    return null;
  }

  let chosen: PrincessCardDef;
  if (unowned.length > 0 && upgradeable.length > 0) {
    const pickNew = Math.random() < 0.65;
    const pool = pickNew ? unowned : upgradeable;
    chosen = pool[Math.floor(Math.random() * pool.length)];
  } else if (unowned.length > 0) {
    chosen = unowned[Math.floor(Math.random() * unowned.length)];
  } else {
    chosen = upgradeable[Math.floor(Math.random() * upgradeable.length)];
  }

  const prevTier = (princessCardTiers[chosen.id] ?? 0) as 0 | CardTier;

  if (prevTier === 0) {
    // New card — roll for Lucky Bonus tier!
    const r = Math.random();
    let newTier: CardTier = 1;
    if (r < 0.005) newTier = 4; // 0.5% Rainbow Jackpot
    else if (r < 0.025) newTier = 3; // 2.0% Gold Lucky
    else if (r < 0.08) newTier = 2; // 5.5% Foil Lucky

    return {
      card: chosen,
      previousTier: 0,
      newTier,
      isNew: true,
      isUpgrade: false,
      isLuckyBonus: newTier > 1,
    };
  }

  // Duplicate -> upgrade by +1 tier
  const newTier = Math.min(4, prevTier + 1) as CardTier;
  return {
    card: chosen,
    previousTier: prevTier,
    newTier,
    isNew: false,
    isUpgrade: true,
    isLuckyBonus: false,
  };
}
