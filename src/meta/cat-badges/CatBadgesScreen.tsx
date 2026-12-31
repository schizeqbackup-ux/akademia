import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Lock, Sparkles, Trophy, UserCheck } from 'lucide-react';
import { CardTier, CatBadgeDef, Locale, PlayerProfile } from '../../core/types';
import {
  CAT_BADGES,
  getCatBadgeProgress,
  TIER_STAR_REWARDS,
} from '../../content/catBadges';
import { NeocatArt } from '../../content/NeocatArt';
import {
  CardFrame,
  getTierBadgeClasses,
  getTierLabel,
} from '../../shared/components/CardFrame';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onSelectAvatar: (badgeId: string) => void;
  onBack: () => void;
}

export const CatBadgesScreen: React.FC<Props> = ({
  profile,
  onSelectAvatar,
  onBack,
}) => {
  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];
  const [selected, setSelected] = useState<CatBadgeDef | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (selected) setSelected(null);
        else onBack();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected, onBack]);

  const unlockedCount = Object.keys(profile.catBadgeTiers ?? {}).length;

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="text-center">
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center justify-center gap-1.5">
            <Trophy className="w-5 h-5 text-candy-gold" />
            {t.catBadgesTitle}
          </h1>
          <p className="text-xs text-purple-300 font-bold">
            {unlockedCount} / {CAT_BADGES.length}
          </p>
        </div>
        <div className="w-11" />
      </div>

      {/* Info pill */}
      <div className="bg-plum-900/80 border border-candy-gold/30 rounded-2xl px-3.5 py-2 mb-3 text-center text-xs font-semibold text-purple-200 shrink-0">
        {t.catBadgesBanner}
      </div>

      {/* Responsive Grid: 2 cols mobile, 3 sm, 4 md */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-4 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {CAT_BADGES.map((badge) => {
          const tier = (profile.catBadgeTiers?.[badge.id] ?? 0) as 0 | CardTier;
          const progress = getCatBadgeProgress(badge.id, profile);
          const nextIdx = (tier < 4 ? tier : 3) as 0 | 1 | 2 | 3;
          const nextThreshold = badge.thresholds[nextIdx];
          const pct = Math.min(100, Math.round((progress / Math.max(1, nextThreshold)) * 100));
          const equipped = profile.activeAvatarId === badge.id;

          return (
            <motion.button
              key={badge.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                sfx.pop();
                setSelected(badge);
              }}
              className="text-left focus:outline-none"
            >
              <CardFrame tier={tier} locale={locale} className="h-full">
                <div className="relative z-10 p-2.5 flex flex-col items-center justify-between text-center h-full w-full">
                  {equipped && (
                    <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow border border-white">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  <span
                    className={`text-[10px] uppercase tracking-wider px-2.5 py-0.5 rounded-full mb-1 ${
                      tier > 0
                        ? getTierBadgeClasses(tier as CardTier)
                        : 'bg-plum-800 text-purple-400 font-bold'
                    }`}
                  >
                    {tier > 0 ? getTierLabel(tier as CardTier, locale) : '???'}
                  </span>

                  <div className="my-0.5">
                    {tier > 0 ? (
                      <NeocatArt
                        visual={badge.visual}
                        imageUrl={badge.imageUrl}
                        isGoldRing={tier >= 3}
                        className="w-20 h-20 md:w-24 md:h-24"
                      />
                    ) : (
                      <div className="w-20 h-20 md:w-24 md:h-24 rounded-full bg-plum-900/90 flex items-center justify-center border border-white/5">
                        <Lock className="w-7 h-7 text-purple-400/45" />
                      </div>
                    )}
                  </div>

                  <div className="font-bold text-xs md:text-sm text-white leading-tight mt-1">
                    {badge.name[locale]}
                  </div>

                  {/* Progress bar to next tier */}
                  <div className="w-full mt-2">
                    <div className="flex items-center justify-between text-[10px] font-bold text-purple-200/85 mb-0.5 px-0.5">
                      <span className="truncate max-w-[70%]">{badge.taskLabel[locale]}</span>
                      <span>
                        {tier === 4 ? 'MAX ✨' : `${progress}/${nextThreshold}`}
                      </span>
                    </div>
                    <div className="w-full h-1.5 bg-plum-950 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          tier === 4
                            ? 'rainbow-border'
                            : tier === 3
                            ? 'bg-candy-gold'
                            : tier === 2
                            ? 'bg-slate-200'
                            : 'bg-candy-pink'
                        }`}
                        style={{ width: `${tier === 4 ? 100 : pct}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardFrame>
            </motion.button>
          );
        })}
      </div>

      {/* Badge Detail Modal (shows all 4 scaling tiers) */}
      <AnimatePresence>
        {selected && (() => {
          const tier = (profile.catBadgeTiers?.[selected.id] ?? 0) as 0 | CardTier;
          const progress = getCatBadgeProgress(selected.id, profile);
          const isCurrentAvatar = profile.activeAvatarId === selected.id;

          return (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelected(null)}
              className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-5"
            >
              <motion.div
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                exit={{ scale: 0.85, opacity: 0 }}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-xs"
              >
                <CardFrame tier={tier} locale={locale} className="w-full">
                  <div className="relative z-10 p-5 flex flex-col items-center text-center w-full">
                    {tier > 0 && (
                      <span
                        className={`text-[11px] uppercase tracking-wider px-3 py-0.5 rounded-full mb-2 ${getTierBadgeClasses(
                          tier as CardTier
                        )}`}
                      >
                        {getTierLabel(tier as CardTier, locale)}
                      </span>
                    )}

                    {tier > 0 ? (
                      <NeocatArt
                        visual={selected.visual}
                        imageUrl={selected.imageUrl}
                        isGoldRing={tier >= 3}
                        className="w-32 h-32"
                      />
                    ) : (
                      <div className="w-28 h-28 rounded-full bg-plum-900 flex items-center justify-center border border-white/10 my-2">
                        <Lock className="w-10 h-10 text-purple-400/50" />
                      </div>
                    )}

                    <h2 className="text-xl font-bold text-white mt-2">
                      {selected.name[locale]}
                    </h2>
                    <p className="text-xs text-purple-200 mt-0.5">
                      {selected.taskLabel[locale]}: <strong>{progress}</strong>
                    </p>

                    {/* 4-tier milestone ladder */}
                    <div className="w-full grid grid-cols-4 gap-1.5 mt-4">
                      {([1, 2, 3, 4] as CardTier[]).map((lvl) => {
                        const req = selected.thresholds[lvl - 1];
                        const reached = tier >= lvl;
                        return (
                          <div
                            key={lvl}
                            className={`rounded-xl p-1.5 border text-center ${
                              reached
                                ? 'bg-plum-800/90 border-candy-mint/60'
                                : 'bg-plum-950/75 border-white/10 opacity-60'
                            }`}
                          >
                            <div
                              className={`text-[9px] uppercase px-1 py-0.5 rounded-md mb-1 truncate ${getTierBadgeClasses(
                                lvl
                              )}`}
                            >
                              {getTierLabel(lvl, locale)}
                            </div>
                            <div className="text-xs font-bold text-white">{req}</div>
                            <div className="text-[9px] font-bold text-candy-gold">
                              +{TIER_STAR_REWARDS[lvl]}⭐
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    <div className="w-full space-y-2 mt-4">
                      {tier > 0 && (
                        <GameButton
                          variant={isCurrentAvatar ? 'mint' : 'purple'}
                          onClick={() => {
                            sfx.success();
                            onSelectAvatar(selected.id);
                          }}
                          className="w-full py-2.5 text-sm"
                        >
                          <UserCheck className="w-4 h-4" />
                          {isCurrentAvatar ? t.activeAvatarBadge : t.setAsAvatar}
                        </GameButton>
                      )}

                      <GameButton
                        variant="pink"
                        onClick={() => setSelected(null)}
                        className="w-full py-2.5 text-sm"
                      >
                        <Sparkles className="w-4 h-4" />
                        OK
                      </GameButton>
                    </div>
                  </div>
                </CardFrame>
              </motion.div>
            </motion.div>
          );
        })()}
      </AnimatePresence>
    </div>
  );
};
