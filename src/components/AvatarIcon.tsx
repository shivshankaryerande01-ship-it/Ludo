import React from 'react';
import { Crown, Dices, Gem, Shield, Star, Zap } from 'lucide-react';
import { DEFAULT_AVATARS } from '../game/constants';

interface AvatarIconProps {
  avatarId: string;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const AvatarIcon: React.FC<AvatarIconProps> = ({
  avatarId,
  size = 'md',
  className = '',
}) => {
  const meta = DEFAULT_AVATARS.find((a) => a.id === avatarId) ?? DEFAULT_AVATARS[0];
  const boxSize =
    size === 'sm' ? 'w-8 h-8 rounded-lg' : size === 'lg' ? 'w-14 h-14 rounded-2xl' : 'w-10 h-10 rounded-xl';
  const iconSize = size === 'sm' ? 16 : size === 'lg' ? 28 : 20;

  const renderGlyph = () => {
    switch (meta.id) {
      case 'star':
        return <Star size={iconSize} color={meta.accent} fill={meta.accent} />;
      case 'shield':
        return <Shield size={iconSize} color={meta.accent} fill={meta.accent} />;
      case 'diamond':
        return <Gem size={iconSize} color={meta.accent} />;
      case 'dice':
        return <Dices size={iconSize} color={meta.accent} />;
      case 'bolt':
        return <Zap size={iconSize} color={meta.accent} fill={meta.accent} />;
      case 'crown':
      default:
        return <Crown size={iconSize} color={meta.accent} fill={meta.accent} />;
    }
  };

  return (
    <div
      className={`${boxSize} flex items-center justify-center shrink-0 shadow-inner ${className}`}
      style={{ backgroundColor: meta.bg }}
      aria-label={meta.label}
    >
      {renderGlyph()}
    </div>
  );
};
