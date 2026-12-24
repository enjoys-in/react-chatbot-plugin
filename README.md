<p align="center">
  <img src="./image.png" alt="React ChatBot Plugin — Customizable Chat Widget for React" width="100%" />
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@enjoys/react-chatbot-plugin"><img src="https://img.shields.io/npm/v/@enjoys/react-chatbot-plugin?color=14161A&style=for-the-badge" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/@enjoys/react-chatbot-plugin"><img src="https://img.shields.io/npm/dm/@enjoys/react-chatbot-plugin?color=14161A&style=for-the-badge" alt="npm downloads" /></a>
  <a href="https://bundlephobia.com/package/@enjoys/react-chatbot-plugin"><img src="https://img.shields.io/bundlephobia/minzip/@enjoys/react-chatbot-plugin?color=14161A&style=for-the-badge" alt="bundle size" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/npm/l/@enjoys/react-chatbot-plugin?color=14161A&style=for-the-badge" alt="license" /></a>
  <a href="https://github.com/enjoys-in/react-chatbot-plugin/stargazers"><img src="https://img.shields.io/github/stars/enjoys-in/react-chatbot-plugin?color=14161A&style=for-the-badge" alt="stars" /></a>
</p>

<h1 align="center">@enjoys/react-chatbot-plugin</h1>

<p align="center">
  <strong>A fully customizable, plugin-based chatbot widget for React.</strong><br/>
  Like tawk.to — but open-source and fully programmable.
</p>

<p align="center">
  <a href="https://react-chatbot-plugin.vercel.app"><b>▶ Live Demo</b></a> ·
  <a href="https://www.npmjs.com/package/@enjoys/react-chatbot-plugin"><b>npm</b></a> ·
  <a href="#quick-start"><b>Quick Start</b></a> ·
  <a href="https://react-chatbot-plugin.vercel.app/#/docs/index"><b>Docs</b></a> ·
  <a href="https://github.com/enjoys-in/react-chatbot-plugin/issues">Report Bug</a> ·
  <a href="https://github.com/enjoys-in/react-chatbot-plugin/issues">Request Feature</a>
</p>

---

> **[Try the live demo →](https://react-chatbot-plugin.vercel.app)** 28 interactive demos: flows, forms, home screen, conversations, live agent and in-browser voice calls.

## Why this one

- **Flows are data, not code.** A whole conversation is one JSON object you can store in a database, version, or generate. You don't need a component tree for every step.
- **Forms, uploads and validation are built in.** You can collect a lead, a booking or a support ticket inside the chat with no extra library.
- **53 plugins share one small interface.** AI, webhooks, CRM, persistence, live agent and voice calling all plug in the same way, and writing your own is a single object.
- **It's a full support widget, not just a bot.** You get a home screen, a messenger tab bar, live-agent handoff over WebSocket or Socket.IO, and browser voice calls. Each is optional.
- **You pay no per-seat fees and it runs on your own stack.** It's MIT-licensed, so you can self-host it and theme it to match your product.

## Installation

```bash
npm install @enjoys/react-chatbot-plugin
# or
yarn add @enjoys/react-chatbot-plugin
# or
pnpm add @enjoys/react-chatbot-plugin
# or
bun add @enjoys/react-chatbot-plugin
```

**Peer dependencies:** `react >= 18.0.0`, `react-dom >= 18.0.0`

**Module format:** from v2 the package is **ESM-only** (works with Vite, Next.js, Webpack 5, Bun, etc.). If you still need `require()` / CommonJS, install the last CJS-compatible line:

```bash
npm install @enjoys/react-chatbot-plugin@cjs
# or pin the 1.x range
npm install @enjoys/react-chatbot-plugin@^1
```

## Quick Start

```tsx
import { ChatBot } from '@enjoys/react-chatbot-plugin';
import type { FlowConfig } from '@enjoys/react-chatbot-plugin';

const flow: FlowConfig = {
  startStep: 'greeting',
  steps: [
    {
      id: 'greeting',
      message: 'Hi! How can I help you?',
      quickReplies: [
        { label: 'Sales', value: 'sales', next: 'sales' },
        { label: 'Support', value: 'support', next: 'support' },
      ],
    },
    { id: 'sales', message: 'Our plans start at $29/month.' },
    { id: 'support', message: 'Please describe your issue and we will get back to you.' },
  ],
};

function App() {
  return (
    <ChatBot
      flow={flow}
      customizeChat={{
        header: { config: { title: 'Acme Support', subtitle: 'Online', showRestart: true } },
      }}
    />
  );
}
```

## Features

- **JSON-driven flows** — Build conversational UIs with step-based JSON configuration
- **Keyword matching** — Route user text to responses or flow steps via pattern matching
- **Greeting detection** — Auto-respond to common greetings (hi, hello, hey, etc.)
- **Fallback responses** — Catch-all reply when no keyword or flow matches
- **Input validation** — Validate free-text input inside flow steps with transforms
- **Async actions** — Run API calls on step entry with real-time loading/progress/error states
- **Custom step components** — Render your own React widgets inside flow steps
- **Dynamic routing** — Route to different steps based on API results, status codes, or custom logic
- **Plugin architecture** — 53 built-in plugins: analytics, streaming AI chat (SSE), webhooks, persistence, i18n, CRM, rate limiting, live agent, tags, rating, offline, proactive, persona, and more
- **Slash commands** — Type `/` for an autocomplete menu; `/help`, `/back`, `/cancel`, `/restart` built in, plus your own via `slashCommands`
- **`customizeChat` slot map** — All UI customization in one prop: 14 component overrides (bubble, quick replies, typing indicator, header, input, launcher, launcher notification, branding, home screen, welcome/login screen, rating card, conversation list, conversation row) + config (header, branding, welcome screen content)
- **Custom header/input** — Swap the header or input with your own React components
- **Forms** — Text, select, radio, checkbox, file upload, with validation
- **Custom form fields** — Replace any form field type with your own React component
- **Home screen** — Two built-in styles you can mix: the classic screen (header bar, grouped icon actions) or a branded **hero** (logo, tinted background, large greeting, one card per action). Add a status card, and drop your own React components into card shells
- **In-widget pages** — Open a URL (in an iframe) or your own component inside the widget, with back and close buttons and a loading bar under the header
- **Messenger shell** — `navigation` adds a bottom tab bar (Home, Messages and your own tabs) with badges, an active indicator and per-tab components
- **Theming** — Light/dark/**auto** colour mode (follows the OS), CSS variables, derived-contrast ink, shared type-scale and motion tokens
- **File uploads** — Drag & drop, preview, size/count limits; long names truncate with the full name on hover
- **Emoji picker** — Built-in emoji selector
- **Welcome & login screens** — Optional onboarding flow
- **Branding** — Customizable footer and header
- **Typing delay** — Realistic typing pause before bot replies
- **onUnhandledMessage** — Callback when nothing handles user text
- **Live Agent (WebSocket / Socket.IO)** — Real-time handoff to human agents with session persistence, queue updates, typing indicators, and "agent joined/left" system messages
- **Message Reactions** — 👍👎 emoji reactions on messages with analytics events
- **Message Search** — Full-text search through chat history with highlighted matches
- **Voice Input** — Speech-to-text via Web Speech API with language support
- **Typing Preview** — Real-time "User is typing..." indicator for live agent/flow mode
- **Rich Cards / Carousels** — Horizontal scrollable cards with images, titles, buttons
- **Date/Time Picker** — Native date/time/datetime form field type
- **Conversation Tags** — Group and tag conversations by topic
- **Conditional Rendering** — Show/hide steps with `visibleIf` rules based on collected data
- **Flow Composition** — Reusable sub-flows via `subFlow` field
- **Middleware Pipeline** — Pre-process, transform, or block messages before dispatch
- **Event Bus** — Standalone pub/sub system via `createEventBus()`
- **Headless Mode** — Run engine + plugins without UI via `createHeadlessBot()`
- **Message Edit/Delete** — Users can edit or delete their sent messages
- **Read Receipts** — ✓ sent, ✓✓ delivered, ✓✓ read status indicators
- **Rating Plugin** — End-of-chat satisfaction survey (1-5 stars)
- **Offline Queue** — Queue messages offline, auto-send on reconnect
- **Proactive Messages** — Trigger bot messages based on page behavior (idle, scroll, exit intent)
- **Persona Switching** — Switch between bot personalities in one widget
- **Message Pinning** — Pin/unpin important messages for quick reference
- **Theme Toggle** — In-chat dark/light mode switch with persistence
- **Confetti/Animations** — Celebration effects on flow completion or custom events
- **Priority & Labels** — Set conversation urgency and custom tags
- **Whisper Mode** — Supervisor notes visible only to agents
- **Message Scheduling** — Send messages at a future time
- **Conversation Summary** — AI-powered or keyword-based conversation recap
- **Knowledge Base** — Search FAQ/docs inline and surface answers
- **Auto-Translation** — Real-time message translation between languages
- **Transcript Export** — Download chat as text, JSON, CSV, or HTML
- **Notification Badge** — Unread count on launcher + browser notifications
- **Location Sharing** — Share GPS coordinates with map links
- **Code Snippets** — Syntax-highlighted code blocks with copy button
- **Inline Polls** — Create polls with voting and result visualization
- **Payment Widget** — Stripe/Razorpay/custom payment collection inline
- **Appointment Booking** — Calendar-based slot booking with confirmation
- **Voice Calling (WebRTC)** — Start a real browser call from the chat via `voiceCallPlugin` (powered by `@enjoys/voice-widget`)
- **Proactive Launcher Notification** — A fully-customizable bubble that pops up above the launcher after a delay

---

## Recent Releases

| Version | Features | Type | Description |
|---------|----------|------|-------------|
| **v3.3.0** | Hero Home Screen, In-widget Pages | Prop + Component | `homeScreen.variant: 'hero'` (logo, tinted background, large greeting, a card per action); `actionLayout` mixes the two styles; `status` card; `ctx.openPage()` / `action.page` open a URL or component inside the widget with a loading bar |
| **v3.2.0** | Conversations, Rating Card, Safer Links | Component + Security | Conversation list with date, last message and unread count, sliding into each thread; 1–5 rating card with comment; `VoiceOrb`; side-panel layout; call consent; markdown link allowlist |
| **v3.0.0** | Streaming AI Chat (SSE), Persistent Form Drafts | Breaking + Plugin | `aiChatPlugin` streams AI replies over SSE and can send forms, quick replies and cards; `aiPlugin` removed; form drafts survive tab switches; plugins can add, update and stream messages |
| **v2.0.0** | ESM-only, Home-Screen Voice Calls, Docs Site | Breaking + Component | ESM-only build; peer-only React; automatic call card with timer, waveforms, mute, keypad; `createVoiceCall()`; docs and copyable code on the demo site |
| **v1.27.4** | Bug Fixes & Re-render Performance | Fix + Perf | Inline `flow`/`plugins`/`liveAgent` no longer restart on re-render; forms stay submitted; `/restart` cancels pending steps; far fewer re-renders |
| **v1.27.3** | Profanity Mask Fixes | Fix | Blocked messages no longer render empty; masks only the matched words, configurable via `mask` |

Full history: [docs/changelog.md](./docs/changelog.md).

## Documentation

Full documentation is available in the [`docs/`](./docs/) folder:

| # | Guide | Description |
|---|-------|-------------|
| 1 | [Getting Started](./docs/getting-started.md) | Installation, quick start, minimal example |
| 2 | [Basic Flows](./docs/basic-flows.md) | Steps, messages, quick replies, delays |
| 3 | [Forms & Validation](./docs/forms.md) | All 18 field types, validation rules, login forms |
| 4 | [Conditional Branching](./docs/conditional-branching.md) | If/else routing based on collected data |
| 5 | [Async Actions](./docs/async-actions.md) | API calls, progress messages, error handling |
| 6 | [Custom Components](./docs/custom-components.md) | React widgets inside flow steps |
| 7 | [Dynamic Routing](./docs/dynamic-routing.md) | Route based on API response status |
| 8 | [Theming & Styling](./docs/theming.md) | Colours, CSS variables, auto/dark mode, type scale, motion tokens |
| 9 | [Plugins](./docs/plugins.md) | 53 built-in & custom plugins |
| 10 | [Slash Commands](./docs/slash-commands.md) | `/` autocomplete menu, built-ins, custom commands with args |
| 11 | [File Upload](./docs/file-upload.md) | Drag & drop, restrictions, previews |
| 12 | [Custom Header & Input](./docs/custom-header-input.md) | Replace header/input with React components |
| 13 | [Advanced Patterns](./docs/advanced-patterns.md) | E-commerce bot, onboarding wizard, full examples |
| 14 | [Keywords & Fallback](./docs/keywords-fallback.md) | Keyword routes, greeting detection, fallback, typing delay |
| 15 | [API Reference](./docs/api-reference.md) | All types, props, and exports |
| 16 | [Live Agent](./docs/live-agent.md) | WebSocket / Socket.IO real-time agent chat |
| 17 | [Home Screen](./docs/home-screen.md) | Classic and hero styles, mix & match, status card, in-widget pages, component shells |
| 18 | [Navigation](./docs/navigation.md) | Bottom tab bar, badges, per-tab components |
| 19 | [Conversations & Rating](./docs/conversations.md) | Conversation list, unread counts, rating card, safe links, side panel |
| 20 | [Voice Calls](./docs/voice-calls.md) | Browser calls, home-screen call card, mute, keypad, waveforms |
| 21 | [Changelog](./docs/changelog.md) | Version history and release notes |

## Props

| Prop | Type | Description |
|------|------|-------------|
| `flow` | `FlowConfig` | JSON conversation flow |
| `theme` | `ChatTheme` | Colours, fonts, border radius, `mode: 'light' \| 'dark' \| 'auto'` |
| `style` | `ChatStyle` | CSS overrides for launcher, window, header, etc. |
| `loginForm` | `FormConfig` | Pre-chat login/identification form |
| `homeScreen` | `HomeScreenConfig` | Default screen: classic or hero style, greeting, actions, status card, in-widget pages, your own components |
| `slashCommands` | `SlashCommand[]` | Custom `/commands` on top of the built-ins |
| `enableSlashCommandMenu` | `boolean` | Autocomplete menu when typing `/` (default `true`) |
| `callbacks` | `ChatCallbacks` | Event handlers (onOpen, onClose, onMessageSend, etc.) |
| `plugins` | `ChatPlugin[]` | Array of plugins |
| `initialMessages` | `ChatMessage[]` | Pre-populated messages |
| `inputPlaceholder` | `string` | Input placeholder text |
| `position` | `'bottom-right' \| 'bottom-left'` | Widget position |
| `layout` | `'floating' \| 'side-panel'` | Floating window (default) or a full-height drawer on the `position` side |
| `conversations` | `ConversationsConfig` | Conversation list with date, last message and unread count |
| `enableEmoji` | `boolean` | Show emoji picker |
| `enableReactions` | `boolean \| string[]` | Emoji reactions on messages |
| `enableSearch` | `boolean` | Message search in header |
| `enableVoice` | `boolean \| { lang?, continuous? }` | Speech-to-text input |
| `showUserTyping` | `boolean` | Show typing indicator to agents |
| `allowMessageEdit` | `boolean` | Let users edit/delete sent messages |
| `showReadReceipts` | `boolean` | Show ✓/✓✓ delivery status |
| `markdown` | `boolean \| MarkdownOptions` | Render markdown in messages |
| `fileUpload` | `FileUploadConfig` | File upload settings |
| `components` | `Record<string, ComponentType<StepComponentProps>>` | Custom React components for flow steps |
| `actionHandlers` | `Record<string, (data, ctx) => Promise<FlowActionResult>>` | Async action handlers for flow steps |
| `middleware` | `FlowMiddleware[]` | Message middleware pipeline |
| `headless` | `boolean` | Hide UI, run only engine + plugins |
| `icons` | `Partial<ChatIconMap>` | Override built-in icons |
| `defaultOpen` | `boolean` | Start with chat open |
| `showLauncher` | `boolean` | Show/hide launcher button |
| `launcherIcon` | `ReactNode` | Custom launcher icon |
| `closeIcon` | `ReactNode` | Custom close icon |
| `zIndex` | `number` | CSS z-index |
| `renderFormField` | `FormFieldRenderMap` | Custom renderers for form field types |
| `customizeChat` | `ChatCustomizeChat` | All UI customization — slot configs + component overrides |
| `liveAgent` | `LiveAgentConfig` | WebSocket / Socket.IO real-time agent chat |
| `className` | `string` | Root element class name |

### `customizeChat` Slots

Each key is a partial of its slot props — provide config, content, or a custom `component`. Only provided keys are used; missing keys use defaults. Forms (`DynamicForm` / `renderFormField`) are never affected.

| Key | Slot Props | Configurable Fields |
|-----|-----------|---------------------|
| `header` | `HeaderSlotProps` | `config: HeaderConfig`, `component` (element **or render fn** — receives `onClose`, `ctx`) |
| `input` | `InputSlotProps` | `component` (element **or render fn** — receives `onSend`, `ctx`) |
| `branding` | `BrandingSlotProps` | `config: BrandingConfig`, `component` |
| `welcomeScreen` | `WelcomeScreenSlotProps` | `content: ReactNode`, `component` |
| `loginScreen` | `LoginScreenSlotProps` | `config: FormConfig`, `component` |
| `launcher` | `LauncherSlotProps` | `component` |
| `launcherNotification` | `LauncherNotificationSlotProps` | `config: LauncherNotificationConfig`, `component` (element **or render fn**) |
| `messageBubble` | `MessageBubbleSlotProps` | `component: ComponentType` |
| `quickReplies` | `QuickRepliesSlotProps` | `component: ComponentType` |
| `typingIndicator` | `TypingIndicatorSlotProps` | `component: ComponentType` |
| `ratingCard` | `RatingCardSlotProps` | Any `RatingCardProps` (labels, button text, `allowComment`…), `component` |
| `conversationList` | `ConversationListSlotProps` | `newLabel`, `emptyText`, `formatDate`…, `component` (receives `ConversationListProps`) |
| `conversationItem` | `ConversationItemSlotProps` | `component` — replaces one row (receives `ConversationItemProps`) |

```tsx
<ChatBot
  flow={flow}
  customizeChat={{
    header: {
      config: { title: 'Acme Support', subtitle: 'Online', showRestart: true },
    },
    branding: {
      config: { poweredBy: 'Acme Inc', showBranding: true },
    },
    messageBubble: { component: MyCustomBubble },
    quickReplies: { component: MyCustomQuickReplies },
  }}
/>
```

### `liveAgent` — Real-time Agent Chat

Connect your chatbot to a real human agent via **WebSocket** or **Socket.IO**. Messages are relayed in real-time, with system notifications for agent join/leave, queue position, and typing indicators. Sessions persist across page refreshes.

**With Socket.IO:**

```tsx
import { io } from 'socket.io-client';

const socket = io('https://support.example.com');

<ChatBot
  flow={botFlow}
  liveAgent={{
    type: 'socketio',
    instance: socket,
    sessionId: 'user_123',
    persistSession: true,
    onAgentJoined: (agent) => console.log(`${agent.name} joined`),
  }}
/>
```

**With native WebSocket:**

```tsx
const ws = new WebSocket('wss://support.example.com/chat');

<ChatBot
  flow={botFlow}
  liveAgent={{
    type: 'ws',
    instance: ws,
    sessionId: 'user_456',
  }}
/>
```

**Or as a plugin:**

```tsx
import { liveAgentPlugin } from '@enjoys/react-chatbot-plugin';

<ChatBot
  flow={botFlow}
  plugins={[
    liveAgentPlugin({ type: 'socketio', instance: socket, sessionId: 'user_123' }),
  ]}
/>
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `type` | `'ws' \| 'socketio'` | — | Transport protocol |
| `instance` | `WebSocket \| Socket` | — | Pre-created connection instance |
| `sessionId` | `string` | auto | Session ID for persistence |
| `events` | `LiveAgentEvents` | defaults | Custom event name overrides |
| `persistSession` | `boolean` | `true` | Store messages in localStorage |
| `onAgentJoined` | `(agent) => void` | — | Agent joined callback |
| `onAgentLeft` | `(agent) => void` | — | Agent left callback |
| `onQueueUpdate` | `(pos, wait?) => void` | — | Queue position callback |

### `voiceCallPlugin` — In-Chat Voice Calling (WebRTC)

Let a visitor start a **real browser WebRTC call** from inside the chat. The plugin bridges the optional [`@enjoys/voice-widget`](https://www.npmjs.com/package/@enjoys/voice-widget) package (SIP-over-WebSocket under the hood) and is driven entirely by chat events — no floating call button of its own.

**Install the optional peer dependency:**

```bash
bun add @enjoys/voice-widget
```

**Usage:**

```tsx
import { ChatBot, voiceCallPlugin } from '@enjoys/react-chatbot-plugin';

<ChatBot
  flow={{
    startStep: 'greeting',
    steps: [{
      id: 'greeting',
      message: 'Need to talk to us?',
      // Selecting this quick reply starts the call (value === triggerValue)
      quickReplies: [{ label: '📞 Call us', value: '__voice_call__' }],
    }],
  }}
  plugins={[
    voiceCallPlugin({
      publicKey: 'pk_live_xxxxxxxx',        // your publishable key
      apiBase: 'https://voice.yourdomain.com', // ORIGIN only
      title: 'Talk to Support',
      triggerValue: '__voice_call__',
    }),
  ]}
/>;
```

**Trigger a call from anywhere** (e.g. a custom header/composer button) by emitting an event on the plugin manager — read it via `useChatContext()`:

```tsx
const { pluginManager } = useChatContext();
pluginManager?.emitEvent('voice:call');   // start a call
pluginManager?.emitEvent('voice:hangup'); // end it
```

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `publicKey` | `string` | — | Publishable key (`pk_…`) bound to your allowed origins |
| `apiBase` | `string` | — | Voice API **origin only** (e.g. `https://voice.acme.com`) |
| `accentColor` | `string` | — | Accent color forwarded to the widget |
| `title` | `string` | — | Call panel heading |
| `triggerValue` | `string` | `'__voice_call__'` | Quick-reply value that starts a call |
| `announce` | `boolean` | `true` | Post a bot message for each call stage |
| `controller` | `VoiceCallController` | — | Share one call with `<VoiceCallCard />` (created when omitted) |
| `onState` | `(state) => void` | — | Widget state transitions |
| `onError` | `(error) => void` | — | Validation / call errors |

> The mic permission prompt is requested **only when a call actually starts** (lazy init). The key's allowed origins must include the site you embed on.

### `customizeChat.launcherNotification` — Proactive Popup

A fully-customizable bubble that pops up **above the launcher** after a delay — like Intercom's proactive message. Clicking it opens the chat; it's dismissible and can render a completely custom component.

```tsx
<ChatBot
  flow={flow}
  customizeChat={{
    launcherNotification: {
      config: {
        delay: 3000,                 // ms before it appears (default 3000)
        heading: 'Hi there 👋',
        message: 'How can we help today?',
        sender: 'Support',
        timestamp: 'Just now',
        showClose: true,
        openOnClick: true,
        onShow: () => console.log('popup shown'),
      },
      // Or fully custom: component: (p) => <MyPopup {...p} />
    },
  }}
/>;
```

Rotate several messages instead of one — each slide can override the heading, sender or avatar.
Rotation pauses while the popup is hovered or focused:

```tsx
config: {
  delay: 2000,                       // appear 2s after load
  interval: 4000,                    // next message every 4s
  loop: true,                        // false stops on the last one
  duration: 20000,                   // hide after 20s (optional)
  sender: 'Support',
  messages: [
    'Questions about your order?',
    { heading: 'Free shipping 🚚', message: 'On every order over $50 this week.' },
  ],
}
```

| Config Field | Type | Default | Description |
|--------------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Turn the popup on/off |
| `delay` | `number` | `3000` | Delay (ms) before it appears |
| `heading` | `ReactNode` | — | Bold first line |
| `message` | `ReactNode` | — | Body text |
| `messages` | `Array<ReactNode \| LauncherNotificationItem>` | — | Rotating slides; overrides `message` |
| `interval` | `number` | `4000` | Ms each of `messages` stays up |
| `loop` | `boolean` | `true` | Start over after the last message |
| `duration` | `number` | — | Hide the popup this many ms after it appears |
| `avatar` | `ReactNode \| string` | dot-grid mark | Image URL or custom node |
| `sender` | `string` | — | Name in the meta line |
| `timestamp` | `string` | live | Meta timestamp; by default "Just now", then "1 min ago"… |
| `showClose` | `boolean` | `true` | Show the × dismiss button |
| `openOnClick` | `boolean` | `true` | Open the chat when clicked |
| `showOnce` | `boolean` | `true` | Don't reshow after dismiss/auto-hide; `false` shows it again after `delay` |
| `backgroundColor` / `textColor` | `string` | theme | Color overrides |
| `maxWidth` | `string` | `340px` | Card max width |
| `style` | `CSSProperties` | — | Inline style overrides |
| `onShow` / `onClick` / `onDismiss` | `() => void` | — | Lifecycle callbacks |

### `homeScreen` — Default Screen

The screen the widget opens on. Icon rows route into the flow, and `sections`
let you drop your own components into a card shell that matches them.

```tsx
<ChatBot
  flow={flow}
  theme={{ mode: 'auto' }}
  homeScreen={{
    greeting: 'Hi there 👋',
    tagline: 'How can we help?',
    actions: [
      { id: 'chat',  label: 'Start a conversation', icon: <ChatIcon />,  message: 'Hello!' },
      { id: 'call',  label: 'Call us',              icon: <PhoneIcon />, href: 'tel:+15550123' },
      { id: 'order', label: 'Track an order',       icon: <BoxIcon />,   stepId: 'order' },
    ],
    sections: [
      // Wrapped in a card matching the action list
      { id: 'status', title: 'System status', component: StatusPanel },
      // Bare — your component owns the whole box
      { id: 'promo', component: <PromoBanner />, shell: false, placement: 'above' },
    ],
    cta: { label: 'Ask a question' },
  }}
  callbacks={{ onHomeAction: (id) => analytics.track('home_action', { id }) }}
/>
```

A row routes via `onSelect`, `page`, `message`, `stepId`, or `href` (rendered as a real
`<a target="_blank">`), in that order of precedence. Pass a **component** to a
section and it receives `HomeScreenContext` — `openChat`, `sendMessage`,
`goToStep`, `data`, `close` — as its props, so hooks work normally inside it.

#### Two styles, or a mix of both

<table>
  <tr>
    <td align="center"><img src="./docs/assets/home-default.png" width="200" alt="Classic home screen" /><br/><sub><b>Classic</b> (default)</sub></td>
    <td align="center"><img src="./docs/assets/home-hero.png" width="200" alt="Hero home screen" /><br/><sub><b>Hero</b></sub></td>
    <td align="center"><img src="./docs/assets/home-combined.png" width="200" alt="Hero top with the classic list" /><br/><sub><b>Mix</b>: hero top, classic list</sub></td>
    <td align="center"><img src="./docs/assets/page-view.png" width="200" alt="A page opened inside the widget" /><br/><sub><b>In-widget page</b></sub></td>
  </tr>
</table>

Leave `variant` out for the classic screen above. `variant: 'hero'` swaps the
header bar for a `logo` and close button over a tinted `background`, a large
greeting and one card per action:

```tsx
import { HomeScreenVariant, HomeActionLayout, HomeStatusLevel } from '@enjoys/react-chatbot-plugin';

<ChatBot
  homeScreen={{
    variant: HomeScreenVariant.Hero,
    logo: '/logo.svg',                         // or any element
    greeting: `Hi ${user.firstName} 👋`,
    tagline: 'How can we help?',
    status: { title: 'All Systems Operational', description: 'Updated 2 min ago', level: HomeStatusLevel.Operational },
    actions: [
      { id: 'ask',  label: 'Ask a question', description: 'AI Agent and team can help', message: 'Hi!' },
      { id: 'docs', label: 'Documentation', page: 'https://docs.example.com' },  // opens inside the widget
      { id: 'blog', label: 'Blog', href: 'https://example.com/blog' },           // opens a new tab
    ],
    cta: null,
  }}
/>
```

**Mix them** with `actionLayout`: `HomeActionLayout.List` puts the hero's logo
and greeting over the classic grouped list, and `HomeActionLayout.Cards` gives
the classic screen separate cards. `logo`, `background` and `status` work in
both styles.

**Pages:** an action with `page`, or `ctx.openPage()` from any section, tab or
handler, opens a URL (in an iframe; only `http`/`https`) or your own component
inside the widget. The page has a back button, a close button and a loading
bar. A component page gets `setLoading`, `back` and `close`.

`homeScreen` takes precedence over `customizeChat.welcomeScreen`, which keeps
working. Replace the screen entirely with `customizeChat.homeScreen.component`.

Full reference: [docs/home-screen.md](./docs/home-screen.md).

### `theme.mode: 'auto'` — Follow the OS

```tsx
<ChatBot theme={{ mode: 'auto' }} />
```

Reads `prefers-color-scheme` and switches live when the visitor changes it —
no reload. SSR-safe: renders light on the server, corrects on hydration.
`'auto'` is collapsed to a concrete mode before it reaches your components, so
`theme.mode === 'dark'` checks keep working.

Need it yourself in a custom slot:

```tsx
import { useColorScheme } from '@enjoys/react-chatbot-plugin';
const mode = useColorScheme('auto');   // 'light' | 'dark'
```

### `conversations` — Conversation List

Long chats split into separate conversations. The list shows each one's title, last message,
date and unread count. Opening a row slides the thread in; the header back button slides back.
With `navigation`, the Messages tab shows the list.

```tsx
// The widget keeps the list (and remembers it across visits):
<ChatBot flow={flow} conversations={{ persist: true, allowDelete: true }} />

// Or serve it from your backend:
<ChatBot
  conversations={{
    items: threads,                                   // ConversationSummary[]
    loadMessages: (id) => api.messages(id),           // ChatMessage[] | Promise<…>
    onCreate: async () => (await api.createThread()).id,
    onSelect: (id) => api.markRead(id),
  }}
  customizeChat={{
    conversationItem: { component: MyRow },           // just the row
    // conversationList: { component: MyList },       // or the whole list
  }}
/>
```

### Rating card

`ratingPlugin` posts a 1–5 star card with an optional comment at the end of the flow.

```tsx
<ChatBot
  plugins={[ratingPlugin({ endpoint: '/api/csat', onRate: (rating, comment) => track(rating, comment) })]}
  customizeChat={{
    ratingCard: { labels: ['Terrible', 'Bad', 'Okay', 'Good', 'Excellent'], submitLabel: 'Send' },
    // ratingCard: { component: MyRatingCard },      // full replacement, same props
  }}
/>
```

### Markdown link safety

`javascript:`, `data:` and `vbscript:` links never render. Only `https:`, `mailto:` and `tel:` are
clickable by default; restrict further with `markdown={{ allowedDomains: ['example.com', '*.example.org'] }}`,
or allow plain `http://` with `allowHttp: true`. Blocked links show as plain text.

### Home-screen call card

With `voiceCallPlugin` installed, the home screen adds a call card **automatically**. Customise it with `homeScreen.voiceCall` (`agentName`, `subtitle`, `placement`, …) or hide it with `voiceCall: false`. See the [Voice Calls guide](./docs/voice-calls.md).

### `<VoiceCallCard />`: call from anywhere

The same card, for use anywhere on the page. It has a **Start call** button and moves through *Connecting → Ringing*. Once the call is answered it shows a running **timer**, live **audio waveforms** for both you and the agent or IVR, plus **Mute**, **Keypad** (DTMF, for IVR menus) and **End call**. Share one controller between the card and the plugin, and every call is also logged in the chat.

```tsx
import { ChatBot, createVoiceCall, voiceCallPlugin, VoiceCallCard } from '@enjoys/react-chatbot-plugin';

const voiceCall = createVoiceCall({ publicKey: 'pk_live_xxxxxxxx', apiBase: 'https://voice.yourdomain.com' });

<ChatBot
  plugins={[voiceCallPlugin({ controller: voiceCall })]}
  homeScreen={{
    sections: [{
      id: 'call',
      title: 'Voice call',
      placement: 'above',
      component: () => <VoiceCallCard controller={voiceCall} agentName="Support" />,
    }],
  }}
/>;
```

Pass `consent={{ label: 'I agree to the call Terms & Conditions', url: '/terms' }}` (also on `homeScreen.voiceCall`) to keep **Start call** disabled until the visitor ticks it. `<VoiceOrb active />` is a dependency-free pulsing orb for your own call screens.

The controller has no UI of its own, so you can build your own call screen with it: `start()`, `hangup()`, `toggleMute()`, `sendDtmf(tone)`, `subscribe()` / `getSnapshot()` (status, muted, connectedAt, digits), and `getLocalStream()` / `getRemoteStream()` for visualisers.

## Exported Components

All internal components are exported for advanced use cases:

**UI:** `ChatBot`, `ChatHeader`, `ChatInput`, `ChatWindow`, `Launcher`, `MessageBubble`, `MessageList`, `QuickReplies`, `TypingIndicator`, `HomeScreen`, `PageView`, `SlashCommandMenu`, `WelcomeScreen`, `LoginScreen`, `Branding`, `EmojiPicker`, `FileUploadButton`, `FilePreviewList`, `DynamicForm`, `VoiceCallCard`, `VoiceOrb`, `RatingCard`, `ConversationList`, `ConversationItem`

**Forms:** `TextField`, `SelectField`, `RadioField`, `CheckboxField`, `FileUploadField`

**Icons:** `SendIcon`, `ChatBubbleIcon`, `ChevronDownIcon`, `CloseIcon`, `MinimizeIcon`, `EmojiIcon`, `AttachmentIcon`, `FileIcon`, `ImageIcon`, `RemoveIcon`, `RestartIcon`, `SearchIcon`, `MicIcon`, `StarIcon`, `EditIcon`, `TrashIcon`, `PaperPlaneIcon`, `ExternalLinkIcon`, `CheckCircleIcon`, `WarningCircleIcon`, `ErrorCircleIcon`, `WrenchIcon`

**Constants:** `HomeScreenVariant`, `HomeActionLayout`, `HomeStatusLevel`, `ChatLayout`, `ConversationView`, `ConversationEvent`, `RatingStatus`, `RatingEvent`, `VoiceCallStatus`, `MAX_NAV_TABS`, `DEFAULT_LIVE_AGENT_EVENTS`

**Engine & Core:** `FlowEngine`, `PluginManager`, `BUILT_IN_COMMANDS`, `resolveCommands`, `parseCommand`, `filterCommands`, `commandMenuQuery`, `createEventBus`, `createHeadlessBot`, `createVoiceCall`, `LiveAgentAdapter`, `useChat`, `useLiveAgent`, `useColorScheme`, `ChatContext`, `useChatContext`

**Utilities:** `renderMarkdown`, `sanitizeLinkUrl`, `formatConversationDate`, `formatFieldValue`, `filesFromValue`, `truncateMiddle`

**Theme utilities:** `resolveTheme`, `buildStyles`, `buildCSSVariables`, `typography`, `motion`, `neutrals`, `headerInk`, `contrastInk`, `inkLayers`, `resolveColorMode`, `prefersDarkScheme`, `onColorSchemeChange`

**Built-in plugins (53):** `analyticsPlugin`, `webhookPlugin`, `persistencePlugin`, `loggerPlugin`, `crmPlugin`, `emailPlugin`, `syncPlugin`, `aiChatPlugin`, `intentPlugin`, `typingPlugin`, `autoReplyPlugin`, `validationPlugin`, `uploadPlugin`, `authPlugin`, `rateLimitPlugin`, `pushPlugin`, `soundPlugin`, `agentPlugin`, `transferPlugin`, `themePlugin`, `componentPlugin`, `leadPlugin`, `campaignPlugin`, `schedulerPlugin`, `reminderPlugin`, `i18nPlugin`, `debugPlugin`, `devtoolsPlugin`, `mediaPlugin`, `markdownPlugin`, `liveAgentPlugin`, `tagsPlugin`, `ratingPlugin`, `offlinePlugin`, `proactivePlugin`, `personaPlugin`, `pinPlugin`, `themeTogglePlugin`, `confettiPlugin`, `priorityPlugin`, `whisperPlugin`, `messageSchedulePlugin`, `notificationBadgePlugin`, `summaryPlugin`, `knowledgeBasePlugin`, `translationPlugin`, `transcriptExportPlugin`, `codeHighlightPlugin`, `pollPlugin`, `paymentPlugin`, `bookingPlugin`, `locationPlugin`, `voiceCallPlugin`

## Development

```bash
# Install dependencies
bun install

# Run demo (28 interactive demos)
bun run dev

# Build library
bun run build
```

## Contributing

Contributions are welcome. See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup and guidelines, ask questions in [Discussions](https://github.com/enjoys-in/react-chatbot-plugin/discussions), and report security issues privately as described in [SECURITY.md](./SECURITY.md).

## License

[MIT](./LICENSE) © [Enjoys](https://github.com/enjoys-in)
