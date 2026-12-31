import { DictionaryWord, Locale, WordCategoryId, WordCategoryMeta, WordDifficulty } from '../core/types';

export const WORD_CATEGORIES: WordCategoryMeta[] = [
  {
    id: 'animals',
    iconId: 'cat',
    accent: 'pink',
    title: { pl: 'Zwierzęta', en: 'Animals', nl: 'Dieren' },
    subtitle: { pl: 'Kotek, piesek i przyjaciele', en: 'Kitty, puppy & friends', nl: 'Kat, hond en vriendjes' },
  },
  {
    id: 'magic',
    iconId: 'crown',
    accent: 'purple',
    title: { pl: 'Księżniczki i Magia', en: 'Princess & Magic', nl: 'Prinses & Magie' },
    subtitle: { pl: 'Korona, zamek i gwiazdy', en: 'Crown, castle & stars', nl: 'Kroon, kasteel & sterren' },
  },
  {
    id: 'produce',
    iconId: 'banana',
    accent: 'pink',
    title: { pl: 'Owoce i Warzywa', en: 'Fruits & Veggies', nl: 'Fruit & Groente' },
    subtitle: { pl: 'Zdrowe i kolorowe pyszności', en: 'Sweet fruits & veggies', nl: 'Lekker fruit en groente' },
  },
  {
    id: 'food',
    iconId: 'cake',
    accent: 'purple',
    title: { pl: 'Jedzenie i Słodkości', en: 'Food & Treats', nl: 'Eten & Lekkers' },
    subtitle: { pl: 'Tort, lody i przysmaki', en: 'Cake, ice cream & snacks', nl: 'Taart, ijs en lekkers' },
  },
  {
    id: 'colors',
    iconId: 'pink',
    accent: 'pink',
    title: { pl: 'Kolory', en: 'Colors', nl: 'Kleuren' },
    subtitle: { pl: 'Tęczowe barwy świata', en: 'All the rainbow colors', nl: 'Alle kleuren van de regenboog' },
  },
  {
    id: 'home',
    iconId: 'house',
    accent: 'purple',
    title: { pl: 'Dom i Pokój', en: 'Home & Room', nl: 'Huis & Kamer' },
    subtitle: { pl: 'Rzeczy w naszym domku', en: 'Things around the house', nl: 'Spulletjes in huis' },
  },
  {
    id: 'clothes',
    iconId: 'dress',
    accent: 'pink',
    title: { pl: 'Ubrania i Dodatki', en: 'Clothes & Style', nl: 'Kleren & Stijl' },
    subtitle: { pl: 'Sukienka, buty i kokarda', en: 'Dress, shoes & ribbons', nl: 'Jurk, schoenen en strik' },
  },
  {
    id: 'nature',
    iconId: 'sun',
    accent: 'purple',
    title: { pl: 'Natura i Pogoda', en: 'Nature & Weather', nl: 'Natuur & Weer' },
    subtitle: { pl: 'Słońce, tęcza i kwiaty', en: 'Sun, rainbow & flowers', nl: 'Zon, regenboog & bloemen' },
  },
  {
    id: 'toys',
    iconId: 'ball',
    accent: 'pink',
    title: { pl: 'Pojazdy i Zabawki', en: 'Vehicles & Toys', nl: 'Voertuigen & Speelgoed' },
    subtitle: { pl: 'Autko, rower i piłka', en: 'Car, bike & ball', nl: 'Auto, fiets en bal' },
  },
];

export const DICTIONARY_WORDS: DictionaryWord[] = [
  // 1. ZWIERZĘTA (16)
  { id: 'cat', category: 'animals', illustrationId: 'cat', fluentIcon: 'cat-face', emoji: '🐱', words: { pl: 'KOT', en: 'CAT', nl: 'KAT' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'dog', category: 'animals', illustrationId: 'dog', fluentIcon: 'dog-face', emoji: '🐶', words: { pl: 'PIES', en: 'DOG', nl: 'HOND' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'bear', category: 'animals', illustrationId: 'bear', fluentIcon: 'bear', emoji: '🐻', words: { pl: 'MIŚ', en: 'BEAR', nl: 'BEER' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'fish', category: 'animals', illustrationId: 'fish', fluentIcon: 'fish', emoji: '🐟', words: { pl: 'RYBA', en: 'FISH', nl: 'VIS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'frog', category: 'animals', illustrationId: 'frog', fluentIcon: 'frog', emoji: '🐸', words: { pl: 'ŻABA', en: 'FROG', nl: 'KIKKER' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'rabbit', category: 'animals', illustrationId: 'rabbit', fluentIcon: 'rabbit-face', emoji: '🐰', words: { pl: 'KRÓLIK', en: 'RABBIT', nl: 'KONIJN' }, levels: { pl: 2, en: 2, nl: 2 } },
  { id: 'fox', category: 'animals', illustrationId: 'fox', fluentIcon: 'fox', emoji: '🦊', words: { pl: 'LIS', en: 'FOX', nl: 'VOS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'lion', category: 'animals', illustrationId: 'lion', fluentIcon: 'lion', emoji: '🦁', words: { pl: 'LEW', en: 'LION', nl: 'LEEUW' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'owl', category: 'animals', illustrationId: 'owl', fluentIcon: 'owl', emoji: '🦉', words: { pl: 'SOWA', en: 'OWL', nl: 'UIL' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'mouse', category: 'animals', illustrationId: 'mouse', fluentIcon: 'mouse-face', emoji: '🐭', words: { pl: 'MYSZ', en: 'MOUSE', nl: 'MUIS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'horse', category: 'animals', illustrationId: 'horse', fluentIcon: 'horse-face', emoji: '🐴', words: { pl: 'KOŃ', en: 'HORSE', nl: 'PAARD' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'hen', category: 'animals', illustrationId: 'hen', fluentIcon: 'chicken', emoji: '🐔', words: { pl: 'KURA', en: 'HEN', nl: 'KIP' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'cow', category: 'animals', illustrationId: 'cow', fluentIcon: 'cow-face', emoji: '🐮', words: { pl: 'KROWA', en: 'COW', nl: 'KOE' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'pig', category: 'animals', illustrationId: 'pig', fluentIcon: 'pig-face', emoji: '🐷', words: { pl: 'ŚWINIA', en: 'PIG', nl: 'VARKEN' }, levels: { pl: 2, en: 1, nl: 2 } },
  { id: 'duck', category: 'animals', illustrationId: 'duck', fluentIcon: 'duck', emoji: '🦆', words: { pl: 'KACZKA', en: 'DUCK', nl: 'EEND' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'panda', category: 'animals', illustrationId: 'panda', fluentIcon: 'panda', emoji: '🐼', words: { pl: 'PANDA', en: 'PANDA', nl: 'PANDA' }, levels: { pl: 1, en: 1, nl: 1 } },

  // 2. KSIĘŻNICZKI I MAGIA (10)
  { id: 'crown', category: 'magic', illustrationId: 'crown', fluentIcon: 'crown', emoji: '👑', words: { pl: 'KORONA', en: 'CROWN', nl: 'KROON' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'castle', category: 'magic', illustrationId: 'castle', fluentIcon: 'castle', emoji: '🏰', words: { pl: 'ZAMEK', en: 'CASTLE', nl: 'KASTEEL' }, levels: { pl: 1, en: 2, nl: 2 } },
  { id: 'star', category: 'magic', illustrationId: 'star', fluentIcon: 'star', emoji: '⭐', words: { pl: 'GWIAZDA', en: 'STAR', nl: 'STER' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'heart', category: 'magic', illustrationId: 'heart', fluentIcon: 'red-heart', emoji: '❤️', words: { pl: 'SERCE', en: 'HEART', nl: 'HART' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'fairy', category: 'magic', illustrationId: 'fairy', fluentIcon: 'fairy', emoji: '🧚', words: { pl: 'WRÓŻKA', en: 'FAIRY', nl: 'FEE' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'dragon', category: 'magic', illustrationId: 'dragon', fluentIcon: 'dragon-face', emoji: '🐉', words: { pl: 'SMOK', en: 'DRAGON', nl: 'DRAAK' }, levels: { pl: 1, en: 2, nl: 1 } },
  { id: 'moon', category: 'magic', illustrationId: 'moon', fluentIcon: 'crescent-moon', emoji: '🌙', words: { pl: 'KSIĘŻYC', en: 'MOON', nl: 'MAAN' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'gem', category: 'magic', illustrationId: 'gem', fluentIcon: 'gem-stone', emoji: '💎', words: { pl: 'KLEJNOT', en: 'GEM', nl: 'JUWEEL' }, levels: { pl: 2, en: 1, nl: 2 } },
  { id: 'wand', category: 'magic', illustrationId: 'wand', fluentIcon: 'magic-wand', emoji: '🪄', words: { pl: 'RÓŻDŻKA', en: 'WAND', nl: 'STAF' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'balloon', category: 'magic', illustrationId: 'balloon', fluentIcon: 'balloon', emoji: '🎈', words: { pl: 'BALON', en: 'BALLOON', nl: 'BALLON' }, levels: { pl: 1, en: 2, nl: 2 } },

  // 3. OWOCE I WARZYWA (14)
  { id: 'banana', category: 'produce', illustrationId: 'banana', fluentIcon: 'banana', emoji: '🍌', words: { pl: 'BANAN', en: 'BANANA', nl: 'BANAAN' }, levels: { pl: 1, en: 2, nl: 2 } },
  { id: 'kiwi', category: 'produce', illustrationId: 'kiwi', fluentIcon: 'kiwi-fruit', emoji: '🥝', words: { pl: 'KIWI', en: 'KIWI', nl: 'KIWI' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'apple', category: 'produce', illustrationId: 'apple', fluentIcon: 'red-apple', emoji: '🍎', words: { pl: 'JABŁKO', en: 'APPLE', nl: 'APPEL' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'pear', category: 'produce', illustrationId: 'pear', fluentIcon: 'pear', emoji: '🍐', words: { pl: 'GRUSZKA', en: 'PEAR', nl: 'PEER' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'melon', category: 'produce', illustrationId: 'melon', fluentIcon: 'watermelon', emoji: '🍉', words: { pl: 'ARBUZ', en: 'MELON', nl: 'MELOEN' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'lemon', category: 'produce', illustrationId: 'lemon', fluentIcon: 'lemon', emoji: '🍋', words: { pl: 'CYTRYNA', en: 'LEMON', nl: 'CITROEN' }, levels: { pl: 2, en: 1, nl: 2 } },
  { id: 'cherry', category: 'produce', illustrationId: 'cherry', fluentIcon: 'cherries', emoji: '🍒', words: { pl: 'WIŚNIA', en: 'CHERRY', nl: 'KERS' }, levels: { pl: 2, en: 2, nl: 1 } },
  { id: 'pumpkin', category: 'produce', illustrationId: 'pumpkin', fluentIcon: 'jack-o-lantern', emoji: '🎃', words: { pl: 'DYNIA', en: 'PUMPKIN', nl: 'POMPOEN' }, levels: { pl: 1, en: 2, nl: 2 } },
  { id: 'carrot', category: 'produce', illustrationId: 'carrot', fluentIcon: 'carrot', emoji: '🥕', words: { pl: 'MARCHEW', en: 'CARROT', nl: 'WORTEL' }, levels: { pl: 2, en: 2, nl: 2 } },
  { id: 'onion', category: 'produce', illustrationId: 'onion', fluentIcon: 'onion', emoji: '🧅', words: { pl: 'CEBULA', en: 'ONION', nl: 'UI' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'pea', category: 'produce', illustrationId: 'pea', fluentIcon: 'pea-pod', emoji: '🫛', words: { pl: 'GROSZEK', en: 'PEA', nl: 'ERWT' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'tomato', category: 'produce', illustrationId: 'tomato', fluentIcon: 'tomato', emoji: '🍅', words: { pl: 'POMIDOR', en: 'TOMATO', nl: 'TOMAAT' }, levels: { pl: 2, en: 2, nl: 2 } },
  { id: 'potato', category: 'produce', illustrationId: 'potato', fluentIcon: 'potato', emoji: '🥔', words: { pl: 'ZIEMNIAK', en: 'POTATO', nl: 'AARDAPPEL' }, levels: { pl: 2, en: 2, nl: 2 } },
  { id: 'corn', category: 'produce', illustrationId: 'corn', fluentIcon: 'ear-of-corn', emoji: '🌽', words: { pl: 'KUKURYDZA', en: 'CORN', nl: 'MAIS' }, levels: { pl: 2, en: 1, nl: 1 } },

  // 4. JEDZENIE I SŁODKOŚCI (12)
  { id: 'cake', category: 'food', illustrationId: 'cake', fluentIcon: 'birthday-cake', emoji: '🎂', words: { pl: 'TORT', en: 'CAKE', nl: 'TAART' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'icecream', category: 'food', illustrationId: 'icecream', fluentIcon: 'soft-ice-cream', emoji: '🍦', words: { pl: 'LODY', en: 'ICE', nl: 'IJS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'cheese', category: 'food', illustrationId: 'cheese', fluentIcon: 'cheese-wedge', emoji: '🧀', words: { pl: 'SER', en: 'CHEESE', nl: 'KAAS' }, levels: { pl: 1, en: 2, nl: 1 } },
  { id: 'milk', category: 'food', illustrationId: 'milk', fluentIcon: 'glass-of-milk', emoji: '🥛', words: { pl: 'MLEKO', en: 'MILK', nl: 'MELK' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'egg', category: 'food', illustrationId: 'egg', fluentIcon: 'egg', emoji: '🥚', words: { pl: 'JAJKO', en: 'EGG', nl: 'EI' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'soup', category: 'food', illustrationId: 'soup', fluentIcon: 'pot-of-food', emoji: '🍲', words: { pl: 'ZUPA', en: 'SOUP', nl: 'SOEP' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'pizza', category: 'food', illustrationId: 'pizza', fluentIcon: 'pizza', emoji: '🍕', words: { pl: 'PIZZA', en: 'PIZZA', nl: 'PIZZA' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'juice', category: 'food', illustrationId: 'juice', fluentIcon: 'beverage-box', emoji: '🧃', words: { pl: 'SOK', en: 'JUICE', nl: 'SAP' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'honey', category: 'food', illustrationId: 'honey', fluentIcon: 'honey-pot', emoji: '🍯', words: { pl: 'MIÓD', en: 'HONEY', nl: 'HONING' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'bread', category: 'food', illustrationId: 'bread', fluentIcon: 'bread', emoji: '🍞', words: { pl: 'CHLEB', en: 'BREAD', nl: 'BROOD' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'cookie', category: 'food', illustrationId: 'cookie', fluentIcon: 'cookie', emoji: '🍪', words: { pl: 'CIASTKO', en: 'COOKIE', nl: 'KOEKJE' }, levels: { pl: 2, en: 2, nl: 2 } },
  { id: 'water', category: 'food', illustrationId: 'water', fluentIcon: 'droplet', emoji: '💧', words: { pl: 'WODA', en: 'WATER', nl: 'WATER' }, levels: { pl: 1, en: 1, nl: 1 } },

  // 5. KOLORY (10) — custom glossy color droplet icons
  { id: 'pink', category: 'colors', illustrationId: 'pink', fluentIcon: 'color-swatch', colorHex: '#FF5CA8', emoji: '🩷', words: { pl: 'RÓŻOWY', en: 'PINK', nl: 'ROZE' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'purple', category: 'colors', illustrationId: 'purple', fluentIcon: 'color-swatch', colorHex: '#9333EA', emoji: '💜', words: { pl: 'FIOLET', en: 'PURPLE', nl: 'PAARS' }, levels: { pl: 2, en: 2, nl: 1 } },
  { id: 'black', category: 'colors', illustrationId: 'black', fluentIcon: 'color-swatch', colorHex: '#1F2937', emoji: '🖤', words: { pl: 'CZARNY', en: 'BLACK', nl: 'ZWART' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'white', category: 'colors', illustrationId: 'white', fluentIcon: 'color-swatch', colorHex: '#F8FAFC', emoji: '🤍', words: { pl: 'BIAŁY', en: 'WHITE', nl: 'WIT' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'red', category: 'colors', illustrationId: 'red', fluentIcon: 'color-swatch', colorHex: '#EF4444', emoji: '❤️', words: { pl: 'CZERWONY', en: 'RED', nl: 'ROOD' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'yellow', category: 'colors', illustrationId: 'yellow', fluentIcon: 'color-swatch', colorHex: '#FACC15', emoji: '💛', words: { pl: 'ŻÓŁTY', en: 'YELLOW', nl: 'GEEL' }, levels: { pl: 2, en: 2, nl: 1 } },
  { id: 'green', category: 'colors', illustrationId: 'green', fluentIcon: 'color-swatch', colorHex: '#22C55E', emoji: '💚', words: { pl: 'ZIELONY', en: 'GREEN', nl: 'GROEN' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'blue', category: 'colors', illustrationId: 'blue', fluentIcon: 'color-swatch', colorHex: '#3B82F6', emoji: '💙', words: { pl: 'NIEBIESKI', en: 'BLUE', nl: 'BLAUW' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'gray', category: 'colors', illustrationId: 'gray', fluentIcon: 'color-swatch', colorHex: '#94A3B8', emoji: '🩶', words: { pl: 'SZARY', en: 'GRAY', nl: 'GRIJS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'gold', category: 'colors', illustrationId: 'gold', fluentIcon: 'color-swatch', colorHex: '#F59E0B', emoji: '🌟', words: { pl: 'ZŁOTY', en: 'GOLD', nl: 'GOUD' }, levels: { pl: 1, en: 1, nl: 1 } },

  // 6. DOM I POKÓJ (12)
  { id: 'house', category: 'home', illustrationId: 'house', fluentIcon: 'house', emoji: '🏠', words: { pl: 'DOM', en: 'HOUSE', nl: 'HUIS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'bed', category: 'home', illustrationId: 'bed', fluentIcon: 'bed', emoji: '🛏️', words: { pl: 'ŁÓŻKO', en: 'BED', nl: 'BED' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'chair', category: 'home', illustrationId: 'chair', fluentIcon: 'chair', emoji: '🪑', words: { pl: 'KRZESŁO', en: 'CHAIR', nl: 'STOEL' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'lamp', category: 'home', illustrationId: 'lamp', fluentIcon: 'light-bulb', emoji: '💡', words: { pl: 'LAMPA', en: 'LAMP', nl: 'LAMP' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'sofa', category: 'home', illustrationId: 'sofa', fluentIcon: 'couch-and-lamp', emoji: '🛋️', words: { pl: 'SOFA', en: 'SOFA', nl: 'BANK' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'window', category: 'home', illustrationId: 'window', fluentIcon: 'window', emoji: '🪟', words: { pl: 'OKNO', en: 'WINDOW', nl: 'RAAM' }, levels: { pl: 1, en: 2, nl: 1 } },
  { id: 'door', category: 'home', illustrationId: 'door', fluentIcon: 'door', emoji: '🚪', words: { pl: 'DRZWI', en: 'DOOR', nl: 'DEUR' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'cup', category: 'home', illustrationId: 'cup', fluentIcon: 'teacup-without-handle', emoji: '🍵', words: { pl: 'KUBEK', en: 'CUP', nl: 'KOPJE' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'key', category: 'home', illustrationId: 'key', fluentIcon: 'key', emoji: '🔑', words: { pl: 'KLUCZ', en: 'KEY', nl: 'SLEUTEL' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'book', category: 'home', illustrationId: 'book', fluentIcon: 'open-book', emoji: '📖', words: { pl: 'KSIĄŻKA', en: 'BOOK', nl: 'BOEK' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'clock', category: 'home', illustrationId: 'clock', fluentIcon: 'alarm-clock', emoji: '⏰', words: { pl: 'ZEGAR', en: 'CLOCK', nl: 'KLOK' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'soap', category: 'home', illustrationId: 'soap', fluentIcon: 'soap', emoji: '🧼', words: { pl: 'MYDŁO', en: 'SOAP', nl: 'ZEEP' }, levels: { pl: 1, en: 1, nl: 1 } },

  // 7. UBRANIA I DODATKI (8)
  { id: 'shoe', category: 'clothes', illustrationId: 'shoe', fluentIcon: 'running-shoe', emoji: '👟', words: { pl: 'BUTY', en: 'SHOE', nl: 'SCHOEN' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'hat', category: 'clothes', illustrationId: 'hat', fluentIcon: 'billed-cap', emoji: '🧢', words: { pl: 'CZAPKA', en: 'HAT', nl: 'PET' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'dress', category: 'clothes', illustrationId: 'dress', fluentIcon: 'dress', emoji: '👗', words: { pl: 'SUKIENKA', en: 'DRESS', nl: 'JURK' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'skirt', category: 'clothes', illustrationId: 'skirt', fluentIcon: 'custom-skirt', emoji: '👗', words: { pl: 'SPÓDNICA', en: 'SKIRT', nl: 'ROK' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'scarf', category: 'clothes', illustrationId: 'scarf', fluentIcon: 'scarf', emoji: '🧣', words: { pl: 'SZALIK', en: 'SCARF', nl: 'SJAAL' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'bag', category: 'clothes', illustrationId: 'bag', fluentIcon: 'handbag', emoji: '👜', words: { pl: 'TORBA', en: 'BAG', nl: 'TAS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'glasses', category: 'clothes', illustrationId: 'glasses', fluentIcon: 'glasses', emoji: '👓', words: { pl: 'OKULARY', en: 'GLASSES', nl: 'BRIL' }, levels: { pl: 2, en: 2, nl: 1 } },
  { id: 'ribbon', category: 'clothes', illustrationId: 'ribbon', fluentIcon: 'ribbon', emoji: '🎀', words: { pl: 'KOKARDA', en: 'BOW', nl: 'STRIK' }, levels: { pl: 2, en: 1, nl: 1 } },

  // 8. NATURA I POGODA (10)
  { id: 'sun', category: 'nature', illustrationId: 'sun', fluentIcon: 'sun', emoji: '☀️', words: { pl: 'SŁOŃCE', en: 'SUN', nl: 'ZON' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'cloud', category: 'nature', illustrationId: 'cloud', fluentIcon: 'cloud', emoji: '☁️', words: { pl: 'CHMURA', en: 'CLOUD', nl: 'WOLK' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'rain', category: 'nature', illustrationId: 'rain', fluentIcon: 'cloud-with-rain', emoji: '🌧️', words: { pl: 'DESZCZ', en: 'RAIN', nl: 'REGEN' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'snow', category: 'nature', illustrationId: 'snow', fluentIcon: 'snowflake', emoji: '❄️', words: { pl: 'ŚNIEG', en: 'SNOW', nl: 'SNEEUW' }, levels: { pl: 1, en: 1, nl: 2 } },
  { id: 'tree', category: 'nature', illustrationId: 'tree', fluentIcon: 'deciduous-tree', emoji: '🌳', words: { pl: 'DRZEWO', en: 'TREE', nl: 'BOOM' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'flower', category: 'nature', illustrationId: 'flower', fluentIcon: 'cherry-blossom', emoji: '🌸', words: { pl: 'KWIAT', en: 'FLOWER', nl: 'BLOEM' }, levels: { pl: 1, en: 2, nl: 1 } },
  { id: 'forest', category: 'nature', illustrationId: 'forest', fluentIcon: 'evergreen-tree', emoji: '🌲', words: { pl: 'LAS', en: 'FOREST', nl: 'BOS' }, levels: { pl: 1, en: 2, nl: 1 } },
  { id: 'sea', category: 'nature', illustrationId: 'sea', fluentIcon: 'water-wave', emoji: '🌊', words: { pl: 'MORZE', en: 'SEA', nl: 'ZEE' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'mountain', category: 'nature', illustrationId: 'mountain', fluentIcon: 'snow-capped-mountain', emoji: '🏔️', words: { pl: 'GÓRA', en: 'HILL', nl: 'BERG' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'rainbow', category: 'nature', illustrationId: 'rainbow', fluentIcon: 'rainbow', emoji: '🌈', words: { pl: 'TĘCZA', en: 'RAINBOW', nl: 'REGENBOOG' }, levels: { pl: 1, en: 2, nl: 2 } },

  // 9. POJAZDY I ZABAWKI (8)
  { id: 'car', category: 'toys', illustrationId: 'car', fluentIcon: 'automobile', emoji: '🚗', words: { pl: 'AUTO', en: 'CAR', nl: 'AUTO' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'bus', category: 'toys', illustrationId: 'bus', fluentIcon: 'bus', emoji: '🚌', words: { pl: 'BUS', en: 'BUS', nl: 'BUS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'train', category: 'toys', illustrationId: 'train', fluentIcon: 'locomotive', emoji: '🚂', words: { pl: 'POCIĄG', en: 'TRAIN', nl: 'TREIN' }, levels: { pl: 2, en: 1, nl: 1 } },
  { id: 'bike', category: 'toys', illustrationId: 'bike', fluentIcon: 'bicycle', emoji: '🚲', words: { pl: 'ROWER', en: 'BIKE', nl: 'FIETS' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'boat', category: 'toys', illustrationId: 'boat', fluentIcon: 'sailboat', emoji: '⛵', words: { pl: 'ŁÓDKA', en: 'BOAT', nl: 'BOOT' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'plane', category: 'toys', illustrationId: 'plane', fluentIcon: 'airplane', emoji: '✈️', words: { pl: 'SAMOLOT', en: 'PLANE', nl: 'VLIEGTUIG' }, levels: { pl: 2, en: 1, nl: 2 } },
  { id: 'ball', category: 'toys', illustrationId: 'ball', fluentIcon: 'soccer-ball', emoji: '⚽', words: { pl: 'PIŁKA', en: 'BALL', nl: 'BAL' }, levels: { pl: 1, en: 1, nl: 1 } },
  { id: 'doll', category: 'toys', illustrationId: 'doll', fluentIcon: 'teddy-bear', emoji: '🧸', words: { pl: 'LALKA', en: 'DOLL', nl: 'POP' }, levels: { pl: 1, en: 1, nl: 1 } },
];

export const DICTIONARY_BY_ID: Record<string, DictionaryWord> = Object.fromEntries(
  DICTIONARY_WORDS.map((w) => [w.id, w])
);

export function getWordsForPool(
  locale: Locale,
  maxLevel: WordDifficulty,
  category?: WordCategoryId | 'all'
): DictionaryWord[] {
  return DICTIONARY_WORDS.filter((w) => {
    if (category && category !== 'all' && w.category !== category) return false;
    return w.levels[locale] <= maxLevel;
  });
}
