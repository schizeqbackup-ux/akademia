import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Lock, Sparkles, Star } from 'lucide-react';
import { CollectibleCard, Locale, PlayerProfile } from '../../core/types';
import { CARDS_CATALOG } from '../../content/packs';
import { UI_TEXT } from '../../core/i18n';
import { Illustration } from '../../content/illustrations';
import { GameButton } from '../../shared/components/GameButton';
import { sfx } from '../../shared/utils/audio';

interface Props {
  profile: PlayerProfile;
  onUnlockRandomCard: (cost: number) => CollectibleCard | null;
  onBack: () => void;
}

const PACK_COST = 15;

export const CardAlbum: React.FC<Props> = ({
  profile,
  onUnlockRandomCard,
  onBack,
}) => {
  const locale: Locale = profile.locale;
  const t = UI_TEXT[locale];
  const [selected, setSelected] = useState<CollectibleCard | null>(null);
  const [justWon, setJustWon] = useState<CollectibleCard | null>(null);

  const lockedCards = CARDS_CATALOG.filter(
    (c) => !profile.unlockedCardIds.includes(c.id)
  );
  const canBuy = lockedCards.length > 0 && profile.stars >= PACK_COST;

  const handleOpenPack = () => {
    const won = onUnlockRandomCard(PACK_COST);
    if (won) {
      sfx.fanfare();
      setJustWon(won);
    } else {
      sfx.error();
    }
  };

  const rarityLabel = (r: CollectibleCard['rarity']) => {
    if (r === 'magic') return t.rarityMagic;
    if (r === 'rare') return t.rarityRare;
    return t.rarityCommon;
  };

  const rarityBadgeStyle = (r: CollectibleCard['rarity']) => {
    if (r === 'magic') return 'bg-candy-gold text-plum-950';
    if (r === 'rare') return 'bg-candy-purple text-white';
    return 'bg-plum-700 text-purple-200';
  };

  return (
    <div className="flex flex-col h-full w-full max-w-md mx-auto px-4 pb-4 pt-1 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3 shrink-0">
        <GameButton variant="dark" onClick={onBack} className="px-3 py-2">
          <ArrowLeft className="w-5 h-5" />
        </GameButton>
        <div className="text-center">
          <h1 className="text-xl font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-5 h-5 text-candy-pink" />
            {t.albumTitle}
          </h1>
          <p className="text-xs text-purple-300 font-semibold">
            {profile.unlockedCardIds.length} / {CARDS_CATALOG.length}
          </p>
        </div>
        <div className="w-11" />
      </div>

      {/* Buy Mystery Card CTA */}
      <div className="mb-3 shrink-0">
        {lockedCards.length === 0 ? (
          <div className="bg-plum-800/80 border border-candy-gold/40 rounded-2xl p-3 text-center text-sm font-bold text-candy-gold">
            {t.allUnlocked}
          </div>
        ) : (
          <GameButton
            variant={canBuy ? 'gold' : 'dark'}
            disabled={!canBuy}
            onClick={handleOpenPack}
            className="w-full py-3 text-base"
          >
            <Sparkles className="w-5 h-5" />
            {t.openMagicPack}
            <span className="flex items-center gap-1 bg-black/20 px-2.5 py-0.5 rounded-full text-sm">
              {PACK_COST} <Star className="w-3.5 h-3.5 fill-current" />
            </span>
          </GameButton>
        )}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-2 gap-3 overflow-y-auto no-scrollbar pb-4 flex-1">
        {CARDS_CATALOG.map((card) => {
          const unlocked = profile.unlockedCardIds.includes(card.id);
          return (
            <motion.button
              key={card.id}
              type="button"
              whileTap={unlocked ? { scale: 0.96 } : undefined}
              onClick={() => {
                if (unlocked) {
                  sfx.pop();
                  setSelected(card);
                }
              }}
              className={`relative rounded-3xl p-3 flex flex-col items-center justify-between border-2 overflow-hidden text-center ${
                unlocked
                  ? card.rarity === 'magic'
                    ? 'bg-gradient-to-b from-plum-800 to-plum-950 border-candy-gold/70 shadow-lg shadow-candy-gold/15'
                    : 'bg-plum-900/90 border-candy-pink/40 shadow-lg'
                  : 'bg-plum-950/70 border-white/10 opacity-70'
              }`}
            >
              {unlocked && card.rarity === 'magic' && (
                <div className="absolute inset-0 holo-shimmer pointer-events-none" />
              )}

              <span
                className={`text-[10px] uppercase tracking-wider font-bold px-2.5 py-0.5 rounded-full mb-1 z-10 ${
                  unlocked ? rarityBadgeStyle(card.rarity) : 'bg-plum-800 text-purple-400'
                }`}
              >
                {unlocked ? rarityLabel(card.rarity) : '???'}
              </span>

              <div className="my-1 z-10">
                {unlocked ? (
                  <Illustration id={card.illustrationId} className="w-24 h-24" />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-plum-900 flex items-center justify-center border border-white/5">
                    <Lock className="w-8 h-8 text-purple-400/50" />
                  </div>
                )}
              </div>

              <div className="font-bold text-sm text-white leading-tight z-10 mt-1">
                {unlocked ? card.name[locale] : '???'}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Card Detail / Just Won Modal */}
      <AnimatePresence>
        {(selected || justWon) && (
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
            {(() => {
              const card = justWon ?? selected!;
              return (
                <motion.div
                  initial={{ scale: 0.7, rotateY: 90 }}
                  animate={{ scale: 1, rotateY: 0 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 260, damping: 20 }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative w-full max-w-xs bg-gradient-to-b from-plum-800 to-plum-950 border-4 border-candy-gold rounded-[2rem] p-6 flex flex-col items-center text-center shadow-2xl overflow-hidden"
                >
                  {card.rarity === 'magic' && (
                    <div className="absolute inset-0 holo-shimmer pointer-events-none" />
                  )}
                  {justWon && (
                    <div className="text-xs font-bold uppercase tracking-widest text-candy-gold mb-2 z-10">
                      ✨ {t.newCardUnlocked} ✨
                    </div>
                  )}
                  <Illustration id={card.illustrationId} className="w-40 h-40 z-10" />
                  <h2 className="text-2xl font-bold text-white mt-3 z-10">
                    {card.name[locale]}
                  </h2>
                  <p className="text-sm text-pink-200 mt-1 z-10">
                    {card.tagline[locale]}
                  </p>
                  <GameButton
                    variant="pink"
                    onClick={() => {
                      setSelected(null);
                      setJustWon(null);
                    }}
                    className="w-full py-2.5 mt-5 z-10"
                  >
                    OK ✨
                  </GameButton>
                </motion.div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
