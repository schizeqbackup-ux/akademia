import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, Crown, Sparkles, Star, Trophy } from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { xpNeededForNextLevel } from '../../core/profileStore';
import { UI_TEXT } from '../../core/i18n';
import { CAT_BADGES } from '../../content/catBadges';
import { PRINCESS_CARDS } from '../../content/princessCatalog';
import { AvatarArt } from '../../shared/components/AvatarArt';
import { FlagIcon } from '../../shared/components/FlagIcon';
import { GameButton } from '../../shared/components/GameButton';
import { formatWordCount } from '../../shared/utils/text';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onOpenShop: () => void;
  onOpenBadges: () => void;
  onBack: () => void;
}

const LANG_ROWS: { code: Locale; label: string; bar: string }[] = [
  { code: 'pl', label: 'Polski', bar: 'from-pink-400 to-candy-pink' },
  { code: 'en', label: 'English', bar: 'from-purple-400 to-candy-purple' },
  { code: 'nl', label: 'Nederlands', bar: 'from-amber-300 to-candy-gold' },
];

export const ChildProfile: React.FC<Props> = ({
  profile,
  onOpenShop,
  onOpenBadges,
  onBack,
}) => {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onBack();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  const locale = profile.locale;
  const t = UI_TEXT[locale];
  const needed = xpNeededForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / needed) * 100));

  const princessCount = Object.keys(profile.princessCardTiers ?? {}).length;
  const badgeCount = Object.keys(profile.catBadgeTiers ?? {}).length;

  const maxSolved = Math.max(
    10,
    profile.stats.byLocale.pl.solved,
    profile.stats.byLocale.en.solved,
    profile.stats.byLocale.nl.solved
  );

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl mx-auto px-4 md:px-6 pb-5 pt-1 overflow-y-auto no-scrollbar">
      <div className="flex items-center justify-between mb-4 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <h1 className="text-xl font-bold text-white flex items-center gap-1.5">
          <Sparkles className="w-5 h-5 text-candy-pink" />
          {t.myProfile}
        </h1>
        <div className="w-11" />
      </div>

      <div className="flex flex-col md:grid md:grid-cols-12 md:gap-6 md:items-start">
        <div className="md:col-span-5">
          {/* Avatar & Level Card */}
          <div className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/50 rounded-[2rem] p-5 flex flex-col items-center text-center shadow-xl mb-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                sfx.pop();
                onOpenShop();
              }}
              className="relative"
              aria-label={t.changeAvatarHint}
            >
              <AvatarArt avatarId={profile.activeAvatarId} className="w-28 h-28" />
              <div className="absolute -bottom-1 -right-1 bg-candy-gold text-plum-950 font-bold text-sm px-3 py-0.5 rounded-full border-2 border-plum-900 shadow">
                {t.levelShort} {profile.level}
              </div>
            </motion.button>

            <h2 className="text-2xl font-bold text-white mt-3">
              {profile.childName || t.defaultChildName}
            </h2>

            <div className="w-full mt-3">
              <div className="flex justify-between text-xs font-bold text-purple-200 mb-1 px-1">
                <span>XP</span>
                <span>
                  {profile.xp} / {needed}
                </span>
              </div>
              <div className="w-full h-4 bg-plum-950 rounded-full overflow-hidden p-0.5 border border-white/10">
                <div
                  className="h-full bg-gradient-to-r from-candy-pink to-candy-purple rounded-full transition-all duration-500"
                  style={{ width: `${xpPct}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3 Clickable Collection Tiles */}
          <div className="grid grid-cols-3 gap-2.5 mb-4">
            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                sfx.pop();
                onOpenShop();
              }}
              className="bg-plum-900/90 hover:bg-plum-800/90 border-2 border-candy-gold/45 rounded-3xl p-3 flex flex-col items-center text-center shadow-lg transition-colors"
            >
              <Star className="w-7 h-7 text-candy-gold fill-candy-gold mb-1" />
              <span className="text-xl font-bold text-candy-gold">{profile.stars}</span>
              <span className="text-[11px] font-semibold text-purple-200">{t.statStars}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                sfx.pop();
                onOpenShop();
              }}
              className="bg-plum-900/90 hover:bg-plum-800/90 border-2 border-candy-pink/45 rounded-3xl p-3 flex flex-col items-center text-center shadow-lg transition-colors"
            >
              <Crown className="w-7 h-7 text-candy-pink mb-1" />
              <span className="text-xl font-bold text-white">
                {princessCount}/{PRINCESS_CARDS.length}
              </span>
              <span className="text-[11px] font-semibold text-purple-200">{t.statPrincesses}</span>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.93 }}
              onClick={() => {
                sfx.pop();
                onOpenBadges();
              }}
              className="bg-plum-900/90 hover:bg-plum-800/90 border-2 border-candy-mint/45 rounded-3xl p-3 flex flex-col items-center text-center shadow-lg transition-colors"
            >
              <Trophy className="w-7 h-7 text-candy-mint mb-1" />
              <span className="text-xl font-bold text-white">
                {badgeCount}/{CAT_BADGES.length}
              </span>
              <span className="text-[11px] font-semibold text-purple-200">{t.statBadges}</span>
            </motion.button>
          </div>
        </div>

        {/* Language Progress Bars */}
        <div className="md:col-span-7 bg-plum-900/90 border border-white/10 rounded-3xl p-4 md:p-5 space-y-3.5">
          <h3 className="text-sm font-bold uppercase tracking-wider text-purple-300">
            {t.myLanguages}
          </h3>
          {LANG_ROWS.map((row) => {
            const count = profile.stats.byLocale[row.code]?.solved ?? 0;
            const width = Math.max(count > 0 ? 10 : 0, Math.round((count / maxSolved) * 100));
            return (
              <div key={row.code}>
                <div className="flex items-center justify-between text-sm font-bold mb-1">
                  <span className="text-white flex items-center gap-2">
                    <FlagIcon locale={row.code} className="w-5 h-3.5" />
                    {row.label}
                  </span>
                  <span className="text-purple-200">
                    {formatWordCount(count, locale)}
                  </span>
                </div>
                <div className="w-full h-3.5 bg-plum-950 rounded-full overflow-hidden p-0.5">
                  <div
                    className={`h-full bg-gradient-to-r ${row.bar} rounded-full transition-all duration-500`}
                    style={{ width: `${width}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
