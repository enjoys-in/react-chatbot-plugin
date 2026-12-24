# Home Screen

The default screen the widget opens on: a greeting, your actions, an optional
status card, and any components you supply. It comes in two styles that you can
mix, and its actions can open pages inside the widget. It replaces the older
`welcomeScreen` slot — that still works, but `homeScreen` wins when both are set.

<table>
  <tr>
    <td align="center"><img src="https://raw.githubusercontent.com/enjoys-in/react-chatbot-plugin/main/docs/assets/home-default.png" width="200" alt="Classic home screen" /><br/><sub><b>Classic</b> (default)</sub></td>
    <td align="center"><img src="https://raw.githubusercontent.com/enjoys-in/react-chatbot-plugin/main/docs/assets/home-hero.png" width="200" alt="Hero home screen" /><br/><sub><b>Hero</b></sub></td>
    <td align="center"><img src="https://raw.githubusercontent.com/enjoys-in/react-chatbot-plugin/main/docs/assets/home-combined.png" width="200" alt="Hero top with the classic list" /><br/><sub><b>Mix</b></sub></td>
    <td align="center"><img src="https://raw.githubusercontent.com/enjoys-in/react-chatbot-plugin/main/docs/assets/page-view.png" width="200" alt="A page opened inside the widget" /><br/><sub><b>Page</b></sub></td>
  </tr>
</table>

The classic style:

```tsx
<ChatBot
  flow={flow}
  homeScreen={{
    greeting: 'Hi there 👋',
    tagline: 'How can we help?',
    actions: [
      { id: 'chat',    label: 'Start a conversation', icon: <ChatIcon />, message: 'Hello!' },
      { id: 'call',    label: 'Call us',              icon: <PhoneIcon />, href: 'tel:+15550123' },
      { id: 'order',   label: 'Track an order',       icon: <BoxIcon />,   stepId: 'order' },
      { id: 'billing', label: 'Billing question',     icon: <CardIcon />,  stepId: 'billing' },
      { id: 'help',    label: 'Browse help',          icon: <HelpIcon />,  onSelect: (ctx) => ctx.sendMessage('Help') },
    ],
    cta: { label: 'Ask a question' },
  }}
/>
```

## Config

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `enabled` | `boolean` | `true` | Set `false` to keep the config but skip the screen |
| `variant` | `'default' \| 'hero'` | `'default'` | `HomeScreenVariant.Hero` swaps the header for a logo and a large greeting — see [Hero variant](#hero-variant) |
| `actionLayout` | `'list' \| 'cards'` | per variant | `HomeActionLayout.List` groups actions in one card, `Cards` gives each its own. Defaults to `list` (default) and `cards` (hero) — see [Mix and match](#mix-and-match) |
| `logo` | `string \| ReactNode` | — | Image URL or element. Hero: top-left. Default variant: above the greeting, in place of `avatar` |
| `logoHeight` | `number` | `28` | Height of an image `logo`, in px |
| `background` | `string` | per variant | CSS background behind the screen. Hero: accent gradient. Default variant: the surface |
| `status` | `HomeScreenStatus` | — | Status card shown first — see [Status card](#status-card) |
| `greeting` | `ReactNode` | — | Muted line above the tagline |
| `tagline` | `ReactNode` | — | The prominent line |
| `avatar` | `string` | — | Square avatar above the greeting |
| `actions` | `HomeScreenAction[]` | `[]` | Icon rows — see below |
| `sections` | `HomeScreenSection[]` | `[]` | Your own components |
| `cta` | `HomeScreenCta \| null` | `Ask a question` | Primary button; `null` removes it |
| `voiceCall` | `boolean \| HomeScreenVoiceCall` | auto | Call card; shown automatically with `voiceCallPlugin`, `false` hides it |
| `masthead` | `boolean` | `false` | Paint the greeting area with `theme.headerBg` |

## Actions

Each row takes an `icon` as a `ReactNode`, so bring whatever icon set you already
use — Phosphor, Lucide, an `<img>`, or an emoji. Five rows read comfortably
before the list starts scrolling.

| Property | Type | Description |
|----------|------|-------------|
| `id` | `string` | Stable key, also reported to `callbacks.onHomeAction` |
| `label` | `string` | Row title |
| `description` | `string` | Optional muted second line |
| `icon` | `ReactNode` | Leading glyph, on a tinted plate |
| `iconBackground` | `string` | Plate tint (defaults to the theme accent) |
| `accessory` | `ReactNode \| null` | Trailing element; defaults to a chevron, `null` for none |
| `disabled` | `boolean` | Dims the row and blocks interaction |

**What a row does**, in order of precedence:

| Field | Behaviour |
|-------|-----------|
| `onSelect` | Runs your handler with `HomeScreenContext` |
| `page` | Opens a URL (in an iframe) or a `ChatPage` inside the widget — see [Pages](#pages) |
| `message` | Sends the text as the visitor, then opens the conversation |
| `stepId` | Jumps the flow to that step, then opens the conversation |
| `href` | Renders an `<a target="_blank">` instead of a button |
| *(none)* | Just opens the conversation |

A row that jumps to a `stepId` shows only that step — the flow's start step is
not also injected.

## Sections — the component shell

A section is your component dropped into the home screen. By default it's
wrapped in a card that matches the action list, so it sits flush with the
built-in furniture. Set `shell: false` to render it bare and own the whole box.

```tsx
const StatusPanel: React.FC<HomeScreenContext> = ({ sendMessage }) => (
  <button onClick={() => sendMessage('What is affecting webhooks?')}>
    Webhooks degraded — ask about it
  </button>
);

homeScreen={{
  sections: [
    // Bare: your component owns its own box
    { id: 'promo',  component: <PromoBanner />, shell: false, placement: 'above' },
    // Shelled: wrapped in a card, with an optional heading
    { id: 'status', title: 'System status', component: StatusPanel },
  ],
}}
```

| Property | Type | Default | Description |
|----------|------|---------|-------------|
| `id` | `string` | — | Stable key |
| `title` | `string` | — | Heading inside the shell |
| `component` | `ReactNode \| ComponentType<HomeScreenContext>` | — | Element, or a component given the context as props |
| `shell` | `boolean` | `true` | Wrap in the card |
| `placement` | `'above' \| 'below'` | `'below'` | Position relative to the action list |

Pass a **component** (not an element) and it receives `HomeScreenContext` as its
props, so your UI can drive the chat without touching context directly.

## HomeScreenContext

Handed to every `onSelect` and to every section component:

| Member | Type | Description |
|--------|------|-------------|
| `openChat` | `() => void` | Leave home, show the conversation |
| `sendMessage` | `(text: string) => void` | Send as the visitor and open the conversation |
| `goToStep` | `(stepId: string) => void` | Jump the flow to a step and open the conversation |
| `data` | `Record<string, unknown>` | Everything the flow and its forms have collected |
| `close` | `() => void` | Close the widget |
| `openPage` | `(page: ChatPage \| string) => void` | Push a page over the widget — see [Pages](#pages) |
| `openConversations` | `() => void` | Show the conversation list (only with `conversations` on) |

## Hero variant

A branded landing screen: no header bar, a logo and close button over a tinted
background, a large two-line greeting, and every action in its own card.

```tsx
import { HomeScreenVariant, HomeStatusLevel } from '@enjoys/react-chatbot-plugin';

<ChatBot
  homeScreen={{
    variant: HomeScreenVariant.Hero,
    logo: '/logo.svg',              // or any element, e.g. an inline SVG wordmark
    greeting: `Hi ${user.firstName} 👋`,
    tagline: 'How can we help?',
    // CSS variables follow light/dark mode
    background: 'linear-gradient(180deg, color-mix(in srgb, #3B6FD8 16%, var(--cb-bg)) 0%, var(--cb-bg) 70%)',
    status: { title: 'Status: All Systems Operational', description: 'Updated Dec 24, 13:01 UTC' },
    actions: [
      { id: 'ask',  label: 'Ask a question', description: 'AI Agent and team can help', message: 'Hi!' },
      { id: 'docs', label: 'Documentation', page: 'https://docs.example.com' },
      { id: 'blog', label: 'Blog', href: 'https://example.com/blog' },
    ],
    cta: null,
  }}
  navigation={{ tabs: [{ id: 'home', label: 'Home' }, { id: 'messages', label: 'Messages' }] }}
/>
```

Both greeting lines use full ink. Without `background`, the screen fades from a
10% tint of `theme.primaryColor` into the surface. A card's trailing icon
follows what it does unless you set `accessory`: `href` shows an external-link
icon, `message` (or nothing) a send icon, and anything else a chevron. The font
is `theme.fontFamily`.

## Mix and match

The two variants differ in three ways, and each one can be set on its own:

| | Default variant | Hero variant |
|---|---|---|
| Top of the screen | Regular header bar | Logo + close button, no header bar |
| Greeting | Muted first line | Both lines full ink |
| Actions (`actionLayout`) | `list` — one grouped card | `cards` — a card each |

`logo`, `background`, `status`, `sections`, `cta` and `voiceCall` work in both.

```tsx
// Hero top with the classic grouped list
homeScreen={{
  variant: HomeScreenVariant.Hero,
  actionLayout: HomeActionLayout.List,
  logo: <Wordmark />,
  greeting: 'Hi there 👋',
  tagline: 'How can we help?',
  actions,
}}

// Keep the header bar, add a logo, background and separate cards
homeScreen={{
  actionLayout: HomeActionLayout.Cards,
  logo: '/logo.svg',
  background: 'linear-gradient(180deg, #EEF3FB 0%, var(--cb-bg) 60%)',
  greeting: 'Hi there 👋',
  tagline: 'How can we help?',
  actions,
}}
```

## Status card

```tsx
status: {
  title: 'Status: All Systems Operational',
  description: 'Updated 2 minutes ago',
  level: HomeStatusLevel.Degraded,          // operational | degraded | outage | maintenance
  page: 'https://status.example.com',       // or href for a new tab
}
```

Shown first, in either variant. `level` picks the icon and colour; pass `icon`
to use your own.

## Pages

`page` on an action, or `ctx.openPage()` from any section, tab or handler,
pushes a screen over the widget. It has a back button, a close button and a
progress bar under the header. Back returns to the screen that opened it.

```tsx
ctx.openPage('https://status.example.com');                 // URL → iframe
ctx.openPage({ url: '/help', title: 'Help', externalLink: true });
ctx.openPage({ title: 'Orders', component: OrdersPage, loading: true });

const OrdersPage = ({ setLoading, back, close }: ChatPageContext) => {
  useEffect(() => { fetchOrders().then(() => setLoading(false)); }, []);
  // …
};
```

| Property | Type | Description |
|----------|------|-------------|
| `url` | `string` | Loaded in an iframe. Only `http:`/`https:` are opened; relative URLs resolve against the page |
| `component` | `ReactNode \| ComponentType<ChatPageContext>` | Your own content, used when there is no `url` |
| `title` | `ReactNode` | Header text; empty by default |
| `externalLink` | `boolean` | Adds an open-in-new-tab button — useful for sites that refuse framing |
| `loading` | `boolean` | Start the bar for a component that fetches; call `setLoading(false)` when ready |
| `sandbox` | `string` | Override the iframe's `sandbox` attribute |

For a URL, the bar finishes when the iframe fires `load`. Sites that send
`X-Frame-Options` or a `frame-ancestors` policy will not render in the frame. Set
`externalLink: true` so visitors can still reach them.

## Replacing the whole screen

```tsx
customizeChat={{
  homeScreen: {
    component: ({ config, ctx }) => <MyHome {...config} onStart={ctx.openChat} />,
  },
}}
```

The slot takes an element or a render function receiving `{ config, ctx }`. When
set, it replaces the built-in screen entirely — `actions` and `sections` are
yours to render.

## Voice call card

Install `voiceCallPlugin` and the home screen shows a call card by itself. It has a
**Start call** button, then once connected a live timer, waveforms for the visitor and
the agent/IVR, **Mute**, **Keypad** (DTMF) and **End call**.

```tsx
<ChatBot
  plugins={[voiceCallPlugin({ publicKey: 'pk_live_…', apiBase: 'https://voice.acme.com' })]}
  homeScreen={{
    tagline: 'How can we help?',
    voiceCall: { agentName: 'Support', subtitle: 'Mon–Fri, 9am–6pm', placement: 'above' },
  }}
/>
```

| Option | Default | Description |
|--------|---------|-------------|
| `title` | `'Voice call'` | Card heading; `null` for none |
| `placement` | `'above'` | Before or after the action list |
| `agentName` / `agentAvatar` | `'Support'` | Who the visitor is calling |
| `subtitle` | — | Line under the heading, e.g. opening hours |
| `accentColor` | `theme.primaryColor` | Avatar and agent waveform |
| `startLabel` | `'Start call'` | Button text |
| `controller` | from the plugin | Show a different `createVoiceCall()` call |

`voiceCall: false` hides it. See [Voice Calls](./voice-calls.md) for the full guide.

## Tracking taps

```tsx
callbacks={{ onHomeAction: (id) => analytics.track('home_action', { id }) }}
```

Fires with the action's `id` before its own handler runs.

## Demo

`bun run dev`, then open the **Home Screen**, **Hero Home & Pages** or **Home: Mix & Match** demo under *Components*.
