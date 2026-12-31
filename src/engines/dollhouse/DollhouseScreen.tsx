import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Check, Home, Lock, Sparkles, Star } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { AvatarArt } from '../../shared/components/AvatarArt';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onPlaceItem: (roomKey: string, itemId: string) => void;
  onBuyItem: (itemId: string, cost: number, roomKey: string) => boolean;
  onExit: () => void;
}

type RoomId = 'living' | 'bedroom' | 'kitchen' | 'garden';
type RoomSlot = 'wall' | 'main' | 'light' | 'decor';

interface RoomOption {
  id: string;
  emoji: string;
  cost: number;
  bg?: string;
  label: Record<Locale, string>;
}

const ROOMS: { id: RoomId; emoji: string; label: Record<Locale, string> }[] = [
  { id: 'living', emoji: '🛋️', label: { pl: 'Salon', en: 'Living', nl: 'Woonkamer' } },
  { id: 'bedroom', emoji: '🛏️', label: { pl: 'Sypialnia', en: 'Bedroom', nl: 'Slaapkamer' } },
  { id: 'kitchen', emoji: '🎂', label: { pl: 'Kuchnia', en: 'Kitchen', nl: 'Keuken' } },
  { id: 'garden', emoji: '🌸', label: { pl: 'Ogród', en: 'Garden', nl: 'Tuin' } },
];

const ROOM_OPTIONS: Record<RoomId, Record<RoomSlot, RoomOption[]>> = {
  living: {
    wall: [
      { id: 'wall-pink', emoji: '🩷', cost: 0, bg: 'from-pink-900 via-plum-800 to-plum-950', label: { pl: 'Różowy', en: 'Pink', nl: 'Roze' } },
      { id: 'wall-gold', emoji: '✨', cost: 5, bg: 'from-amber-800 via-plum-800 to-plum-950', label: { pl: 'Złoty', en: 'Gold', nl: 'Goud' } },
    ],
    main: [
      { id: 'furn-sofa-pink', emoji: '🛋️', cost: 0, label: { pl: 'Sofa', en: 'Sofa', nl: 'Bank' } },
      { id: 'furn-throne', emoji: '🪑', cost: 8, label: { pl: 'Tron', en: 'Throne', nl: 'Troon' } },
    ],
    light: [
      { id: 'light-star', emoji: '🌟', cost: 0, label: { pl: 'Gwiazdka', en: 'Star', nl: 'Ster' } },
      { id: 'light-chandelier', emoji: '💡', cost: 6, label: { pl: 'Żyrandol', en: 'Lamp', nl: 'Lamp' } },
    ],
    decor: [
      { id: 'decor-cat-tree', emoji: '🧶', cost: 0, label: { pl: 'Włóczka', en: 'Yarn', nl: 'Wol' } },
      { id: 'decor-piano', emoji: '🎹', cost: 8, label: { pl: 'Pianino', en: 'Piano', nl: 'Piano' } },
    ],
  },
  bedroom: {
    wall: [
      { id: 'wall-lavender', emoji: '💜', cost: 0, bg: 'from-indigo-900 via-purple-900 to-plum-950', label: { pl: 'Lawenda', en: 'Lavender', nl: 'Lavendel' } },
      { id: 'wall-starry', emoji: '🌌', cost: 5, bg: 'from-slate-900 via-indigo-950 to-purple-950', label: { pl: 'Gwiezdny', en: 'Starry', nl: 'Sterren' } },
    ],
    main: [
      { id: 'furn-bed-royal', emoji: '🛏️', cost: 0, label: { pl: 'Łóżko', en: 'Bed', nl: 'Bed' } },
      { id: 'furn-bed-cloud', emoji: '☁️', cost: 8, label: { pl: 'Chmurka', en: 'Cloud Bed', nl: 'Wolkbed' } },
    ],
    light: [
      { id: 'light-moon', emoji: '🌙', cost: 0, label: { pl: 'Księżyc', en: 'Moon', nl: 'Maan' } },
      { id: 'light-candle', emoji: '🕯️', cost: 5, label: { pl: 'Świeca', en: 'Candle', nl: 'Kaars' } },
    ],
    decor: [
      { id: 'decor-plush', emoji: '🧸', cost: 0, label: { pl: 'Miś', en: 'Teddy', nl: 'Beer' } },
      { id: 'decor-mirror', emoji: '🪞', cost: 6, label: { pl: 'Lustro', en: 'Mirror', nl: 'Spiegel' } },
    ],
  },
  kitchen: {
    wall: [
      { id: 'wall-mint', emoji: '🍀', cost: 0, bg: 'from-teal-900 via-emerald-950 to-plum-950', label: { pl: 'Miętowy', en: 'Mint', nl: 'Munt' } },
      { id: 'wall-berry', emoji: '🍓', cost: 5, bg: 'from-rose-900 via-pink-950 to-plum-950', label: { pl: 'Malina', en: 'Berry', nl: 'Bes' } },
    ],
    main: [
      { id: 'furn-table-cake', emoji: '🎂', cost: 0, label: { pl: 'Tort', en: 'Cake', nl: 'Taart' } },
      { id: 'furn-icecream', emoji: '🍨', cost: 6, label: { pl: 'Lodziarnia', en: 'Sundae', nl: 'IJsbar' } },
    ],
    light: [
      { id: 'light-heart', emoji: '💖', cost: 0, label: { pl: 'Serce', en: 'Heart', nl: 'Hart' } },
      { id: 'light-fairy', emoji: '✨', cost: 5, label: { pl: 'Lampki', en: 'Lights', nl: 'Lichtjes' } },
    ],
    decor: [
      { id: 'decor-tea', emoji: '🫖', cost: 0, label: { pl: 'Herbata', en: 'Teapot', nl: 'Theepot' } },
      { id: 'decor-cupcake', emoji: '🧁', cost: 6, label: { pl: 'Babeczki', en: 'Cupcakes', nl: 'Cupcakes' } },
    ],
  },
  garden: {
    wall: [
      { id: 'wall-sky', emoji: '☀️', cost: 0, bg: 'from-sky-600 via-teal-700 to-emerald-900', label: { pl: 'Słoneczny', en: 'Sunny', nl: 'Zonnig' } },
      { id: 'wall-rainbow', emoji: '🌈', cost: 8, bg: 'from-pink-600 via-purple-700 to-emerald-800', label: { pl: 'Tęczowy', en: 'Rainbow', nl: 'Regenboog' } },
    ],
    main: [
      { id: 'furn-fountain', emoji: '⛲', cost: 0, label: { pl: 'Fontanna', en: 'Fountain', nl: 'Fontein' } },
      { id: 'furn-castle', emoji: '🏰', cost: 10, label: { pl: 'Mini Zamek', en: 'Mini Castle', nl: 'Kasteel' } },
    ],
    light: [
      { id: 'light-lantern', emoji: '🏮', cost: 0, label: { pl: 'Lampion', en: 'Lantern', nl: 'Lantaarn' } },
      { id: 'light-sun', emoji: '🌞', cost: 6, label: { pl: 'Słonko', en: 'Sun', nl: 'Zon' } },
    ],
    decor: [
      { id: 'decor-flowers', emoji: '🌷', cost: 0, label: { pl: 'Tulipany', en: 'Tulips', nl: 'Tulpen' } },
      { id: 'decor-butterfly', emoji: '🦋', cost: 6, label: { pl: 'Motylki', en: 'Butterflies', nl: 'Vlinders' } },
    ],
  },
};

export const DollhouseScreen: React.FC<Props> = ({
  profile,
  onPlaceItem,
  onBuyItem,
  onExit,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const [room, setRoom] = useState<RoomId>('living');
  const [lightsOn, setLightsOn] = useState(true);
  const [kittyJump, setKittyJump] = useState(0);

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

  const saved = profile.dollhouseRooms ?? {};
  const opts = ROOM_OPTIONS[room];

  const getCurrent = (slot: RoomSlot): RoomOption => {
    const id = saved[`${room}_${slot}`];
    return opts[slot].find((o) => o.id === id) ?? opts[slot][0];
  };

  const wallOpt = getCurrent('wall');
  const mainOpt = getCurrent('main');
  const lightOpt = getCurrent('light');
  const decorOpt = getCurrent('decor');

  const handlePick = (slot: RoomSlot, opt: RoomOption) => {
    const key = `${room}_${slot}`;
    const owned = opt.cost === 0 || (profile.unlockedShopItems ?? []).includes(opt.id);
    if (owned) {
      sfx.pop();
      onPlaceItem(key, opt.id);
    } else if (profile.stars >= opt.cost) {
      const ok = onBuyItem(opt.id, opt.cost, key);
      if (ok) sfx.fanfare();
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
          <Home className="w-5 h-5 text-candy-pink" />
          {t.soonDollhouse}
        </h1>
        <div className="w-11" />
      </div>

      {/* 4 Room Switcher Tabs */}
      <div className="grid grid-cols-4 gap-1.5 mb-2.5 shrink-0">
        {ROOMS.map((r) => {
          const active = room === r.id;
          return (
            <button
              key={r.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setRoom(r.id);
              }}
              className={`py-2 px-1 rounded-2xl text-xs font-bold flex flex-col sm:flex-row items-center justify-center gap-1 border-2 transition-all ${
                active
                  ? 'bg-candy-pink text-white border-pink-200 shadow'
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <span className="text-base">{r.emoji}</span>
              <span className="truncate">{r.label[locale]}</span>
            </button>
          );
        })}
      </div>

      {/* Main 2-column layout on PC */}
      <div className="flex-1 flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-center min-h-0">
        {/* Interactive Room View */}
        <div className="md:col-span-7 flex items-center justify-center my-1">
          <div
            className={`relative w-full max-w-[360px] md:max-w-[460px] aspect-[4/3] rounded-[2rem] bg-gradient-to-b ${
              wallOpt.bg ?? 'from-pink-900 via-plum-800 to-plum-950'
            } border-4 border-white/20 shadow-2xl overflow-hidden flex flex-col justify-between p-4`}
          >
            {/* Cozy dim overlay when light is toggled off */}
            {!lightsOn && (
              <div className="absolute inset-0 bg-indigo-950/55 pointer-events-none transition-opacity" />
            )}

            {/* Top Ceiling Light (interactive toggle!) */}
            <div className="relative z-10 flex justify-center">
              <motion.button
                type="button"
                whileTap={{ scale: 0.85 }}
                onClick={() => {
                  sfx.hint();
                  setLightsOn((l) => !l);
                }}
                className={`w-14 h-14 rounded-full flex items-center justify-center text-3xl transition-all ${
                  lightsOn
                    ? 'bg-candy-gold/25 ring-4 ring-candy-gold/30 shadow-lg shadow-candy-gold/40'
                    : 'bg-black/30 opacity-60'
                }`}
                title={t.dollhouseTapLight}
              >
                {lightOpt.emoji}
              </motion.button>
            </div>

            {/* Floor + Interactive Furniture + Kitty Avatar */}
            <div className="relative z-10 flex items-end justify-around pb-2">
              <motion.button
                type="button"
                whileTap={{ scale: 1.2, rotate: -8 }}
                onClick={() => sfx.pop()}
                className="text-5xl md:text-6xl drop-shadow-lg cursor-pointer"
              >
                {mainOpt.emoji}
              </motion.button>

              <motion.button
                key={kittyJump}
                type="button"
                initial={{ y: 0 }}
                animate={{ y: [0, -18, 0] }}
                transition={{ duration: 0.4 }}
                onClick={() => {
                  sfx.success();
                  setKittyJump((j) => j + 1);
                }}
                className="relative flex flex-col items-center cursor-pointer"
              >
                <AvatarArt avatarId={profile.activeAvatarId} className="w-20 h-20 md:w-24 md:h-24" />
                <Sparkles className="w-4 h-4 text-candy-gold absolute -top-2 -right-1" />
              </motion.button>

              <motion.button
                type="button"
                whileTap={{ scale: 1.2, rotate: 8 }}
                onClick={() => sfx.pop()}
                className="text-5xl md:text-6xl drop-shadow-lg cursor-pointer"
              >
                {decorOpt.emoji}
              </motion.button>
            </div>

            {/* Wooden / Cozy Floor strip */}
            <div className="absolute bottom-0 left-0 right-0 h-10 bg-black/25 border-t border-white/15 pointer-events-none" />
          </div>
        </div>

        {/* Furniture & Decor Picker */}
        <div className="md:col-span-5 bg-plum-900/85 border border-white/10 rounded-3xl p-3.5 shadow-xl space-y-2.5 overflow-y-auto no-scrollbar max-h-[250px] md:max-h-[400px]">
          {(['wall', 'main', 'light', 'decor'] as RoomSlot[]).map((slot) => (
            <div key={slot} className="grid grid-cols-2 gap-2">
              {opts[slot].map((opt) => {
                const isSelected = getCurrent(slot).id === opt.id;
                const owned = opt.cost === 0 || (profile.unlockedShopItems ?? []).includes(opt.id);
                const canAfford = profile.stars >= opt.cost;

                return (
                  <motion.button
                    key={opt.id}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handlePick(slot, opt)}
                    className={`relative rounded-2xl px-3 py-2 flex items-center gap-2 border-2 text-left transition-all ${
                      isSelected
                        ? 'bg-candy-purple/40 border-candy-mint'
                        : owned
                        ? 'bg-plum-950/75 border-white/10 hover:border-candy-pink/50'
                        : canAfford
                        ? 'bg-plum-950/75 border-candy-gold/55'
                        : 'bg-plum-950/50 border-white/5 opacity-60'
                    }`}
                  >
                    <span className="text-2xl shrink-0">{opt.emoji}</span>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold text-white truncate">
                        {opt.label[locale]}
                      </div>
                      {!owned && (
                        <span className="inline-flex items-center gap-0.5 text-[10px] font-extrabold text-candy-gold">
                          <Lock className="w-2.5 h-2.5" />
                          {opt.cost}
                          <Star className="w-2.5 h-2.5 fill-candy-gold" />
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check className="w-4 h-4 text-candy-mint shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
