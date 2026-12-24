import React, { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import type { ChatTheme } from '../types';
import type { ChatPage, ChatPageContext } from '../types/page';
import { headerInk, motion, neutrals, typography } from '../styles/theme';
import { BackChevron, GhostButton } from './ChatHeader';
import { CloseIcon, ExternalLinkIcon } from './icons';

interface PageViewProps {
  page: ChatPage;
  theme: Required<ChatTheme>;
  onBack: () => void;
  onClose: () => void;
  /** The resolved header style, so the page header matches the chat header. */
  headerStyle?: CSSProperties;
  closeIcon?: ReactNode;
}

const FRAMEABLE_PROTOCOLS = ['http:', 'https:'];
const DEFAULT_SANDBOX =
  'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox';

/** Where the bar parks while waiting: it slows towards this and never reaches
 *  the end until the content reports that it has loaded. */
const TRICKLE_TARGET = 85;
const TRICKLE_TRANSITION = 'width 8s cubic-bezier(0.08, 0.6, 0.3, 1)';
const FINISH_TRANSITION = 'width 0.2s ease, opacity 0.3s ease 0.2s';

/** Absolute URL safe to frame, or null. Relative URLs resolve against the
 *  host page; anything but http(s) (`javascript:`, `data:`) is refused. */
export function resolvePageUrl(url: string): string | null {
  try {
    const base = typeof window !== 'undefined' ? window.location.href : undefined;
    const parsed = base ? new URL(url.trim(), base) : new URL(url.trim());
    return FRAMEABLE_PROTOCOLS.includes(parsed.protocol) ? parsed.href : null;
  } catch {
    return null;
  }
}

interface BarState {
  width: number;
  opacity: number;
  transition: string;
}

const HIDDEN_BAR: BarState = { width: 0, opacity: 0, transition: 'none' };

/** Trickles while `loading`, then fills and fades out. */
function useProgressBar(loading: boolean): BarState {
  const [bar, setBar] = useState<BarState>(loading ? { width: 0, opacity: 1, transition: 'none' } : HIDDEN_BAR);

  useEffect(() => {
    if (!loading) {
      setBar((b) => (b.opacity === 0 ? b : { width: 100, opacity: 0, transition: FINISH_TRANSITION }));
      return;
    }
    setBar({ width: 0, opacity: 1, transition: 'none' });
    // Two frames so the reset to 0 paints before the transition starts.
    let inner = 0;
    const outer = requestAnimationFrame(() => {
      inner = requestAnimationFrame(() =>
        setBar({ width: TRICKLE_TARGET, opacity: 1, transition: TRICKLE_TRANSITION }),
      );
    });
    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [loading]);

  return bar;
}

export const PageView: React.FC<PageViewProps> = ({ page, theme, onBack, onClose, headerStyle, closeIcon }) => {
  const n = neutrals(theme.mode === 'dark');
  const hn = headerInk(theme);
  const src = useMemo(() => (page.url ? resolvePageUrl(page.url) : null), [page.url]);
  const [loading, setLoading] = useState<boolean>(src != null || !!page.loading);
  const bar = useProgressBar(loading);

  const ctx: ChatPageContext = useMemo(
    () => ({ back: onBack, close: onClose, setLoading }),
    [onBack, onClose],
  );

  const handleFrameLoad = useCallback(() => setLoading(false), []);

  let body: ReactNode;
  if (src) {
    body = (
      <iframe
        key={src}
        src={src}
        title={typeof page.title === 'string' ? page.title : 'Page'}
        sandbox={page.sandbox ?? DEFAULT_SANDBOX}
        onLoad={handleFrameLoad}
        style={{ flex: 1, minHeight: 0, width: '100%', border: 'none', display: 'block', background: n.surface }}
      />
    );
  } else if (page.url) {
    body = (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, color: n.inkMuted, ...typography.body }}>
        This page can't be opened here.
      </div>
    );
  } else if (typeof page.component === 'function') {
    body = React.createElement(page.component as React.ComponentType<ChatPageContext>, ctx);
  } else {
    body = (
      <div className="cb-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {page.component}
      </div>
    );
  }

  return (
    <div
      data-cb-animate=""
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        background: n.surface,
        animation: `cb-slide-in-right ${motion.panel}`,
      }}
    >
      <div style={{ ...headerStyle, position: 'relative' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
          <GhostButton label="Back" onClick={onBack} hoverBg={hn.hover} color={hn.icon}>
            <BackChevron />
          </GhostButton>
          {page.title != null && (
            <div style={{ ...typography.title, minWidth: 0, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {page.title}
            </div>
          )}
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, flex: '0 0 auto' }}>
          {page.externalLink && src && (
            <GhostButton label="Open in new tab" onClick={() => window.open(src, '_blank', 'noopener,noreferrer')} hoverBg={hn.hover} color={hn.icon}>
              <ExternalLinkIcon size={17} />
            </GhostButton>
          )}
          <GhostButton label="Close chat" onClick={onClose} hoverBg={hn.hover} color={hn.icon}>
            {closeIcon ?? <CloseIcon size={18} />}
          </GhostButton>
        </div>

        <div
          role="progressbar"
          aria-hidden={bar.opacity === 0}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(bar.width)}
          style={{
            position: 'absolute',
            left: 0,
            bottom: -1,
            height: 2,
            width: `${bar.width}%`,
            opacity: bar.opacity,
            background: theme.primaryColor,
            transition: bar.transition,
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />
      </div>

      <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>{body}</div>
    </div>
  );
};
