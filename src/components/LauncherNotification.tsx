import React, { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, FocusEvent, KeyboardEvent } from 'react';
import type { LauncherNotificationConfig } from '../types/config';
import { CloseIcon } from './icons';
import { inkLayers, motion, typography } from '../styles/theme';
import { useRotatingIndex } from '../hooks/useRotatingIndex';
import { formatElapsed, notificationItems } from '../utils/launcherNotification';

const DEFAULT_INTERVAL_MS = 4000;
const CLOCK_TICK_MS = 30 * 1000;

interface LauncherNotificationProps {
  config: LauncherNotificationConfig;
  onClick: () => void;
  onDismiss: () => void;
  isDark: boolean;
  primaryColor: string;
  position: 'bottom-right' | 'bottom-left';
  zIndex?: number;
}

/** Default avatar — a rounded dot-grid mark shown when no avatar is provided. */
const DefaultAvatar: React.FC<{ color: string }> = ({ color }) => (
  <svg width={22} height={22} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    {[6, 12, 18].map((cy) =>
      [6, 12, 18].map((cx) =>
        (cx === 12 && cy === 12) ? null : (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r={2} fill={color} />
        ),
      ),
    )}
  </svg>
);

export const LauncherNotification: React.FC<LauncherNotificationProps> = ({
  config,
  onClick,
  onDismiss,
  isDark,
  primaryColor,
  position,
  zIndex,
}) => {
  const {
    showClose = true,
    openOnClick = true,
    backgroundColor,
    textColor,
    maxWidth = '340px',
    style,
    interval = DEFAULT_INTERVAL_MS,
    loop = true,
  } = config;

  const items = useMemo(() => notificationItems(config), [config]);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const index = useRotatingIndex(items.length, { interval, loop, paused: hovered || focused });
  const { heading, message, avatar, sender, timestamp } = items[index];

  const [shownAt] = useState(() => Date.now());
  const [now, setNow] = useState(shownAt);
  const tracksTime = items.some((item) => item.timestamp == null);
  useEffect(() => {
    if (!tracksTime) return;
    const timer = setInterval(() => setNow(Date.now()), CLOCK_TICK_MS);
    return () => clearInterval(timer);
  }, [tracksTime]);
  const timeLabel = timestamp ?? formatElapsed(now - shownAt);

  const bg = backgroundColor ?? (isDark ? '#14161A' : '#FFFFFF');
  // Derived from `bg`, not from `isDark` — otherwise a custom backgroundColor
  // keeps the mode's ink and you get dark text on a dark brand colour.
  const layers = inkLayers(bg, isDark);
  const fg = textColor ?? layers.primary;
  const mutedFg = layers.muted;

  const posStyle: CSSProperties =
    position === 'bottom-left' ? { left: '24px' } : { right: '24px' };

  const cardStyle: CSSProperties = {
    position: 'fixed',
    bottom: '100px',
    ...posStyle,
    ...(zIndex != null ? { zIndex } : { zIndex: 9997 }),
    width: `min(${maxWidth}, calc(100vw - 48px))`,
    display: 'flex',
    gap: '12px',
    padding: '16px 16px 14px',
    borderRadius: '16px',
    background: bg,
    color: fg,
    border: `1px solid ${layers.border}`,
    boxShadow: layers.onDark
      ? '0 5px 40px rgba(9, 14, 21, 0.6)'
      : '0 5px 40px rgba(9, 14, 21, 0.16)',
    cursor: openOnClick ? 'pointer' : 'default',
    animation: `cb-notif-in ${motion.panel}`,
    ...style,
  };

  const onBodyKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  const onBlur = (e: FocusEvent<HTMLDivElement>) => {
    if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
  };

  const renderAvatar = () => {
    if (typeof avatar === 'string') {
      return (
        <img
          src={avatar}
          alt={sender ?? 'avatar'}
          style={{ width: 40, height: 40, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
        />
      );
    }
    if (avatar) return <div style={{ flexShrink: 0 }}>{avatar}</div>;
    return (
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: '16.7%',
          background: primaryColor,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexShrink: 0,
        }}
      >
        <DefaultAvatar color={inkLayers(primaryColor).primary} />
      </div>
    );
  };

  // The close button sits beside the clickable body, not inside it: nested, its
  // Enter/Space bubbled to the body's key handler and opened the chat instead.
  return (
    <div
      data-cb-launcher-notification=""
      onClick={openOnClick ? onClick : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={onBlur}
      style={cardStyle}
    >
      <div
        role={openOnClick ? 'button' : undefined}
        tabIndex={openOnClick ? 0 : undefined}
        onKeyDown={openOnClick ? onBodyKeyDown : undefined}
        style={{ display: 'flex', gap: '12px', minWidth: 0, flex: 1, outlineOffset: 4, borderRadius: 8 }}
      >
        {renderAvatar()}

        <div
          key={index}
          data-cb-animate=""
          data-cb-slide={index}
          style={{
            minWidth: 0,
            flex: 1,
            animation: items.length > 1 ? `cb-fade-in ${motion.enter}` : undefined,
          }}
        >
          {heading != null && (
            <div style={{ ...typography.title, marginBottom: 4 }}>{heading}</div>
          )}
          {message != null && (
            <div style={{ ...typography.body, color: mutedFg }}>{message}</div>
          )}
          {(sender || timeLabel) && (
            <div style={{ ...typography.meta, color: mutedFg, marginTop: 8 }}>
              {sender && timeLabel ? `${sender} • ${timeLabel}` : sender || timeLabel}
            </div>
          )}
        </div>
      </div>

      {showClose && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDismiss();
          }}
          aria-label="Dismiss notification"
          style={{
            position: 'absolute',
            top: 10,
            right: 10,
            width: 26,
            height: 26,
            borderRadius: '50%',
            border: 'none',
            background: layers.plate,
            color: fg,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            padding: 0,
            transition: `background-color ${motion.surface}`,
          }}
        >
          <CloseIcon size={13} />
        </button>
      )}
    </div>
  );
};
