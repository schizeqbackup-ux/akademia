import React from 'react';
import { EquippedOutfit } from '../../core/types';
import { CAT_CARD_BY_ID } from '../../content/catAlbum';
import { NeocatArt } from '../../content/NeocatArt';
import { AnimatedKitty } from './AnimatedKitty';

interface Props {
  avatarId: string;
  outfit?: EquippedOutfit;
  className?: string;
}

export const AvatarArt: React.FC<Props> = ({
  avatarId,
  outfit,
  className = 'w-12 h-12',
}) => {
  if (avatarId === 'custom-kitty' && outfit) {
    return (
      <div className={`${className} rounded-full overflow-hidden border-2 border-candy-pink/70 bg-plum-950 shadow-inner shrink-0`}>
        <AnimatedKitty outfit={outfit} headOnly showScene={false} animate={false} />
      </div>
    );
  }

  const cat = CAT_CARD_BY_ID[avatarId] ?? CAT_CARD_BY_ID['cat-royal-1'];
  return <NeocatArt visual={cat.visual} className={className} />;
};
