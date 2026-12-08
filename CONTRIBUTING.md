# Contributing

Thanks for helping improve `@enjoys/react-chatbot-plugin`.

## Setup

```bash
bun install
bun run dev        # demo app with every feature, at http://localhost:5173
bun run build      # library build + type declarations
```

The demo imports the library straight from `src/`, so changes show up live.

## Making a change

1. Fork the repo and branch from `main`.
2. Keep the change focused: one fix or feature per pull request.
3. If you add a prop, plugin or component, add or update a demo in `demo/demos/` and the matching page in `docs/`.
4. Run `bun run build` before opening the PR; it type-checks the whole library.
5. Note user-facing changes under **Unreleased** in [docs/changelog.md](./docs/changelog.md).

## Code style

- TypeScript, function components and hooks.
- Use `const` objects with `as const` for string constants instead of repeating string literals.
- Keep comments short; only explain what the code can't say itself.
- Style with theme tokens (`neutrals`, `typography`, `motion`, the `--cb-*` CSS variables) rather than hard-coded colours.

## Writing a plugin

A plugin is a plain object implementing `ChatPlugin` (`src/types/plugin.ts`). See [docs/plugins.md](./docs/plugins.md) and any file in `src/plugins/` for examples.

## Questions

Use [GitHub Discussions](https://github.com/enjoys-in/react-chatbot-plugin/discussions) for questions and ideas, and [Issues](https://github.com/enjoys-in/react-chatbot-plugin/issues) for bugs.
