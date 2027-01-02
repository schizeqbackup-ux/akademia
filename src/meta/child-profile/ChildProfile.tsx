import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Cat,
  Check,
  Gift,
  Pencil,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { Locale, PlayerProfile } from '../../core/types';
import { UI_TEXT } from '../../core/i18n';
import { xpNeededForNextLevel } from '../../core/profileStore';
import { CAT_CARDS } from '../../content/catAlbum';
import { DRESS_ITEMS } from '../../content/fashionCatalog';
import {
  DICTIONARY_WORDS,
  getUnlockedWordLevel,
} from '../../content/dictionary';
import { AvatarArt } from '../../shared/components/AvatarArt';
import { RainbowXpBar } from '../../shared/components/RainbowXpBar';
import { FlagIcon } from '../../shared/components/FlagIcon';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';
import { ACHIEVEMENTS, ACHIEVEMENT_TIERS, getAchievementTier } from '../../content/achievements';

interface Props {
  profile: PlayerProfile;
  onUpdateName: (name: string) => void;
  onClaimAchievement?: (key: string, rewardStars: number) => void;
  onOpenCatAlbum: () => void;
  onOpenFashionShop: () => void;
  onBack: () => void;
}

const LOCALE_META: { id: Locale; label: string }[] = [
  { id: 'pl', label: 'Polski' },
  { id: 'en', label: 'English' },
  { id: 'nl', label: 'Nederlands' },
];

export const ChildProfile: React.FC<Props> = ({
  profile,
  onUpdateName,
  onClaimAchievement,
  onOpenCatAlbum,
  onOpenFashionShop,
  onBack,
}) => {
  const locale = profile.locale;
  const t = UI_TEXT[locale];

  const [editingName, setEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.childName);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (editingName) {
          setEditingName(false);
          setNameDraft(profile.childName);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [editingName, profile.childName, onBack]);

  const needed = xpNeededForNextLevel(profile.level);
  const xpPct = Math.min(100, Math.round((profile.xp / needed) * 100));

  const catsCount = Object.keys(profile.catCardTiers ?? {}).length;
  const totalFashionUnlockable = DRESS_ITEMS.filter((i) => !i.starter).length;
  const fashionCount = (profile.unlockedFashionIds ?? []).length;
  const totalWords = DICTIONARY_WORDS.length;

  const commitName = () => {
    sfx.success();
    onUpdateName(nameDraft.trim());
    setEditingName(false);
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-7xl 2xl:max-w-[1480px] mx-auto px-4 md:px-6 pb-5 pt-1 overflow-y-auto no-scrollbar">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <h1 className="text-lg md:text-xl font-bold text-white flex items-center gap-1.5 bg-plum-900/90 border border-white/20 rounded-2xl px-4 py-1.5 shadow-md">
          <Sparkles className="w-5 h-5 text-candy-pink" />
          {t.myProfile}
        </h1>
        <div className="w-11" />
      </div>

      {/* Main 2-column grid on PC */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
        {/* Left: Hero Avatar + Inline Editable Name + Rainbow XP + 3 Stats */}
        <div className="md:col-span-6 space-y-3">
          <div className="bg-gradient-to-b from-plum-800 to-plum-900 border-2 border-candy-pink/50 rounded-[2rem] p-5 flex flex-col items-center text-center shadow-xl">
            <motion.button
              type="button"
              whileTap={{ scale: 0.94 }}
              onClick={() => {
                sfx.pop();
                onOpenCatAlbum();
              }}
              className="relative"
            >
              <AvatarArt
                avatarId={profile.activeAvatarId}
                outfit={profile.equippedOutfit}
                catTier={profile.catCardTiers?.[profile.equippedOutfit.catId] ?? 1}
                itemFinishes={profile.itemFinishes}
                className="w-24 h-24 md:w-28 md:h-28"
              />
              <span className="absolute -bottom-1 -right-2 bg-candy-gold text-plum-950 text-xs font-extrabold px-2.5 py-0.5 rounded-full border-2 border-plum-900 shadow">
                {t.levelShort} {profile.level}
              </span>
            </motion.button>

            {/* Editable Child Name with Pencil icon */}
            <div className="mt-3 flex items-center justify-center gap-2 w-full">
              {editingName ? (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    commitName();
                  }}
                  className="flex items-center gap-1.5 w-full max-w-[240px]"
                >
                  <input
                    type="text"
                    autoFocus
                    maxLength={20}
                    value={nameDraft}
                    onChange={(e) => setNameDraft(e.target.value)}
                    placeholder={t.defaultChildName}
                    className="flex-1 min-w-0 px-3 py-1.5 rounded-xl bg-plum-950 border-2 border-candy-pink text-base font-bold text-white text-center outline-none"
                  />
                  <button
                    type="submit"
                    className="w-9 h-9 rounded-xl bg-candy-mint text-plum-950 flex items-center justify-center shrink-0 active:scale-90"
                    aria-label="Save"
                  >
                    <Check className="w-5 h-5 stroke-[3]" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameDraft(profile.childName);
                    }}
                    className="w-9 h-9 rounded-xl bg-plum-950 text-purple-300 flex items-center justify-center shrink-0 active:scale-90"
                    aria-label="Cancel"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </form>
              ) : (
                <>
                  <h2 className="text-2xl font-extrabold text-white">
                    {profile.childName || t.defaultChildName}
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      sfx.pop();
                      setNameDraft(profile.childName);
                      setEditingName(true);
                    }}
                    aria-label="Edit name"
                    className="w-8 h-8 rounded-xl bg-plum-950/80 hover:bg-candy-pink/30 border border-white/15 text-pink-200 flex items-center justify-center active:scale-90 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                </>
              )}
            </div>

            {/* Large Rainbow XP Bar */}
            <div className="w-full mt-2">
              <RainbowXpBar pct={xpPct} variant="large" />
              <div className="flex justify-center gap-2 text-xs font-bold text-purple-200 mt-1">
                <span>XP</span>
                <span className="text-candy-gold">
                  {profile.xp} / {needed}
                </span>
              </div>
            </div>
          </div>

          {/* 3 Visual Stat Pills */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="bg-plum-900/90 border-2 border-candy-gold/45 rounded-3xl p-3 flex flex-col items-center text-center">
              <Star className="w-6 h-6 text-candy-gold fill-candy-gold mb-1" />
              <div className="text-xl font-extrabold text-white">{profile.stars}</div>
              <div className="text-[11px] font-bold text-purple-300">⭐</div>
            </div>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                onOpenCatAlbum();
              }}
              className="bg-plum-900/90 border-2 border-candy-pink/45 rounded-3xl p-3 flex flex-col items-center text-center"
            >
              <Cat className="w-6 h-6 text-candy-pink mb-1" />
              <div className="text-xl font-extrabold text-white">
                {catsCount}/{CAT_CARDS.length}
              </div>
              <div className="text-[11px] font-bold text-purple-300">🐱</div>
            </motion.button>

            <motion.button
              type="button"
              whileTap={{ scale: 0.95 }}
              onClick={() => {
                sfx.pop();
                onOpenFashionShop();
              }}
              className="bg-plum-900/90 border-2 border-candy-mint/45 rounded-3xl p-3 flex flex-col items-center text-center"
            >
              <Gift className="w-6 h-6 text-candy-mint mb-1" />
              <div className="text-xl font-extrabold text-white">
                {fashionCount}/{totalFashionUnlockable}
              </div>
              <div className="text-[11px] font-bold text-purple-300">👗</div>
            </motion.button>
          </div>
        </div>

        {/* Language progress bars */}
        <div className="md:col-span-6 bg-plum-900/90 border border-white/10 rounded-[2rem] p-5 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold uppercase tracking-wider text-purple-200">
            {t.myLanguages}
          </h3>

          <div className="space-y-4">
            {LOCALE_META.map((loc) => {
              const mastered = (profile.masteredWords?.[loc.id] ?? []).length;
              const pct = Math.min(100, Math.round((mastered / totalWords) * 100));
              const unlockedLvl = getUnlockedWordLevel(
                loc.id,
                profile.masteredWords?.[loc.id] ?? [],
                profile.unlockAllWordLevels
              );

              return (
                <div key={loc.id} className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm font-bold">
                    <div className="flex items-center gap-2 text-white">
                      <FlagIcon locale={loc.id} className="w-6 h-4" />
                      <span>{loc.label}</span>
                      <span className="text-[10px] font-extrabold bg-candy-purple/40 text-purple-200 px-2 py-0.5 rounded-full">
                        P{unlockedLvl}
                      </span>
                    </div>
                    <span className="text-candy-gold">
                      {mastered} / {totalWords}
                    </span>
                  </div>
                  <div className="w-full h-3.5 bg-plum-950 rounded-full overflow-hidden p-0.5 border border-white/10">
                    <div
                      className="h-full bg-gradient-to-r from-candy-pink via-candy-gold to-candy-mint rounded-full transition-all duration-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        {/* Achievements Card (12 cards x 4 tiers, +5⭐ claim) */}
        <div className="md:col-span-12 bg-plum-900/90 border border-candy-gold/35 rounded-3xl p-4 shadow-xl min-w-0">
          <h3 className="text-sm font-bold uppercase tracking-wider text-candy-gold mb-3">
            🏆 {profile.locale === 'pl' ? 'Osiągnięcia' : profile.locale === 'nl' ? 'Prestaties' : 'Achievements'}
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5">
            {ACHIEVEMENTS.map((def) => {
              const val = def.getValue(profile);
              const tier = getAchievementTier(def, val);
              const tierMeta = ACHIEVEMENT_TIERS[tier];
              const nextThreshold = tier < 4 ? def.thresholds[Math.min(tier, 3)] : def.thresholds[3];
              const pct = Math.min(100, Math.round((val / Math.max(1, nextThreshold)) * 100));
              const claimedSet = new Set(profile.claimedAchievements ?? []);
              let nextClaimKey: string | null = null;
              for (let t = 1; t <= tier; t++) {
                const k = `${def.id}:t${t}`;
                if (!claimedSet.has(k)) {
                  nextClaimKey = k;
                  break;
                }
              }
              return (
                <div
                  key={def.id}
                  className={`rounded-2xl p-3 border-2 ${tierMeta.border} ${tierMeta.bg} flex flex-col gap-1.5`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="text-2xl shrink-0">{def.emoji}</span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-white truncate">{def.title[profile.locale]}</div>
                        <div className="text-[10px] leading-snug text-purple-100/85">{def.description[profile.locale]}</div>
                        <div className="text-[10px] font-bold text-purple-200">
                          {tierMeta.label[profile.locale]} · {val}/{nextThreshold}
                        </div>
                      </div>
                    </div>
                    {nextClaimKey && onClaimAchievement && (
                      <button
                        type="button"
                        onClick={() => {
                          sfx.fanfare();
                          onClaimAchievement(nextClaimKey!, 5);
                        }}
                        className="shrink-0 px-2 py-1 rounded-xl bg-candy-gold text-plum-950 text-[10px] font-extrabold shadow active:scale-95"
                      >
                        +5⭐
                      </button>
                    )}
                  </div>
                  <div className="w-full h-1.5 rounded-full bg-plum-950/80 overflow-hidden">
                    <div className="h-full bg-gradient-to-r from-candy-pink to-candy-gold" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
