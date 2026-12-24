import type { ComponentType, ReactNode } from 'react';
import type { VoiceCallController } from '../core/VoiceCall';
import type { ChatPage } from './page';

/** Layout of the built-in home screen. */
export const HomeScreenVariant = {
  /** Greeting and a grouped action list under the regular header. */
  Default: 'default',
  /** No header bar: a logo and close button over a tinted background, a large
   *  greeting, and each action in its own card. */
  Hero: 'hero',
} as const;

export type HomeScreenVariant = (typeof HomeScreenVariant)[keyof typeof HomeScreenVariant];

/** How the home screen lays out its actions, independent of the variant. */
export const HomeActionLayout = {
  /** One card holding every action as a row, divided by hairlines. */
  List: 'list',
  /** Each action in its own raised card. */
  Cards: 'cards',
} as const;

export type HomeActionLayout = (typeof HomeActionLayout)[keyof typeof HomeActionLayout];

/** Severity of the status card, which picks its icon and colour. */
export const HomeStatusLevel = {
  Operational: 'operational',
  Degraded: 'degraded',
  Outage: 'outage',
  Maintenance: 'maintenance',
} as const;

export type HomeStatusLevel = (typeof HomeStatusLevel)[keyof typeof HomeStatusLevel];

// ─── Home Screen ─────────────────────────────────────────────────

/** Handed to every home-screen callback and to any component you render in a
 *  section, so your own UI can drive the chat without reaching into context. */
export interface HomeScreenContext {
  /** Leave home and show the conversation. */
  openChat: () => void;
  /** Send `text` as the visitor and open the conversation. */
  sendMessage: (text: string) => void;
  /** Jump the flow to `stepId` and open the conversation. */
  goToStep: (stepId: string) => void;
  /** Everything collected by the flow and its forms so far. */
  data: Record<string, unknown>;
  /** Close the widget entirely. */
  close: () => void;
  /** Show the conversation list. Present only when `conversations` is on. */
  openConversations?: () => void;
  /** Push a page over the widget: a URL in an iframe, or your own component. */
  openPage: (page: ChatPage | string) => void;
}

/** One tappable row. `icon` is a `ReactNode`, so bring whatever icon set you
 *  already use — Phosphor, Lucide, an `<img>`, or an emoji. */
export interface HomeScreenAction {
  /** Stable key. Also reported to `onHomeAction`. */
  id: string;
  label: string;
  /** Optional second line, muted. */
  description?: string;
  icon?: ReactNode;
  /** Tint behind the icon. Defaults to the theme accent. */
  iconBackground?: string;
  /** Trailing element. Defaults to a chevron; pass `null` for none. */
  accessory?: ReactNode | null;
  /** Pick one of these — they run in this order of precedence. */
  onSelect?: (ctx: HomeScreenContext) => void;
  /** Open inside the widget: a URL in an iframe, or a full `ChatPage`. */
  page?: ChatPage | string;
  /** Send this text as the visitor. */
  message?: string;
  /** Jump the flow to this step. */
  stepId?: string;
  /** Render as a link instead of a button (opens in a new tab). */
  href?: string;
  disabled?: boolean;
}

/** Your own component, dropped into the home screen. By default it's wrapped
 *  in a card shell that matches the action list; set `shell: false` to render
 *  it bare and own the whole box yourself. */
export interface HomeScreenSection {
  /** Stable key. */
  id: string;
  /** Optional heading rendered above your component. */
  title?: string;
  /** An element, or a component that receives `HomeScreenContext` as props. */
  component: ReactNode | ComponentType<HomeScreenContext>;
  /** Wrap in the card shell (default `true`). */
  shell?: boolean;
  /** Sits before or after the action list (default `'below'`). */
  placement?: 'above' | 'below';
}

/** The call card shown on the home screen when `voiceCallPlugin` is installed. */
export interface HomeScreenVoiceCall {
  /** Card heading. Default `'Voice call'`; `null` for none. */
  title?: string | null;
  /** Default `'above'` the action list. */
  placement?: 'above' | 'below';
  /** Use this call instead of the one from `voiceCallPlugin`. */
  controller?: VoiceCallController;
  agentName?: string;
  agentAvatar?: string;
  /** Line under the heading before a call, e.g. opening hours. */
  subtitle?: ReactNode;
  accentColor?: string;
  startLabel?: string;
  /** Checkbox the visitor must tick before the call can start. */
  consent?: VoiceCallConsent;
}

/** Terms the visitor must accept before **Start call** is enabled. */
export interface VoiceCallConsent {
  /** e.g. `'I agree to the call Terms & Conditions'`. */
  label: string;
  /** Opens in a new tab from a link after the label. */
  url?: string;
  /** Link text (default `'View terms'`). */
  linkLabel?: string;
}

/** A status line with an icon, e.g. "All Systems Operational". */
export interface HomeScreenStatus {
  title: ReactNode;
  /** Muted second line, e.g. when it was last checked. */
  description?: ReactNode;
  /** Default `'operational'`. */
  level?: HomeStatusLevel;
  /** Replace the level's icon. */
  icon?: ReactNode;
  /** Open your status page inside the widget when the card is tapped. */
  page?: ChatPage | string;
  /** Or open it in a new tab. */
  href?: string;
}

/** Primary button pinned under the content. Set `cta: null` to remove it. */
export interface HomeScreenCta {
  label: string;
  icon?: ReactNode;
  /** Defaults to opening the conversation. */
  onSelect?: (ctx: HomeScreenContext) => void;
}

/**
 * The default screen shown when the widget opens.
 *
 * Supplying `homeScreen` takes precedence over `customizeChat.welcomeScreen`.
 * Replace the whole screen with `customizeChat.homeScreen.component`, or keep
 * the shell and fill it with `actions` and `sections`.
 *
 * @example
 * ```tsx
 * <ChatBot
 *   homeScreen={{
 *     greeting: 'Hi there 👋',
 *     tagline: 'How can we help?',
 *     actions: [
 *       { id: 'chat', label: 'Start a chat', icon: <ChatIcon />, message: 'Hello' },
 *       { id: 'order', label: 'Track an order', icon: <BoxIcon />, stepId: 'order' },
 *     ],
 *     sections: [
 *       { id: 'status', title: 'System status', component: StatusWidget },
 *     ],
 *   }}
 * />
 * ```
 */
export interface HomeScreenConfig {
  /** Set `false` to configure the screen but not show it. Default `true`. */
  enabled?: boolean;
  /** `'default'` keeps the header and a grouped action list. `'hero'` drops
   *  the header for a logo, a large greeting and one card per action. */
  variant?: HomeScreenVariant;
  /** `'list'` groups the actions in one card; `'cards'` gives each its own.
   *  Defaults to `'list'` for the default variant and `'cards'` for hero, so
   *  either variant can borrow the other's layout. */
  actionLayout?: HomeActionLayout;
  /** Wordmark or logo. Hero: top-left beside the close button. Default
   *  variant: above the greeting, in place of `avatar`. A URL or any element. */
  logo?: string | ReactNode;
  /** Height of an image `logo` in px. Default `28`. */
  logoHeight?: number;
  /** CSS background behind the screen. Hero defaults to a soft gradient from
   *  the theme accent into the surface; the default variant to the surface. */
  background?: string;
  /** Status card shown first, above the actions. */
  status?: HomeScreenStatus;
  /** Muted line above the tagline. */
  greeting?: ReactNode;
  /** The prominent line. */
  tagline?: ReactNode;
  /** Square avatar shown above the greeting. */
  avatar?: string;
  /** Icon rows. Five reads comfortably before the list starts scrolling. */
  actions?: HomeScreenAction[];
  /** Your components, in card shells unless `shell: false`. */
  sections?: HomeScreenSection[];
  /** Primary button under the content. `null` removes it. */
  cta?: HomeScreenCta | null;
  /**
   * Call card. Shown automatically when `voiceCallPlugin` is in `plugins`;
   * pass options to customise it, or `false` to hide it.
   */
  voiceCall?: boolean | HomeScreenVoiceCall;
  /** Paint the greeting area with `theme.headerBg`. Default `false`. */
  masthead?: boolean;
}

/** Props for a replacement home screen via `customizeChat.homeScreen`. */
export interface HomeScreenSlotProps {
  config: HomeScreenConfig;
  /** Chat controls, same object your actions receive. */
  ctx: HomeScreenContext;
  component: ReactNode | ComponentType<HomeScreenSlotProps>;
}
