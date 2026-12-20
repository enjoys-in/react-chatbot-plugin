import React from 'react';
import type { CSSProperties } from 'react';

export interface VoiceOrbProps {
  /** Pulse while true, e.g. during a call or while the agent speaks. */
  active?: boolean;
  primaryColor?: string;
  secondaryColor?: string;
  /** Diameter in px. */
  size?: number;
  /** Image shown inside the orb instead of the gradient. */
  avatarUrl?: string;
  /** Accessible name. Omit for a purely decorative orb. */
  label?: string;
  className?: string;
  style?: CSSProperties;
}

const DEFAULT_PRIMARY = '#2792dc';
const DEFAULT_SECONDARY = '#9ce6e6';
const DEFAULT_SIZE = 72;

// Shipped with the component so the orb animates outside <ChatBot /> too.
const ORB_STYLES = `
@keyframes cb-orb-breathe {
  0%, 100% { transform: scale(1); }
  50%      { transform: scale(1.06); }
}
@keyframes cb-orb-ring {
  0%   { transform: scale(1); opacity: 0.55; }
  100% { transform: scale(1.6); opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  [data-cb-orb] * { animation: none !important; }
}
`;

export const VoiceOrb: React.FC<VoiceOrbProps> = ({
  active = false,
  primaryColor = DEFAULT_PRIMARY,
  secondaryColor = DEFAULT_SECONDARY,
  size = DEFAULT_SIZE,
  avatarUrl,
  label,
  className,
  style,
}) => {
  const gradient = `radial-gradient(circle at 32% 28%, ${secondaryColor} 0%, ${primaryColor} 58%, ${primaryColor} 100%)`;
  const ring = (delay: string): CSSProperties => ({
    position: 'absolute',
    inset: 0,
    borderRadius: '50%',
    background: primaryColor,
    animation: `cb-orb-ring 1.8s ease-out ${delay} infinite`,
  });

  return (
    <span
      data-cb-orb=""
      data-active={active ? 'true' : 'false'}
      className={className}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      style={{ position: 'relative', display: 'inline-block', width: size, height: size, flex: '0 0 auto', ...style }}
    >
      <style dangerouslySetInnerHTML={{ __html: ORB_STYLES }} />
      {active && <span style={ring('0s')} />}
      {active && <span style={ring('0.9s')} />}
      <span
        style={{
          position: 'absolute',
          inset: 0,
          borderRadius: '50%',
          overflow: 'hidden',
          background: gradient,
          boxShadow: `0 6px 24px color-mix(in srgb, ${primaryColor} 35%, transparent)`,
          animation: active ? 'cb-orb-breathe 2.4s ease-in-out infinite' : undefined,
        }}
      >
        {avatarUrl && (
          <img src={avatarUrl} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
        )}
      </span>
    </span>
  );
};
