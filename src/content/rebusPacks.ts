import { Locale, RebusItem } from '../core/types';

export const REBUS_PACKS: Record<Locale, RebusItem[]> = {
  pl: [
    {
      id: 'rebus-pl-kotek',
      answer: 'KOTEK',
      spokenAnswer: 'kotek',
      resultIllustrationId: 'cat',
      tokens: [
        { type: 'icon', illustrationId: 'cat', spokenWord: 'kot' },
        { type: 'text', value: 'EK' },
      ],
    },
    {
      id: 'rebus-pl-domek',
      answer: 'DOMEK',
      spokenAnswer: 'domek',
      resultIllustrationId: 'house',
      tokens: [
        { type: 'icon', illustrationId: 'house', spokenWord: 'dom' },
        { type: 'text', value: 'EK' },
      ],
    },
    {
      id: 'rebus-pl-serce',
      answer: 'SERCE',
      spokenAnswer: 'serce',
      resultIllustrationId: 'heart',
      tokens: [
        { type: 'icon', illustrationId: 'cheese', spokenWord: 'ser' },
        { type: 'text', value: 'CE' },
      ],
    },
    {
      id: 'rebus-pl-list',
      answer: 'LIST',
      spokenAnswer: 'list',
      tokens: [
        { type: 'icon', illustrationId: 'fox', spokenWord: 'lis' },
        { type: 'text', value: 'T' },
      ],
    },
    {
      id: 'rebus-pl-autobus',
      answer: 'AUTOBUS',
      spokenAnswer: 'autobus',
      resultIllustrationId: 'bus',
      tokens: [
        { type: 'icon', illustrationId: 'car', spokenWord: 'auto' },
        { type: 'icon', illustrationId: 'bus', spokenWord: 'bus' },
      ],
    },
    {
      id: 'rebus-pl-kotlet',
      answer: 'KOTLET',
      spokenAnswer: 'kotlet',
      tokens: [
        { type: 'icon', illustrationId: 'cat', spokenWord: 'kot' },
        { type: 'text', value: 'LET' },
      ],
    },
    {
      id: 'rebus-pl-lasek',
      answer: 'LASEK',
      spokenAnswer: 'lasek',
      resultIllustrationId: 'forest',
      tokens: [
        { type: 'icon', illustrationId: 'forest', spokenWord: 'las' },
        { type: 'text', value: 'EK' },
      ],
    },
    {
      id: 'rebus-pl-rybak',
      answer: 'RYBAK',
      spokenAnswer: 'rybak',
      tokens: [
        { type: 'icon', illustrationId: 'fish', spokenWord: 'ryba' },
        { type: 'minus', letter: 'A' },
        { type: 'text', value: 'AK' },
      ],
    },
  ],
  en: [
    {
      id: 'rebus-en-sunflower',
      answer: 'SUNFLOWER',
      spokenAnswer: 'sunflower',
      resultIllustrationId: 'flower',
      tokens: [
        { type: 'icon', illustrationId: 'sun', spokenWord: 'sun' },
        { type: 'icon', illustrationId: 'flower', spokenWord: 'flower' },
      ],
    },
    {
      id: 'rebus-en-rainbow',
      answer: 'RAINBOW',
      spokenAnswer: 'rainbow',
      resultIllustrationId: 'rainbow',
      tokens: [
        { type: 'icon', illustrationId: 'rain', spokenWord: 'rain' },
        { type: 'icon', illustrationId: 'ribbon', spokenWord: 'bow' },
      ],
    },
    {
      id: 'rebus-en-cupcake',
      answer: 'CUPCAKE',
      spokenAnswer: 'cupcake',
      resultIllustrationId: 'cake',
      tokens: [
        { type: 'icon', illustrationId: 'cup', spokenWord: 'cup' },
        { type: 'icon', illustrationId: 'cake', spokenWord: 'cake' },
      ],
    },
    {
      id: 'rebus-en-snowball',
      answer: 'SNOWBALL',
      spokenAnswer: 'snowball',
      tokens: [
        { type: 'icon', illustrationId: 'snow', spokenWord: 'snow' },
        { type: 'icon', illustrationId: 'ball', spokenWord: 'ball' },
      ],
    },
    {
      id: 'rebus-en-starfish',
      answer: 'STARFISH',
      spokenAnswer: 'starfish',
      tokens: [
        { type: 'icon', illustrationId: 'star', spokenWord: 'star' },
        { type: 'icon', illustrationId: 'fish', spokenWord: 'fish' },
      ],
    },
    {
      id: 'rebus-en-catfish',
      answer: 'CATFISH',
      spokenAnswer: 'catfish',
      tokens: [
        { type: 'icon', illustrationId: 'cat', spokenWord: 'cat' },
        { type: 'icon', illustrationId: 'fish', spokenWord: 'fish' },
      ],
    },
    {
      id: 'rebus-en-treehouse',
      answer: 'TREEHOUSE',
      spokenAnswer: 'treehouse',
      tokens: [
        { type: 'icon', illustrationId: 'tree', spokenWord: 'tree' },
        { type: 'icon', illustrationId: 'house', spokenWord: 'house' },
      ],
    },
    {
      id: 'rebus-en-houseboat',
      answer: 'HOUSEBOAT',
      spokenAnswer: 'houseboat',
      tokens: [
        { type: 'icon', illustrationId: 'house', spokenWord: 'house' },
        { type: 'icon', illustrationId: 'boat', spokenWord: 'boat' },
      ],
    },
  ],
  nl: [
    {
      id: 'rebus-nl-appelsap',
      answer: 'APPELSAP',
      spokenAnswer: 'appelsap',
      resultIllustrationId: 'juice',
      tokens: [
        { type: 'icon', illustrationId: 'apple', spokenWord: 'appel' },
        { type: 'icon', illustrationId: 'juice', spokenWord: 'sap' },
      ],
    },
    {
      id: 'rebus-nl-huiskat',
      answer: 'HUISKAT',
      spokenAnswer: 'huiskat',
      resultIllustrationId: 'cat',
      tokens: [
        { type: 'icon', illustrationId: 'house', spokenWord: 'huis' },
        { type: 'icon', illustrationId: 'cat', spokenWord: 'kat' },
      ],
    },
    {
      id: 'rebus-nl-sneeuwbal',
      answer: 'SNEEUWBAL',
      spokenAnswer: 'sneeuwbal',
      tokens: [
        { type: 'icon', illustrationId: 'snow', spokenWord: 'sneeuw' },
        { type: 'icon', illustrationId: 'ball', spokenWord: 'bal' },
      ],
    },
    {
      id: 'rebus-nl-katje',
      answer: 'KATJE',
      spokenAnswer: 'katje',
      resultIllustrationId: 'cat',
      tokens: [
        { type: 'icon', illustrationId: 'cat', spokenWord: 'kat' },
        { type: 'text', value: 'JE' },
      ],
    },
    {
      id: 'rebus-nl-taartje',
      answer: 'TAARTJE',
      spokenAnswer: 'taartje',
      resultIllustrationId: 'cake',
      tokens: [
        { type: 'icon', illustrationId: 'cake', spokenWord: 'taart' },
        { type: 'text', value: 'JE' },
      ],
    },
    {
      id: 'rebus-nl-boekje',
      answer: 'BOEKJE',
      spokenAnswer: 'boekje',
      resultIllustrationId: 'book',
      tokens: [
        { type: 'icon', illustrationId: 'book', spokenWord: 'boek' },
        { type: 'text', value: 'JE' },
      ],
    },
    {
      id: 'rebus-nl-regenboog',
      answer: 'REGENBOOG',
      spokenAnswer: 'regenboog',
      resultIllustrationId: 'rainbow',
      tokens: [
        { type: 'icon', illustrationId: 'rain', spokenWord: 'regen' },
        { type: 'text', value: 'BOOG' },
      ],
    },
    {
      id: 'rebus-nl-zonnebloem',
      answer: 'ZONNEBLOEM',
      spokenAnswer: 'zonnebloem',
      resultIllustrationId: 'flower',
      tokens: [
        { type: 'icon', illustrationId: 'sun', spokenWord: 'zon' },
        { type: 'text', value: 'NE' },
        { type: 'icon', illustrationId: 'flower', spokenWord: 'bloem' },
      ],
    },
  ],
};

export function pickRebusRound(locale: Locale, count = 5): RebusItem[] {
  const list = [...REBUS_PACKS[locale]];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, Math.min(count, list.length));
}
