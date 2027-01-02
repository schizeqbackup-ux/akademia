import {
  CardTier,
  CatBoosterRollResult,
  CatCardDef,
  ItemFinish,
} from '../core/types';

const CAT_CARD_FINISHES: Exclude<ItemFinish, 'none'>[] = [
  'foil', 'glitter', 'gold', 'neon', 'rainbow', 'crystal', 'pearl',
  'galaxy', 'bubbles', 'candy', 'hearts', 'sunset',
];

export const CAT_CARDS: CatCardDef[] = [
  { id: 'cat-royal-1', name: { pl: 'Różyczka', en: 'Rosie', nl: 'Roosje' }, tagline: { pl: 'Różowa księżniczka', en: 'Pink princess', nl: 'Roze prinsesje' }, visual: { fur: '#FFD1E6', furShade: '#F472B6', earInner: '#FF5CA8', blush: '#FB7185', bg: '#4A154B', pattern: 'solid', eyes: 'sparkle', mouth: 'cat', accessory: 'crown', prop: 'sparkles' } },
  { id: 'cat-royal-2', name: { pl: 'Perełka', en: 'Pearl', nl: 'Parel' }, tagline: { pl: 'Śnieżna dama', en: 'Snowy lady', nl: 'Sneeuwwitte dame' }, visual: { fur: '#FFFFFF', furShade: '#CBD5E1', earInner: '#F9A8D4', blush: '#FDA4AF', bg: '#0EA5E9', pattern: 'heart', eyes: 'happy', mouth: 'smile', accessory: 'tiara', prop: 'hearts', neck: 'bowtie' } },
  { id: 'cat-royal-3', name: { pl: 'Złotka', en: 'Goldie', nl: 'Goudje' }, tagline: { pl: 'Złoty pyszczek', en: 'Golden kitty', nl: 'Gouden katje' }, visual: { fur: '#FDE047', furShade: '#CA8A04', earInner: '#F472B6', blush: '#FB7185', bg: '#422006', pattern: 'tabby', eyes: 'star', mouth: 'cat', accessory: 'crown', prop: 'star-badge', cheeks: 'fluffy' } },
  { id: 'cat-royal-4', name: { pl: 'Aksamitka', en: 'Velvet', nl: 'Fluweel' }, tagline: { pl: 'Królowa balu', en: 'Ball queen', nl: 'Balkoningin' }, visual: { fur: '#C4B5FD', furShade: '#7C3AED', earInner: '#FF5CA8', blush: '#F472B6', bg: '#FDE047', pattern: 'tuxedo', eyes: 'wink', mouth: 'smile', accessory: 'bow', prop: 'sparkles' } },
  { id: 'cat-royal-5', name: { pl: 'Kicia', en: 'Ruby', nl: 'Robijn' }, tagline: { pl: 'Rubinowe serce', en: 'Ruby heart', nl: 'Robijnen hart' }, visual: { fur: '#FFE4E6', furShade: '#BE123C', earInner: '#FB7185', blush: '#FDA4AF', bg: '#9F1239', pattern: 'heart', eyes: 'heart', mouth: 'cat', accessory: 'tiara', prop: 'hearts' } },
  { id: 'cat-royal-6', name: { pl: 'Szafirka', en: 'Sapphire', nl: 'Saffier' }, tagline: { pl: 'Błękitny dwór', en: 'Blue court', nl: 'Blauw hof' }, visual: { fur: '#7DD3FC', furShade: '#0369A1', earInner: '#F9A8D4', blush: '#FB7185', bg: '#1E1B4B', pattern: 'siamese', eyes: 'sparkle', mouth: 'smile', accessory: 'crown', prop: 'sparkles' } },
  { id: 'cat-royal-7', name: { pl: 'Marmurka', en: 'Marble', nl: 'Marmer' }, tagline: { pl: 'Łaciaty arystokrata', en: 'Calico royal', nl: 'Lapjeskat' }, visual: { fur: '#FFF7ED', furShade: '#EA580C', earInner: '#F9A8D4', blush: '#FB7185', bg: '#15803D', pattern: 'calico', eyes: 'smug', mouth: 'cat', accessory: 'laurel', prop: 'trophy' } },
  { id: 'cat-royal-8', name: { pl: 'Księżna', en: 'Duchess', nl: 'Hertogin' }, tagline: { pl: 'Tęczowa gwiazda', en: 'Rainbow star', nl: 'Regenboogster' }, visual: { fur: '#E879F9', furShade: '#A21CAF', earInner: '#FEF08A', blush: '#FB7185', bg: '#065F46', pattern: 'spots', eyes: 'cool', mouth: 'open', accessory: 'crown', prop: 'rainbow' } },
  { id: 'cat-sweet-1', name: { pl: 'Babeczka', en: 'Cupcake', nl: 'Cupcake' }, tagline: { pl: 'Słodki krem', en: 'Sweet frosting', nl: 'Zoete room' }, visual: { fur: '#F9A8D4', furShade: '#DB2777', earInner: '#FEF08A', blush: '#F43F5E', bg: '#38BDF8', pattern: 'spots', eyes: 'happy', mouth: 'blep', accessory: 'berry', prop: 'cupcake' } },
  { id: 'cat-sweet-2', name: { pl: 'Pączuś', en: 'Donut', nl: 'Donut' }, tagline: { pl: 'Z posypką', en: 'Sprinkle kitty', nl: 'Met spikkels' }, visual: { fur: '#FDBA74', furShade: '#C2410C', earInner: '#F472B6', blush: '#FB7185', bg: '#7C2D12', pattern: 'tabby', eyes: 'sparkle', mouth: 'open', accessory: 'chef-hat', prop: 'donut', neck: 'bandana' } },
  { id: 'cat-sweet-3', name: { pl: 'Kiciarożek', en: 'Icecone', nl: 'IJshoorntje' }, tagline: { pl: 'Miętowe lody', en: 'Mint scoop', nl: 'Muntijs' }, visual: { fur: '#5EEAD4', furShade: '#0F766E', earInner: '#F9A8D4', blush: '#FB7185', bg: '#831843', pattern: 'solid', eyes: 'wink', mouth: 'blep', accessory: 'bow', prop: 'icecream' } },
  { id: 'cat-sweet-4', name: { pl: 'Karmelka', en: 'Caramel', nl: 'Karamel' }, tagline: { pl: 'Ciepły karmel', en: 'Warm caramel', nl: 'Warme karamel' }, visual: { fur: '#D97706', furShade: '#78350F', earInner: '#FDE68A', blush: '#FB7185', bg: '#A7F3D0', pattern: 'siamese', eyes: 'happy', mouth: 'smile', accessory: 'flower', prop: 'teacup', neck: 'scarf' } },
  { id: 'cat-sweet-5', name: { pl: 'Malinka', en: 'Berry', nl: 'Framboos' }, tagline: { pl: 'Owocowy smak', en: 'Berry sweet', nl: 'Bessenzoet' }, visual: { fur: '#E11D48', furShade: '#881337', earInner: '#FDA4AF', blush: '#FFE4E6', bg: '#34D399', pattern: 'spots', eyes: 'wink', mouth: 'blep', accessory: 'berry', prop: 'sparkles' } },
  { id: 'cat-sweet-6', name: { pl: 'Kakao', en: 'Cocoa', nl: 'Cacao' }, tagline: { pl: 'Czekoladowy panda', en: 'Choco panda', nl: 'Choco panda' }, visual: { fur: '#D6B89C', furShade: '#451A03', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0F766E', pattern: 'panda', eyes: 'wide', mouth: 'o', accessory: 'chef-hat', prop: 'cupcake' } },
  { id: 'cat-sweet-7', name: { pl: 'Pianka', en: 'Mallow', nl: 'Spekje' }, tagline: { pl: 'Miękka chmurka', en: 'Soft marshmallow', nl: 'Zacht spekje' }, visual: { fur: '#FFF1F2', furShade: '#F472B6', earInner: '#FF5CA8', blush: '#FB7185', bg: '#EC4899', pattern: 'solid', eyes: 'sleepy', mouth: 'smile', accessory: 'bow', prop: 'confetti', ears: 'folded' } },
  { id: 'cat-sweet-8', name: { pl: 'Tęczusia', en: 'Sherbet', nl: 'Sorbet' }, tagline: { pl: 'Owocowy sorbet', en: 'Rainbow treat', nl: 'Regenboog snoep' }, visual: { fur: '#A3E635', furShade: '#EC4899', earInner: '#FEF08A', blush: '#FB7185', bg: '#4C1D95', pattern: 'calico', eyes: 'cool', mouth: 'blep', accessory: 'party-hat', prop: 'rainbow' } },
  { id: 'cat-magic-1', name: { pl: 'Luna', en: 'Luna', nl: 'Luna' }, tagline: { pl: 'Księżycowa noc', en: 'Moonlight cat', nl: 'Maanlicht kat' }, visual: { fur: '#312E81', furShade: '#6366F1', earInner: '#F472B6', blush: '#EC4899', bg: '#0F102B', pattern: 'galaxy', eyes: 'star', mouth: 'cat', accessory: 'witch-hat', prop: 'moon' } },
  { id: 'cat-magic-2', name: { pl: 'Iskierka', en: 'Sparkle', nl: 'Vonkje' }, tagline: { pl: 'Magiczna różdżka', en: 'Magic wand', nl: 'Toverstaf' }, visual: { fur: '#DDD6FE', furShade: '#7C3AED', earInner: '#FF5CA8', blush: '#F472B6', bg: '#3B0764', pattern: 'spots', eyes: 'sparkle', mouth: 'open', accessory: 'unicorn', prop: 'wand' } },
  { id: 'cat-magic-3', name: { pl: 'Anielka', en: 'Angel', nl: 'Engeltje' }, tagline: { pl: 'Złota aureola', en: 'Golden halo', nl: 'Gouden kring' }, visual: { fur: '#FEF9C3', furShade: '#FACC15', earInner: '#FBCFE8', blush: '#FDA4AF', bg: '#38BDF8', pattern: 'solid', eyes: 'happy', mouth: 'smile', accessory: 'halo', prop: 'sparkles' } },
  { id: 'cat-magic-4', name: { pl: 'Kometa', en: 'Comet', nl: 'Komeet' }, tagline: { pl: 'Turkusowy kosmos', en: 'Cosmic comet', nl: 'Kosmische komeet' }, visual: { fur: '#0891B2', furShade: '#22D3EE', earInner: '#FDE047', blush: '#F472B6', bg: '#1E1B4B', pattern: 'galaxy', eyes: 'star', mouth: 'open', accessory: 'tiara', prop: 'sparkles', tail: 'star' } },
  { id: 'cat-magic-5', name: { pl: 'Wróżka', en: 'Pixie', nl: 'Elfenkat' }, tagline: { pl: 'Leśny czar', en: 'Forest charm', nl: 'Bosmagie' }, visual: { fur: '#86EFAC', furShade: '#15803D', earInner: '#FF5CA8', blush: '#FB7185', bg: '#064E3B', pattern: 'heart', eyes: 'wink', mouth: 'smile', accessory: 'flower', prop: 'wand' } },
  { id: 'cat-magic-6', name: { pl: 'Czarek', en: 'Merlin', nl: 'Merlijn' }, tagline: { pl: 'Mały czarodziej', en: 'Tiny wizard', nl: 'Kleine tovenaar' }, visual: { fur: '#94A3B8', furShade: '#334155', earInner: '#F9A8D4', blush: '#FB7185', bg: '#312E81', pattern: 'tabby', eyes: 'glasses', mouth: 'cat', accessory: 'witch-hat', prop: 'book', neck: 'scarf' } },
  { id: 'cat-magic-7', name: { pl: 'Zorza', en: 'Aurora', nl: 'Aurora' }, tagline: { pl: 'Północne niebo', en: 'Northern lights', nl: 'Noorderlicht' }, visual: { fur: '#67E8F9', furShade: '#A855F7', earInner: '#FF5CA8', blush: '#F472B6', bg: '#0F172A', pattern: 'galaxy', eyes: 'star', mouth: 'smile', accessory: 'unicorn', prop: 'rainbow' } },
  { id: 'cat-magic-8', name: { pl: 'Kryształka', en: 'Crystal', nl: 'Kristal' }, tagline: { pl: 'Lśniący klejnot', en: 'Shining gem', nl: 'Glinsterend' }, visual: { fur: '#C7D2FE', furShade: '#4338CA', earInner: '#F472B6', blush: '#FB7185', bg: '#F472B6', pattern: 'siamese', eyes: 'wide', mouth: 'o', accessory: 'halo', prop: 'moon' } },
  { id: 'cat-cozy-1', name: { pl: 'Mruczka', en: 'Purry', nl: 'Snorrie' }, tagline: { pl: 'Mistrz drzemki', en: 'Nap champion', nl: 'Dutjes kampioen' }, visual: { fur: '#FED7AA', furShade: '#EA580C', earInner: '#F9A8D4', blush: '#FB7185', bg: '#3B0764', pattern: 'tabby', eyes: 'sleepy', mouth: 'smile', accessory: 'sleep-cap', prop: 'zzz' } },
  { id: 'cat-cozy-2', name: { pl: 'Kłębek', en: 'Yarnie', nl: 'Bolletje' }, tagline: { pl: 'Lubi włóczkę', en: 'Loves yarn', nl: 'Dol op wol' }, visual: { fur: '#E5E7EB', furShade: '#1F2937', earInner: '#F9A8D4', blush: '#FB7185', bg: '#F43F5E', pattern: 'tuxedo', eyes: 'wide', mouth: 'blep', accessory: 'none', prop: 'yarn' } },
  { id: 'cat-cozy-3', name: { pl: 'Nutka', en: 'Melody', nl: 'Melodie' }, tagline: { pl: 'Słucha muzyki', en: 'Music lover', nl: 'Muziekfan' }, visual: { fur: '#FDE047', furShade: '#B45309', earInner: '#FF5CA8', blush: '#FB7185', bg: '#7C3AED', pattern: 'spots', eyes: 'happy', mouth: 'open', accessory: 'headphones', prop: 'music' } },
  { id: 'cat-cozy-4', name: { pl: 'Panduś', en: 'Pandy', nl: 'Pandie' }, tagline: { pl: 'Wesoła panda', en: 'Happy panda', nl: 'Vrolijke panda' }, visual: { fur: '#FFFFFF', furShade: '#1E293B', earInner: '#F9A8D4', blush: '#FB7185', bg: '#10B981', pattern: 'panda', eyes: 'wink', mouth: 'cat', accessory: 'flower', prop: 'hearts' } },
  { id: 'cat-cozy-5', name: { pl: 'Chmurka', en: 'Cloud', nl: 'Wolkje' }, tagline: { pl: 'Klapnięte uszka', en: 'Folded ears', nl: 'Hangende oortjes' }, visual: { fur: '#BAE6FD', furShade: '#0284C7', earInner: '#F9A8D4', blush: '#FB7185', bg: '#FDE047', pattern: 'solid', eyes: 'happy', mouth: 'cat', accessory: 'bow', prop: 'sparkles', ears: 'folded' } },
  { id: 'cat-cozy-6', name: { pl: 'Mądryś', en: 'Clever', nl: 'Slimpie' }, tagline: { pl: 'Czyta bajki', en: 'Reads stories', nl: 'Leest sprookjes' }, visual: { fur: '#FDE68A', furShade: '#78350F', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0F766E', pattern: 'siamese', eyes: 'glasses', mouth: 'smile', accessory: 'none', prop: 'book', neck: 'bowtie' } },
  { id: 'cat-cozy-7', name: { pl: 'Bąbelek', en: 'Bubble', nl: 'Bubbel' }, tagline: { pl: 'Zawsze wesoły', en: 'Always joyful', nl: 'Altijd blij' }, visual: { fur: '#F472B6', furShade: '#9D174D', earInner: '#FEF08A', blush: '#FFE4E6', bg: '#6366F1', pattern: 'heart', eyes: 'happy', mouth: 'blep', accessory: 'party-hat', prop: 'confetti' } },
  { id: 'cat-cozy-8', name: { pl: 'Lisek', en: 'Foxy', nl: 'Vosje' }, tagline: { pl: 'Rudy spryciarz', en: 'Ginger friend', nl: 'Oranje vriend' }, visual: { fur: '#FB923C', furShade: '#9A3412', earInner: '#FEF08A', blush: '#FB7185', bg: '#166534', pattern: 'tuxedo', eyes: 'smug', mouth: 'smile', accessory: 'laurel', prop: 'yarn', cheeks: 'fluffy', tail: 'fluffy' } },
  { id: 'cat-wild-1', name: { pl: 'Puma', en: 'Puma', nl: 'Poema' }, tagline: { pl: 'Czarna pantera', en: 'Black panther', nl: 'Zwarte panter' }, visual: { fur: '#111827', furShade: '#374151', earInner: '#34D399', blush: '#F472B6', bg: '#2DD4BF', pattern: 'solid', eyes: 'star', mouth: 'cat', accessory: 'none', prop: 'sparkles', neck: 'bowtie' } },
  { id: 'cat-wild-2', name: { pl: 'Tygrysek', en: 'Tiggy', nl: 'Tijgertje' }, tagline: { pl: 'Dzielny w paski', en: 'Brave stripes', nl: 'Stoere strepen' }, visual: { fur: '#FB923C', furShade: '#111827', earInner: '#FEF08A', blush: '#FB7185', bg: '#15803D', pattern: 'tiger', eyes: 'sparkle', mouth: 'open', accessory: 'none', prop: 'sparkles', cheeks: 'fluffy' } },
  { id: 'cat-wild-3', name: { pl: 'Leon', en: 'Leo', nl: 'Leon' }, tagline: { pl: 'Król sawanny', en: 'Savannah king', nl: 'Savanne koning' }, visual: { fur: '#FCD34D', furShade: '#B45309', earInner: '#F9A8D4', blush: '#FB7185', bg: '#1D4ED8', pattern: 'solid', eyes: 'happy', mouth: 'smile', accessory: 'crown', prop: 'star-badge', mane: true } },
  { id: 'cat-wild-4', name: { pl: 'Cętka', en: 'Spotty', nl: 'Vlekje' }, tagline: { pl: 'Szybki gepard', en: 'Fast cheetah', nl: 'Snelle jachtluipaard' }, visual: { fur: '#FDE68A', furShade: '#78350F', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0D9488', pattern: 'cheetah', eyes: 'sparkle', mouth: 'cat', accessory: 'none', prop: 'sparkles' } },
  { id: 'cat-wild-5', name: { pl: 'Ryś', en: 'Lynx', nl: 'Lynx' }, tagline: { pl: 'Leśne pędzelki', en: 'Forest tufts', nl: 'Bosoortjes' }, visual: { fur: '#CBD5E1', furShade: '#475569', earInner: '#F9A8D4', blush: '#FB7185', bg: '#065F46', pattern: 'spots', eyes: 'wide', mouth: 'cat', accessory: 'none', prop: 'sparkles', earTufts: true, cheeks: 'fluffy' } },
  { id: 'cat-wild-6', name: { pl: 'Piratek', en: 'Pirate', nl: 'Piraat' }, tagline: { pl: 'Morski skarb', en: 'Sea treasure', nl: 'Zeeschat' }, visual: { fur: '#FDBA74', furShade: '#9A3412', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0284C7', pattern: 'tuxedo', eyes: 'smug', mouth: 'smile', accessory: 'pirate', prop: 'trophy', neck: 'bandana' } },
  { id: 'cat-wild-7', name: { pl: 'Astro', en: 'Astro', nl: 'Astro' }, tagline: { pl: 'Lot na księżyc', en: 'Moon mission', nl: 'Maanmissie' }, visual: { fur: '#E2E8F0', furShade: '#64748B', earInner: '#38BDF8', blush: '#F472B6', bg: '#1E1B4B', pattern: 'solid', eyes: 'sparkle', mouth: 'o', accessory: 'astro', prop: 'moon' } },
  { id: 'cat-wild-8', name: { pl: 'Dino', en: 'Dino', nl: 'Dino' }, tagline: { pl: 'Mały dinozaur', en: 'Little dino', nl: 'Kleine dino' }, visual: { fur: '#4ADE80', furShade: '#15803D', earInner: '#FEF08A', blush: '#FB7185', bg: '#6D28D9', pattern: 'spots', eyes: 'happy', mouth: 'open', accessory: 'dino', prop: 'confetti' } },
  { id: 'cat-wild-9', name: { pl: 'Słoneczko', en: 'Sunny', nl: 'Zonnetje' }, tagline: { pl: 'Ciepły promyczek', en: 'A warm little ray', nl: 'Een warm zonnestraaltje' }, visual: { fur: '#FEF08A', furShade: '#F59E0B', earInner: '#FB7185', blush: '#F472B6', bg: '#7C2D12', pattern: 'solid', eyes: 'happy', mouth: 'smile', accessory: 'flower', prop: 'star-badge', cheeks: 'fluffy' } },
  { id: 'cat-wild-10', name: { pl: 'Pszczółka', en: 'Buzzy', nl: 'Bijtje' }, tagline: { pl: 'Brzęczy w ogrodzie', en: 'Buzzes in the garden', nl: 'Zoemt in de tuin' }, visual: { fur: '#FACC15', furShade: '#1F2937', earInner: '#F9A8D4', blush: '#FB7185', bg: '#0F766E', pattern: 'tiger', eyes: 'sparkle', mouth: 'blep', accessory: 'flower', prop: 'hearts', earTufts: true } },
  { id: 'cat-wild-11', name: { pl: 'Fiołka', en: 'Violet', nl: 'Viooltje' }, tagline: { pl: 'Pachnący kwiatek', en: 'A fragrant flower', nl: 'Een geurig bloemetje' }, visual: { fur: '#C4B5FD', furShade: '#7C3AED', earInner: '#FBCFE8', blush: '#F472B6', bg: '#164E63', pattern: 'heart', eyes: 'wink', mouth: 'cat', accessory: 'flower', prop: 'sparkles', neck: 'bowtie' } },
  { id: 'cat-wild-12', name: { pl: 'Bursztynka', en: 'Amber', nl: 'Amber' }, tagline: { pl: 'Mieni się jak skarb', en: 'Shines like treasure', nl: 'Schittert als een schat' }, visual: { fur: '#FDBA74', furShade: '#B45309', earInner: '#FDE68A', blush: '#FB7185', bg: '#422006', pattern: 'calico', eyes: 'star', mouth: 'smile', accessory: 'crown', prop: 'trophy' } },
  { id: 'cat-wild-13', name: { pl: 'Motylka', en: 'Flutter', nl: 'Vlindertje' }, tagline: { pl: 'Leci za motylkiem', en: 'Chases butterflies', nl: 'Rent achter vlinders aan' }, visual: { fur: '#F9A8D4', furShade: '#DB2777', earInner: '#FEF08A', blush: '#FB7185', bg: '#1D4ED8', pattern: 'spots', eyes: 'wide', mouth: 'open', accessory: 'bow', prop: 'rainbow', tail: 'star' } },
  { id: 'cat-wild-14', name: { pl: 'Kaktuska', en: 'Cactus', nl: 'Cactusje' }, tagline: { pl: 'Zielona i wesoła', en: 'Green and cheerful', nl: 'Groen en vrolijk' }, visual: { fur: '#86EFAC', furShade: '#15803D', earInner: '#FEF08A', blush: '#FB7185', bg: '#713F12', pattern: 'spots', eyes: 'happy', mouth: 'blep', accessory: 'party-hat', prop: 'confetti', cheeks: 'fluffy' } },
  { id: 'cat-wild-15', name: { pl: 'Śnieżynka', en: 'Snowflake', nl: 'Sneeuwvlok' }, tagline: { pl: 'Lubi zimowe zabawy', en: 'Loves winter games', nl: 'Houdt van winterpret' }, visual: { fur: '#F8FAFC', furShade: '#94A3B8', earInner: '#BAE6FD', blush: '#F472B6', bg: '#0C4A6E', pattern: 'siamese', eyes: 'sparkle', mouth: 'smile', accessory: 'sleep-cap', prop: 'sparkles' } },
  { id: 'cat-wild-16', name: { pl: 'Trawka', en: 'Sprout', nl: 'Sprietje' }, tagline: { pl: 'Ma zielone łapki', en: 'Has green little paws', nl: 'Heeft groene pootjes' }, visual: { fur: '#A3E635', furShade: '#4D7C0F', earInner: '#F9A8D4', blush: '#FB7185', bg: '#14532D', pattern: 'tabby', eyes: 'cool', mouth: 'cat', accessory: 'laurel', prop: 'sparkles', ears: 'folded' } },
  { id: 'cat-wild-17', name: { pl: 'Wstążka', en: 'Ribbon', nl: 'Lintje' }, tagline: { pl: 'Wszędzie nosi kokardę', en: 'Always wears a bow', nl: 'Draagt altijd een strik' }, visual: { fur: '#FBCFE8', furShade: '#BE185D', earInner: '#FDE68A', blush: '#FB7185', bg: '#581C87', pattern: 'heart', eyes: 'heart', mouth: 'smile', accessory: 'bow', prop: 'hearts', neck: 'scarf' } },
  { id: 'cat-wild-18', name: { pl: 'Frotka', en: 'Scrunchie', nl: 'Scrunchie' }, tagline: { pl: 'Skacze przez tęczę', en: 'Jumps over rainbows', nl: 'Springt over regenbogen' }, visual: { fur: '#67E8F9', furShade: '#0E7490', earInner: '#F472B6', blush: '#FB7185', bg: '#6B21A8', pattern: 'galaxy', eyes: 'star', mouth: 'open', accessory: 'unicorn', prop: 'rainbow', mane: true } },
];

export const CAT_CARD_BY_ID: Record<string, CatCardDef> = Object.fromEntries(
  CAT_CARDS.map((c) => [c.id, c])
);

export function areAllCatsMaxed(
  tiers: Record<string, CardTier>,
  finishes: ItemFinish[] = []
): boolean {
  return CAT_CARDS.every((c) => (tiers[c.id] ?? 0) >= 4) && CAT_CARD_FINISHES.every((finish) => finishes.includes(finish));
}

export function rollCatBooster(
  tiers: Record<string, CardTier>,
  unlockedFinishes: ItemFinish[] = []
): CatBoosterRollResult | null {
  const unownedCards = CAT_CARDS.filter((c) => !tiers[c.id]);
  const candidates = unownedCards.length > 0
    ? unownedCards
    : CAT_CARDS.filter((c) => (tiers[c.id] ?? 0) < 4 || CAT_CARD_FINISHES.some((finish) => !unlockedFinishes.includes(finish)));
  if (candidates.length === 0) return null;

  const card = candidates[Math.floor(Math.random() * candidates.length)];
  const prev = (tiers[card.id] ?? 0) as 0 | CardTier;
  const missingFinishes = CAT_CARD_FINISHES.filter((finish) => !unlockedFinishes.includes(finish));
  const finish = missingFinishes.length > 0
    ? missingFinishes[Math.floor(Math.random() * missingFinishes.length)]
    : 'none';

  if (prev === 0) {
    const lucky = Math.random() < 0.08;
    const newTier: CardTier = lucky ? (Math.random() < 0.35 ? 3 : 2) : 1;
    return {
      card,
      previousTier: 0,
      newTier,
      finish,
      isNewFinish: finish !== 'none',
      isNew: true,
      isUpgrade: false,
      isLuckyBonus: lucky,
    };
  }

  const nextTier = Math.min(4, prev + 1) as CardTier;
  return {
    card,
    previousTier: prev,
    newTier: prev < 4 ? nextTier : prev,
    finish,
    isNewFinish: finish !== 'none',
    isNew: false,
    isUpgrade: true,
    isLuckyBonus: false,
  };
}
