// ─── Domain Type Modules ─────────────────────────────────────────
// Each domain has its own type file (Single Responsibility Principle)

export type { ChatMessage, MessageSender, MessageAttachment, FlowQuickReply, MessageReaction, MessageStatus, CarouselCard, CardButton } from './message';
export type { FormConfig, FormFieldConfig, FormFieldType, FormFieldOption, FormFieldValidation, FormFieldRenderProps, TextFieldRenderProps, SelectFieldRenderProps, RadioFieldRenderProps, CheckboxFieldRenderProps, FileFieldRenderProps, FormFieldRenderMap } from './form';
export type { FlowConfig, FlowStep, FlowStepInput, FlowCondition, FlowAsyncAction, FlowMiddleware } from './flow';
export type { ChatTheme, ChatStyle, ChatColorMode } from './theme';
export type { ChatPlugin, PluginContext, ChatPluginEvent } from './plugin';
export type {
  ChatBotProps,
  ChatCallbacks,
  KeywordRoute,
  HeaderAction,
  HeaderConfig,
  BrandingConfig,
  FileUploadConfig,
  ChatRenderContext,
  StepComponentProps,
  FlowActionResult,
  ActionContext,
  ChatCustomizeChat,
  ChatCustomizeSlotMap,
  MessageBubbleSlotProps,
  QuickRepliesSlotProps,
  TypingIndicatorSlotProps,
  HeaderSlotProps,
  InputSlotProps,
  BrandingSlotProps,
  WelcomeScreenSlotProps,
  LoginScreenSlotProps,
  LauncherSlotProps,
  LauncherNotificationConfig,
  LauncherNotificationItem,
  LauncherNotificationSlotProps,
  ChatIconMap,
  MarkdownOptions,
} from './config';
export { ChatLayout } from './config';
export type { MessageRating, RatingCardProps, RatingCardSlotProps } from './rating';
export { RatingStatus, RatingEvent } from './rating';
export type {
  ConversationSummary,
  ConversationItemProps,
  ConversationListProps,
  ConversationListSlotProps,
  ConversationItemSlotProps,
  ConversationsConfig,
} from './conversation';
export { ConversationView } from './conversation';
export type { LiveAgentConfig, LiveAgentEvents, AgentInfo, ResolvedLiveAgentEvents } from './liveAgent';
export { DEFAULT_LIVE_AGENT_EVENTS } from './liveAgent';

export type {
  HomeScreenConfig,
  HomeScreenAction,
  HomeScreenSection,
  HomeScreenContext,
  HomeScreenCta,
  HomeScreenVoiceCall,
  HomeScreenSlotProps,
  HomeScreenStatus,
  VoiceCallConsent,
} from './home';
export { HomeScreenVariant, HomeStatusLevel, HomeActionLayout } from './home';
export type { ChatPage, ChatPageContext } from './page';

export type { NavTab, NavigationConfig } from './navigation';
export { MAX_NAV_TABS } from './navigation';

export type { SlashCommand, SlashCommandContext } from './command';
