import React, { useState } from 'react';
import { Settings, Star, Volume2, VolumeX } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { xpNeededForNextLevel } from '../../core/profileStore';
import { CAT_BY_ID, CATS_CATALOG } from '../../content/catsCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { FlagIcon } from './FlagIcon';
import { UI_TEXT } from '../../core/i18n';
import { isAudioMuted, setAudioMuted, sfx } from '../utils/audio';

interface TopBarProps {
  profile: PlayerProfile;
  onChangeLocale: (locale: Locale) => void;
  onOpenChildProfile: () => void;
  onOpenAlbum: () => void;
  onOpenParent: () => void;
}

const LOCALES: Locale[] = ['pl', 'en', 'nl'];

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  onChangeLocale,
  onOpenChildProfile,
  onOpenAlbum,
  onOpenParent,
}) => {
  const t = UI_TEXT[profile.locale];
  const [muted, setMuted] = useState<boolean>(() => isAudioMuted());
  const needed = xpNeededForNextLevel(profile.level);
  const pct = Math.min(100, Math.round((profile.xp / needed) * 100));
  const avatarCard = CAT_BY_ID[profile.activeAvatarId] ?? CATS_CATALOG[0];

  const handleToggleMute = () => {
    const next = !muted;
    setAudioMuted(next);
    setMuted(next);
    if (!next) sfx.pop();
  };

  return (
    <header className="no-print w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-3 md:px-6 pt-2.5 pb-1.5 flex items-center justify-between gap-2 shrink-0">
      {/* Clickable Child Profile Pill */}
      <button
        type="button"
        onClick={() => {
          sfx.pop();
          onOpenChildProfile();
        }}
        className="flex items-center gap-2 md:gap-3 bg-plum-900/90 hover:bg-plum-800/90 border border-candy-pink/35 rounded-2xl px-2 md:px-3 py-1 md:py-1.5 active:scale-95 transition-transform"
      >
        <div className="relative w-8 h-8 md:w-9 md:h-9 shrink-0">
          <NeocatArt card={avatarCard} className="w-8 h-8 md:w-9 md:h-9" />
          <span className="absolute -bottom-1 -right-1 bg-candy-pink text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-plum-950">
            {profile.level}
          </span>
        </div>
        <div className="flex flex-col min-w-[58px] md:min-w-[96px] text-left">
          <span className="text-[11px] md:text-xs text-purple-100 font-bold truncate max-w-[66px] md:max-w-[120px] leading-tight">
            {profile.childName || `${t.levelShort} ${profile.level}`}
          </span>
          <div className="w-full h-1.5 md:h-2 bg-plum-950 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-gradient-to-r from-candy-pink to-candy-purple rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </button>

      {/* Clickable Stars Pill */}
      <button
        type="button"
        onClick={() => {
          sfx.pop();
          onOpenAlbum();
        }}
        className="flex items-center gap-1.5 bg-plum-900/90 hover:bg-plum-800/90 border border-candy-gold/35 rounded-2xl px-3 md:px-4 py-1.5 active:scale-95 transition-transform"
      >
        <Star className="w-4 h-4 md:w-5 md:h-5 text-candy-gold fill-candy-gold" />
        <span className="font-bold text-sm md:text-base text-candy-gold">{profile.stars}</span>
      </button>

      {/* SVG Language Switcher + Sound Mute + Parent Gear */}
      <div className="flex items-center gap-1.5">
        <div className="flex bg-plum-900/90 border border-white/10 rounded-2xl p-1 gap-0.5">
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
                className={`px-2 md:px-2.5 py-1.5 rounded-xl flex items-center justify-center gap-1.5 transition-all ${
                  active
                    ? 'bg-candy-purple shadow ring-1 ring-white/40 text-white'
                    : 'opacity-55 hover:opacity-100 text-purple-200'
                }`}
              >
                <FlagIcon locale={code} className="w-5 h-3.5" />
                <span className="hidden md:inline text-xs font-bold uppercase">{code}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={handleToggleMute}
          aria-label="Toggle sound"
          className={`w-9 h-9 rounded-2xl bg-plum-900/90 border flex items-center justify-center active:scale-95 transition-transform ${
            muted
              ? 'border-rose-400/40 text-rose-300'
              : 'border-white/10 text-purple-200 hover:text-white'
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
          className="w-9 h-9 rounded-2xl bg-plum-900/90 border border-white/10 flex items-center justify-center text-purple-300/70 hover:text-white active:scale-95 transition-transform"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
