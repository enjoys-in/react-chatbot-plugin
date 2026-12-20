import type { ComponentType, ReactNode } from 'react';
import type { ChatTheme, ChatStyle } from './theme';
import type { ChatMessage, FlowQuickReply } from './message';
import type { FlowConfig, FlowMiddleware } from './flow';
import type { FormConfig, FormFieldRenderMap } from './form';
import type { ChatPlugin } from './plugin';
import type { ChatStyles } from '../styles/theme';
import type { LiveAgentConfig } from './liveAgent';
import type { HomeScreenConfig, HomeScreenSlotProps } from './home';
import type { NavigationConfig } from './navigation';
import type { SlashCommand } from './command';
import type { RatingCardSlotProps } from './rating';
import type { ConversationsConfig, ConversationListSlotProps, ConversationItemSlotProps, ConversationView } from './conversation';

// ─── Markdown Options ────────────────────────────────────────────

export interface MarkdownOptions {
  /** Render **bold** and __bold__ (default: true) */
  bold?: boolean;
  /** Render *italic* and _italic_ (default: true) */
  italic?: boolean;
  /** Render `inline code` and ```code blocks``` (default: true) */
  code?: boolean;
  /** Render [text](url) as links (default: true) */
  links?: boolean;
  /** Render - / * / • list items (default: true) */
  lists?: boolean;
  /** Render ~~strikethrough~~ (default: true) */
  strikethrough?: boolean;
  /** Render headings # ## ### (default: false) */
  headings?: boolean;
  /**
   * Only links to these hosts stay clickable; others render as plain text.
   * Empty or omitted allows every `https:`, `mailto:` and `tel:` link.
   * `*.example.com` matches any subdomain. `mailto:` and `tel:` are never domain-checked.
   * `javascript:`, `data:` and `vbscript:` links are always blocked.
   */
  allowedDomains?: string[];
  /** Also accept the `www.` form of each `allowedDomains` entry (default: true). */
  allowWww?: boolean;
  /** Allow plain `http://` links (default: false — only `https://`). */
  allowHttp?: boolean;
}

export const ChatLayout = {
  Floating: 'floating',
  SidePanel: 'side-panel',
} as const;

export type ChatLayout = (typeof ChatLayout)[keyof typeof ChatLayout];

// ─── Icon Overrides ──────────────────────────────────────────────

/** Map of all replaceable icons. Each value is a `ReactNode` so users can
 *  supply any JSX element (SVG, image, icon-library component, etc.). */
export interface ChatIconMap {
  send: ReactNode;
  chatBubble: ReactNode;
  close: ReactNode;
  minimize: ReactNode;
  emoji: ReactNode;
  attachment: ReactNode;
  file: ReactNode;
  image: ReactNode;
  remove: ReactNode;
  restart: ReactNode;
  search: ReactNode;
  mic: ReactNode;
  star: ReactNode;
  edit: ReactNode;
  trash: ReactNode;
}

// ─── Branding ────────────────────────────────────────────────────

export interface BrandingConfig {
  /** Company/product name shown in footer */
  poweredBy?: string;
  /** URL when clicking branding */
  poweredByUrl?: string;
  /** Logo URL for header or welcome screen */
  logo?: string;
  /** Logo width */
  logoWidth?: string;
  /** Show "Powered by" branding footer */
  showBranding?: boolean;
}

// ─── Header ──────────────────────────────────────────────────────

export interface HeaderAction {
  /** Stable React key */
  id: string;
  /** aria-label and tooltip, e.g. "Call us" */
  label: string;
  /** Icon element; size it like the built-in ones (17px) */
  icon: ReactNode;
  onClick: () => void;
}

export interface HeaderConfig {
  title?: string;
  subtitle?: string;
  avatar?: string;
  showClose?: boolean;
  showMinimize?: boolean;
  /** Show a restart button in the header */
  showRestart?: boolean;
  /** Extra icon buttons, shown before Search / Restart / Minimize / Close, in this order. */
  actions?: HeaderAction[];
}

// ─── File Upload Options ─────────────────────────────────────────

export interface FileUploadConfig {
  /** Enable file upload in chat input */
  enabled?: boolean;
  /** Accepted mime types */
  accept?: string;
  /** Allow multiple files */
  multiple?: boolean;
  /** Max file size in bytes */
  maxSize?: number;
  /** Max number of files */
  maxFiles?: number;
}

// ─── Context passed to custom component renderers ────────────────

export interface ChatRenderContext {
  /** Current step ID in the flow (null if no active step) */
  currentStepId: string | null;
  /** Whether the chat is open */
  isOpen: boolean;
  /** All current messages */
  messages: ChatMessage[];
  /** Collected form/flow data */
  collectedData: Record<string, unknown>;
  /** Toggle/close the chat window */
  toggleChat: () => void;
  /** Restart the conversation */
  restartSession: () => void;
  /** Send a message programmatically */
  sendMessage: (text: string) => void;
  /** Open conversation id, or null for a new one. Only set when `conversations` is on. */
  conversationId?: string | null;
  /** Show the conversation list. Only set when `conversations` is on. */
  openConversationList?: () => void;
  /** Whether the list or a thread is showing. Only set when `conversations` is on. */
  conversationView?: ConversationView;
}

// ─── Events / Callbacks ─────────────────────────────────────────

export interface ChatCallbacks {
  /** Fired when a home-screen action row is chosen, with its `id`. */
  onHomeAction?: (actionId: string) => void;
  onOpen?: () => void;
  onClose?: () => void;
  onMessageSend?: (message: ChatMessage) => void;
  onMessageReceive?: (message: ChatMessage) => void;
  onSubmit?: (data: Record<string, unknown>, formId?: string) => void | Promise<void>;
  onLogin?: (data: Record<string, unknown>) => void | Promise<void>;
  onFormSubmit?: (formId: string, data: Record<string, unknown>) => void | Promise<void>;
  onQuickReply?: (value: string, label: string) => void;
  onFileUpload?: (files: File[]) => void | Promise<void>;
  onFlowEnd?: (collectedData: Record<string, unknown>) => void;
  onError?: (error: Error) => void;
  onEvent?: (event: string, payload?: unknown) => void;
  /** Called when user reacts to a message */
  onReaction?: (messageId: string, emoji: string, reacted: boolean) => void;
  /** Called when user starts/stops typing */
  onUserTyping?: (isTyping: boolean) => void;
  /** Called when user types text the bot couldn't handle */
  onUnhandledMessage?: (text: string, context: { currentStepId: string | null }) => void;
}

// ─── Main Props ──────────────────────────────────────────────────

export interface ChatBotProps<
  TC extends Record<string, ComponentType<StepComponentProps>> = Record<string, ComponentType<StepComponentProps>>,
> {
  theme?: ChatTheme;
  style?: ChatStyle;
  /** JSON conversation flow. When `components` is passed, `step.component` autocompletes to its keys. */
  flow?: FlowConfig<Extract<keyof TC, string>>;
  loginForm?: FormConfig;
  /**
   * Default screen shown when the widget opens: a greeting, a list of
   * icon actions, and any components you supply.
   *
   * Takes precedence over `customizeChat.welcomeScreen` when both are set.
   * Replace the whole screen via `customizeChat.homeScreen.component`.
   */
  homeScreen?: HomeScreenConfig;
  /**
   * Extra `/commands` on top of the four built-ins. A command with the same
   * `name` as a built-in replaces it.
   */
  slashCommands?: SlashCommand[];
  /**
   * Show the autocomplete menu when the visitor types `/` (default `true`).
   * Commands still work when typed in full with this off.
   */
  enableSlashCommandMenu?: boolean;
  callbacks?: ChatCallbacks;
  plugins?: ChatPlugin[];
  initialMessages?: ChatMessage[];
  inputPlaceholder?: string;
  position?: 'bottom-right' | 'bottom-left';
  /** `'side-panel'` docks a full-height drawer to the `position` side (default `'floating'`). */
  layout?: ChatLayout;
  /** Split history into separate conversations with a list screen. */
  conversations?: ConversationsConfig;
  showLauncher?: boolean;
  launcherIcon?: ReactNode;
  closeIcon?: ReactNode;
  defaultOpen?: boolean;
  className?: string;
  zIndex?: number;
  /** Avatar shown next to bot/agent messages — an image URL or a custom node. */
  botAvatar?: ReactNode | string;
  /** Enable emoji picker */
  enableEmoji?: boolean;
  /** Enable message reactions (👍👎 on bot/agent messages).
   *  Pass `true` for default emojis, or an array of custom emoji strings. */
  enableReactions?: boolean | string[];
  /** Enable message search — adds a search icon in the header */
  enableSearch?: boolean;
  /** Enable voice input (speech-to-text) via Web Speech API */
  enableVoice?: boolean | { lang?: string; continuous?: boolean };
  /** Show "User is typing..." to the bot/agent side — emits typing events */
  showUserTyping?: boolean;
  /** Allow user to edit/delete their sent messages */
  allowMessageEdit?: boolean;
  /** Show read receipt indicators (✓ sent, ✓✓ delivered, ✓✓ read) */
  showReadReceipts?: boolean;
  /** Enable built-in markdown rendering in messages (bold, italic, code, links, lists).
   *  Pass `true` for all features, or an options object to selectively enable. */
  markdown?: boolean | MarkdownOptions;
  /** File upload configuration */
  fileUpload?: FileUploadConfig;
  /** Map of custom components that can be rendered in flow steps (key = step.component) */
  components?: TC;
  /** Map of async action handlers (key = step.asyncAction.handler) */
  actionHandlers?: Record<string, (data: Record<string, unknown>, ctx: ActionContext) => Promise<FlowActionResult>>;
  /** Override built-in form field renderers per field type. Each renderer receives strongly-typed props + the default element. */
  renderFormField?: FormFieldRenderMap;
  /** Fallback message when user types text with no active flow or unmatched input */
  fallbackMessage?: string | ((text: string) => string | null);
  /** Keyword routes — match user text to responses or flow steps */
  keywords?: KeywordRoute[];
  /** Convenience: auto-respond to common greetings (hello, hi, hey, etc.) */
  greetingResponse?: string;
  /** Typing delay in ms before bot sends keyword/fallback replies (default: 0) */
  typingDelay?: number;
  /** Slot map — override individual UI components. Only provided keys are replaced; rest use defaults. */
  customizeChat?: ChatCustomizeChat;
  /** Override built-in icons — only provided keys are replaced; rest use defaults. */
  icons?: Partial<ChatIconMap>;
  /** Live agent configuration — WebSocket or Socket.IO real-time chat with human agents */
  liveAgent?: LiveAgentConfig;
  /** Persistent bottom tab bar — turns the widget into a Home / Messages / custom-tab shell */
  navigation?: NavigationConfig;
  /** Middleware pipeline — functions that intercept/transform messages before processing */
  middleware?: FlowMiddleware[];
  /** Headless mode — hides all UI, exposes only the engine & plugin system via ref */
  headless?: boolean;
}

// ─── Keyword / Intent Matching ───────────────────────────────────

/** Route configuration for keyword-based text matching */
export interface KeywordRoute {
  /** Patterns to match against user text */
  patterns: string[];
  /** Bot response message when matched */
  response?: string;
  /** Jump to this flow step when matched */
  next?: string;
  /** Case-sensitive matching (default: false) */
  caseSensitive?: boolean;
  /** Matching strategy (default: 'contains') */
  matchType?: 'exact' | 'contains' | 'startsWith' | 'regex';
  /** Priority — higher wins when multiple routes match (default: 0) */
  priority?: number;
}

// ─── Customize Chat — Slot Map ───────────────────────────────────

/** Props passed to a custom message bubble component */
export interface MessageBubbleSlotProps {
  message: ChatMessage;
  styles: ChatStyles;
  /** Custom component to replace the default bubble */
  component?: ComponentType<{ message: ChatMessage; styles: ChatStyles }>;
}

/** Props passed to a custom quick replies component */
export interface QuickRepliesSlotProps {
  replies: FlowQuickReply[];
  onSelect: (value: string, label: string) => void;
  primaryColor: string;
  /** Custom component to replace the default quick replies */
  component?: ComponentType<{ replies: FlowQuickReply[]; onSelect: (value: string, label: string) => void; primaryColor: string }>;
}

/** Props passed to a custom typing indicator component */
export interface TypingIndicatorSlotProps {
  color: string;
  /** Custom component to replace the default typing indicator */
  component?: ComponentType<{ color: string }>;
}

/** Props passed to a custom header slot component */
export interface HeaderSlotProps {
  config: HeaderConfig;
  styles: ChatStyles;
  onClose: () => void;
  onRestart?: () => void;
  logo?: string;
  logoWidth?: string;
  /** Chat render context — current state, toggleChat, restartSession, sendMessage */
  ctx: ChatRenderContext;
  /** Custom header — a ready element, or a render function that receives the live slot props */
  component?: ReactNode | ((props: Omit<HeaderSlotProps, 'component'>) => ReactNode);
}

/** Props passed to a custom input slot component */
export interface InputSlotProps {
  onSend: (text: string, files?: File[]) => void;
  placeholder?: string;
  primaryColor: string;
  isDark?: boolean;
  enableEmoji?: boolean;
  fileUpload?: FileUploadConfig;
  onFileUpload?: (files: File[]) => void | Promise<void>;
  /** Chat render context — current state, toggleChat, restartSession, sendMessage */
  ctx: ChatRenderContext;
  /** Custom input — a ready element, or a render function that receives the live slot props */
  component?: ReactNode | ((props: Omit<InputSlotProps, 'component'>) => ReactNode);
}

/** Props passed to a custom branding slot component */
export interface BrandingSlotProps {
  config: BrandingConfig;
  primaryColor: string;
  /** Custom branding element — replaces the default footer when provided */
  component?: ReactNode;
}

/** Props passed to a custom welcome screen slot component */
export interface WelcomeScreenSlotProps {
  content: ReactNode;
  onDismiss: () => void;
  primaryColor: string;
  /** Custom welcome screen element — replaces the default when provided */
  component?: ReactNode;
}

/** Props passed to a custom login screen slot component */
export interface LoginScreenSlotProps {
  config: FormConfig;
  onLogin: (data: Record<string, unknown>) => void;
  primaryColor: string;
  renderFormField?: FormFieldRenderMap;
  /** Custom login screen element — replaces the default when provided */
  component?: ReactNode;
}

/** Props passed to a custom launcher slot component */
export interface LauncherSlotProps {
  onClick: () => void;
  isOpen: boolean;
  position: 'bottom-right' | 'bottom-left';
  styles: ChatStyles;
  icon?: ReactNode;
  closeIcon?: ReactNode;
  zIndex?: number;
  /** Custom launcher element — replaces the default when provided */
  component?: ReactNode;
}

// ─── Launcher Notification (proactive popup) ─────────────────────

/** One slide of `LauncherNotificationConfig.messages`. Unset fields fall back to the config's. */
export interface LauncherNotificationItem {
  heading?: ReactNode;
  message?: ReactNode;
  avatar?: ReactNode | string;
  sender?: string;
  timestamp?: string;
}

/** Config for the proactive bubble that pops up above the launcher after a delay. */
export interface LauncherNotificationConfig {
  /** Enable the proactive popup (default: true when a config is provided). */
  enabled?: boolean;
  /** Delay in ms before the popup appears (default: 3000). */
  delay?: number;
  /** Bold heading line, e.g. "Hi there 👋". */
  heading?: ReactNode;
  /** Main body text of the popup. */
  message?: ReactNode;
  /**
   * Several messages shown one after another, every `interval` ms. Each is text
   * or an object that overrides `heading` / `message` / `sender` / `avatar` /
   * `timestamp` for that slide. Takes precedence over `message`.
   */
  messages?: Array<ReactNode | LauncherNotificationItem>;
  /** Time each of `messages` stays up, in ms (default: 4000). */
  interval?: number;
  /** Start over after the last of `messages` (default: true). `false` stops on the last one. */
  loop?: boolean;
  /** Hide the popup this many ms after it appears. Omit to keep it until dismissed. */
  duration?: number;
  /** Avatar — an image URL or a custom node. Falls back to a default mark. */
  avatar?: ReactNode | string;
  /** Sender name shown in the meta line, e.g. "Fin". */
  sender?: string;
  /** Timestamp text in the meta line. Default: "Just now", then "1 min ago", "5 min ago"… while it stays up. */
  timestamp?: string;
  /** Show the dismiss (×) button (default: true). */
  showClose?: boolean;
  /** Open the chat when the popup body is clicked (default: true). */
  openOnClick?: boolean;
  /** Once dismissed or auto-hidden, do not show again for the session (default: true). `false` shows it again after `delay`. */
  showOnce?: boolean;
  /** Background color override for the popup card. */
  backgroundColor?: string;
  /** Text color override for the popup card. */
  textColor?: string;
  /** Max width of the popup card (default: 340px). */
  maxWidth?: string;
  /** Inline style overrides merged onto the popup card. */
  style?: import('react').CSSProperties;
  /** Called when the popup becomes visible. */
  onShow?: () => void;
  /** Called when the popup body is clicked. */
  onClick?: () => void;
  /** Called when the popup is dismissed. */
  onDismiss?: () => void;
}

/** Props passed to a custom launcher-notification slot component */
export interface LauncherNotificationSlotProps {
  config: LauncherNotificationConfig;
  /** Open the chat window. */
  onClick: () => void;
  /** Dismiss the popup. */
  onDismiss: () => void;
  isDark: boolean;
  primaryColor: string;
  position: 'bottom-right' | 'bottom-left';
  /** Custom popup — a ready element, or a render function that receives the live slot props. */
  component?: ReactNode | ((props: Omit<LauncherNotificationSlotProps, 'component'>) => ReactNode);
}

/**
 * Strict slot-to-props mapping. Defines every allowed key and its exact props interface.
 * No extra keys allowed — TypeScript will error on unknown slot names.
 */
export interface ChatCustomizeSlotMap {
  messageBubble: MessageBubbleSlotProps;
  quickReplies: QuickRepliesSlotProps;
  typingIndicator: TypingIndicatorSlotProps;
  header: HeaderSlotProps;
  input: InputSlotProps;
  branding: BrandingSlotProps;
  welcomeScreen: WelcomeScreenSlotProps;
  loginScreen: LoginScreenSlotProps;
  launcher: LauncherSlotProps;
  launcherNotification: LauncherNotificationSlotProps;
  homeScreen: HomeScreenSlotProps;
  ratingCard: RatingCardSlotProps;
  conversationList: ConversationListSlotProps;
  conversationItem: ConversationItemSlotProps;
}

/**
 * Slot map for customizing individual chat UI components.
 * Each key accepts a partial of its slot props — provide config, content, or a custom component.
 * Only the slot keys defined in `ChatCustomizeSlotMap` are allowed — unknown keys cause a compile error.
 * Form rendering (DynamicForm / renderFormField) is never affected.
 *
 * @example
 * ```tsx
 * customizeChat={{
 *   header: { config: { title: 'Support', showRestart: true } },
 *   branding: { config: { poweredBy: 'Acme', showBranding: true } },
 *   messageBubble: { component: MyCustomBubble },
 * }}
 * ```
 */
export type ChatCustomizeChat = {
  [K in keyof ChatCustomizeSlotMap]?: Partial<ChatCustomizeSlotMap[K]>;
};

// ─── Custom Step Component Props ─────────────────────────────────

/** Props passed to custom components rendered in flow steps */
export interface StepComponentProps {
  /** The step ID that owns this component */
  stepId: string;
  /** All collected flow/form data */
  data: Record<string, unknown>;
  /** Call when the component interaction is complete — routes to next step */
  onComplete: (result?: FlowActionResult) => void;
}

// ─── Async Action Types ──────────────────────────────────────────

/** Result returned by an async action handler */
export interface FlowActionResult {
  /** Status key — 'success', 'error', or any custom string for route matching */
  status: string;
  /** Additional data to merge into collected data */
  data?: Record<string, unknown>;
  /** Optional message to display (overrides successMessage/errorMessage) */
  message?: string;
  /** Optional explicit next step ID (overrides all routing) */
  next?: string;
}

/** Context object passed to async action handlers */
export interface ActionContext {
  /** Update the loading/status message text in real-time */
  updateMessage: (text: string) => void;
}
