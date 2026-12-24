# Changelog

All notable changes to `@enjoys/react-chatbot-plugin` are documented here.

> Detailed entries cover v1.0–v1.8 and v1.26 onwards. Every version is summarised in the
> [version overview](#version-overview) at the end.

---

## v3.3.0 — Hero Home Screen & In-widget Pages

### New

- **`homeScreen.variant: 'hero'`** (`HomeScreenVariant.Hero`) — a branded home with no header
  bar: a `logo` and close button over a tinted `background`, a large two-line greeting, and each
  action in its own card. The trailing icon follows the action: external link for `href`, send for
  `message`, chevron otherwise. The default variant is unchanged.
- **`homeScreen.actionLayout`** (`HomeActionLayout`) — `'list'` or `'cards'`, so either variant
  can use the other's action layout. `logo` and `background` now work in the default variant too.
- **`homeScreen.status`** — status card with `operational`, `degraded`, `outage` and
  `maintenance` levels (`HomeStatusLevel`); can open a status page.
- **In-widget pages** — `action.page` or `ctx.openPage()` pushes a screen with a back button, a
  close button and a progress bar under the header. Give it a `url` (framed; only `http`/`https`)
  or your own `component`, which receives `setLoading`, `back` and `close`. `<PageView />` is
  exported.
- More icons exported from the package root: `ChevronDownIcon`, `SearchIcon`, `MicIcon`,
  `StarIcon`, `EditIcon`, `TrashIcon` (already listed in the README) and the new
  `PaperPlaneIcon`, `ExternalLinkIcon`, `CheckCircleIcon`, `WarningCircleIcon`,
  `ErrorCircleIcon`, `WrenchIcon`.

### Docs

- Home Screen guide and README: screenshots of the classic, hero and mixed styles and a page,
  plus Mix and match, Status card and Pages sections. API reference covers `ChatPage`,
  `HomeScreenStatus`, `openPage` and the new icons.

### Demo site

- **Hero Home & Pages** and **Home: Mix & Match** demos; the **All 53 Plugins** demo now opens on
  the hero home with an in-widget Documentation page.

---

## v3.2.0 — Conversations, Rating Card & Safer Links

### New

- **`conversations`** — split chat history into separate conversations. The list shows each
  conversation's title, last message, date and unread count; opening one slides the thread in
  and the header back button slides back to the list. With `navigation`, the Messages tab shows
  the list. The widget keeps the list itself (optionally in `localStorage` via `persist`), or you
  pass `items` + `loadMessages` to serve it from your backend. Replace the whole list with
  `customizeChat.conversationList.component` or just the row with `customizeChat.conversationItem`.
- **`<RatingCard />`** — 1–5 stars with an optional comment and Submit/Skip. `ratingPlugin` now
  posts it automatically. Tweak it with `customizeChat.ratingCard` (labels, button text, comment
  box…) or replace it with `ratingCard.component`.
- **`<VoiceOrb />`** — pulsing gradient orb in pure CSS; respects `prefers-reduced-motion`.
- **`layout: 'side-panel'`** — full-height drawer docked to the `position` side.
- **Call consent** — `VoiceCallCard` and `homeScreen.voiceCall` take `consent: { label, url }`;
  **Start call** stays disabled until it is ticked.
- **Rotating launcher popup** — `launcherNotification.config.messages` cycles through several
  messages every `interval` ms (pauses on hover/focus; `loop: false` stops on the last).
  `duration` hides the popup automatically. The default timestamp now ages ("1 min ago").
  `useRotatingIndex` and `notificationItems` are exported for custom popups.
- `HomeScreenContext.openConversations()` and `ChatRenderContext.conversationId`,
  `conversationView`, `openConversationList()` when conversations are on.

### Demo site

- **All 53 Plugins** now loads every plugin (it ran 30) and adds a **Lab** tab that fires the
  event-driven ones — polls, payments, bookings, confetti, pins, whispers, transcripts and more.
- The Messages tab in the Messenger Shell and All Plugins demos shows the conversation list; a new
  **Conversations + Rating** demo covers the list, the rating card and the rotating popup.
- The hero's plugin count now includes `aiChatPlugin` (it read 52).

### Fixed

- Bottom navigation shows at most 5 tabs (`MAX_NAV_TABS`); extra tabs are dropped instead of
  squeezing the bar, and a `defaultTab` pointing at a dropped tab falls back to the first.
- Conversation list: long titles and previews truncate with "…" instead of scrolling sideways;
  previews drop markdown markers.
- Launcher popup: Enter/Space on the × button opened the chat instead of dismissing it. The ×
  now sits beside the clickable body rather than inside it, which also removes a nested button
  for screen readers.
- Launcher popup: `showOnce: false` now shows the popup again after `delay`; before, it only came
  back after the chat had been opened and closed.

### Changed

- **Markdown links are sanitised.** `javascript:`, `data:` and `vbscript:` links are always
  blocked, and only `https:`, `mailto:` and `tel:` links are clickable by default. Plain `http://`
  links now need `markdown.allowHttp: true`. Set `markdown.allowedDomains` to limit links to your
  own hosts (`*.example.com` matches subdomains). Blocked links render as plain text.
- `ratingPlugin`: `onRate(rating, comment?)`, the POST body is `{ rating, comment, timestamp }`,
  and `rating:submit` accepts `{ rating, comment }` as well as a bare number. Set `card: false`
  for the old text prompt. New options: `allowComment`, `thankYouMessage`, `onSkip`.

---

## v3.0.0 — Streaming AI Chat & Persistent Form Drafts

### Breaking changes

- **`aiPlugin` is removed.** Use `aiChatPlugin`: point `endpoint` at your backend and stream
  the reply back as SSE. Your API key then stays on the server, not in the browser. To relay
  OpenAI or Anthropic directly, pass `body` to shape the provider request; their streams are
  parsed as they are.

### New

- **`aiChatPlugin`** — chat with an AI that streams its reply over Server-Sent Events. The AI can
  also send forms, quick replies and cards, and form answers go back to it. Reads OpenAI and
  Anthropic streams as well as its own event format. See [Plugins](./plugins.md#aichatplugin).
- **Form drafts persist.** Values typed into a form survive switching tabs, a search that hides
  the message, and closing the widget. Password and file fields are never stored. Opt out per
  form with `persist: false`.
- `PluginContext` gains `addMessage`, `updateMessage`, `setTyping`, `getCurrentStep` and
  `isLiveAgent`, and `addBotMessage` takes optional extras (`form`, `quickReplies`, `cards`).
  Code that builds its own `PluginContext` object, e.g. a test mock, must add these.
- Plugins receive a `restart` event when the session restarts.

### Fixes

- Submitting a form that a plugin sent no longer advances the flow. Field labels in the
  submission summary now come from the submitted form itself.

---

## v2.0.0 — ESM-only, Home-Screen Voice Calls & Docs Site

### Breaking changes

- **ESM-only.** The package now ships a single ES module (`dist/index.mjs`); the CommonJS
  build is gone. Vite, Next.js, Webpack 5, Bun and other modern bundlers are unaffected. If you
  load it with `require()`, stay on 1.x: `npm i @enjoys/react-chatbot-plugin@cjs` (or `@^1`).
- **React is a peer dependency only.** `react` and `react-dom` are no longer installed
  for you; your app's own React (18 or 19) is used. Most apps already have both.
- **The home screen shows a call card when `voiceCallPlugin` is installed.** If you use the
  plugin with a `homeScreen` and don't want the card, set `homeScreen.voiceCall: false`.

### Fixes

- `react` and `react-dom` are now peer dependencies only, so installs no longer
  risk a second copy of React ("Invalid hook call").
- Marked the package `sideEffects: false` so bundlers can drop unused plugins.
- Tighter message bubbles: padding `8px 12px` (was `12px 16px`) and a `16px` radius.
  Restore the roomier look with `style={{ messageBot: { padding: '12px 16px' }, messageUser: { padding: '12px 16px' } }}`.
- `style.messageBot` and `style.messageUser` now take effect. The Theming guide documented
  them, but they were never applied.

### Features

- **`<VoiceCallCard />` and `createVoiceCall()`.** A home-screen call card: Start call,
  Connecting/Ringing, then a live timer, waveforms for the visitor and the agent/IVR,
  Mute, DTMF Keypad and End call. `voiceCallPlugin({ controller })` shares the same call,
  so the chat still announces each stage.
- **Automatic home-screen call card.** Installing `voiceCallPlugin` adds the call card to the
  home screen; configure it with `homeScreen.voiceCall` or hide it with `voiceCall: false`.
  The plugin exposes its controller as `.voiceCall`, and `getVoiceCall(plugins)` finds it.
- **Demo code panel.** Every demo shows a copyable Usage snippet, its full source and its
  Flow JSON, with a link to the matching guide.
- **Docs:** new [Voice Calls](./voice-calls.md) guide.
- **Docs on the demo site.** Every guide in `docs/` renders at
  [react-chatbot-plugin.vercel.app/#/docs](https://react-chatbot-plugin.vercel.app/#/docs/index), with a sidebar,
  highlighted code, copy buttons and deep links. Demos are linkable too (`#/demo/<id>`).

---

## v1.27 — Messenger Shell (`navigation`)

### Features

- **`navigation` prop — the messenger shell.** A persistent bottom tab bar turns
  the widget into a multi-screen panel instead of a single thread
  - `tabs[]` — `id`, `label`, `icon`, `activeIcon`, `badge` (a number for a
    count, `true` for a dot) and `component`
  - `'home'` and `'messages'` are built in and render the home screen and the
    conversation; any other id renders your `component`, which receives
    `HomeScreenContext` as props when passed as a component rather than an element
  - `defaultTab`, `onTabChange`, `enabled`
  - Appearance overrides that each default to a theme value, so the bar follows
    light/dark/auto on its own: `activeColor`, `inactiveColor`,
    `activeBackground`, `indicator`, `background`
  - The bar hides inside a conversation — a header back button returns to the
    last non-Messages tab — and the composer renders only on `messages`, so
    other tabs get the full height
  - Landing on `messages` (including via `defaultTab`) starts the flow; a
    `loginForm` still blocks every tab until the visitor logs in
- **New demo**: Messenger Shell — four tabs with badges, a custom active colour
  and two custom tab panels
- **New guide**: [Navigation](./navigation.md)

### Types

- `NavigationConfig`, `NavTab`; new export: `BottomNav`

### Docs

- Every one of the 53 plugins is now documented in [Plugins](./plugins.md) — the
  reference covered 30, and 23 (including `voiceCallPlugin`, `paymentPlugin`,
  `bookingPlugin`, `pollPlugin` and the conversation plugins) had no entry
- [API Reference](./api-reference.md) covers all 193 barrel exports; 53 were
  missing, among them `BottomNav`, `LauncherNotification`, `useColorScheme`,
  `useLiveAgent`, `createHeadlessBot`, `createEventBus` and `renderMarkdown`
- Corrected counts that had drifted across the README, the docs index, the demo
  hero and the banner: 53 plugins (was "30"/"35+"), 11 `customizeChat` slots
  (was 9), 18 form field types (was 15), 24 demos (was 17/23)
- The demo hero's figures and the page's structured-data version are now derived
  from the library source at build time, so they can't drift again — the JSON-LD
  had been pinned at v1.5.1

---

## v1.27.4 — Bug Fixes & Re-render Performance

### Fixes

- **Inline props restarted everything on each parent re-render.** Passing
  `flow={{...}}`, `plugins={[...]}` or `liveAgent={{...}}` inline rebuilt them on
  every render of the host app: the flow restarted (duplicate greeting, lost
  answers), plugins were destroyed and re-initialised, and the live-agent session
  reconnected and restored its saved history again. Now:
  - the flow is rebuilt only when its content changes
  - plugins re-initialise only when the set of plugin names changes
  - live agent reconnects only when the socket, session or events change
- **Plugins missed the first step.** The plugin manager now exists before the
  flow auto-starts, so the first `stepChange` reaches analytics and friends
- **Text sent with files appeared twice.** It's now one message carrying both
- **Submitted forms came back** after closing and reopening the chat, switching
  tabs or searching. Forms and custom components remember that they're done, and
  a component from an earlier step can no longer advance the current one
- **`/restart` and `/back` didn't cancel in-flight steps**, so a delayed step
  could add messages to the fresh conversation
- **`/clear` and `/reset`** (aliases of `/restart`) answered "Unknown command"
- **Opening from the launcher** now emits the plugin `open`/`close` events, like
  the header's close button
- **Plugins see every message.** Flow step messages, quick replies and form
  summaries now go through `onMessage` before they're shown, so plugin
  transforms apply. `typingPlugin` therefore also delays flow step messages
- Quick-reply and text answers now reach `collectedData` (plugins' `getData()`,
  the home screen's `ctx.data`)
- Attachment object URLs are released on restart and unmount
- Voice input and the typing timer stop when the composer unmounts
- `proactivePlugin`, `campaignPlugin` and `offlinePlugin` remove their page
  listeners on destroy; plugin teardown no longer undoes a replacement
  manager's setup (visible under React StrictMode)
- `showUserTyping` now notifies the live agent (throttled to one event per 2s)
- Live-agent history is saved from current state, so messages arriving together
  aren't lost
- A theme with both `headerBg` and `userBubbleBg` derives ink for both
- Typing a single letter no longer selects a quick reply
- The unread badge counts correctly after a restart
- `devtoolsPlugin` escapes visitor data before rendering it

### Performance

- Context values, theme and styles are memoised; bubbles, header, composer and
  launcher read a config-only context, so a new message or the typing indicator
  no longer re-renders all of them
- Each message is memoised and caches its parsed markdown
- Search filtering runs at lower priority, keeping the search box responsive
- No-op state updates skip the re-render
- Auto-scroll moves only the message list, never the host page

### API

All additions are optional:

- `useChat().sendMessage(text, extras?)` and `useChat().toAttachments(files)`
- `ChatInput` `onTyping` prop; `DynamicForm` `submitted` prop

---

## v1.27.3 — Profanity Mask Fixes

### Fixes

- **A blocked message rendered as an empty bubble.** `validationPlugin` masked
  the text to `'***'`, which v1.27.2's new horizontal-rule support then parsed
  as an `<hr>` — so the visitor's message disappeared into a divider line. A
  masked message is now rendered without markdown, so the mask always shows as
  written. This applies whatever `mask` is configured, including `'****'`
- **The whole message was replaced, losing the context.** Only the matched words
  are masked now, so the bubble still reads as something the visitor said:

  ```diff
  - you are a badword honestly  →  ***
  + you are a badword honestly  →  you are a @#$% honestly
  ```

- Words containing regex metacharacters (`c++`, `a.b`) are escaped before
  matching, so they can't corrupt the pattern or match more than intended

### Features

- **`mask`** — the replacement string, default `'@#$%'`
- **`maskScope`** — `'word'` (default) masks matched words; `'message'` replaces
  the whole message, the old behaviour
- Masked messages carry `metadata.masked === true` for styling or filtering

### Behaviour

- An explicit per-message `metadata.markdown` now takes precedence over the
  `markdown` prop. Previously the prop always won, which left a plugin unable to
  turn markdown *off* for text it had rewritten. A more specific setting
  beating a global one is also the less surprising rule

---

## v1.27.2 — Markdown Rendering Fixes

### Fixes

- **`markdownPlugin` printed raw HTML tags into the chat.** It rewrote
  `message.text` into an HTML string, but bubbles render text as text — nothing
  parsed it as HTML — so the markup appeared literally:

  ```diff
  - 🤖 Echo: "cool"<br><br><em>Try sending 5 messages quickly!</em>
  + 🤖 Echo: "cool"
  +
  +   Try sending 5 messages quickly!      (rendered italic)
  ```

  The plugin now flags the message instead, and the bubble renders it with the
  built-in markdown-to-JSX renderer, producing real React elements. This also
  keeps the renderer free of `dangerouslySetInnerHTML`, so message text can
  never inject markup.

  It was doubly broken alongside the `markdown` prop: the plugin consumed the
  markdown into HTML first, leaving the prop's renderer nothing to do.

- **Nested emphasis was mangled.** Bold's pattern forbade an inner `*`, so
  italic matched across the boundary:

  ```diff
  - **bold and *nested italic***  →  *<em>bold and </em>nested italic***
  + **bold and *nested italic***  →  <strong>bold and <em>nested italic</em></strong>
  ```

  Bold is now non-greedy and permits inner delimiters, and a third closing
  delimiter closes an emphasis opened inside the run. `***both***` renders as
  bold + italic.

- **Horizontal rules rendered as literal `***`.** `***`, `---` and `___` alone
  on a line now render an `<hr>`. Checked before list parsing, which would
  otherwise leave stray asterisks.

- Two demos wrote `#` headings while passing `markdown: true`, which leaves
  `headings` at its default `false`, so `## Pricing Plans` showed literally.
  They pass `markdown: { headings: true }` now.

### Behaviour

- `markdownPlugin` no longer changes `message.text`. Plugins running after it
  now see the original markdown rather than HTML. Its new
  `enableStrikethrough` and `enableHeadings` options map to the renderer;
  `enableLineBreaks` is deprecated and ignored (line breaks are always kept)
- `MessageBubble` renders markdown when either the `markdown` prop or a
  per-message `metadata.markdown` flag is set. The prop wins where both apply

---

## v1.27.1 — File Upload Fixes

### Fixes

- **A submitted file field rendered as `[object FileList]`.** The form summary
  built each line with `String(value)`, which has no useful output for a
  `FileList`. Uploaded files now appear as attachment rows carrying the real
  file name, labelled with the field they came from:

  ```diff
  - Type: ID Document
  - Upload File: [object FileList]
  + Type: ID Document
  + 📄 Upload File: scan-of-my-nation…   13B
  ```

- **Long file names are truncated with an ellipsis and reveal in full on hover**
  (`title`), in all three places a name is shown: the summary attachment row,
  the composer's file chips, and the form's file picker button. The picker
  button previously let a long name overflow its box
- **`String(value)` also mishandled other field types.** Multi-select and
  checkbox arrays lost their option labels and joined without spaces
  (`"a,b"` rather than `"Apples, Bananas"`), and booleans read as `"true"`.
  A shared `formatFieldValue` now handles files, arrays, booleans and dates
- The file picker button and file chips still used the pre-redesign palette
  (`#FAFAFA`, `#555`, `#999`, `#D1D5DB`) and now read from the theme tokens

### Types

- `MessageAttachment.label` — the field label a file came from, shown as a muted
  prefix so a summary with several file fields stays unambiguous

### Exports

- `formatFieldValue`, `filesFromValue`, `truncateMiddle`

---

## v1.27.0 — Slash Command Menu

### Features

- **Autocomplete menu for `/commands`.** Typing `/` at the start of an empty
  message opens a list above the composer that filters as you type
  - `↑`/`↓` move, `Enter`/`Tab` runs, `Esc` dismisses, click runs
  - Matches are ranked: name prefix, then alias, then substring
  - Closes as soon as you type a space, so it never covers a real message
  - Selecting sends `/name` through the normal pipeline — the same path as
    typing it by hand, so there is no second execution route to keep in sync
  - Disable with `enableSlashCommandMenu={false}`; commands still work typed in full
  - Wired as a `combobox` with `aria-expanded`/`aria-activedescendant`, and the
    highlighted row is scrolled into view during keyboard navigation
- **`slashCommands` prop** — custom commands with `name`, `description`, `icon`,
  `aliases`, `hidden` and a `handler`
  - `handler` receives `SlashCommandContext`: `addBotMessage`, `addSystemMessage`,
    `sendMessage`, `goToStep`, `goBack`, `restart`, `data`, and `args`
  - `args` is the text after the command name — `/echo hi there` gives `'hi there'`
  - A custom command whose `name` matches a built-in replaces it, so `/help`
    can be overridden
- **`/help` now lists custom commands**, not just the four built-ins
- **`SlashCommandMenu` component** and the registry helpers
  (`BUILT_IN_COMMANDS`, `resolveCommands`, `parseCommand`, `commandMenuQuery`,
  `filterCommands`) are exported, so a custom `input` slot can render its own menu

### Fixes

- Commands were matched by exact string against the whole input, so any command
  with arguments fell through to "Unknown command". They are parsed into a name
  and `args` now
- The Slash Commands demo wrote its messages with `**bold**` but never enabled
  `markdown`, so the asterisks rendered literally

### Types

- `SlashCommand`, `SlashCommandContext`
- `ChatBotProps.slashCommands`, `ChatBotProps.enableSlashCommandMenu`

### Demos

- Slash Commands demo now has three custom commands — `/agent`, `/echo`
  (argument handling) and `/status` (reads collected data, with a `data` alias)

---

## v1.26.0 — Home Screen, Auto Colour Mode & UI Redesign

### Features

- **`homeScreen` prop** — the default screen shown when the widget opens
  - `actions[]` — icon rows, each with `label`, `description`, `icon`, `iconBackground`, `accessory`, `disabled`
  - A row routes via `onSelect`, `message`, `stepId`, or `href` (rendered as a real `<a target="_blank">`)
  - `sections[]` — **component shell**: drop your own component into a card that matches the action list, or `shell: false` to render it bare; `placement: 'above' | 'below'`
  - Pass a component (not an element) and it receives `HomeScreenContext` as props, so hooks work normally inside it
  - `greeting`, `tagline`, `avatar`, `cta`, `masthead`, `enabled`
  - Takes precedence over `customizeChat.welcomeScreen`, which keeps working
- **`customizeChat.homeScreen`** — replace the whole screen; receives `{ config, ctx }`
- **`callbacks.onHomeAction`** — fires with an action's `id` when a row is chosen
- **`theme.mode: 'auto'`** — follows the visitor's `prefers-color-scheme` and switches live mid-session, no reload. SSR-safe: renders light on the server and corrects on hydration
- **`useColorScheme(mode)`** hook, plus `prefersDarkScheme()`, `onColorSchemeChange(fn)` and `resolveColorMode(mode)` for non-React code

### UI redesign

Restyled the existing components rather than adding parallel ones. Values were
read from a live Messenger's computed styles, not estimated.

- **Typography** — `typography` tokens with absolute line heights (`title` 14/600/15.4, `body` 14/400/19.6, `meta` 12/400/12, …). Default font stack is now the platform UI face (`system-ui`, …); the bundled Inter webfont import is gone, removing a network round-trip and the flash of unstyled text
- **Motion** — `motion` tokens on one decelerating curve, `cubic-bezier(0.23, 1, 0.32, 1)`: `panel` 320ms, `enter` 200ms, `surface` 150ms, `control` 200ms, `icon` 300ms
- **Window now animates out**, not just in — driven by the `isOpen` transition, so it plays however the chat was closed
- **Launcher** — 48px, docked 20px from the corner; its two marks crossfade with a quarter turn instead of hard-swapping. The infinite pulse is gone
- **Composer** — card layout: autogrowing textarea above a tool row with a round send button
- Bubbles use a uniform 20px radius; header, quick replies, branding, typing indicator and form fields all moved onto shared neutral tokens
- Respects `prefers-reduced-motion: reduce` — animated elements carry `data-cb-animate` and collapse to near-zero duration
- Unread badge on the launcher, counting messages that arrive while it's closed

### Fixes

- **Header ink is derived, not assumed.** Setting a coloured `headerBg` without `headerText` used to keep the mode's ink — a mid-tone brand colour could land at 1.99:1. Both candidates are now scored with the WCAG formula and the better one wins
- **Dark mode launcher was invisible** — a black icon on a black circle, because the accent stayed dark. The accent inverts in dark mode and launcher/send/monogram ink derive from it
- **Launcher notification had no entrance animation.** It referenced a `cb-notif-in` keyframe that was never defined, so the animation silently did nothing
- **Launcher notification ink ignored a custom `backgroundColor`**, staying keyed to `isDark`. A dark brand colour in light mode gave 1.00:1 — invisible text. All layers now derive from the surface via `inkLayers()`
- Notification borders were 0.05–0.06 alpha (1.19:1, effectively absent) and light-mode muted text was 3.95:1, under the 4.5 floor
- **Closing via the header ✕ skipped the exit animation**, since it toggles through `useChat()` and never reached the root handler
- **A `stepId` home action injected the flow's start step on top of the target step.** Stepping the flow explicitly now marks it started
- **The widget inherited the host page's text colour** — anything using `color: inherit`, including user-supplied section components, picked up `body { color }`. `styles.root` now anchors the cascade
- A home-screen slot component was invoked as a plain function instead of rendered, which breaks the hooks contract. It goes through `createElement` now
- Pinned home-screen CTA covered the end of the scrolling content

### Types

- `HomeScreenConfig`, `HomeScreenAction`, `HomeScreenSection`, `HomeScreenCta`, `HomeScreenContext`, `HomeScreenSlotProps`
- `ChatColorMode`; `ChatTheme.mode` accepts `'auto'`
- **`ChatStyles` is now exported** — slot components receive it as `styles`, but it was impossible to import and annotate
- New exports: `typography`, `motion`, `neutrals`, `headerInk`, `contrastInk`, `inkLayers`, `HomeScreen`

### Demos

- **New demo**: Home Screen — five icon actions, a custom accessory, a shelled section using `useState`, and a bare `shell: false` section
- Demo app now follows the OS colour scheme (`mode: 'auto'`) and no longer pins a hardcoded green theme, so it shows the real defaults
- Fixed type errors in the Markdown Rendering demo, which used a `conditions[]` step API that does not exist — quick replies carry `next` directly — and was missing `startStep`
- Fixed the Customize Chat demo's bubble slot typing

---

## v1.8.0 — Live Agent (WebSocket / Socket.IO)

### Features

- **`liveAgent` prop** — real-time handoff to human agents via WebSocket or Socket.IO
  - Pass a pre-created `WebSocket` or `socket.io-client` instance
  - Protocol-agnostic adapter with `WsDriver` and `SioDriver`
  - Customizable event names via `events` config
  - Session persistence across page refreshes via `localStorage`
  - System messages for agent joined/left, queue position, transfer accepted
  - Agent typing indicators with auto-clear
  - `sessionId` auto-generated or user-provided
  - Callbacks: `onAgentJoined`, `onAgentLeft`, `onQueueUpdate`, `onSessionRestored`, `onConnect`, `onDisconnect`
- **`liveAgentPlugin`** — plugin alternative for those who prefer the plugin API
- **`useLiveAgent` hook** — exported for advanced use cases
- **`LiveAgentAdapter`** — exported core class for custom integrations
- **Agent message sender** — `MessageSender` type now includes `'agent'`, rendered with agent name label in `MessageBubble`
- **New demo**: Live Agent Chat with mock WebSocket simulation
- **New doc page**: `docs/live-agent.md` — full guide with server implementation example

### Types

- `LiveAgentConfig`, `LiveAgentEvents`, `AgentInfo`, `ResolvedLiveAgentEvents`
- `DEFAULT_LIVE_AGENT_EVENTS` constant
- `ChatMessage.agentName` field
- `ChatState.isLiveAgent` and `ChatState.agentInfo`

---

## v1.6.0 — customizeChat Slot Map

### Features

- **`customizeChat` prop** — single slot map for all UI customization. Each key is a `Partial<SlotProps>` — provide config, content, or a custom `component`. Only provided keys are used; missing keys use defaults.
  - `header` — configure via `config: HeaderConfig`, replace via `component`
  - `input` — replace via `component`
  - `branding` — configure via `config: BrandingConfig`, replace via `component`
  - `welcomeScreen` — provide `content: ReactNode`, replace via `component`
  - `loginScreen` — configure via `config: FormConfig`, replace via `component`
  - `launcher` — replace via `component`
  - `messageBubble` — replace via `component: ComponentType`
  - `quickReplies` — replace via `component: ComponentType`
  - `typingIndicator` — replace via `component: ComponentType`
- **Strongly-typed slot props** — each slot has a dedicated props interface (`MessageBubbleSlotProps`, `HeaderSlotProps`, etc.) exported from the package.
- **`header`, `branding`, `welcomeScreen`** config moved into `customizeChat` — no longer direct props on `ChatBotProps`.
- Forms (`DynamicForm` / `renderFormField`) are architecturally separate and never affected by `customizeChat` overrides.

### Breaking Changes

- `header`, `branding`, `welcomeScreen` removed from `ChatBotProps`. Use `customizeChat.header.config`, `customizeChat.branding.config`, `customizeChat.welcomeScreen.content` instead.
- `renderHeader` and `renderInput` removed from `ChatBotProps`. Use `customizeChat.header.component` and `customizeChat.input.component` instead.

---

## v1.5.1 — Bug Fixes & Form Label Display

### Bug Fixes

- `437c3d9` **Duplicate React key collision** — unified all ID generation to a single shared `uid()` counter. Previously, three independent generators (`helpers.ts`, `FlowEngine.idCounter`, `globalIdCounter`) could produce identical IDs in the same millisecond.
- `437c3d9` **Stale pluginManager** in `handleComponentComplete` / `handleQuickReply` dependency arrays — added missing `pluginManager` to `useCallback` deps.
- `437c3d9` **Unawaited `pluginManager.onMessage`** in quick reply and form submit paths — plugin message transformations were silently dropped.
- `437c3d9` **Double typing delay** in keyword/fallback responses — manual `SET_TYPING` dispatch before `addBotMessage` (which does its own typing) caused two delays. Removed the redundant dispatch.
- `437c3d9` **Empty input false-positive** on quick reply matching — `"".includes("")` always returns true, so any empty/whitespace input matched the first quick reply. Added early return for blank input.
- `2a9221d` **Sequential plugin init blocking** — `PluginManager.init()` awaited each plugin's `onInit` one-by-one. A slow plugin (network fetch, permission prompt) blocked all plugins after it. Changed to `Promise.allSettled` for parallel, non-blocking init.
- `2a9221d` **DevTools keydown listener leak** — anonymous keydown handler was never removed on `onDestroy`. Now stores a reference and calls `removeEventListener` on cleanup.
- `72aab3e` **Wrong plugin option names** — ~20 mismatched option names in docs and demo corrected to match actual TypeScript signatures.
- `f1e2202` **AI plugin `[object Object]`** in demo — mock httpbin endpoint returned non-AI JSON; `defaultParse` fell through to `String(data)`. Fixed with `shouldRespond: () => false`.

### Improvements

- `a8e63d6` **Friendly form submission display** — form summaries in the chat now use field labels and option display names instead of raw field names and values. For example, `industry: health` displays as `Industry: Healthcare`. Raw data is preserved in `message.formData`.

### Demo

- `61201c3` Plugin showcase now loads all **30 plugins** with appropriate mock configs.
- `f1e2202` Fixed AI plugin `[object Object]` output in plugin-showcase demo.

### Docs

- `4e8e969` Created changelog, updated plugins.md (parallel init note), forms.md (friendly labels section), demo version bump.
- `72aab3e` Corrected all 30 plugin code examples in docs/plugins.md to match actual TypeScript signatures.
- `45a9020` Updated docs and demo for 30-plugin ecosystem — hero stats, README, getting-started, api-reference.

### Chore

- `2993eed` Bumped to v1.5.1, rebuilt, published to npm.

---

## v1.5.0 — 30-Plugin Ecosystem

- `cd25199` Implemented all **30 plugins** across 9 categories:
  - **Core:** analyticsPlugin, webhookPlugin, persistencePlugin, loggerPlugin
  - **Communication:** crmPlugin, emailPlugin, syncPlugin
  - **Intelligence:** aiPlugin, intentPlugin, validationPlugin, markdownPlugin, mediaPlugin, i18nPlugin
  - **UX:** typingPlugin, autoReplyPlugin, soundPlugin, pushPlugin, themePlugin, componentPlugin
  - **Security:** authPlugin, rateLimitPlugin
  - **Agent:** agentPlugin, transferPlugin
  - **Marketing:** leadPlugin, campaignPlugin
  - **Scheduling:** schedulerPlugin, reminderPlugin
  - **File:** uploadPlugin
  - **Dev:** debugPlugin, devtoolsPlugin
- `cd25199` Shared plugin utilities: `http` (postJSON/getJSON), `storage` (get/set/remove), `timer` (TimerManager).
- `cd25199` Fixed 6 core bugs found during plugin audit.
- `45a9020` Updated all docs and demo for 30-plugin ecosystem.
- Published at 72.71 kB ESM, 75.49 kB CJS, 65 modules.

---

## v1.4.0 — Keyword Matching, Greeting Detection & Fallback

- `edfc487` **Keyword routes** — match user input to bot responses or flow steps via `keywordRoutes` config.
- `edfc487` **Greeting auto-detection** — recognizes common greetings (hi, hello, hey, etc.) and responds with `greetingResponse`.
- `edfc487` **Fallback messages** — `fallbackMessage` as string or function for unmatched input.
- `edfc487` **Input validation** — `FlowStepInput` with regex pattern, min/max length, and transform (lowercase, uppercase, trim, email).
- `edfc487` **Typing delay** — configurable `typingDelay` for bot responses.
- `edfc487` **Plugin `onMessage` hook** — plugins can now intercept and transform messages.
- `edfc487` **`onUnhandledMessage` callback** — fires when no keyword, greeting, or flow step handles user input.
- `070fb3e` Redesigned demo landing with dark SaaS product-launch UI.

---

## v1.3.0 — Custom Form Field Renderers

- `e3ae922` `renderFormField` prop — replace any built-in form field with custom React components.
- `e3ae922` Strongly-typed render props per field type (`TextFieldRenderProps`, `SelectFieldRenderProps`, etc.).
- `e3ae922` Default element passthrough for selective overrides.
- `3b27fbb` Added vercel.json for demo deployment.
- `c00c5b6` Updated banner with Raleway font, SaaS launch style.
- `a30794d` Updated README header with banner and social preview.

---

## v1.2.0 — Async Actions, Custom Components & Docs

- `7e2c906` **Async action system** — `asyncAction` in flow steps for API calls with loading/success/error states and progress updates via `ctx.updateMessage`.
- `7e2c906` **Custom component rendering** — `component` field in flow steps renders React components with `StepComponentProps`.
- `7e2c906` **Dynamic routing** — `condition` field for data-driven flow branching.
- `25f7b07` Comprehensive demo scenarios for async actions, custom components, and error handling.
- `f16d02e` Added async actions, custom step components, and dynamic routing to README.
- `6adaedb` Split demos into 13 separate files with card-based UI + 15 comprehensive doc pages.
- `f386161` Updated README with docs links, package.json with repo/bugs/homepage, demo SEO. Removed all comments and console.logs from source.
- `08b84bd` Restored source comments, strip via build config (dropConsole, dropDebugger, comments:false).

---

## v1.1.0 — Plugin Architecture & Slash Commands

- `0879705` **Plugin system** — `ChatPlugin` interface with `onInit`, `onMessage`, `onSubmit`, `onEvent`, `onDestroy` lifecycle hooks.
- `0879705` **PluginManager** — registers, initializes, and dispatches events to plugins.
- `0879705` **Slash commands** — `/help`, `/cancel`, `/back`, `/restart` built-in commands.
- `0879705` **Custom components** in flow steps.
- `0879705` **Restart flow** support.
- `0879705` **Glassmorphism UI** theme option.
- `0879705` Full 12-bug audit with fixes (SOLID refactor, duplicate message prevention, scroll behavior, theme consistency, etc.).

---

## v1.0.0 — Initial Release

- `f901c8f` `<ChatBot />` React component with flow-based conversation engine.
- Multi-step forms with 15 field types (text, email, password, number, tel, url, textarea, select, multiselect, radio, checkbox, file, date, time, hidden).
- Quick replies and conditional branching.
- Login form pre-chat gate.
- Theming via CSS variables and `primaryColor` prop.
- TypeScript-first with full type exports.
- FlowEngine with step navigation, data collection, and form handling.

---

## Version overview

| Version | Features | Type | Description |
|---------|----------|------|-------------|
| **v3.3.0** | Hero Home Screen, In-widget Pages | Prop + Component | `homeScreen.variant: 'hero'`, `actionLayout`, `status` card, `logo`/`background`; `ctx.openPage()` / `action.page` open a URL or component inside the widget with a progress bar |
| **v3.0.0** | Streaming AI Chat (SSE), Persistent Form Drafts | Breaking + Plugin | `aiChatPlugin` streams AI replies over SSE and can send forms, quick replies and cards; `aiPlugin` removed; form drafts survive tab switches; plugins can add, update and stream messages |
| **v2.0.0** | ESM-only, Home-Screen Voice Calls, Docs Site | Breaking + Component | ESM-only build; peer-only React; automatic call card with timer, waveforms, mute, keypad; `createVoiceCall()`; docs and copyable code on the demo site |
| **v1.27.4** | Bug Fixes & Re-render Performance | Fix + Perf | Inline `flow`/`plugins`/`liveAgent` no longer restart on re-render; forms stay submitted; `/restart` cancels pending steps; far fewer re-renders |
| **v1.27.3** | Profanity Mask Fixes | Fix | Blocked messages no longer render empty; masks only the matched words, configurable via `mask` |
| **v1.27.2** | Markdown Rendering Fixes | Fix | `markdownPlugin` no longer prints raw HTML tags; nested emphasis and horizontal rules fixed |
| **v1.27.1** | File Upload Fixes | Fix | File names in form summaries (was `[object FileList]`), ellipsis + hover-full for long names |
| **v1.27.0** | Slash Command Menu | Prop | Type `/` for an autocomplete palette; `slashCommands` for custom commands with args |
| **v1.26.0** | Home Screen, Auto Colour Mode, UI Redesign | Prop + Theme | `homeScreen` with icon actions & component shells, `mode: 'auto'`, restyled UI with measured type scale and motion tokens |
| **v1.25.0** | Proactive Launcher Notification | Slot | `customizeChat.launcherNotification` — delayed, fully-customizable popup above the launcher |
| **v1.24.0** | Voice Calling (WebRTC) | Plugin | `voiceCallPlugin` — real browser calls via `@enjoys/voice-widget` |
| **v1.23.0** | Badge, Poll, Payment, Booking, Location | Plugin | Unread badge, inline polls, payment gateway, calendar booking, GPS sharing |
| **v1.22.0** | Summary, KB, Translation, Export, Code | Plugin | AI summary, FAQ search, auto-translate, transcript download, syntax highlight |
| **v1.21.0** | Pin, Theme Toggle, Confetti, Priority, Whisper, Schedule | Plugin | Pin messages, dark/light toggle, celebrations, priority labels, agent whisper, delayed send |
| **v1.20.0** | Headless Mode | Prop + Utility | `createHeadlessBot()` + `headless` prop — run engine without UI |
| **v1.19.0** | Event Bus | Utility | `createEventBus()` standalone pub/sub utility |
| **v1.18.0** | Middleware Pipeline | Prop | `middleware` prop — intercept/transform/block messages |
| **v1.17.0** | Conditional Rendering, Flow Composition | Engine | `visibleIf` on steps + `subFlow` for reusable flows |
| **v1.16.0** | Tags, Rating, Offline, Proactive, Persona | Plugin | 5 conversation plugins |
| **v1.15.0** | Date/Time Picker | Prop (form field) | Native `date`, `time`, `datetime` form field types |
| **v1.14.0** | Rich Cards / Carousels | Prop (message) | `CarouselCards` component + `cards` message field |
| **v1.13.0** | Typing, Edit/Delete, Read Receipts | Prop | User typing indicator, message edit/delete, delivery status |
| **v1.12.0** | Voice Input | Prop | Speech-to-text via Web Speech API |
| **v1.11.0** | Message Search | Prop | Full-text search with header search bar |
| **v1.10.0** | Message Reactions | Prop | Emoji reactions on messages |
| **v1.9.0** | Live Agent | Prop + Plugin | WebSocket / Socket.IO real-time agent chat |
| **v1.8.0** | Custom Icons | Prop | `icons` prop — override any built-in icon |
| **v1.7.0** | Markdown Rendering | Prop | `markdown` prop — bold, italic, code, links, lists |
| **v1.6.0** | Keywords & Fallback | Prop | Pattern matching, greeting detection, typing delay |
| **v1.5.0** | Custom Form Fields | Prop | `renderFormField` prop — replace any form field renderer |
| **v1.4.0** | customizeChat Slot Map | Prop | 9-slot UI customization system |
| **v1.3.0** | Async Actions + Dynamic Routing | Prop | Step-entry API calls with status-based routing |
| **v1.2.0** | File Upload + Emoji Picker | Prop | Drag & drop uploads, emoji selector |
| **v1.1.0** | Plugin System | Architecture | 30 built-in plugins + custom plugin API |
| **v1.0.0** | Initial Release | Core | Flow engine, forms, theming, slash commands |
