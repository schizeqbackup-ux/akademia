import React from 'react';
import { CardTier, EquippedOutfit, ItemFinish } from '../../core/types';
import { CAT_CARD_BY_ID } from '../../content/catAlbum';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from './AnimatedKitty';

interface Props {
  avatarId: string;
  outfit?: EquippedOutfit;
  catTier?: CardTier;
  itemFinishes?: Record<string, ItemFinish>;
  className?: string;
}

export const AvatarArt: React.FC<Props> = ({
  avatarId,
  outfit,
  catTier = 1,
  itemFinishes,
  className = 'w-12 h-12',
}) => {
  if (avatarId === 'custom-kitty' && outfit) {
    return (
      <div className={`${className} rounded-full overflow-hidden border-2 border-candy-pink/70 bg-plum-950 shadow-inner shrink-0`}>
        <AnimatedKitty
          outfit={outfit}
          catTier={catTier}
          itemFinishes={itemFinishes}
          headOnly
          showScene={false}
          animate={false}
        />
      </div>
    );
  }

  const cat = CAT_CARD_BY_ID[avatarId] ?? CAT_CARD_BY_ID['cat-royal-1'];
  return <NeocatArt visual={cat.visual} finish={itemFinishes?.[avatarId]} className={className} />;
};
