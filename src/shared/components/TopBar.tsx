import React from 'react';
import { Settings, Star, Sparkles } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { xpNeededForNextLevel } from '../../core/profileStore';
import { UI_TEXT } from '../../core/i18n';
import { sfx } from '../utils/audio';

interface TopBarProps {
  profile: PlayerProfile;
  onChangeLocale: (locale: Locale) => void;
  onOpenChildProfile: () => void;
  onOpenParent: () => void;
}

const FLAGS: { code: Locale; label: string; flag: string }[] = [
  { code: 'pl', label: 'PL', flag: '🇵🇱' },
  { code: 'en', label: 'EN', flag: '🇬🇧' },
  { code: 'nl', label: 'NL', flag: '🇳🇱' },
];

export const TopBar: React.FC<TopBarProps> = ({
  profile,
  onChangeLocale,
  onOpenChildProfile,
  onOpenParent,
}) => {
  const t = UI_TEXT[profile.locale];
  const needed = xpNeededForNextLevel(profile.level);
  const pct = Math.min(100, Math.round((profile.xp / needed) * 100));

  return (
    <header className="no-print w-full px-3 pt-3 pb-2 flex items-center justify-between gap-2 shrink-0">
      {/* Clickable Child Profile Pill (Level + XP) */}
      <button
        type="button"
        onClick={() => {
          sfx.pop();
          onOpenChildProfile();
        }}
        className="flex items-center gap-2 bg-plum-900/90 hover:bg-plum-800/90 border border-candy-pink/30 rounded-2xl px-2.5 py-1.5 active:scale-95 transition-transform"
      >
        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-candy-pink to-candy-purple flex items-center justify-center font-bold text-sm shadow-inner">
          {profile.level}
        </div>
        <div className="flex flex-col min-w-[68px] text-left">
          <div className="flex items-center justify-between text-[11px] text-purple-200 font-semibold">
            <span className="truncate max-w-[64px]">
              {profile.childName || `${t.levelShort} ${profile.level}`}
            </span>
            <Sparkles className="w-3 h-3 text-candy-pink shrink-0 ml-0.5" />
          </div>
          <div className="w-full h-2 bg-plum-950 rounded-full overflow-hidden mt-0.5">
            <div
              className="h-full bg-gradient-to-r from-candy-pink to-candy-purple rounded-full transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </button>

      {/* Stars */}
      <div className="flex items-center gap-1.5 bg-plum-900/90 border border-candy-gold/30 rounded-2xl px-3 py-1.5">
        <Star className="w-5 h-5 text-candy-gold fill-candy-gold" />
        <span className="font-bold text-base text-candy-gold">{profile.stars}</span>
      </div>

      {/* Language Switcher + Parent Gear */}
      <div className="flex items-center gap-1.5">
        <div className="flex bg-plum-900/90 border border-white/10 rounded-2xl p-1 gap-0.5">
          {FLAGS.map((f) => {
            const active = profile.locale === f.code;
            return (
              <button
                key={f.code}
                type="button"
                onClick={() => {
                  sfx.pop();
                  onChangeLocale(f.code);
                }}
                className={`px-2 py-1 rounded-xl text-xs font-bold transition-all ${
                  active
                    ? 'bg-candy-purple text-white shadow'
                    : 'text-purple-300/70 hover:text-white'
                }`}
              >
                <span className="mr-0.5">{f.flag}</span>
                <span className="hidden sm:inline">{f.label}</span>
              </button>
            );
          })}
        </div>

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
