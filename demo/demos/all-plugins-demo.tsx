import React from 'react';
import { Robot } from '@phosphor-icons/react';
import {
  // Core
  analyticsPlugin, webhookPlugin, persistencePlugin, loggerPlugin,
  // Communication
  crmPlugin, emailPlugin, syncPlugin,
  // Intelligence
  aiChatPlugin, intentPlugin, validationPlugin, markdownPlugin, mediaPlugin, i18nPlugin,
  // UX
  typingPlugin, autoReplyPlugin, soundPlugin, pushPlugin, themePlugin, componentPlugin,
  // Security
  authPlugin, rateLimitPlugin,
  // Agent
  agentPlugin, transferPlugin,
  // Marketing
  leadPlugin, campaignPlugin,
  // Scheduling
  schedulerPlugin, reminderPlugin,
  // File
  uploadPlugin,
  // Dev
  debugPlugin, devtoolsPlugin,
  // Voice
  voiceCallPlugin,
  // Conversation
  liveAgentPlugin, tagsPlugin, ratingPlugin, offlinePlugin, proactivePlugin, personaPlugin, pinPlugin, priorityPlugin,
  // Engagement
  themeTogglePlugin, confettiPlugin, whisperPlugin, messageSchedulePlugin, notificationBadgePlugin,
  // Content
  summaryPlugin, knowledgeBasePlugin, translationPlugin, transcriptExportPlugin, codeHighlightPlugin,
  // Commerce
  pollPlugin, paymentPlugin, bookingPlugin, locationPlugin,
  useChatContext,
  HomeScreenVariant, HomeStatusLevel,
} from '@enjoys/react-chatbot-plugin';
import type { DemoConfig } from './types';
import type { ChatMessage, HomeScreenContext } from '@enjoys/react-chatbot-plugin';

const MOCK_API = 'https://httpbin.org/post';
const PLUGIN_COUNT = 53;

/** A WebSocket stand-in that stays quiet unless the visitor asks for an agent. */
class DemoAgentSocket {
  readyState = 1;
  private handlers = new Set<(e: { data: string }) => void>();

  addEventListener(_event: string, handler: (e: { data: string }) => void) {
    this.handlers.add(handler);
  }

  removeEventListener(_event: string, handler: (e: { data: string }) => void) {
    this.handlers.delete(handler);
  }

  send(payload: string) {
    const { event, data } = JSON.parse(payload) as { event: string; data: { text?: string } };
    if (event !== 'user:message' || !/\bagent\b/i.test(data.text ?? '')) return;
    this.push('agent:joined', { name: 'Rahul', avatar: '👨‍💼' }, 800);
    this.push('agent:message', { text: 'Hi, Rahul here from support — how can I help?' }, 1800);
  }

  private push(event: string, data: unknown, delay: number) {
    setTimeout(() => this.handlers.forEach((h) => h({ data: JSON.stringify({ event, data }) })), delay);
  }
}

// ─── Latest additions: Home screen + bottom-nav "component shell" ─

const Glyph: React.FC<{ d: string }> = ({ d }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);
const HomeGlyph = () => <Glyph d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />;
const ChatGlyph = () => <Glyph d="M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" />;
const NewsGlyph = () => <Glyph d="M4 5h13v14H5a2 2 0 0 1-2-2V6a1 1 0 0 1 1-1Zm13 3h2a1 1 0 0 1 1 1v8a2 2 0 0 1-2 2M7 9h7M7 13h7" />;

const DocsGlyph = () => <Glyph d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm8 0v5h5M8.5 12.5h7M8.5 16h7" />;

/** Hero logo. `currentColor` keeps it legible in dark mode. */
const EnjoysWordmark: React.FC = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="2" y="2" width="24" height="24" rx="8" fill="currentColor" />
      <path d="M9 16.5c1.2 1.8 2.9 2.7 5 2.7s3.8-.9 5-2.7" stroke="var(--cb-bg, #fff)" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      <circle cx="10.5" cy="11" r="1.6" fill="var(--cb-bg, #fff)" />
      <circle cx="17.5" cy="11" r="1.6" fill="var(--cb-bg, #fff)" />
    </svg>
    <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1 }}>Enjoys</span>
  </span>
);

const statusCheckedAt = new Date().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

/** A custom tab body — receives HomeScreenContext, so it can drive the chat. */
const WhatsNewPanel: React.FC<HomeScreenContext> = ({ sendMessage }) => (
  <div style={{ padding: 16, display: 'grid', gap: 10, overflowY: 'auto' }}>
    <h3 style={{ margin: 0, fontSize: 15 }}>What's new in v3.2</h3>
    {[
      ['💬 Conversations', 'Messages lists past chats with date, last message and unread count'],
      ['⭐ Rating card', '1–5 stars with an optional comment at the end of a flow'],
      ['🔁 Rotating popup', 'The launcher popup cycles through several messages'],
      ['🔗 Safe links', 'Markdown links limited to https, mailto, tel and your domains'],
      ['🗂️ Side panel', 'layout="side-panel" docks a full-height drawer'],
      ['📞 Call consent', 'Start call waits for a ticked Terms checkbox'],
    ].map(([title, desc]) => (
      <div key={title} style={{ padding: 12, borderRadius: 12, border: '1px solid var(--cb-border, rgba(9,14,21,0.12))' }}>
        <strong>{title}</strong>
        <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.75 }}>{desc}</p>
      </div>
    ))}
    <button
      type="button"
      onClick={() => sendMessage('Tell me more about these features')}
      style={{ padding: '9px 12px', borderRadius: 10, border: '1px solid var(--cb-border, rgba(9,14,21,0.14))', background: 'transparent', color: 'inherit', font: 'inherit', cursor: 'pointer' }}
    >
      Ask about these
    </button>
  </div>
);

interface LabAction {
  label: string;
  event: string;
  /** A value, or a function of the current messages. */
  payload?: unknown | ((messages: ChatMessage[]) => unknown);
  /** Posted after the event, for plugins that work silently. */
  note?: string;
}

const lastIncomingId = (messages: ChatMessage[]) =>
  [...messages].reverse().find((m) => m.sender === 'bot' || m.sender === 'agent')?.id;

const LAB: Array<[group: string, actions: LabAction[]]> = [
  ['Conversation', [
    { label: '⭐ Ask for a rating', event: 'rating:show' },
    { label: '📌 Pin last reply', event: 'pin:add', payload: lastIncomingId, note: '📌 `pinPlugin` pinned the last reply (saved in localStorage).' },
    { label: '🏷️ Tag “vip”', event: 'tags:add', payload: 'vip', note: '🏷️ `tagsPlugin` tagged this conversation **vip**.' },
    { label: '🚩 Priority: high', event: 'priority:set', payload: 'high', note: '🚩 `priorityPlugin` set this conversation to **high** priority.' },
    { label: '🕵️ Supervisor whisper', event: 'whisper:send', payload: 'Offer the annual discount.' },
    { label: '🎭 Switch persona', event: 'persona:switch', payload: 'sales' },
  ]],
  ['Engagement', [
    { label: '🎉 Confetti', event: 'confetti:fire' },
    { label: '🌓 Toggle theme', event: 'theme:toggle', note: '🌓 `themeTogglePlugin` flipped its mode — your app applies it from `onToggle`.' },
    {
      label: '⏰ Message in 5s',
      event: 'schedule:add',
      payload: () => ({ text: '⏰ Scheduled 5 seconds ago by `messageSchedulePlugin`.', scheduledAt: Date.now() + 5000 }),
    },
    {
      label: '📊 Start a poll',
      event: 'poll:create',
      payload: {
        id: 'favourite',
        question: 'Which feature do you like most?',
        options: [
          { label: 'Rating card', value: 'rating' },
          { label: 'Conversations', value: 'conversations' },
          { label: 'Voice calls', value: 'voice' },
        ],
      },
    },
  ]],
  ['Content', [
    { label: '📚 Search help centre', event: 'kb:search', payload: 'refund' },
    { label: '📝 Summarise chat', event: 'summary:generate' },
    { label: '📄 Export transcript', event: 'transcript:export', payload: 'text', note: '📄 `transcriptExportPlugin` downloaded this chat as a .txt file.' },
    { label: '🌍 Target Spanish', event: 'translation:setLang', payload: 'es', note: '🌍 `translationPlugin` now targets **es**. Point its `endpoint` at a translation API to translate replies.' },
  ]],
  ['Commerce', [
    { label: '💳 Request $19', event: 'payment:request', payload: { amount: 19, currency: 'USD', description: 'Pro plan' } },
    { label: '📅 Booking slots', event: 'booking:getSlots', payload: () => new Date().toISOString().slice(0, 10) },
    { label: '📍 Share location', event: 'location:share' },
  ]],
];

/**
 * Fires plugin events from inside the widget — the plugin manager is reachable
 * through `useChatContext()`, so any in-widget component can drive plugins.
 */
const PluginLab: React.FC<HomeScreenContext> = ({ openChat }) => {
  const { pluginManagerRef } = useChatContext();
  const fire = ({ event, payload, note }: LabAction) => {
    const pm = pluginManagerRef?.current;
    const ctx = pm?.getContext();
    if (!pm || !ctx) return;
    openChat();
    pm.emitEvent(event, typeof payload === 'function' ? payload(ctx.getMessages()) : payload);
    if (note) ctx.addBotMessage(note);
  };

  return (
    <div className="cb-scrollbar" style={{ padding: 16, display: 'grid', gap: 14, alignContent: 'start', overflowY: 'auto', flex: 1, minHeight: 0 }}>
      <div>
        <h3 style={{ margin: 0, fontSize: 15 }}>Plugin lab</h3>
        <p style={{ margin: '4px 0 0', fontSize: 13, opacity: 0.75 }}>
          Each button emits a plugin event and opens the chat to show the result.
        </p>
      </div>
      {LAB.map(([group, actions]) => (
        <div key={group} style={{ display: 'grid', gap: 6 }}>
          <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.06em', textTransform: 'uppercase', opacity: 0.6 }}>{group}</div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
            {actions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => fire(action)}
                style={{ padding: '7px 10px', borderRadius: 10, border: '1px solid var(--cb-border, rgba(9,14,21,0.14))', background: 'transparent', color: 'inherit', font: 'inherit', fontSize: 13, cursor: 'pointer' }}
              >
                {action.label}
              </button>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

const LabGlyph = () => <Glyph d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.7 3h10.6a2 2 0 0 0 1.7-3l-5-9V3M7.5 14h9" />;

const demo: DemoConfig = {
  id: 'all-plugins-demo',
  title: `All ${PLUGIN_COUNT} Plugins Demo`,
  description: `The kitchen-sink demo — all ${PLUGIN_COUNT} plugins active, with conversations, a rating card, a rotating launcher popup, and a Lab tab that fires polls, payments, bookings, confetti and more.`,
  icon: '🏆',
  category: 'plugins',
  botAvatar: <Robot size={16} weight="fill" color="#fff" />,
  // These messages use `#` headings, which are opt-in.
  markdown: { headings: true },
  enableEmoji: true,
  fileUpload: { enabled: true, accept: 'image/*,.pdf,.doc,.txt', multiple: true, maxSize: 5 * 1024 * 1024, maxFiles: 3 },
  typingDelay: 400,
  greetingResponse: '👋 Hello! Welcome back! Try exploring the menu below.',
  fallbackMessage: (text) => {
    if (/help|support/i.test(text)) return '🆘 **Help Topics:**\n• Type "pricing" for plans\n• Type "contact" to reach us\n• Submit the form for lead capture';
    if (/pricing|plans?/i.test(text)) return '💰 **Pricing:**\n• **Free** — 100 msgs/month\n• **Pro** — $19/mo unlimited\n• **Enterprise** — Custom pricing\n\nVisit [our site](https://example.com) for details.';
    if (/contact/i.test(text)) return '📧 Email us at **hello@example.com** or type `/transfer sales` to talk to an agent.';
    return `🤖 Echo: "${text}"\n\n_Try sending 5+ messages quickly to trigger rate limiting!_`;
  },
  keywords: [
    { patterns: ['pricing', 'price', 'cost', 'plans'], response: '💰 **Our Plans:**\n\n• **Free** — 100 messages/month\n• **Pro** — $19/mo (unlimited)\n• **Enterprise** — Custom pricing\n\n~~Hidden fees~~ — none!' },
    { patterns: ['features', 'what can you do'], response: '⚡ **Features active right now:**\n\n- `analyticsPlugin` — tracking events\n- `persistencePlugin` — saving chat history\n- `rateLimitPlugin` — 5 msgs / 30s limit\n- `validationPlugin` — blocks profanity\n- `markdownPlugin` — renders **bold**, *italic*, `code`\n- `i18nPlugin` — multi-language support\n- `schedulerPlugin` — timed messages\n- `voiceCallPlugin` — WebRTC voice calling\n- ...and **' + (PLUGIN_COUNT - 9) + ' more plugins** — open the **Lab** tab to try them!' },
    { patterns: ['badword', 'spam', 'profanity'], response: '🚫 That message was blocked by the **validation plugin**!' },
  ],
  flow: {
    startStep: 'welcome',
    steps: [
      {
        id: 'welcome',
        messages: [
          `# 🏆 All ${PLUGIN_COUNT} Plugins — Kitchen Sink Demo\n\nWelcome! This demo runs **every single plugin** simultaneously. Open the **Lab** tab to fire polls, payments, bookings, confetti and more.`,
          '**Active right now:**\n\n• 📊 Analytics & Logger — check console\n• 💾 Persistence — survives page reload\n• ⚡ Rate Limit — 5 msgs per 30s\n• 🛡️ Validation — blocks "badword"\n• 📝 Markdown — renders **bold**, *italic*, ~~strike~~, `code`\n• 🌍 i18n — multi-language\n• ⏰ Scheduler — tip in 10s, reminder in 30s\n• 🔔 Sound & Push — when tab hidden\n• 🎨 Theme — dark mode auto\n• 📞 Voice Call — tap "Call us" to start a WebRTC call\n• 💬 Conversations — **Messages** lists past chats with date and unread count\n• ⭐ Rating card — type \"agent\" for a live agent, or finish a flow to rate\n• 🏠 Hero home screen + 📄 in-widget pages + 🧭 bottom navigation — Home, Messages, Lab and News tabs\n• 🤖 Bot avatar next to every reply · 🔔 proactive launcher popup\n• 🐛 Debug — press **F2** for devtools\n• ...and more!',
        ],
        quickReplies: [
          { label: '📝 Fill a Form', value: 'form', next: 'lead_form' },
          { label: '📂 Upload Files', value: 'upload', next: 'upload_step' },
          { label: '🌍 i18n Demo', value: 'i18n', next: 'i18n_step' },
          { label: '💰 See Pricing', value: 'pricing', next: 'pricing_step' },
          { label: '⚡ Test Rate Limit', value: 'rate', next: 'rate_step' },
          { label: '🛡️ Test Validation', value: 'validate', next: 'validate_step' },
          { label: '📞 Call us', value: '__voice_call__' },
        ],
      },

      // ─── Lead Form ─────────────────────────────
      {
        id: 'lead_form',
        message: '📝 Submit your contact info below.\n\nThis data flows through:\n- `leadPlugin` → captures lead\n- `crmPlugin` → syncs to CRM\n- `emailPlugin` → sends notification\n- `webhookPlugin` → POSTs to endpoint\n- `persistencePlugin` → saved locally',
        form: {
          id: 'lead-capture',
          title: 'Contact Information',
          fields: [
            { name: 'name', type: 'text', label: 'Full Name', required: true, placeholder: 'John Doe' },
            { name: 'email', type: 'email', label: 'Email', required: true, placeholder: 'john@example.com' },
            { name: 'company', type: 'text', label: 'Company', placeholder: 'Acme Inc.' },
            { name: 'plan', type: 'select', label: 'Interested In', options: [{ label: 'Free', value: 'free' }, { label: 'Pro', value: 'pro' }, { label: 'Enterprise', value: 'enterprise' }] },
            { name: 'message', type: 'textarea', label: 'Message', placeholder: 'Tell us about your needs...' },
          ],
          submitLabel: '🚀 Submit',
        },
        next: 'form_success',
      },
      {
        id: 'form_success',
        messages: [
          '✅ **Submitted!** Here\'s what happened behind the scenes:\n\n1. `leadPlugin` → captured your info\n2. `crmPlugin` → synced to CRM endpoint\n3. `emailPlugin` → triggered email notification\n4. `webhookPlugin` → sent POST request\n5. `analyticsPlugin` → tracked "submit" event\n6. `persistencePlugin` → saved to localStorage\n\nCheck the **browser console** for detailed logs!',
        ],
        quickReplies: [
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
          { label: '📂 Upload Files', value: 'upload', next: 'upload_step' },
        ],
      },

      // ─── File Upload ───────────────────────────
      {
        id: 'upload_step',
        messages: [
          '📂 **File Upload Demo**\n\nClick the 📎 attachment icon in the input bar to upload files.\n\n**Active plugins:**\n- `uploadPlugin` — handles upload to endpoint\n- `validationPlugin` — checks file types\n- `mediaPlugin` — renders image/video previews\n\n*Allowed:* images, PDF, DOC, TXT (max 5MB, up to 3 files)',
        ],
        quickReplies: [
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },

      // ─── i18n ──────────────────────────────────
      {
        id: 'i18n_step',
        messages: [
          '🌍 **Internationalization (i18n) Demo**\n\nThe `i18nPlugin` supports multiple locales:\n\n**English:** Welcome to our chatbot!\n**Spanish:** ¡Bienvenido a nuestro chatbot!\n**French:** Bienvenue sur notre chatbot!\n\nTemplate syntax: `{{t:key}}` in messages is replaced with locale-specific text.',
          '**Current translations loaded:**\n- `welcome` → "Welcome to our chatbot!"\n- `help` → "Type /help for available commands"\n- `goodbye` → "Thanks for chatting!"',
        ],
        quickReplies: [
          { label: '🇪🇸 Spanish', value: 'es', next: 'i18n_es' },
          { label: '🇫🇷 French', value: 'fr', next: 'i18n_fr' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },
      {
        id: 'i18n_es',
        message: '🇪🇸 **Español:**\n\n- ¡Bienvenido a nuestro chatbot!\n- Escribe /ayuda para comandos disponibles\n- ¡Gracias por chatear!',
        quickReplies: [
          { label: '🇫🇷 French', value: 'fr', next: 'i18n_fr' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },
      {
        id: 'i18n_fr',
        message: '🇫🇷 **Français:**\n\n- Bienvenue sur notre chatbot!\n- Tapez /aide pour les commandes disponibles\n- Merci d\'avoir discuté!',
        quickReplies: [
          { label: '🇪🇸 Spanish', value: 'es', next: 'i18n_es' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },

      // ─── Pricing (markdown showcase) ───────────
      {
        id: 'pricing_step',
        messages: [
          '## 💰 Pricing Plans\n\nChoose the plan that fits your needs:\n\n• **Free** — 100 messages/month\n  - Basic analytics\n  - Community support\n  - ~~Custom branding~~\n\n• **Pro** — $19/month\n  - *Unlimited* messages\n  - Priority support\n  - Custom branding\n  - `API access`\n\n• **Enterprise** — Custom pricing\n  - **Everything** in Pro\n  - Dedicated account manager\n  - SLA guarantee\n  - SSO/SAML integration\n\n---\n\nGet started: [Sign up free](https://example.com/signup)',
        ],
        quickReplies: [
          { label: '📝 Contact Sales', value: 'contact', next: 'lead_form' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },

      // ─── Rate Limit ────────────────────────────
      {
        id: 'rate_step',
        messages: [
          '⚡ **Rate Limit Test**\n\nThe `rateLimitPlugin` is configured:\n- **Limit:** 5 messages per 30 seconds\n- **Warning:** Shows ⚠️ message when exceeded\n\n**Try it:** Send 5+ messages quickly in the free chat below!\n\n_Your remaining quota resets every 30 seconds._',
        ],
        quickReplies: [
          { label: '💬 Start Chatting', value: 'chat', next: 'chat_free' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },

      // ─── Validation ────────────────────────────
      {
        id: 'validate_step',
        messages: [
          '🛡️ **Validation Plugin Demo**\n\nThe `validationPlugin` is configured to:\n\n- ✅ **Sanitize** input (strip HTML)\n- 🚫 **Block profanity** — try typing "badword" or "spam"\n- 📏 **Custom validators** can check format\n\nType something with the word "badword" to see it blocked!',
        ],
        quickReplies: [
          { label: '💬 Try It', value: 'try', next: 'chat_free' },
          { label: '◀ Main Menu', value: 'back', next: 'welcome' },
        ],
      },

      // ─── Free Chat (no flow) ───────────────────
      {
        id: 'chat_free',
        message: '💬 **Free Chat Mode**\n\nThe flow has ended — now every message you send goes through:\n\n- `rateLimitPlugin` — rate limiting\n- `validationPlugin` — content filtering\n- `intentPlugin` — detects "hello", "help"\n- `analyticsPlugin` — event tracking\n- `loggerPlugin` — console output\n\nType anything! Try:\n- "hello" or "hi" → intent detection\n- "pricing" → keyword match\n- "features" → see plugin list\n- "badword" → validation block\n- Rapid fire 5+ msgs → rate limit',
      },
    ],
  },
  plugins: [
    // ─── Core ────────────────────────────────────
    analyticsPlugin({
      onTrack: (event, data) => console.log(`%c[Analytics] ${event}`, 'color: #6C5CE7; font-weight: bold', data),
    }),
    loggerPlugin({ level: 'debug', prefix: '[AllPlugins]' }),
    webhookPlugin({ url: MOCK_API, events: ['submit', 'flowEnd', 'login'] }),
    persistencePlugin({ storageKey: 'all_plugins_demo', storage: 'local', maxMessages: 50 }),

    // ─── Communication ───────────────────────────
    crmPlugin({ endpoint: MOCK_API, provider: 'demo' }),
    emailPlugin({ endpoint: MOCK_API, triggers: ['submit', 'flowEnd'] }),
    syncPlugin({ endpoint: MOCK_API, syncInterval: 0 }),

    // ─── Intelligence ────────────────────────────
    aiChatPlugin({ endpoint: MOCK_API, shouldRespond: () => false }),
    intentPlugin({
      rules: [
        { intent: 'greeting', patterns: ['hello', 'hi', 'hey', 'good morning'], matchType: 'contains' },
        { intent: 'help', patterns: ['help', 'support', 'assist'], matchType: 'contains' },
        { intent: 'bye', patterns: ['bye', 'goodbye', 'see you'], matchType: 'contains' },
      ],
      onIntentDetected: (intent, text) => console.log(`%c[Intent] "${intent}" detected in: "${text}"`, 'color: #00B894'),
    }),
    validationPlugin({
      sanitize: true,
      blockProfanity: true,
      profanityList: ['badword', 'spam', 'profanity', 'offensive'],
      onValidationFail: (_text, error) => console.warn('[Validation]', error),
    }),
    markdownPlugin(),
    mediaPlugin({ allowedTypes: ['image', 'video', 'audio', 'card'] }),
    i18nPlugin({
      defaultLocale: 'en',
      translations: {
        en: { welcome: 'Welcome to our chatbot!', help: 'Type /help for available commands.', goodbye: 'Thanks for chatting!' },
        es: { welcome: '¡Bienvenido a nuestro chatbot!', help: 'Escribe /ayuda para comandos.', goodbye: '¡Gracias por chatear!' },
        fr: { welcome: 'Bienvenue sur notre chatbot!', help: 'Tapez /aide pour les commandes.', goodbye: 'Merci d\'avoir discuté!' },
      },
    }),

    // ─── UX ──────────────────────────────────────
    typingPlugin({ delay: 400 }),
    autoReplyPlugin({ timeout: 45000, message: '👋 Still there? Let me know if you need help!', maxReplies: 2 }),
    soundPlugin({ volume: 0.2, onlyWhenHidden: true }),
    pushPlugin({ title: 'All Plugins Demo', icon: '🏆', onlyWhenHidden: true }),
    themePlugin({ defaultMode: 'dark', storageKey: 'all_plugins_theme' }),
    componentPlugin(),

    // ─── Security ────────────────────────────────
    authPlugin({ type: 'session', tokenKey: 'all_plugins_token', storage: 'session' }),
    rateLimitPlugin({ limit: 5, window: 30000, warningMessage: '⚠️ **Rate limited!** Max 5 messages per 30 seconds. Please wait...' }),

    // ─── Agent & Transfer ────────────────────────
    agentPlugin({ connectMessage: '🔗 Connecting to a live agent...', disconnectMessage: '📴 Agent has disconnected.' }),
    transferPlugin({ endpoint: MOCK_API, departments: ['sales', 'support', 'billing'], transferMessage: '🔄 Transferring you now...' }),

    // ─── Marketing ───────────────────────────────
    leadPlugin({ endpoint: MOCK_API, fields: ['name', 'email', 'company', 'plan'] }),
    campaignPlugin({
      campaigns: [
        { trigger: 'idle', delay: 60000, message: '💡 **Pro tip:** Check out our pricing plans!', maxShows: 1 },
      ],
    }),

    // ─── Scheduling ──────────────────────────────
    schedulerPlugin({
      messages: [
        { delay: 10000, message: '💡 **Tip:** Type "features" to see all active plugins!' },
        { delay: 25000, message: '⏰ **Did you know?** This chat persists across page reloads thanks to `persistencePlugin`.' },
      ],
    }),
    reminderPlugin({
      reminders: [
        { message: '🐛 **Reminder:** Press **F2** to open the devtools overlay!', delay: 30000 },
      ],
    }),

    // ─── File ────────────────────────────────────
    uploadPlugin({
      endpoint: MOCK_API,
      maxSize: 5 * 1024 * 1024,
      allowedTypes: ['image/*', '.pdf', '.doc', '.txt'],
      onUploadComplete: (file) => console.log(`%c[Upload] ✓ ${file.name}`, 'color: #00B894', file.url),
    }),

    // ─── Dev ─────────────────────────────────────
    debugPlugin({ logState: true, logEvents: true, logMessages: true, groupName: 'AllPluginsDebug' }),
    devtoolsPlugin({ shortcutKey: 'F2', position: 'bottom-right' }),

    // ─── Voice ───────────────────────────────────
    voiceCallPlugin({
      accentColor: '#22C55E',
      title: 'Talk to Support',
      triggerValue: '__voice_call__',
    }),

    // ─── Conversation ────────────────────────────
    liveAgentPlugin({ type: 'ws', instance: new DemoAgentSocket(), sessionId: 'all_plugins_demo' }),
    tagsPlugin({ availableTags: ['vip', 'billing', 'bug'], storageKey: 'all_plugins_tags' }),
    ratingPlugin({ triggers: ['flowEnd', 'custom'], prompt: 'How was this demo?' }),
    offlinePlugin({ storageKey: 'all_plugins_offline', showOfflineIndicator: true }),
    proactivePlugin({ rules: [{ trigger: 'exitIntent', message: '👋 Before you go — the **Lab** tab fires every event-driven plugin.', maxShows: 1 }] }),
    personaPlugin({
      storageKey: 'all_plugins_persona',
      personas: [
        { id: 'support', name: 'Support Bot', greeting: '🛟 Support here — ask me anything.' },
        { id: 'sales', name: 'Sales Bot', greeting: '💼 Sales here — want to see the Pro plan?' },
      ],
    }),
    pinPlugin({ storageKey: 'all_plugins_pins' }),
    priorityPlugin({ storageKey: 'all_plugins_priority' }),

    // ─── Engagement ──────────────────────────────
    themeTogglePlugin({ storageKey: 'all_plugins_theme_toggle' }),
    confettiPlugin({ triggers: ['rating:submit'] }),
    whisperPlugin({ viewerRole: 'agent' }),
    messageSchedulePlugin({ checkInterval: 1000 }),
    notificationBadgePlugin({ updateTitle: true }),

    // ─── Content ─────────────────────────────────
    summaryPlugin({ localFallback: true }),
    knowledgeBasePlugin({
      articles: [
        { id: 'refund', title: 'Refund policy', content: 'Refunds are issued within 14 days of purchase.', tags: ['refund', 'billing'], url: 'https://example.com/refunds' },
        { id: 'shipping', title: 'Shipping times', content: 'Orders ship in 1–2 business days.', tags: ['shipping', 'delivery'] },
      ],
    }),
    translationPlugin({ endpoint: MOCK_API, translateIncoming: false }),
    transcriptExportPlugin({ format: 'text', filename: 'all-plugins-transcript' }),
    codeHighlightPlugin({ theme: 'dark', copyButton: true }),

    // ─── Commerce ────────────────────────────────
    pollPlugin(),
    paymentPlugin({ gateway: 'custom', endpoint: MOCK_API }),
    bookingPlugin({ slotsEndpoint: 'https://httpbin.org/get', bookEndpoint: MOCK_API }),
    locationPlugin({ mapProvider: 'openstreetmap' }),
  ],
  customizeChat: {
    launcherNotification: {
      config: {
        enabled: true,
        delay: 2000,
        interval: 4000,
        sender: 'All Plugins Bot',
        showClose: true,
        openOnClick: true,
        messages: [
          { heading: 'Hi there 👋', message: `This demo runs all ${PLUGIN_COUNT} plugins. Open me to explore.` },
          { heading: 'Try the Lab 🧪', message: 'Fire polls, payments, bookings and confetti from one tab.' },
          { heading: 'Need a human? 📞', message: 'Tap "Call us" for a voice call, or type "agent".' },
        ],
      },
    },
    ratingCard: {
      labels: ['Terrible', 'Bad', 'Okay', 'Good', 'Excellent'],
    },
  },

  conversations: {
    persist: 'all_plugins_conversations',
    allowDelete: true,
  },

  // Latest: the hero home — logo, tinted background, status card, one card per action.
  // "Documentation" opens inside the widget with a back button and a progress bar.
  homeScreen: {
    variant: HomeScreenVariant.Hero,
    logo: <EnjoysWordmark />,
    background: 'linear-gradient(180deg, color-mix(in srgb, #3B6FD8 16%, var(--cb-bg)) 0%, var(--cb-bg) 70%)',
    greeting: 'Hi there 👋',
    tagline: 'How can we help?',
    status: {
      title: 'Status: All Systems Operational',
      description: `Updated ${statusCheckedAt}`,
      level: HomeStatusLevel.Operational,
    },
    actions: [
      { id: 'chat', label: 'Ask a question', description: 'AI Agent and team can help', icon: <ChatGlyph />, message: 'Hello!' },
      { id: 'pricing', label: 'See pricing', icon: <HomeGlyph />, onSelect: (ctx) => ctx.sendMessage('pricing') },
      { id: 'history', label: 'Your conversations', description: 'Pick up where you left off', icon: <ChatGlyph />, onSelect: (ctx) => ctx.openConversations?.() },
      { id: 'docs', label: 'Documentation', icon: <DocsGlyph />, page: { url: '/#/docs/home-screen', title: 'Documentation', externalLink: true } },
    ],
    cta: null,
  },

  // Latest: a bottom-nav shell — Home / Messages / a custom "News" tab.
  navigation: {
    defaultTab: 'home',
    tabs: [
      { id: 'home', label: 'Home', icon: <HomeGlyph /> },
      { id: 'messages', label: 'Messages', icon: <ChatGlyph /> },
      { id: 'lab', label: 'Lab', icon: <LabGlyph />, component: PluginLab },
      { id: 'news', label: 'News', icon: <NewsGlyph />, badge: true, component: WhatsNewPanel },
    ],
  },
};

export default demo;
