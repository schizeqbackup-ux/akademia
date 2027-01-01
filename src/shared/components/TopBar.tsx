import React, { useState } from 'react';
import { Settings, Star, Volume2, VolumeX } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { xpNeededForNextLevel } from '../../core/profileStore';
import { AvatarArt } from './AvatarArt';
import { RainbowXpBar } from './RainbowXpBar';
import { FlagIcon } from './FlagIcon';
import { UI_TEXT } from '../../core/i18n';
import { isAudioMuted, setAudioMuted, sfx } from '../utils/audio';

interface TopBarProps {
  profile: PlayerProfile;
  onChangeLocale: (locale: Locale) => void;
  onOpenChildProfile: () => void;
  onOpenShop: () => void;
  onOpenParent: () => void;
}

const LOCALES: Locale[] = ['pl', 'en', 'nl'];

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  onChangeLocale,
  onOpenChildProfile,
  onOpenShop,
  onOpenParent,
}) => {
  const t = UI_TEXT[profile.locale];
  const [muted, setMuted] = useState<boolean>(() => isAudioMuted());
  const needed = xpNeededForNextLevel(profile.level);
  const pct = Math.min(100, Math.round((profile.xp / needed) * 100));

  const handleToggleMute = () => {
    const next = !muted;
    setAudioMuted(next);
    setMuted(next);
    if (!next) sfx.pop();
  };

  const handleCycleLocale = () => {
    sfx.pop();
    const idx = LOCALES.indexOf(profile.locale);
    const next = LOCALES[(idx + 1) % LOCALES.length];
    onChangeLocale(next);
  };

  return (
    <header className="no-print w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-2.5 md:px-6 pt-2.5 pb-1.5 flex items-center justify-between gap-1.5 md:gap-2 shrink-0">
      {/* Clickable Child Profile Pill */}
      <button
        type="button"
        onClick={() => {
          sfx.pop();
          onOpenChildProfile();
        }}
        className="min-w-0 flex items-center gap-1.5 md:gap-3 bg-plum-900/95 hover:bg-plum-800/95 border border-candy-pink/35 rounded-2xl px-2 md:px-3 py-1 md:py-1.5 active:scale-95 transition-transform shadow-md"
      >
        <div className="relative w-8 h-8 md:w-9 md:h-9 shrink-0">
          <AvatarArt avatarId={profile.activeAvatarId} outfit={profile.equippedOutfit} className="w-8 h-8 md:w-9 md:h-9" />
          <span className="absolute -bottom-1 -right-1 bg-candy-pink text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-plum-950">
            {profile.level}
          </span>
        </div>
        <div className="flex flex-col items-start min-w-0 max-w-[74px] sm:max-w-[96px] md:max-w-[130px] text-left">
          <span className="text-[11px] md:text-xs text-purple-100 font-bold truncate w-full leading-none">
            {profile.childName || `${t.levelShort} ${profile.level}`}
          </span>
          <RainbowXpBar pct={pct} variant="compact" className="-mt-0.5" />
        </div>
      </button>

      {/* Clickable Stars Pill -> Fashion Shop */}
      <button
        type="button"
        onClick={() => {
          sfx.pop();
          onOpenShop();
        }}
        className="shrink-0 flex items-center gap-1 bg-plum-900/95 hover:bg-plum-800/95 border border-candy-gold/35 rounded-2xl px-2.5 md:px-4 py-1.5 active:scale-95 transition-transform shadow-md"
      >
        <Star className="w-4 h-4 md:w-5 md:h-5 text-candy-gold fill-candy-gold" />
        <span className="font-bold text-sm md:text-base text-candy-gold tabular-nums">{profile.stars}</span>
      </button>

      {/* Language Switcher + Sound Mute + Parent Gear */}
      <div className="flex items-center gap-1 md:gap-1.5 shrink-0">
        {/* Mobile: compact 1-button flag cycler so Mute + Parent Gear NEVER overflow! */}
        <button
          type="button"
          onClick={handleCycleLocale}
          aria-label={`Language: ${profile.locale.toUpperCase()}`}
          className="md:hidden h-9 px-2 rounded-2xl bg-plum-900/95 border border-white/15 flex items-center justify-center gap-1 active:scale-95 transition-transform shadow-md"
        >
          <FlagIcon locale={profile.locale} className="w-5 h-3.5" />
          <span className="text-[10px] font-extrabold uppercase text-purple-100">{profile.locale}</span>
        </button>

        {/* Desktop: all 3 flags visible */}
        <div className="hidden md:flex bg-plum-900/95 border border-white/15 rounded-2xl p-1 gap-0.5 shadow-md">
          {LOCALES.map((code) => {
            const active = profile.locale === code;
            return (
              <button
                key={code}
                type="button"
                onClick={() => {
                  sfx.pop();
                  onChangeLocale(code);
                }}
                aria-label={code.toUpperCase()}
                className={`px-2.5 py-1.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-candy-purple shadow ring-1 ring-white/40 text-white'
                    : 'opacity-55 hover:opacity-100 text-purple-200'
                }`}
              >
                <FlagIcon locale={code} className="w-5 h-3.5" />
                <span className="text-xs font-bold uppercase">{code}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label="Toggle sound"
          className={`w-9 h-9 rounded-2xl bg-plum-900/95 border flex items-center justify-center active:scale-95 transition-transform shadow-md ${
            muted
              ? 'border-rose-400/40 text-rose-300'
              : 'border-white/15 text-purple-200 hover:text-white'
          }`}
        >
          {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
        </button>

        <button
          type="button"
          onClick={() => {
            sfx.pop();
            onOpenParent();
          }}
          aria-label="Parent settings"
          className="w-9 h-9 rounded-2xl bg-plum-900/95 border border-white/15 flex items-center justify-center text-purple-200 hover:text-white active:scale-95 transition-transform shadow-md"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
