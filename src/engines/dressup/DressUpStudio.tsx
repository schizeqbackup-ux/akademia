import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Crown, Lock, Sparkles, Star } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onEquip: (slot: string, itemId: string) => void;
  onBuyItem: (itemId: string, cost: number, slot: string) => boolean;
  onExit: () => void;
}

type SlotId = 'fur' | 'head' | 'outfit' | 'accessory' | 'scene';

interface DressItem {
  id: string;
  slot: SlotId;
  emoji: string;
  cost: number; // 0 = free starter
  color?: string;
  label: Record<Locale, string>;
}

const SLOTS: { id: SlotId; emoji: string; label: Record<Locale, string> }[] = [
  { id: 'fur', emoji: '🐱', label: { pl: 'Futerko', en: 'Fur', nl: 'Vacht' } },
  { id: 'head', emoji: '👑', label: { pl: 'Głowa', en: 'Head', nl: 'Hoofd' } },
  { id: 'outfit', emoji: '👗', label: { pl: 'Strój', en: 'Outfit', nl: 'Kleren' } },
  { id: 'accessory', emoji: '🪄', label: { pl: 'Dodatki', en: 'Extra', nl: 'Extra' } },
  { id: 'scene', emoji: '🏰', label: { pl: 'Scena', en: 'Scene', nl: 'Scène' } },
];

const ITEMS: DressItem[] = [
  // Fur
  { id: 'fur-pink', slot: 'fur', emoji: '🌸', cost: 0, color: '#FFE4F0', label: { pl: 'Różowy', en: 'Pink', nl: 'Roze' } },
  { id: 'fur-white', slot: 'fur', emoji: '☁️', cost: 0, color: '#FFFFFF', label: { pl: 'Śnieżny', en: 'Snow', nl: 'Wit' } },
  { id: 'fur-ginger', slot: 'fur', emoji: '🧡', cost: 0, color: '#FDE68A', label: { pl: 'Rudy', en: 'Ginger', nl: 'Oranje' } },
  { id: 'fur-lavender', slot: 'fur', emoji: '💜', cost: 5, color: '#E9D5FF', label: { pl: 'Lawenda', en: 'Lavender', nl: 'Lavendel' } },
  { id: 'fur-mint', slot: 'fur', emoji: '🍀', cost: 5, color: '#CCFBF1', label: { pl: 'Miętowy', en: 'Mint', nl: 'Munt' } },
  { id: 'fur-night', slot: 'fur', emoji: '🌙', cost: 8, color: '#312E81', label: { pl: 'Nocny', en: 'Midnight', nl: 'Nacht' } },

  // Head
  { id: 'head-crown', slot: 'head', emoji: '👑', cost: 0, label: { pl: 'Korona', en: 'Crown', nl: 'Kroon' } },
  { id: 'head-bow', slot: 'head', emoji: '🎀', cost: 0, label: { pl: 'Kokarda', en: 'Bow', nl: 'Strik' } },
  { id: 'head-flower', slot: 'head', emoji: '🌺', cost: 0, label: { pl: 'Kwiatek', en: 'Flower', nl: 'Bloem' } },
  { id: 'head-tiara', slot: 'head', emoji: '💎', cost: 6, label: { pl: 'Tiara', en: 'Tiara', nl: 'Tiara' } },
  { id: 'head-witch', slot: 'head', emoji: '🧙', cost: 8, label: { pl: 'Kapelusz', en: 'Wizard', nl: 'Hoed' } },
  { id: 'head-unicorn', slot: 'head', emoji: '🦄', cost: 10, label: { pl: 'Róg', en: 'Horn', nl: 'Hoorn' } },

  // Outfit
  { id: 'outfit-pink-dress', slot: 'outfit', emoji: '👗', cost: 0, label: { pl: 'Różowa', en: 'Pink Dress', nl: 'Roze Jurk' } },
  { id: 'outfit-purple-cape', slot: 'outfit', emoji: '🟣', cost: 0, label: { pl: 'Peleryna', en: 'Cape', nl: 'Cape' } },
  { id: 'outfit-mint-tutu', slot: 'outfit', emoji: '🩰', cost: 6, label: { pl: 'Baletnica', en: 'Tutu', nl: 'Tutu' } },
  { id: 'outfit-ice-gown', slot: 'outfit', emoji: '❄️', cost: 8, label: { pl: 'Lodowa', en: 'Ice Gown', nl: 'IJsjurk' } },
  { id: 'outfit-rainbow', slot: 'outfit', emoji: '🌈', cost: 10, label: { pl: 'Tęczowa', en: 'Rainbow', nl: 'Regenboog' } },

  // Accessory
  { id: 'acc-none', slot: 'accessory', emoji: '✨', cost: 0, label: { pl: 'Iskierki', en: 'Sparkles', nl: 'Sterretjes' } },
  { id: 'acc-glasses', slot: 'accessory', emoji: '👓', cost: 0, label: { pl: 'Okulary', en: 'Glasses', nl: 'Bril' } },
  { id: 'acc-wand', slot: 'accessory', emoji: '🪄', cost: 6, label: { pl: 'Różdżka', en: 'Wand', nl: 'Toverstaf' } },
  { id: 'acc-wings', slot: 'accessory', emoji: '🦋', cost: 10, label: { pl: 'Skrzydła', en: 'Wings', nl: 'Vleugels' } },

  // Scene
  { id: 'scene-palace', slot: 'scene', emoji: '🏰', cost: 0, label: { pl: 'Pałac', en: 'Palace', nl: 'Paleis' } },
  { id: 'scene-meadow', slot: 'scene', emoji: '🌼', cost: 0, label: { pl: 'Łąka', en: 'Meadow', nl: 'Weide' } },
  { id: 'scene-cosmos', slot: 'scene', emoji: '🌌', cost: 6, label: { pl: 'Kosmos', en: 'Space', nl: 'Ruimte' } },
  { id: 'scene-beach', slot: 'scene', emoji: '🏖️', cost: 6, label: { pl: 'Plaża', en: 'Beach', nl: 'Strand' } },
];

export const DressUpStudio: React.FC<Props> = ({
  profile,
  onEquip,
  onBuyItem,
  onExit,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const [activeSlot, setActiveSlot] = useState<SlotId>('head');
  const [bounceKey, setBounceKey] = useState(0);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onExit();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onExit]);

  const eq = profile.equippedOutfit ?? {};
  const furId = eq.fur ?? 'fur-pink';
  const headId = eq.head ?? 'head-crown';
  const outfitId = eq.outfit ?? 'outfit-pink-dress';
  const accId = eq.accessory ?? 'acc-none';
  const sceneId = eq.scene ?? 'scene-palace';

  const furColor = ITEMS.find((i) => i.id === furId)?.color ?? '#FFE4F0';
  const darkFur = furId === 'fur-night';
  const ink = darkFur ? '#FDF2F8' : '#1D132E';

  const sceneBg =
    sceneId === 'scene-meadow'
      ? 'from-sky-400 via-emerald-300 to-emerald-600'
      : sceneId === 'scene-cosmos'
      ? 'from-indigo-950 via-purple-900 to-fuchsia-950'
      : sceneId === 'scene-beach'
      ? 'from-sky-300 via-cyan-300 to-amber-300'
      : 'from-fuchsia-900 via-plum-800 to-purple-950';

  const slotItems = ITEMS.filter((i) => i.slot === activeSlot);

  const handleSelectItem = (item: DressItem) => {
    const owned = item.cost === 0 || (profile.unlockedShopItems ?? []).includes(item.id);
    if (owned) {
      sfx.pop();
      onEquip(item.slot, item.id);
      setBounceKey((k) => k + 1);
    } else if (profile.stars >= item.cost) {
      const ok = onBuyItem(item.id, item.cost, item.slot);
      if (ok) {
        sfx.fanfare();
        setBounceKey((k) => k + 1);
      }
    } else {
      sfx.error();
    }
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-5xl mx-auto px-4 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2 shrink-0">
        <GameButton variant="dark" onClick={onExit} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <h1 className="text-xl font-bold text-white flex items-center gap-1.5">
          <Crown className="w-5 h-5 text-candy-gold" />
          {t.soonDressup}
        </h1>
        <div className="w-11" />
      </div>

      {/* Main 2-column on PC, stacked on mobile */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Stage with Dressed Kitty */}
        <div className="md:col-span-6 flex items-center justify-center my-1">
          <motion.div
            key={bounceKey}
            initial={{ scale: 0.94 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 360, damping: 18 }}
            className={`relative w-full max-w-[300px] md:max-w-[380px] aspect-square rounded-[2.2rem] bg-gradient-to-b ${sceneBg} border-4 border-white/25 shadow-2xl overflow-hidden flex items-center justify-center`}
          >
            {/* Scene subtle stars */}
            <Sparkles className="w-6 h-6 text-candy-gold/70 absolute top-5 left-5 animate-pulse" />
            <Sparkles className="w-5 h-5 text-white/70 absolute top-8 right-7 animate-pulse" />

            <svg viewBox="0 0 220 240" className="w-[88%] h-[88%] drop-shadow-xl select-none" fill="none">
              {/* Fairy Wings behind kitty */}
              {accId === 'acc-wings' && (
                <g opacity="0.9">
                  <path d="M98 148 C48 96 14 114 34 156 C46 178 78 170 98 160 Z" fill="#F9A8D4" stroke="#FFF" strokeWidth="3" />
                  <path d="M122 148 C172 96 206 114 186 156 C174 178 142 170 122 160 Z" fill="#F9A8D4" stroke="#FFF" strokeWidth="3" />
                  <path d="M98 162 C60 168 38 196 58 212 C76 220 92 196 98 176 Z" fill="#C084FC" stroke="#FFF" strokeWidth="2.5" />
                  <path d="M122 162 C160 168 182 196 162 212 C144 220 128 196 122 176 Z" fill="#C084FC" stroke="#FFF" strokeWidth="2.5" />
                </g>
              )}

              {/* Cute Tail */}
              <path
                d="M150 198 Q186 186 182 158"
                stroke={furColor}
                strokeWidth="14"
                strokeLinecap="round"
              />

              {/* Body / Outfit */}
              {outfitId === 'outfit-pink-dress' && (
                <g>
                  <path d="M78 146 L142 146 L168 220 Q110 232 52 220 Z" fill="#FF5CA8" stroke="#FCE7F3" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M84 146 Q110 162 136 146" stroke="#FACC15" strokeWidth="4" fill="none" />
                </g>
              )}
              {outfitId === 'outfit-purple-cape' && (
                <g>
                  <path d="M70 144 L150 144 L174 222 Q110 230 46 222 Z" fill="#7C3AED" stroke="#DDD6FE" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M86 148 L134 148 L146 218 H74 Z" fill="#C084FC" />
                  <circle cx="110" cy="152" r="7" fill="#FACC15" />
                </g>
              )}
              {outfitId === 'outfit-mint-tutu' && (
                <g>
                  <rect x="86" y="144" width="48" height="44" rx="14" fill="#34D399" stroke="#D1FAE5" strokeWidth="3" />
                  <path d="M54 186 Q70 168 92 184 Q110 166 128 184 Q150 168 166 186 Q142 214 110 210 Q78 214 54 186 Z" fill="#6EE7B7" stroke="#FFFFFF" strokeWidth="3" />
                </g>
              )}
              {outfitId === 'outfit-ice-gown' && (
                <g>
                  <path d="M78 146 L142 146 L172 222 Q110 234 48 222 Z" fill="#38BDF8" stroke="#E0F2FE" strokeWidth="3.5" strokeLinejoin="round" />
                  <path d="M90 166 L110 198 L130 166" stroke="#FFFFFF" strokeWidth="3" fill="none" opacity="0.85" />
                </g>
              )}
              {outfitId === 'outfit-rainbow' && (
                <g>
                  <defs>
                    <linearGradient id="rbDress" x1="0" y1="0" x2="1" y2="1">
                      <stop offset="0%" stopColor="#FF5CA8" />
                      <stop offset="35%" stopColor="#FACC15" />
                      <stop offset="68%" stopColor="#34D399" />
                      <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                  </defs>
                  <path d="M76 146 L144 146 L170 222 Q110 234 50 222 Z" fill="url(#rbDress)" stroke="#FFFFFF" strokeWidth="3.5" strokeLinejoin="round" />
                </g>
              )}

              {/* Ears */}
              <path d="M62 98 L50 48 L96 72 Z" fill={furColor} stroke="#2E1065" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M66 90 L59 60 L86 74 Z" fill="#FF5CA8" />
              <path d="M158 98 L170 48 L124 72 Z" fill={furColor} stroke="#2E1065" strokeWidth="3.5" strokeLinejoin="round" />
              <path d="M154 90 L161 60 L134 74 Z" fill="#FF5CA8" />

              {/* Head */}
              <ellipse cx="110" cy="108" rx="56" ry="46" fill={furColor} stroke="#2E1065" strokeWidth="3.5" />

              {/* Blushes */}
              <ellipse cx="74" cy="118" rx="9" ry="5" fill="#FF85BD" opacity="0.7" />
              <ellipse cx="146" cy="118" rx="9" ry="5" fill="#FF85BD" opacity="0.7" />

              {/* Eyes */}
              <circle cx="88" cy="105" r="8" fill={ink} />
              <circle cx="85.5" cy="102" r="2.8" fill="#FFF" />
              <circle cx="132" cy="105" r="8" fill={ink} />
              <circle cx="129.5" cy="102" r="2.8" fill="#FFF" />

              {/* Glasses accessory */}
              {accId === 'acc-glasses' && (
                <g stroke="#FACC15" strokeWidth="3.5" fill="#FFFFFF" fillOpacity="0.16">
                  <circle cx="88" cy="105" r="14" />
                  <circle cx="132" cy="105" r="14" />
                  <path d="M102 105 H118" />
                </g>
              )}

              {/* Nose & Smile */}
              <path d="M104 116 L116 116 L110 123 Z" fill="#FF5CA8" />
              <path d="M98 128 Q104 134 110 128 Q116 134 122 128" stroke={ink} strokeWidth="3" strokeLinecap="round" fill="none" />

              {/* Headgear */}
              {headId === 'head-crown' && (
                <g>
                  <path d="M80 68 L74 36 L94 52 L110 26 L126 52 L146 36 L140 68 Z" fill="#FACC15" stroke="#CA8A04" strokeWidth="3" strokeLinejoin="round" />
                  <circle cx="110" cy="52" r="5" fill="#FF5CA8" />
                </g>
              )}
              {headId === 'head-tiara' && (
                <g>
                  <path d="M78 66 Q110 42 142 66" stroke="#F472B6" strokeWidth="4.5" fill="none" strokeLinecap="round" />
                  <path d="M98 56 L110 32 L122 56 Z" fill="#38BDF8" stroke="#FFFFFF" strokeWidth="2.5" />
                </g>
              )}
              {headId === 'head-bow' && (
                <g transform="translate(144 58) rotate(18)">
                  <path d="M0 0 L-18 -12 L-15 12 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2.2" />
                  <path d="M0 0 L18 -12 L15 12 Z" fill="#FF5CA8" stroke="#FFFFFF" strokeWidth="2.2" />
                  <circle cx="0" cy="0" r="6" fill="#FACC15" />
                </g>
              )}
              {headId === 'head-flower' && (
                <g transform="translate(146 64)">
                  <circle cx="0" cy="-10" r="7.5" fill="#FF5CA8" />
                  <circle cx="10" cy="-3" r="7.5" fill="#F472B6" />
                  <circle cx="6" cy="9" r="7.5" fill="#FF5CA8" />
                  <circle cx="-6" cy="9" r="7.5" fill="#F472B6" />
                  <circle cx="-10" cy="-3" r="7.5" fill="#FF5CA8" />
                  <circle cx="0" cy="0" r="6.5" fill="#FACC15" />
                </g>
              )}
              {headId === 'head-witch' && (
                <g>
                  <ellipse cx="110" cy="66" rx="44" ry="9" fill="#4C1D95" stroke="#A78BFA" strokeWidth="2.5" />
                  <path d="M78 65 L108 16 L142 65 Z" fill="#5B21B6" stroke="#A78BFA" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M84 55 H136" stroke="#FACC15" strokeWidth="5" />
                </g>
              )}
              {headId === 'head-unicorn' && (
                <g>
                  <path d="M100 66 L110 20 L120 66 Z" fill="#FACC15" stroke="#FFFFFF" strokeWidth="2.5" strokeLinejoin="round" />
                  <path d="M103 52 H117 M105 40 H115" stroke="#FF5CA8" strokeWidth="2.5" />
                </g>
              )}

              {/* Magic Wand */}
              {accId === 'acc-wand' && (
                <g transform="translate(174 166) rotate(-20)">
                  <rect x="-2.5" y="0" width="5" height="44" rx="2.5" fill="#FDE047" stroke="#CA8A04" strokeWidth="1.5" />
                  <path d="M0 -15 L4 -4 L16 -3 L6 4 L9 15 L0 8 L-9 15 L-6 4 L-16 -3 L-4 -4 Z" fill="#FACC15" stroke="#FFF" strokeWidth="1.8" />
                </g>
              )}
            </svg>
          </motion.div>
        </div>

        {/* Wardrobe Selector */}
        <div className="md:col-span-6 bg-plum-900/85 border border-white/10 rounded-3xl p-3.5 shadow-xl flex flex-col gap-3 shrink-0">
          {/* 5 Category Tabs */}
          <div className="grid grid-cols-5 gap-1.5">
            {SLOTS.map((s) => {
              const active = activeSlot === s.id;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    sfx.pop();
                    setActiveSlot(s.id);
                  }}
                  className={`py-2 px-1 rounded-2xl text-[11px] font-bold flex flex-col items-center gap-0.5 border-2 transition-all ${
                    active
                      ? 'bg-candy-pink text-white border-pink-200 shadow'
                      : 'bg-plum-950/75 text-purple-200 border-white/10'
                  }`}
                >
                  <span className="text-lg">{s.emoji}</span>
                  <span className="truncate w-full text-center">{s.label[locale]}</span>
                </button>
              );
            })}
          </div>

          {/* Items Grid */}
          <div className="grid grid-cols-3 gap-2">
            {slotItems.map((item) => {
              const owned = item.cost === 0 || (profile.unlockedShopItems ?? []).includes(item.id);
              const equipped = eq[item.slot] === item.id;
              const canAfford = profile.stars >= item.cost;

              return (
                <motion.button
                  key={item.id}
                  type="button"
                  whileTap={{ scale: 0.94 }}
                  onClick={() => handleSelectItem(item)}
                  className={`relative rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1 border-2 transition-all ${
                    equipped
                      ? 'bg-candy-purple/40 border-candy-mint shadow-md'
                      : owned
                      ? 'bg-plum-950/80 border-white/15 hover:border-candy-pink/50'
                      : canAfford
                      ? 'bg-plum-950/80 border-candy-gold/55'
                      : 'bg-plum-950/60 border-white/5 opacity-60'
                  }`}
                >
                  {equipped && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}

                  {item.color ? (
                    <div
                      className="w-9 h-9 rounded-full border-2 border-white/60 shadow"
                      style={{ backgroundColor: item.color }}
                    />
                  ) : (
                    <span className="text-2xl">{item.emoji}</span>
                  )}

                  <span className="text-[11px] font-bold text-white truncate w-full text-center">
                    {item.label[locale]}
                  </span>

                  {!owned && (
                    <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-candy-gold bg-black/30 px-2 py-0.5 rounded-full">
                      <Lock className="w-2.5 h-2.5" />
                      {item.cost}
                      <Star className="w-2.5 h-2.5 fill-candy-gold" />
                    </span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
