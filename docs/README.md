# Documentation

Comprehensive guide to `@enjoys/react-chatbot-plugin` — from basic setup to advanced patterns.

## Table of Contents

| # | Guide | Description |
|---|-------|-------------|
| 1 | [Getting Started](./getting-started.md) | Installation, quick start, minimal example |
| 2 | [Basic Flows](./basic-flows.md) | Steps, messages, quick replies, delays |
| 3 | [Forms & Validation](./forms.md) | All 18 field types, validation rules, login forms |
| 4 | [Conditional Branching](./conditional-branching.md) | If/else routing based on collected data |
| 5 | [Async Actions](./async-actions.md) | API calls, progress messages, error handling |
| 6 | [Custom Components](./custom-components.md) | React widgets inside flow steps |
| 7 | [Dynamic Routing](./dynamic-routing.md) | Route based on API response status |
| 8 | [Theming & Styling](./theming.md) | Colours, CSS variables, auto/dark mode, type scale, motion tokens |
| 9 | [Home Screen](./home-screen.md) | Classic and hero styles, mix & match, status card, in-widget pages |
| 10 | [Navigation](./navigation.md) | Bottom tab bar, badges, per-tab components |
| 11 | [Conversations & Rating](./conversations.md) | Conversation list, unread counts, rating card, safe links, side panel |
| 12 | [Plugins](./plugins.md) | 53 built-in & custom plugins |
| 13 | [Slash Commands](./slash-commands.md) | `/` autocomplete menu, built-ins, custom commands with args |
| 14 | [File Upload](./file-upload.md) | Drag & drop, restrictions, previews |
| 15 | [Custom Header & Input](./custom-header-input.md) | Replace header/input with React components |
| 16 | [Live Agent](./live-agent.md) | WebSocket / Socket.IO real-time agent chat |
| 17 | [Voice Calls](./voice-calls.md) | Browser calls, home-screen call card, mute, keypad, waveforms |
| 18 | [Advanced Patterns](./advanced-patterns.md) | E-commerce bot, onboarding wizard, full examples |
| 19 | [Keywords & Fallback](./keywords-fallback.md) | Keyword routes, greeting detection, fallback, typing delay |
| 20 | [API Reference](./api-reference.md) | All types, props, and exports |
| 21 | [Changelog](./changelog.md) | Version history and release notes |

## Running the Demos

```bash
# Install dependencies
bun install

# Start the demo app
bun run dev
```

The demo app at `http://localhost:3000` has **28 interactive demos** covering every feature, organized by category (Basic, Forms, Advanced, Components, Plugins). Click any card to load that demo, then open the chat widget.

Every demo page has a code panel under it:

- **Usage**: a ready-to-paste `<ChatBot />` using exactly the props that demo sets
- **Source**: the full demo file
- **Flow JSON**: the flow as plain data, which you can store and load at runtime

Each tab has a **Copy** button and links to the matching guide. The same demos run online at
[react-chatbot-plugin.vercel.app](https://react-chatbot-plugin.vercel.app).

## Quick Links

- [Live demo](https://react-chatbot-plugin.vercel.app)
- [npm package](https://www.npmjs.com/package/@enjoys/react-chatbot-plugin)
- [GitHub repository](https://github.com/enjoys-in/react-chatbot-plugin)
- [Demo source code](../demo/)
