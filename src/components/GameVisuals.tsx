import React from 'react';
import { Award, Compass, Crown, Flame, Microscope, Shield } from 'lucide-react';
import type { BadgeConfig } from '../config/gameConfig';

export const BadgeIcon: React.FC<{ icon: BadgeConfig['icon']; className?: string }> = ({
  icon,
  className = 'w-5 h-5',
}) => {
  switch (icon) {
    case 'compass':
      return <Compass className={className} />;
    case 'flame':
      return <Flame className={className} />;
    case 'microscope':
      return <Microscope className={className} />;
    case 'shield':
      return <Shield className={className} />;
    case 'crown':
      return <Crown className={className} />;
    default:
      return <Award className={className} />;
  }
};

export const ConfettiBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  const pieces = [
    { left: '12%', color: '#10B981', delay: '0s' },
    { left: '24%', color: '#F59E0B', delay: '0.1s' },
    { left: '36%', color: '#0EA5E9', delay: '0.05s' },
    { left: '48%', color: '#EC4899', delay: '0.15s' },
    { left: '60%', color: '#10B981', delay: '0.08s' },
    { left: '72%', color: '#FACC15', delay: '0.18s' },
    { left: '84%', color: '#0EA5E9', delay: '0.12s' },
  ];

  return (
    <div className="pointer-events-none fixed inset-x-0 top-12 z-50 overflow-hidden h-80" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{
            left: p.left,
            backgroundColor: p.color,
            animationDelay: p.delay,
          }}
          className="anim-confetti absolute top-0 w-3 h-3 rounded-sm"
        />
      ))}
    </div>
  );
};
