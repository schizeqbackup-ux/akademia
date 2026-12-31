import React, { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Check, Lock, Sparkles, Star, Trophy, UserCheck } from 'lucide-react';
import { CardSeriesId, CollectibleCard, Locale, PlayerProfile } from '../../core/types';
import { CAT_SERIES_META, CATS_CATALOG, REGULAR_CATS } from '../../content/catsCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { UI_TEXT } from '../../core/i18n';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onUnlockRandomCard: (cost: number, preferredSeries?: CardSeriesId) => CollectibleCard | null;
  onSelectAvatar: (cardId: string) => void;
  onBack: () => void;
}

const PACK_COST = 15;

export const CardAlbum: React.FC<Props> = ({
  profile,
  onUnlockRandomCard,
  onSelectAvatar,
  onBack,
}) => {
  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];

  const [activeSeries, setActiveSeries] = useState<CardSeriesId>('royal');
  const [selected, setSelected] = useState<CollectibleCard | null>(null);
  const [lockedPreview, setLockedPreview] = useState<CollectibleCard | null>(null);
  const [justWon, setJustWon] = useState<CollectibleCard | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (justWon || selected || lockedPreview) {
          setJustWon(null);
          setSelected(null);
          setLockedPreview(null);
        } else {
          onBack();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [justWon, selected, lockedPreview, onBack]);

  const unlockedSet = useMemo(() => new Set(profile.unlockedCardIds), [profile.unlockedCardIds]);

  const seriesCards = useMemo(
    () => CATS_CATALOG.filter((c) => c.series === activeSeries),
    [activeSeries]
  );

  const lockedRegularCards = useMemo(
    () => REGULAR_CATS.filter((c) => !unlockedSet.has(c.id)),
    [unlockedSet]
  );

  const canBuy = lockedRegularCards.length > 0 && profile.stars >= PACK_COST;
  const isTrophyTab = activeSeries === 'trophy';

  const handleOpenPack = () => {
    const won = onUnlockRandomCard(PACK_COST, isTrophyTab ? undefined : activeSeries);
    if (won) {
      sfx.fanfare();
      setJustWon(won);
      if (won.series !== activeSeries) {
        setActiveSeries(won.series);
      }
    } else {
      sfx.error();
    }
  };

  const rarityLabel = (r: CollectibleCard['rarity']) => {
    if (r === 'trophy') return t.rarityTrophy;
    if (r === 'magic') return t.rarityMagic;
    if (r === 'rare') return t.rarityRare;
    return t.rarityCommon;
  };

  const rarityBadgeStyle = (r: CollectibleCard['rarity']) => {
    if (r === 'trophy') return 'bg-gradient-to-r from-amber-300 to-yellow-500 text-plum-950';
    if (r === 'magic') return 'bg-candy-gold text-plum-950';
    if (r === 'rare') return 'bg-candy-purple text-white';
    return 'bg-plum-700 text-purple-200';
  };

  const modalCard = justWon ?? selected;
  const isCurrentAvatar = modalCard ? profile.activeAvatarId === modalCard.id : false;

  return (
    <div className="flex flex-col h-full w-full max-w-md md:max-w-4xl lg:max-w-5xl mx-auto px-4 md:px-6 pb-3 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-2.5 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="text-center">
          <h1 className="text-xl font-bold text-white flex items-center justify-center gap-1.5">
            <Sparkles className="w-5 h-5 text-candy-pink" />
            {t.albumTitle}
          </h1>
          <p className="text-xs text-purple-300 font-bold">
            {profile.unlockedCardIds.length} / {CATS_CATALOG.length}
          </p>
        </div>
        <div className="w-11" />
      </div>

      {/* 6 Series Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-2 mb-2 shrink-0">
        {CAT_SERIES_META.map((series) => {
          const allInSeries = CATS_CATALOG.filter((c) => c.series === series.id);
          const count = allInSeries.filter((c) => unlockedSet.has(c.id)).length;
          const active = activeSeries === series.id;
          return (
            <button
              key={series.id}
              type="button"
              onClick={() => {
                sfx.pop();
                setActiveSeries(series.id);
              }}
              className={`px-3 py-1.5 rounded-2xl text-xs font-bold whitespace-nowrap border-2 flex items-center gap-1.5 transition-all shrink-0 ${
                active
                  ? series.id === 'trophy'
                    ? 'bg-candy-gold text-plum-950 border-white shadow-md'
                    : 'bg-candy-pink text-white border-pink-200 shadow-md'
                  : 'bg-plum-900/90 text-purple-200 border-white/10'
              }`}
            >
              <span>{series.emoji}</span>
              <span>{series.title[locale]}</span>
              <span
                className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                  active ? 'bg-black/20' : 'bg-plum-950 text-purple-300'
                }`}
              >
                {count}/{allInSeries.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Top Action Banner (Draw Cat OR Trophy Info) */}
      <div className="mb-2.5 shrink-0">
        {isTrophyTab ? (
          <div className="bg-gradient-to-r from-amber-900/40 via-plum-900 to-amber-900/40 border-2 border-candy-gold/50 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
            <Trophy className="w-6 h-6 text-candy-gold shrink-0" />
            <p className="text-xs font-semibold text-amber-100 leading-snug">
              {t.trophyTabBanner}
            </p>
          </div>
        ) : lockedRegularCards.length === 0 ? (
          <div className="bg-plum-800/80 border border-candy-gold/40 rounded-2xl p-2.5 text-center text-sm font-bold text-candy-gold">
            {t.allUnlocked}
          </div>
        ) : (
          <GameButton
            variant={canBuy ? 'gold' : 'dark'}
            disabled={!canBuy}
            onClick={handleOpenPack}
            className="w-full py-2.5 text-base"
          >
            <Sparkles className="w-5 h-5" />
            {t.openMagicPack}
            <span className="flex items-center gap-1 bg-black/20 px-2.5 py-0.5 rounded-full text-sm">
              {PACK_COST} <Star className="w-3.5 h-3.5 fill-current" />
            </span>
          </GameButton>
        )}
      </div>

      {/* Series Cat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 md:gap-4 overflow-y-auto no-scrollbar pb-4 flex-1 content-start">
        {seriesCards.map((card) => {
          const unlocked = unlockedSet.has(card.id);
          const equipped = profile.activeAvatarId === card.id;
          const isHolo = card.rarity === 'magic' || card.rarity === 'trophy';

          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={{ scale: 0.96 }}
              onClick={() => {
                sfx.pop();
                if (unlocked) {
                  setSelected(card);
                } else if (card.unlockHint) {
                  setLockedPreview(card);
                }
              }}
              className={`relative rounded-3xl p-2.5 flex flex-col items-center justify-between border-2 overflow-hidden text-center ${
                unlocked
                  ? isHolo
                    ? 'bg-gradient-to-b from-plum-800 to-plum-950 border-candy-gold/75 shadow-lg shadow-candy-gold/15'
                    : 'bg-plum-900/90 border-candy-pink/40 shadow-lg'
                  : 'bg-plum-950/70 border-white/10 opacity-75'
              }`}
            >
              {unlocked && isHolo && (
                <div className="absolute inset-0 holo-shimmer pointer-events-none" />
              )}

              {equipped && (
                <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-candy-mint text-plum-950 flex items-center justify-center shadow z-20 border border-white">
                  <Check className="w-3.5 h-3.5 stroke-[3]" />
                </div>
              )}

              <span
                className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full mb-1 z-10 ${
                  unlocked ? rarityBadgeStyle(card.rarity) : 'bg-plum-800 text-purple-400'
                }`}
              >
                {unlocked ? rarityLabel(card.rarity) : card.series === 'trophy' ? '🏆' : '???'}
              </span>

              <div className="my-0.5 z-10">
                {unlocked ? (
                  <NeocatArt card={card} className="w-24 h-24" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-plum-900 flex items-center justify-center border border-white/5">
                    {card.series === 'trophy' ? (
                      <Trophy className="w-8 h-8 text-candy-gold/40" />
                    ) : (
                      <Lock className="w-8 h-8 text-purple-400/45" />
                    )}
                  </div>
                )}
              </div>

              <div className="font-bold text-xs text-white leading-tight z-10 mt-1 line-clamp-2">
                {unlocked ? card.name[locale] : card.unlockHint ? card.unlockHint[locale] : '???'}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Unlocked Card Detail / Just Won Modal */}
      <AnimatePresence>
        {modalCard && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => {
              setSelected(null);
              setJustWon(null);
            }}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.72, rotateY: 90 }}
              animate={{ scale: 1, rotateY: 0 }}
              exit={{ scale: 0.8, opacity: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xs bg-gradient-to-b from-plum-800 to-plum-950 border-4 border-candy-gold rounded-[2rem] p-6 flex flex-col items-center text-center shadow-2xl overflow-hidden"
            >
              {(modalCard.rarity === 'magic' || modalCard.rarity === 'trophy') && (
                <div className="absolute inset-0 holo-shimmer pointer-events-none" />
              )}

              {justWon && (
                <div className="text-xs font-bold uppercase tracking-widest text-candy-gold mb-2 z-10">
                  ✨ {t.newCardUnlocked} ✨
                </div>
              )}

              <NeocatArt card={modalCard} className="w-40 h-40 z-10" />
              <h2 className="text-2xl font-bold text-white mt-3 z-10">
                {modalCard.name[locale]}
              </h2>
              <p className="text-sm text-pink-200 mt-1 z-10">
                {modalCard.tagline[locale]}
              </p>

              <div className="w-full space-y-2 mt-5 z-10">
                <GameButton
                  variant={isCurrentAvatar ? 'mint' : 'purple'}
                  onClick={() => {
                    sfx.success();
                    onSelectAvatar(modalCard.id);
                  }}
                  className="w-full py-2.5 text-sm"
                >
                  <UserCheck className="w-4 h-4" />
                  {isCurrentAvatar ? t.activeAvatarBadge : t.setAsAvatar}
                </GameButton>

                <GameButton
                  variant="pink"
                  onClick={() => {
                    setSelected(null);
                    setJustWon(null);
                  }}
                  className="w-full py-2.5 text-sm"
                >
                  OK ✨
                </GameButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Locked Trophy Hint Modal */}
      <AnimatePresence>
        {lockedPreview && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLockedPreview(null)}
            className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs bg-plum-900 border-2 border-candy-gold/60 rounded-3xl p-5 text-center shadow-2xl"
            >
              <div className="w-16 h-16 rounded-full bg-plum-950 border border-candy-gold/40 mx-auto mb-3 flex items-center justify-center">
                <Trophy className="w-8 h-8 text-candy-gold" />
              </div>
              <h3 className="text-lg font-bold text-candy-gold">{lockedPreview.name[locale]}</h3>
              <p className="text-sm text-purple-100 mt-2">
                {lockedPreview.unlockHint?.[locale]}
              </p>
              <GameButton
                variant="gold"
                onClick={() => setLockedPreview(null)}
                className="w-full py-2.5 mt-4 text-sm"
              >
                OK
              </GameButton>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
