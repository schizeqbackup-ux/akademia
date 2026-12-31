import { CollectibleCard, WordPack } from '../core/types';

export const WORD_PACKS: WordPack[] = [
  {
    id: 'pack-animals-1',
    engine: 'word-scramble',
    iconId: 'cat',
    accent: 'pink',
    title: {
      pl: 'Słodkie Zwierzaki',
      en: 'Cute Animals',
      nl: 'Lieve Dieren',
    },
    subtitle: {
      pl: 'Ułóż nazwy zwierzaków!',
      en: 'Spell the animal names!',
      nl: 'Spel de dierennamen!',
    },
    entries: [
      { id: 'cat', illustrationId: 'cat', words: { pl: 'KOT', en: 'CAT', nl: 'KAT' } },
      { id: 'dog', illustrationId: 'dog', words: { pl: 'PIES', en: 'DOG', nl: 'HOND' } },
      { id: 'frog', illustrationId: 'frog', words: { pl: 'ŻABA', en: 'FROG', nl: 'KIKKER' } },
      { id: 'rabbit', illustrationId: 'rabbit', words: { pl: 'KRÓLIK', en: 'RABBIT', nl: 'KONIJN' } },
      { id: 'bear', illustrationId: 'bear', words: { pl: 'MIŚ', en: 'BEAR', nl: 'BEER' } },
    ],
  },
  {
    id: 'pack-royal-1',
    engine: 'word-scramble',
    iconId: 'crown',
    accent: 'purple',
    title: {
      pl: 'Królewski Zamek',
      en: 'Royal Castle',
      nl: 'Koninklijk Kasteel',
    },
    subtitle: {
      pl: 'Magiczne słowa księżniczki!',
      en: 'Magical princess words!',
      nl: 'Magische prinsessenwoorden!',
    },
    entries: [
      { id: 'crown', illustrationId: 'crown', words: { pl: 'KORONA', en: 'CROWN', nl: 'KROON' } },
      { id: 'castle', illustrationId: 'castle', words: { pl: 'ZAMEK', en: 'CASTLE', nl: 'KASTEEL' } },
      { id: 'star', illustrationId: 'star', words: { pl: 'GWIAZDA', en: 'STAR', nl: 'STER' } },
      { id: 'flower', illustrationId: 'flower', words: { pl: 'KWIAT', en: 'FLOWER', nl: 'BLOEM' } },
      { id: 'heart', illustrationId: 'heart', words: { pl: 'SERCE', en: 'HEART', nl: 'HART' } },
    ],
  },
];

export const CARDS_CATALOG: CollectibleCard[] = [
  {
    id: 'card-kitty-princess',
    illustrationId: 'card-kitty-princess',
    rarity: 'magic',
    name: { pl: 'Księżniczka Mruczka', en: 'Princess Purr', nl: 'Prinses Snor' },
    tagline: { pl: 'Królowa różowych poduszek', en: 'Queen of pink pillows', nl: 'Koningin van roze kussens' },
  },
  {
    id: 'card-sylvanian-bunny',
    illustrationId: 'card-sylvanian-bunny',
    rarity: 'rare',
    name: { pl: 'Króliczek Kokardka', en: 'Bow Bunny', nl: 'Strikje Konijn' },
    tagline: { pl: 'Uwielbia leśne przyjęcia', en: 'Loves woodland tea parties', nl: 'Houdt van bosfeestjes' },
  },
  {
    id: 'card-purple-castle',
    illustrationId: 'card-purple-castle',
    rarity: 'magic',
    name: { pl: 'Fioletowy Pałac', en: 'Violet Palace', nl: 'Paars Paleis' },
    tagline: { pl: 'Pełen tajnych pokoi', en: 'Full of secret rooms', nl: 'Vol geheime kamers' },
  },
  {
    id: 'card-magic-tiara',
    illustrationId: 'card-magic-tiara',
    rarity: 'rare',
    name: { pl: 'Złota Korona', en: 'Golden Crown', nl: 'Gouden Kroon' },
    tagline: { pl: 'Błyszczy w ciemności', en: 'Glows in the dark', nl: 'Schittert in het donker' },
  },
  {
    id: 'card-frog-prince',
    illustrationId: 'card-frog-prince',
    rarity: 'common',
    name: { pl: 'Żabi Książę', en: 'Frog Prince', nl: 'Kikkerprins' },
    tagline: { pl: 'Skacze wyżej niż zamek', en: 'Jumps over the castle', nl: 'Springt over het kasteel' },
  },
  {
    id: 'card-puppy-knight',
    illustrationId: 'card-puppy-knight',
    rarity: 'common',
    name: { pl: 'Piesek Rycerz', en: 'Knight Puppy', nl: 'Ridder Hondje' },
    tagline: { pl: 'Pilnuje smakołyków', en: 'Guards the royal treats', nl: 'Bewaakt de koekjes' },
  },
  {
    id: 'card-teddy-royal',
    illustrationId: 'card-teddy-royal',
    rarity: 'common',
    name: { pl: 'Miś Przytulak', en: 'Cuddle Bear', nl: 'Knuffelbeer' },
    tagline: { pl: 'Najlepszy przyjaciel', en: 'Best cuddly friend', nl: 'Beste knuffelvriend' },
  },
  {
    id: 'card-star-fairy',
    illustrationId: 'card-star-fairy',
    rarity: 'magic',
    name: { pl: 'Gwiazdka Wróżka', en: 'Star Fairy', nl: 'Sterrenfee' },
    tagline: { pl: 'Spełnia życzenia', en: 'Grants magical wishes', nl: 'Laat wensen uitkomen' },
  },
];
