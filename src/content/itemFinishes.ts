import { ItemFinish, Locale } from '../core/types';

export interface ItemFinishMeta {
  id: ItemFinish;
  emoji: string;
  label: Record<Locale, string>;
  badgeBg: string;
  glowCss: string;
  effectColors?: [string, string, string];
}

export const ITEM_FINISHES: ItemFinishMeta[] = [
  {
    id: 'none',
    emoji: '▫️',
    label: { pl: 'Brak', en: 'None', nl: 'Geen' },
    badgeBg: 'bg-plum-800 text-purple-200 border-white/15',
    glowCss: '',
  },
  {
    id: 'foil',
    effectColors: ['#E2E8F0', '#F9A8D4', '#67E8F9'],
    emoji: '🪩',
    label: { pl: 'Foil', en: 'Foil', nl: 'Folie' },
    badgeBg: 'bg-gradient-to-r from-slate-200 via-pink-200 to-cyan-200 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_8px_rgba(244,114,182,0.55)]',
  },
  {
    id: 'glitter',
    effectColors: ['#F472B6', '#FDE047', '#C084FC'],
    emoji: '✨',
    label: { pl: 'Brokat', en: 'Glitter', nl: 'Glitter' },
    badgeBg: 'bg-gradient-to-r from-pink-500 to-amber-300 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_10px_rgba(250,204,21,0.65)]',
  },
  {
    id: 'gold',
    effectColors: ['#FEF08A', '#FACC15', '#CA8A04'],
    emoji: '👑',
    label: { pl: 'Złoto', en: 'Gold', nl: 'Goud' },
    badgeBg: 'bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-plum-950 border-yellow-100',
    glowCss: 'drop-shadow-[0_0_10px_rgba(250,204,21,0.8)]',
  },
  {
    id: 'neon',
    effectColors: ['#E879F9', '#22D3EE', '#A3E635'],
    emoji: '⚡',
    label: { pl: 'Neon', en: 'Neon', nl: 'Neon' },
    badgeBg: 'bg-gradient-to-r from-fuchsia-500 to-cyan-400 text-white border-cyan-200',
    glowCss: 'drop-shadow-[0_0_12px_rgba(34,211,238,0.85)]',
  },
  {
    id: 'rainbow',
    effectColors: ['#FB7185', '#FDE047', '#38BDF8'],
    emoji: '🌈',
    label: { pl: 'Tęcza', en: 'Rainbow', nl: 'Regenboog' },
    badgeBg: 'bg-gradient-to-r from-rose-400 via-amber-300 via-emerald-300 to-sky-400 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_10px_rgba(168,85,247,0.7)]',
  },
  {
    id: 'crystal',
    effectColors: ['#E0F2FE', '#67E8F9', '#818CF8'],
    emoji: '💎',
    label: { pl: 'Kryształ', en: 'Crystal', nl: 'Kristal' },
    badgeBg: 'bg-gradient-to-r from-sky-200 via-cyan-300 to-indigo-300 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_10px_rgba(125,211,252,0.8)]',
  },
  {
    id: 'pearl',
    effectColors: ['#FFF1F2', '#E9D5FF', '#BAE6FD'],
    emoji: '🦪',
    label: { pl: 'Perłowy', en: 'Pearl', nl: 'Parel' },
    badgeBg: 'bg-gradient-to-r from-rose-100 via-purple-100 to-sky-100 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_8px_rgba(251,207,232,0.75)]',
  },
  {
    id: 'galaxy',
    effectColors: ['#312E81', '#C084FC', '#EC4899'],
    emoji: '🌌',
    label: { pl: 'Galaktyka', en: 'Galaxy', nl: 'Melkweg' },
    badgeBg: 'bg-gradient-to-r from-indigo-900 via-purple-700 to-fuchsia-600 text-white border-purple-300',
    glowCss: 'drop-shadow-[0_0_10px_rgba(139,92,246,0.8)]',
  },
  {
    id: 'bubbles',
    effectColors: ['#7DD3FC', '#FBCFE8', '#5EEAD4'],
    emoji: '🫧',
    label: { pl: 'Bańki', en: 'Bubbles', nl: 'Bellen' },
    badgeBg: 'bg-gradient-to-r from-sky-300 via-pink-200 to-teal-200 text-plum-950 border-white',
    glowCss: 'drop-shadow-[0_0_8px_rgba(56,189,248,0.65)]',
  },
  {
    id: 'candy',
    effectColors: ['#F9A8D4', '#FFFFFF', '#FB7185'],
    emoji: '🍬',
    label: { pl: 'Cukierek', en: 'Candy', nl: 'Snoep' },
    badgeBg: 'bg-gradient-to-r from-pink-400 via-white to-rose-400 text-plum-950 border-pink-200',
    glowCss: 'drop-shadow-[0_0_8px_rgba(251,113,133,0.7)]',
  },
  {
    id: 'hearts',
    effectColors: ['#FB7185', '#E879F9', '#F43F5E'],
    emoji: '💖',
    label: { pl: 'Serduszka', en: 'Hearts', nl: 'Hartjes' },
    badgeBg: 'bg-gradient-to-r from-pink-500 via-rose-400 to-fuchsia-400 text-white border-pink-100',
    glowCss: 'drop-shadow-[0_0_9px_rgba(244,63,94,0.7)]',
  },
  {
    id: 'sunset',
    effectColors: ['#FBBF24', '#FB923C', '#F43F5E'],
    emoji: '🌅',
    label: { pl: 'Zachód', en: 'Sunset', nl: 'Zonsondergang' },
    badgeBg: 'bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 text-white border-amber-200',
    glowCss: 'drop-shadow-[0_0_10px_rgba(251,146,60,0.8)]',
  },
];

export const ITEM_FINISH_BY_ID: Record<ItemFinish, ItemFinishMeta> = Object.fromEntries(
  ITEM_FINISHES.map((f) => [f.id, f])
) as Record<ItemFinish, ItemFinishMeta>;
