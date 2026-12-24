import type { ComponentType, ReactNode } from 'react';

// ─── In-widget Page ──────────────────────────────────────────────

/** Handed to a page's own `component`. */
export interface ChatPageContext {
  /** Leave the page and return to the screen that opened it. */
  back: () => void;
  /** Close the widget entirely. */
  close: () => void;
  /** Drive the progress bar under the header while your content fetches. */
  setLoading: (loading: boolean) => void;
}

/**
 * A screen pushed over the widget, with a back button, a close button and a
 * progress bar under the header. Give it a `url` to load in an iframe, or a
 * `component` of your own.
 *
 * @example
 * ```tsx
 * ctx.openPage({ url: 'https://status.example.com' });
 * ctx.openPage({ title: 'Orders', component: OrdersPanel });
 * ```
 */
export interface ChatPage {
  /** Loaded in an iframe. Only `http:` and `https:` URLs are opened. */
  url?: string;
  /** Your own content, used when there is no `url`. */
  component?: ReactNode | ComponentType<ChatPageContext>;
  /** Text in the page header. Empty by default. */
  title?: ReactNode;
  /** `sandbox` attribute for the iframe. */
  sandbox?: string;
  /** Show a button that opens `url` in a new tab. Default `false`. Useful for
   *  sites that refuse to be framed. */
  externalLink?: boolean;
  /** Start with the progress bar running for a `component` page that fetches
   *  on mount. Call `setLoading(false)` when it is ready. Default `false`. */
  loading?: boolean;
}
