import React, { lazy, Suspense, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import {
  HomeActionLayout,
  HomeScreenVariant,
  HomeStatusLevel,
  type HomeScreenAction,
  type HomeScreenConfig,
  type HomeScreenContext,
  type HomeScreenSection,
  type HomeScreenStatus,
} from '../types/home';
import type { ChatTheme } from '../types';
import { contrastInk, motion, neutrals, typography } from '../styles/theme';
import type { VoiceCallController } from '../core/VoiceCall';
import { GhostButton } from './ChatHeader';
import {
  CheckCircleIcon,
  CloseIcon,
  ErrorCircleIcon,
  ExternalLinkIcon,
  PaperPlaneIcon,
  WarningCircleIcon,
  WrenchIcon,
} from './icons';
const VoiceCallCard = lazy(() => import('./VoiceCallCard').then((m) => ({ default: m.VoiceCallCard })));

interface HomeScreenProps {
  config: HomeScreenConfig;
  ctx: HomeScreenContext;
  theme: Required<ChatTheme>;
  /** Reported whenever a row is chosen, before its own handler runs. */
  onAction?: (actionId: string) => void;
  /** From `voiceCallPlugin`; renders the call card unless `config.voiceCall` is `false`. */
  voiceCall?: VoiceCallController;
}

const DEFAULT_CALL_TITLE = 'Voice call';
const DEFAULT_LOGO_HEIGHT = 28;

const STATUS_COLORS: Record<HomeStatusLevel, string> = {
  [HomeStatusLevel.Operational]: '#1FAD66',
  [HomeStatusLevel.Degraded]: '#D98A00',
  [HomeStatusLevel.Outage]: '#DF2020',
  [HomeStatusLevel.Maintenance]: '#3B82F6',
};

type Neutrals = ReturnType<typeof neutrals>;

/** Precedence: `onSelect`, then `page`, `message`, `stepId`, else open the chat. */
function runAction(action: HomeScreenAction, ctx: HomeScreenContext) {
  if (action.onSelect) action.onSelect(ctx);
  else if (action.page != null) ctx.openPage(action.page);
  else if (action.message != null) ctx.sendMessage(action.message);
  else if (action.stepId != null) ctx.goToStep(action.stepId);
  else ctx.openChat();
}

/** Default trailing accessory on an action row. */
const Chevron: React.FC<{ color: string }> = ({ color }) => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M9 5l7 7-7 7" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

/** The card the action list and every section share, so a user-supplied
 *  component sits flush with the built-in furniture. */
const Shell: React.FC<{
  children: ReactNode;
  title?: string;
  n: ReturnType<typeof neutrals>;
  padded?: boolean;
}> = ({ children, title, n, padded = true }) => (
  <section
    style={{
      borderRadius: 16,
      border: `1px solid ${n.hairline}`,
      background: n.surfaceRaised,
      boxShadow: '0 1px 4px rgba(9, 14, 21, 0.04)',
      overflow: 'hidden',
    }}
  >
    {title && (
      <h3
        style={{
          ...typography.title,
          margin: 0,
          padding: '14px 16px 0',
          color: n.ink,
        }}
      >
        {title}
      </h3>
    )}
    <div style={padded ? { padding: title ? '10px 16px 14px' : 14 } : undefined}>{children}</div>
  </section>
);

const ActionRow: React.FC<{
  action: HomeScreenAction;
  ctx: HomeScreenContext;
  theme: Required<ChatTheme>;
  n: ReturnType<typeof neutrals>;
  last: boolean;
  onAction?: (id: string) => void;
}> = ({ action, ctx, theme, n, last, onAction }) => {
  const [hover, setHover] = useState(false);
  const plate = action.iconBackground ?? theme.primaryColor;

  const run = () => {
    if (action.disabled) return;
    onAction?.(action.id);
    runAction(action, ctx);
  };

  const inner = (
    <>
      {action.icon != null && (
        <span
          aria-hidden="true"
          style={{
            width: 36,
            height: 36,
            flex: '0 0 auto',
            borderRadius: '16.7%',
            background: plate,
            color: contrastInk(plate, '#FFFFFF'),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            lineHeight: 1,
          }}
        >
          {action.icon}
        </span>
      )}

      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...typography.body, display: 'block', fontWeight: 500, color: n.ink }}>
          {action.label}
        </span>
        {action.description && (
          <span
            style={{
              ...typography.subtitle,
              display: 'block',
              marginTop: 2,
              color: n.inkMuted,
            }}
          >
            {action.description}
          </span>
        )}
      </span>

      {action.accessory === null
        ? null
        : action.accessory ?? <Chevron color={hover ? n.ink : n.inkFaint} />}
    </>
  );

  const shared: CSSProperties = {
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    padding: '12px 14px',
    border: 'none',
    borderBottom: last ? 'none' : `1px solid ${n.hairline}`,
    background: hover && !action.disabled ? n.hover : 'transparent',
    textAlign: 'left',
    textDecoration: 'none',
    font: 'inherit',
    color: n.ink,
    cursor: action.disabled ? 'not-allowed' : 'pointer',
    opacity: action.disabled ? 0.5 : 1,
    boxSizing: 'border-box',
    transition: `background-color ${motion.surface}`,
  };

  const handlers = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
  };

  // A row that navigates away is a link; everything else is a button.
  if (action.href && !action.disabled) {
    return (
      <a href={action.href} target="_blank" rel="noopener noreferrer" style={shared} {...handlers} data-cb-action-row="">
        {inner}
      </a>
    );
  }

  return (
    <button type="button" onClick={run} disabled={action.disabled} style={shared} {...handlers} data-cb-action-row="">
      {inner}
    </button>
  );
};

const StatusIcon: React.FC<{ level: HomeStatusLevel }> = ({ level }) => {
  const color = STATUS_COLORS[level];
  switch (level) {
    case HomeStatusLevel.Degraded:
      return <WarningCircleIcon color={color} />;
    case HomeStatusLevel.Outage:
      return <ErrorCircleIcon color={color} />;
    case HomeStatusLevel.Maintenance:
      return <WrenchIcon color={color} />;
    default:
      return <CheckCircleIcon color={color} />;
  }
};

/** Status line with a coloured icon. Tappable when it has a `page` or `href`. */
const StatusCard: React.FC<{
  status: HomeScreenStatus;
  ctx: HomeScreenContext;
  n: Neutrals;
  cardStyle: CSSProperties;
}> = ({ status, ctx, n, cardStyle }) => {
  const level = status.level ?? HomeStatusLevel.Operational;
  const content = (
    <>
      <span aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
        {status.icon ?? <StatusIcon level={level} />}
      </span>
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...typography.body, display: 'block', fontWeight: 600, color: n.ink }}>{status.title}</span>
        {status.description != null && (
          <span style={{ ...typography.subtitle, display: 'block', marginTop: 2, color: n.inkMuted }}>
            {status.description}
          </span>
        )}
      </span>
    </>
  );
  const style: CSSProperties = {
    ...cardStyle,
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    textAlign: 'left',
    textDecoration: 'none',
    font: 'inherit',
    color: n.ink,
    width: '100%',
    boxSizing: 'border-box',
  };

  if (status.href) {
    return (
      <a href={status.href} target="_blank" rel="noopener noreferrer" style={{ ...style, cursor: 'pointer' }}>
        {content}
      </a>
    );
  }
  if (status.page != null) {
    const page = status.page;
    return (
      <button type="button" onClick={() => ctx.openPage(page)} style={{ ...style, cursor: 'pointer' }}>
        {content}
      </button>
    );
  }
  return <div role="status" style={style}>{content}</div>;
};

/** Raised card used by the hero variant for every action and the status line. */
function heroCardStyle(n: Neutrals, isDark: boolean, hover = false): CSSProperties {
  return {
    padding: '16px 20px',
    borderRadius: 14,
    border: `1px solid ${n.hairline}`,
    background: n.surfaceRaised,
    boxShadow: isDark
      ? 'none'
      : hover
        ? '0 4px 16px rgba(9, 14, 21, 0.10)'
        : '0 2px 8px rgba(9, 14, 21, 0.06)',
    transition: `box-shadow ${motion.surface}, background-color ${motion.surface}`,
  };
}

/** Trailing glyph a hero card picks when the action doesn't set one: a link
 *  shows it leaves, a message shows it sends, anything else gets a chevron. */
function heroAccessory(action: HomeScreenAction, color: string): ReactNode {
  if (action.accessory !== undefined) return action.accessory;
  if (action.href) return <ExternalLinkIcon size={18} color={color} />;
  if (action.onSelect || action.page != null || action.stepId != null) return <Chevron color={color} />;
  return <PaperPlaneIcon size={18} color={color} />;
}

const ActionCard: React.FC<{
  action: HomeScreenAction;
  ctx: HomeScreenContext;
  theme: Required<ChatTheme>;
  n: Neutrals;
  onAction?: (id: string) => void;
}> = ({ action, ctx, theme, n, onAction }) => {
  const [hover, setHover] = useState(false);
  const isDark = theme.mode === 'dark';
  const plate = action.iconBackground ?? theme.primaryColor;

  const run = () => {
    if (action.disabled) return;
    onAction?.(action.id);
    runAction(action, ctx);
  };

  const inner = (
    <>
      {action.icon != null && (
        <span
          aria-hidden="true"
          style={{
            width: 36,
            height: 36,
            flex: '0 0 auto',
            borderRadius: '16.7%',
            background: plate,
            color: contrastInk(plate, '#FFFFFF'),
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: 18,
            lineHeight: 1,
          }}
        >
          {action.icon}
        </span>
      )}
      <span style={{ flex: 1, minWidth: 0 }}>
        <span style={{ ...typography.body, display: 'block', fontWeight: 600, color: n.ink }}>{action.label}</span>
        {action.description && (
          <span style={{ ...typography.subtitle, display: 'block', marginTop: 2, color: n.inkMuted }}>
            {action.description}
          </span>
        )}
      </span>
      <span aria-hidden="true" style={{ display: 'flex', flex: '0 0 auto' }}>
        {heroAccessory(action, n.ink)}
      </span>
    </>
  );

  const style: CSSProperties = {
    ...heroCardStyle(n, isDark, hover && !action.disabled),
    width: '100%',
    display: 'flex',
    alignItems: 'center',
    gap: 12,
    textAlign: 'left',
    textDecoration: 'none',
    font: 'inherit',
    color: n.ink,
    boxSizing: 'border-box',
    cursor: action.disabled ? 'not-allowed' : 'pointer',
    opacity: action.disabled ? 0.5 : 1,
    ...(isDark && hover && !action.disabled ? { background: n.hover } : {}),
  };
  const handlers = {
    onMouseEnter: () => setHover(true),
    onMouseLeave: () => setHover(false),
  };

  if (action.href && !action.disabled) {
    return (
      <a href={action.href} target="_blank" rel="noopener noreferrer" style={style} {...handlers} onClick={() => onAction?.(action.id)} data-cb-action-card="">
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={run} disabled={action.disabled} style={style} {...handlers} data-cb-action-card="">
      {inner}
    </button>
  );
};

/** Renders an element as-is, or instantiates a component with the chat context. */
const SectionBody: React.FC<{ section: HomeScreenSection; ctx: HomeScreenContext }> = ({
  section,
  ctx,
}) => {
  const { component } = section;
  if (typeof component === 'function') {
    const Custom = component as React.ComponentType<HomeScreenContext>;
    return <Custom {...ctx} />;
  }
  return <>{component}</>;
};

export const HomeScreen: React.FC<HomeScreenProps> = ({ config, ctx, theme, onAction, voiceCall }) => {
  const isDark = theme.mode === 'dark';
  const n = neutrals(isDark);
  const { greeting, tagline, avatar, actions = [], sections = [], cta, masthead, status } = config;
  const hero = config.variant === HomeScreenVariant.Hero;
  const actionLayout = config.actionLayout ?? (hero ? HomeActionLayout.Cards : HomeActionLayout.List);
  const logoEl = typeof config.logo === 'string'
    ? (
        <img
          src={config.logo}
          alt=""
          style={{ height: config.logoHeight ?? DEFAULT_LOGO_HEIGHT, width: 'auto', maxWidth: '100%', display: 'block' }}
        />
      )
    : config.logo;

  const { title: callTitle = DEFAULT_CALL_TITLE, placement: callPlacement = 'above', controller, ...cardProps } =
    typeof config.voiceCall === 'object' ? config.voiceCall : {};
  const callController = config.voiceCall === false ? undefined : controller ?? voiceCall;
  const callCard = callController && (
    <Shell key="__voice_call" title={callTitle ?? undefined} n={n}>
      <Suspense fallback={null}>
        <VoiceCallCard controller={callController} accentColor={theme.primaryColor} {...cardProps} />
      </Suspense>
    </Shell>
  );

  const above = sections.filter((s) => s.placement === 'above');
  const below = sections.filter((s) => s.placement !== 'above');

  const ctaLabel = cta === null ? null : cta?.label ?? 'Ask a question';
  const runCta = () => {
    if (cta === null) return;
    if (cta?.onSelect) cta.onSelect(ctx);
    else ctx.openChat();
  };

  const renderSection = (s: HomeScreenSection) =>
    s.shell === false ? (
      <div key={s.id}>
        <SectionBody section={s} ctx={ctx} />
      </div>
    ) : (
      <Shell key={s.id} title={s.title} n={n}>
        <SectionBody section={s} ctx={ctx} />
      </Shell>
    );

  const actionsBlock = actions.length === 0
    ? null
    : actionLayout === HomeActionLayout.Cards
      ? actions.map((a) => <ActionCard key={a.id} action={a} ctx={ctx} theme={theme} n={n} onAction={onAction} />)
      : (
          <Shell n={n} padded={false}>
            {actions.map((a, i) => (
              <ActionRow
                key={a.id}
                action={a}
                ctx={ctx}
                theme={theme}
                n={n}
                last={i === actions.length - 1}
                onAction={onAction}
              />
            ))}
          </Shell>
        );

  const ctaButton = ctaLabel && (
    <div style={{ flex: '0 0 auto', padding: '0 16px 16px', background: hero || config.background ? 'transparent' : n.surface }}>
      <button
        type="button"
        onClick={runCta}
        style={{
          width: '100%',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 10,
          padding: '12px 16px',
          border: 'none',
          borderRadius: 12,
          background: theme.primaryColor,
          color: contrastInk(theme.primaryColor, '#FFFFFF'),
          ...typography.body,
          fontWeight: 600,
          fontFamily: 'inherit',
          cursor: 'pointer',
          transition: `filter ${motion.control}`,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.filter = 'brightness(1.12)')}
        onMouseLeave={(e) => (e.currentTarget.style.filter = 'none')}
      >
        {ctaLabel}
        {cta?.icon}
      </button>
    </div>
  );

  if (hero) {
    const heroLogo = logoEl ?? (avatar ? (
      <img src={avatar} alt="" style={{ height: config.logoHeight ?? DEFAULT_LOGO_HEIGHT, width: 'auto', display: 'block' }} />
    ) : null);
    const background =
      config.background
      ?? `linear-gradient(180deg, color-mix(in srgb, ${theme.primaryColor} 10%, ${n.surface}) 0%, ${n.surface} 72%)`;
    const greetingLine: CSSProperties = {
      fontSize: 26,
      fontWeight: 600,
      lineHeight: '34px',
      letterSpacing: '-0.02em',
      color: n.ink,
    };

    return (
      <div
        data-cb-animate
        data-cb-home-variant={HomeScreenVariant.Hero}
        style={{
          flex: 1,
          minHeight: 0,
          display: 'flex',
          flexDirection: 'column',
          background,
          animation: `cb-fade-in ${motion.enter}`,
        }}
      >
        <div className="cb-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '24px 16px 0 24px',
              minHeight: 36,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', minWidth: 0, color: n.ink }}>{heroLogo}</div>
            <GhostButton label="Close chat" onClick={ctx.close} hoverBg={n.hover} color={n.ink}>
              <CloseIcon size={18} />
            </GhostButton>
          </div>

          {(greeting != null || tagline != null) && (
            <div style={{ padding: '48px 24px 24px' }}>
              {greeting != null && <div style={greetingLine}>{greeting}</div>}
              {tagline != null && <div style={greetingLine}>{tagline}</div>}
            </div>
          )}

          <div style={{ display: 'grid', gap: 12, padding: `${greeting != null || tagline != null ? 0 : 24}px 16px ${ctaLabel ? 8 : 16}px` }}>
            {status && <StatusCard status={status} ctx={ctx} n={n} cardStyle={heroCardStyle(n, isDark)} />}
            {callPlacement === 'above' && callCard}
            {above.map(renderSection)}
            {actionsBlock}
            {below.map(renderSection)}
            {callPlacement === 'below' && callCard}
          </div>
        </div>
        {ctaButton}
      </div>
    );
  }

  const mastheadBg = masthead ? theme.headerBg : 'transparent';
  const mastheadInk = masthead ? contrastInk(theme.headerBg, n.ink) : n.ink;

  return (
    <div
      data-cb-animate
      style={{
        flex: 1,
        minHeight: 0,
        display: 'flex',
        flexDirection: 'column',
        background: config.background ?? n.surface,
        animation: `cb-fade-in ${motion.enter}`,
      }}
    >
      <div className="cb-scrollbar" style={{ flex: 1, minHeight: 0, overflowY: 'auto' }}>
        {/* Greeting */}
        {(logoEl != null || avatar || greeting != null || tagline != null) && (
          <div
            style={{
              padding: masthead ? '20px 20px 24px' : '4px 20px 20px',
              background: mastheadBg,
              color: mastheadInk,
            }}
          >
            {logoEl != null ? (
              <div style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}>{logoEl}</div>
            ) : avatar && (
              <img
                src={avatar}
                alt=""
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: '16.7%',
                  objectFit: 'cover',
                  display: 'block',
                  marginBottom: 16,
                }}
              />
            )}
            {greeting != null && (
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  lineHeight: '30px',
                  letterSpacing: '-0.02em',
                  opacity: 0.55,
                }}
              >
                {greeting}
              </div>
            )}
            {tagline != null && (
              <div
                style={{
                  fontSize: 24,
                  fontWeight: 600,
                  lineHeight: '30px',
                  letterSpacing: '-0.02em',
                }}
              >
                {tagline}
              </div>
            )}
          </div>
        )}

        {/* Extra bottom padding so the last card clears the pinned CTA. */}
        <div style={{ display: 'grid', gap: 12, padding: `0 16px ${ctaLabel ? 8 : 16}px` }}>
          {status && (
            <StatusCard
              status={status}
              ctx={ctx}
              n={n}
              cardStyle={{
                padding: 14,
                borderRadius: 16,
                border: `1px solid ${n.hairline}`,
                background: n.surfaceRaised,
                boxShadow: '0 1px 4px rgba(9, 14, 21, 0.04)',
              }}
            />
          )}
          {callPlacement === 'above' && callCard}
          {above.map(renderSection)}

          {actionsBlock}

          {below.map(renderSection)}
          {callPlacement === 'below' && callCard}
        </div>
      </div>

      {ctaButton}
    </div>
  );
};
