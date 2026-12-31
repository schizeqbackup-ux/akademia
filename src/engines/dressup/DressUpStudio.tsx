import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft, Check, Dices, Gift, Lock, RotateCcw, Sparkles, UserCheck,
  Cat, Eye, Crown, Shirt, WandSparkles, Image as ImageIcon,
} from 'lucide-react';
import { DressItemDef, EquippedOutfit, PlayerProfile } from '../../core/types';
import { CAT_CARDS } from '../../content/catAlbum';
import { DEFAULT_EQUIPPED_OUTFIT, DRESS_ITEMS, FASHION_SERIES_BY_ID, getItemsBySlots, isDressItemOwned } from '../../content/fashionCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from '../../shared/components/AnimatedKitty';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onChangeOutfit: (next: EquippedOutfit) => void;
  onSetCustomAvatar: () => void;
  onOpenFashionShop: () => void;
  onExit: () => void;
}

type StudioTab = 'cats' | 'face' | 'head' | 'clothes' | 'extras' | 'scenes';
const TABS: { id: StudioTab; icon: typeof Cat; pl: string; en: string; nl: string }[] = [
  { id: 'cats', icon: Cat, pl: 'Koty', en: 'Cats', nl: 'Katten' },
  { id: 'face', icon: Eye, pl: 'Twarz', en: 'Face', nl: 'Gezicht' },
  { id: 'head', icon: Crown, pl: 'Nakrycia', en: 'Headwear', nl: 'Hoofd' },
  { id: 'clothes', icon: Shirt, pl: 'Ubrania', en: 'Outfits', nl: 'Kleding' },
  { id: 'extras', icon: WandSparkles, pl: 'Dodatki', en: 'Extras', nl: 'Extra’s' },
  { id: 'scenes', icon: ImageIcon, pl: 'Sceny', en: 'Scenes', nl: 'Scènes' },
];

const WardrobeItemArt: React.FC<{ item: DressItemDef }> = ({ item }) => {
  const color = item.color ?? (item.series === 'royal' ? '#e882ae' : item.series === 'magic' ? '#a58ae1' : item.series === 'scenes' ? '#91a4d1' : '#db9aaf');
  const line = '#fff2f5';
  return <svg viewBox="0 0 64 64" className="w-12 h-12 sm:w-[54px] sm:h-[54px] drop-shadow-sm" aria-hidden="true">
    <defs><linearGradient id={`wardrobe-${item.id}`} x1="12" y1="7" x2="50" y2="59"><stop stopColor={color} /><stop offset="1" stopColor="#604772" /></linearGradient></defs>
    <circle cx="32" cy="32" r="29" fill="rgba(255,255,255,.035)" />
    {(item.slot === 'dress' || item.slot === 'top' || item.slot === 'bottom') && <g stroke={line} strokeWidth="1.7" strokeLinejoin="round">
      {item.slot === 'dress' ? <><path d="M23 15q9 5 18 0l4 14 8 21q-21 8-44 0l8-21z" fill={`url(#wardrobe-${item.id})`} /><path d="M23 16q9 7 18 0" fill="none" stroke="#fff5f5" strokeWidth="2.5" /><path d="M13 46q19 6 38 0" fill="none" stroke="#fff" opacity=".8" /></>
        : item.slot === 'top' ? <path d="M23 15q9 6 18 0l6 8 8 4-6 9-5-3v16H20V33l-5 3-6-9 8-4z" fill={`url(#wardrobe-${item.id})`} />
          : <path d="M16 19h32l8 31q-24 8-48 0z" fill={`url(#wardrobe-${item.id})`} />}
    </g>}
    {item.slot === 'head' && <g stroke={line} strokeWidth="2" strokeLinejoin="round"><path d="m15 39-4-22 14 13 7-20 8 20 14-13-4 22z" fill={`url(#wardrobe-${item.id})`} /><path d="M16 39h32v6H16z" fill="#d5b065" /><circle cx="32" cy="33" r="3" fill="#fbe3f1" stroke="none" /></g>}
    {item.slot === 'shoes' && <g fill={`url(#wardrobe-${item.id})`} stroke={line} strokeWidth="1.8"><path d="M8 37q8 1 11-11h7q2 10 12 13v9H8z" /><path d="M34 37q8 1 11-11h7q2 10 12 13v9H34z" /></g>}
    {item.slot === 'eyes' && <g><path d="M10 31q11-14 22 0-11 13-22 0zm22 0q11-14 22 0-11 13-22 0z" fill="#21182b" stroke={line} strokeWidth="2" /><circle cx="25" cy="30" r="2" fill="#fff" /><circle cx="47" cy="30" r="2" fill="#fff" /></g>}
    {item.slot === 'mouth' && <g><path d="M17 29q15 18 30 0" stroke="#f7d4e4" strokeWidth="4" strokeLinecap="round" /><path d="M26 40q6 5 12 0" stroke={color} strokeWidth="3" strokeLinecap="round" /></g>}
    {item.slot === 'glasses' && <g fill="#f8e6f4" fillOpacity=".12" stroke={color} strokeWidth="3"><circle cx="21" cy="31" r="11" /><circle cx="43" cy="31" r="11" /><path d="M32 30h-1" /></g>}
    {item.slot === 'wings' && <g stroke={line} strokeWidth="1.6"><path d="M31 34Q8 9 5 27q1 14 25 15zM33 34Q56 9 59 27q-1 14-25 15z" fill={`url(#wardrobe-${item.id})`} /><path d="M31 39Q13 33 16 49q6 8 15 1zM33 39q18-6 15 10-6 8-15 1z" fill={color} /></g>}
    {(item.slot === 'handheld' || item.slot === 'aura') && <g stroke={line} strokeWidth="1.7" strokeLinejoin="round"><path d="m32 8 5 15 15 5-15 5-5 16-5-16-15-5 15-5z" fill={`url(#wardrobe-${item.id})`} /><path d="M17 50 47 17" stroke="#f6e4b7" strokeWidth="3" strokeLinecap="round" /></g>}
    {item.slot === 'neck' && <g><path d="M15 22q17 31 34 0" stroke={`url(#wardrobe-${item.id})`} strokeWidth="7" strokeLinecap="round" /><circle cx="32" cy="43" r="5" fill="#f4d18c" stroke={line} strokeWidth="2" /></g>}
    {item.slot === 'scene' && <g stroke={line} strokeWidth="1.7" strokeLinejoin="round"><path d="M8 52V27h13v25M44 52V27h13v25M5 27l9-13 10 13m17 0 9-13 10 13M21 52V38q0-9 11-9t11 9v14" fill={`url(#wardrobe-${item.id})`} /><path d="M28 52V42q4-5 8 0v10" fill="#2a1935" /></g>}
  </svg>;
};

export const DressUpStudio: React.FC<Props> = ({ profile, onChangeOutfit, onSetCustomAvatar, onOpenFashionShop, onExit }) => {
  const locale = profile.locale;
  const outfit = profile.equippedOutfit;
  const unlockedFashion = profile.unlockedFashionIds ?? [];
  const unlockedCats = CAT_CARDS.filter((c) => (profile.catCardTiers?.[c.id] ?? 0) > 0);
  const [tab, setTab] = useState<StudioTab>('clothes');
  const [bounceKey, setBounceKey] = useState(0);
  const [showHearts, setShowHearts] = useState(false);
  const text = {
    pl: { title: 'Studio stylizacji', subtitle: 'Stwórz wyjątkowy look', random: 'Losuj styl', clear: 'Wyczyść', avatar: 'Ustaw jako avatar', shop: 'Sklep', preview: 'PODGLĄD NA ŻYWO', wardrobe: 'GARDEROBA', owned: 'odblokowane', locked: 'W sklepie', wearing: 'ZAŁOŻONE', empty: 'Brak elementów w tej kategorii' },
    en: { title: 'Style studio', subtitle: 'Create a look of your own', random: 'Random look', clear: 'Clear outfit', avatar: 'Set as avatar', shop: 'Shop', preview: 'LIVE PREVIEW', wardrobe: 'WARDROBE', owned: 'unlocked', locked: 'In shop', wearing: 'EQUIPPED', empty: 'No items in this category' },
    nl: { title: 'Stijlstudio', subtitle: 'Maak je eigen look', random: 'Willekeurige look', clear: 'Outfit wissen', avatar: 'Als avatar instellen', shop: 'Winkel', preview: 'LIVE VOORBEELD', wardrobe: 'GARDEROBE', owned: 'ontgrendeld', locked: 'In de winkel', wearing: 'AAN', empty: 'Geen items in deze categorie' },
  }[locale];

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.preventDefault(); onExit(); } };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  const handleToggleItem = (item: DressItemDef) => {
    if (!isDressItemOwned(item.id, unlockedFashion)) { sfx.error(); onOpenFashionShop(); return; }
    sfx.pop(); setBounceKey((k) => k + 1);
    const next: EquippedOutfit = { ...outfit };
    if (item.slot === 'eyes' || item.slot === 'mouth' || item.slot === 'scene') next[item.slot] = item.id;
    else if (item.slot === 'dress') {
      next.dress = next.dress === item.id ? '' : item.id;
      if (next.dress) { next.top = ''; next.bottom = ''; }
    } else if (item.slot === 'top' || item.slot === 'bottom') {
      next[item.slot] = next[item.slot] === item.id ? '' : item.id;
      if (next[item.slot]) next.dress = '';
    } else next[item.slot] = next[item.slot] === item.id ? '' : item.id;
    onChangeOutfit(next);
  };

  const handleRandomize = () => {
    sfx.fanfare(); setBounceKey((k) => k + 1);
    const pickOwned = (slot: DressItemDef['slot'], allowEmpty = false): string => {
      const owned = DRESS_ITEMS.filter((i) => i.slot === slot && isDressItemOwned(i.id, unlockedFashion));
      if (!owned.length || (allowEmpty && Math.random() < 0.35)) return '';
      return owned[Math.floor(Math.random() * owned.length)].id;
    };
    const useDress = Math.random() < 0.6;
    onChangeOutfit({
      catId: unlockedCats[Math.floor(Math.random() * unlockedCats.length)]?.id ?? outfit.catId,
      eyes: pickOwned('eyes'), mouth: pickOwned('mouth'), head: pickOwned('head', true),
      dress: useDress ? pickOwned('dress') : '', top: useDress ? '' : pickOwned('top'),
      bottom: useDress ? '' : pickOwned('bottom'), shoes: pickOwned('shoes', true),
      glasses: pickOwned('glasses', true), wings: pickOwned('wings', true), handheld: pickOwned('handheld', true),
      neck: pickOwned('neck', true), aura: pickOwned('aura', true), scene: pickOwned('scene'),
    });
  };

  const handleClear = () => {
    sfx.back(); setBounceKey((k) => k + 1);
    onChangeOutfit({ ...DEFAULT_EQUIPPED_OUTFIT, catId: outfit.catId, head: '', dress: '', top: '', bottom: '', shoes: '', glasses: '', wings: '', handheld: '', neck: '', aura: '', scene: outfit.scene });
  };
  const items = tab === 'face' ? getItemsBySlots(['eyes', 'mouth'])
    : tab === 'head' ? getItemsBySlots(['head'])
    : tab === 'clothes' ? getItemsBySlots(['dress', 'top', 'bottom', 'shoes'])
    : tab === 'extras' ? getItemsBySlots(['glasses', 'wings', 'handheld', 'neck', 'aura'])
    : tab === 'scenes' ? getItemsBySlots(['scene']) : [];
  const isCustomAvatar = profile.activeAvatarId === 'custom-kitty';

  return (
    <div className="dress-studio h-full w-full max-w-[1500px] mx-auto flex flex-col px-3 sm:px-5 lg:px-8 pb-3 pt-2 overflow-hidden">
      <header className="flex items-center gap-3 sm:gap-4 py-2 shrink-0">
        <button type="button" onClick={onExit} aria-label="Back" className="studio-icon-btn"><ArrowLeft size={20} /></button>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2"><Sparkles size={16} className="text-amber-300" /><h1 className="text-white font-extrabold text-lg sm:text-2xl tracking-tight">{text.title}</h1></div>
          <p className="text-white/50 text-xs sm:text-sm hidden sm:block">{text.subtitle}</p>
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button type="button" title={text.random} onClick={handleRandomize} className="studio-tool-btn"><Dices size={17} /><span className="hidden lg:inline">{text.random}</span></button>
          <button type="button" title={text.clear} onClick={handleClear} className="studio-icon-btn"><RotateCcw size={17} /></button>
          <button type="button" title={text.avatar} onClick={() => { sfx.success(); onSetCustomAvatar(); }} className={`studio-icon-btn ${isCustomAvatar ? 'studio-icon-active' : ''}`}><UserCheck size={17} /></button>
          <button type="button" title={text.shop} onClick={() => { sfx.pop(); onOpenFashionShop(); }} className="studio-shop-btn"><Gift size={17} /><span className="hidden sm:inline">{text.shop}</span></button>
        </div>
      </header>

      <div className="studio-layout flex-1 min-h-0 grid gap-3 lg:gap-5">
        <section className="studio-stage-panel relative min-h-0 overflow-hidden rounded-[26px] border border-white/10 shadow-2xl">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_50%_30%,rgba(196,181,253,.28),transparent_58%),linear-gradient(145deg,#31204b,#171122_75%)]" />
          <div className="absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-white/[.04] to-transparent" />
          <div className="absolute top-3 left-3 sm:top-5 sm:left-5 z-10 rounded-full border border-white/10 bg-black/20 px-3 py-1.5 text-[9px] sm:text-[10px] font-bold tracking-[.18em] text-white/55">{text.preview}</div>
          <div className="absolute inset-0 flex items-center justify-center px-2 pt-5 pb-2">
            <motion.button type="button" key={bounceKey} initial={{ scale: .97, y: 5 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', stiffness: 280, damping: 20 }} onClick={() => { sfx.success(); setShowHearts(true); window.setTimeout(() => setShowHearts(false), 800); }} aria-label="Tap the cat" className="relative h-full max-h-[570px] aspect-[3/4] rounded-[23px] overflow-hidden shadow-[0_22px_60px_rgba(0,0,0,.32)] ring-1 ring-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-amber-300">
              <AnimatedKitty outfit={outfit} showScene animate className="w-full h-full" />
              <AnimatePresence>{showHearts && <motion.div initial={{ y: 15, opacity: 0, scale: .7 }} animate={{ y: -25, opacity: 1, scale: 1.15 }} exit={{ opacity: 0 }} className="absolute top-8 left-1/2 -translate-x-1/2 text-3xl pointer-events-none">💖✨</motion.div>}</AnimatePresence>
            </motion.button>
          </div>
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex items-center gap-2 rounded-full border border-white/10 bg-[#171122]/75 backdrop-blur-md px-3 py-1.5 text-xs text-white/70 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 shadow-[0_0_8px_#6ee7b7]" />{outfit.dress ? DRESS_ITEMS.find(i => i.id === outfit.dress)?.label[locale] : outfit.top ? DRESS_ITEMS.find(i => i.id === outfit.top)?.label[locale] : text.subtitle}
          </div>
        </section>

        <section className="studio-wardrobe min-h-0 flex flex-col rounded-[26px] border border-white/10 bg-[#21172f]/95 shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 sm:px-5 pt-4 pb-3 shrink-0">
            <div><p className="text-[9px] font-extrabold tracking-[.2em] text-violet-200/50">{text.wardrobe}</p><h2 className="mt-0.5 text-white font-bold text-base sm:text-lg">{TABS.find(t => t.id === tab)?.[locale]}</h2></div>
            <span className="rounded-full border border-white/10 bg-white/[.04] px-2.5 py-1 text-[10px] font-semibold text-white/50">{tab === 'cats' ? `${unlockedCats.length} / ${CAT_CARDS.length}` : `${items.filter(i => isDressItemOwned(i.id, unlockedFashion)).length} ${text.owned}`}</span>
          </div>
          <nav className="studio-tabs flex gap-1 px-3 sm:px-4 pb-3 shrink-0 overflow-x-auto no-scrollbar" aria-label={text.wardrobe}>
            {TABS.map(({ id, icon: Icon, ...label }) => { const active = tab === id; return <button key={id} type="button" aria-pressed={active} onClick={() => { sfx.pop(); setTab(id); }} className={`studio-tab ${active ? 'studio-tab-active' : ''}`}><Icon size={16} strokeWidth={2.2} /><span>{label[locale]}</span></button>; })}
          </nav>
          <div className="studio-item-scroll flex-1 min-h-0 overflow-y-auto px-3 sm:px-4 pb-4">
            {tab === 'cats' ? <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2">
              {unlockedCats.map(cat => { const selected = outfit.catId === cat.id; return <motion.button key={cat.id} type="button" whileTap={{ scale: .96 }} onClick={() => { sfx.pop(); setBounceKey(k => k + 1); onChangeOutfit({ ...outfit, catId: cat.id }); }} className={`studio-item-card ${selected ? 'studio-item-selected' : ''}`}><span className="studio-item-art"><NeocatArt visual={cat.visual} className="w-14 h-14 sm:w-16 sm:h-16" /></span><span className="studio-item-name">{cat.name[locale]}</span>{selected && <span className="studio-equipped"><Check size={11} strokeWidth={3} /></span>}</motion.button>; })}
            </div> : <div className="grid grid-cols-3 sm:grid-cols-4 xl:grid-cols-5 gap-2">
              {items.map(item => { const owned = isDressItemOwned(item.id, unlockedFashion); const equipped = outfit[item.slot] === item.id; const series = FASHION_SERIES_BY_ID[item.series].title[locale]; return <motion.button key={item.id} type="button" whileTap={{ scale: .96 }} onClick={() => handleToggleItem(item)} className={`studio-item-card ${equipped ? 'studio-item-selected' : ''} ${!owned ? 'studio-item-locked' : ''}`}><span className="studio-item-art"><WardrobeItemArt item={item} /></span><span className="studio-item-name">{item.label[locale]}</span>{equipped ? <span className="studio-equipped"><Check size={11} strokeWidth={3} /></span> : !owned ? <span className="studio-lock"><Lock size={11} /></span> : null}<span className="studio-item-state">{equipped ? text.wearing : owned ? series : text.locked}</span></motion.button>; })}
              {items.length === 0 && <div className="col-span-full py-10 text-center text-sm text-white/45">{text.empty}</div>}
            </div>}
          </div>
        </section>
      </div>
    </div>
  );
};
