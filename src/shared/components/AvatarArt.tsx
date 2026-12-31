import React from 'react';
import { CAT_BADGE_BY_ID, CAT_BADGES } from '../../content/catBadges';
import { PRINCESS_BY_ID } from '../../content/princessCatalog';
import { NeocatArt } from '../../content/NeocatArt';
import { PrincessArt } from '../../content/PrincessArt';

interface Props {
  avatarId: string;
  className?: string;
}

export const AvatarArt: React.FC<Props> = ({ avatarId, className = 'w-12 h-12' }) => {
  const princess = PRINCESS_BY_ID[avatarId];
  if (princess) {
    return <PrincessArt card={princess} className={className} hideCrown />;
  }
  const cat = CAT_BADGE_BY_ID[avatarId] ?? CAT_BADGES[0];
  return <NeocatArt visual={cat.visual} imageUrl={cat.imageUrl} className={className} />;
};
