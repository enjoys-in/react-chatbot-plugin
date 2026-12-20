// ─── Analytics & Tracking ────────────────────────────────────────
export { analyticsPlugin } from './analyticsPlugin';
export { loggerPlugin } from './loggerPlugin';

// ─── Integration ─────────────────────────────────────────────────
export { webhookPlugin } from './webhookPlugin';
export { crmPlugin } from './crmPlugin';
export { emailPlugin } from './emailPlugin';

// ─── AI & Automation ─────────────────────────────────────────────
export { aiChatPlugin, parseAiChatEvent, AiChatSseEvent, AiChatEvent, AiChatRole } from './aiChatPlugin';
export type { AiChatPluginOptions, AiChatChunk, AiChatRequest, AiChatHistoryMessage } from './aiChatPlugin';
export { readSseStream } from './utils/sse';
export type { SseEvent } from './utils/sse';
export { intentPlugin } from './intentPlugin';

// ─── Messaging Enhancements ─────────────────────────────────────
export { typingPlugin } from './typingPlugin';
export { autoReplyPlugin } from './autoReplyPlugin';

// ─── Forms & Validation ─────────────────────────────────────────
export { validationPlugin } from './validationPlugin';
export { uploadPlugin } from './uploadPlugin';

// ─── Storage & Persistence ──────────────────────────────────────
export { persistencePlugin } from './persistencePlugin';
export { syncPlugin } from './syncPlugin';

// ─── Auth & Security ────────────────────────────────────────────
export { authPlugin } from './authPlugin';
export { rateLimitPlugin } from './rateLimitPlugin';

// ─── Notifications ──────────────────────────────────────────────
export { pushPlugin } from './pushPlugin';
export { soundPlugin } from './soundPlugin';

// ─── Human Support ──────────────────────────────────────────────
export { agentPlugin } from './agentPlugin';
export { transferPlugin } from './transferPlugin';

// ─── UI/UX Extensions ───────────────────────────────────────────
export { themePlugin } from './themePlugin';
export { componentPlugin } from './componentPlugin';

// ─── Growth & Marketing ─────────────────────────────────────────
export { leadPlugin } from './leadPlugin';
export { campaignPlugin } from './campaignPlugin';

// ─── Automation & Scheduling ────────────────────────────────────
export { schedulerPlugin } from './schedulerPlugin';
export { reminderPlugin } from './reminderPlugin';

// ─── Localization ───────────────────────────────────────────────
export { i18nPlugin } from './i18nPlugin';

// ─── Developer Tools ────────────────────────────────────────────
export { debugPlugin } from './debugPlugin';
export { devtoolsPlugin } from './devtoolsPlugin';

// ─── Media & Content ────────────────────────────────────────────
export { mediaPlugin } from './mediaPlugin';
export { markdownPlugin } from './markdownPlugin';

// ─── Live Agent ────────────────────────────────────────────────────────
export { liveAgentPlugin } from './liveAgentPlugin';

// ─── Conversation & UX ──────────────────────────────────────────
export { tagsPlugin } from './tagsPlugin';
export { ratingPlugin } from './ratingPlugin';
export type { RatingPluginOptions, RatingTrigger } from './ratingPlugin';
export { offlinePlugin } from './offlinePlugin';
export { proactivePlugin } from './proactivePlugin';
export { personaPlugin } from './personaPlugin';

// ─── Engagement & Notifications ─────────────────────────────────
export { pinPlugin } from './pinPlugin';
export { themeTogglePlugin } from './themeTogglePlugin';
export { confettiPlugin } from './confettiPlugin';
export { priorityPlugin } from './priorityPlugin';
export { whisperPlugin } from './whisperPlugin';
export { messageSchedulePlugin } from './messageSchedulePlugin';
export { notificationBadgePlugin } from './notificationBadgePlugin';

// ─── Content & Knowledge ────────────────────────────────────────
export { summaryPlugin } from './summaryPlugin';
export { knowledgeBasePlugin } from './knowledgeBasePlugin';
export { translationPlugin } from './translationPlugin';
export { transcriptExportPlugin } from './transcriptExportPlugin';
export { codeHighlightPlugin } from './codeHighlightPlugin';

// ─── Commerce & Scheduling ──────────────────────────────────────
export { pollPlugin } from './pollPlugin';
export { paymentPlugin } from './paymentPlugin';
export { bookingPlugin } from './bookingPlugin';
export { locationPlugin } from './locationPlugin';

// ─── Voice & Calling ────────────────────────────────────────────
export { voiceCallPlugin } from './voiceCallPlugin';
export { VoiceCallEvent, getVoiceCall } from './voiceCallPlugin';
export type { VoiceCallPluginOptions } from './voiceCallPlugin';
