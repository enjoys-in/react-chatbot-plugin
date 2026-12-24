import React, { useEffect, useState } from 'react';
import { HomeScreenVariant, HomeStatusLevel } from '@enjoys/react-chatbot-plugin';
import type { ChatPageContext } from '@enjoys/react-chatbot-plugin';
import type { DemoConfig } from './types';

// ─── Brand ───────────────────────────────────────────────────────
// Any element works as the logo. `currentColor` keeps it legible in dark mode.

const Wordmark: React.FC = () => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
    <svg width={28} height={28} viewBox="0 0 28 28" aria-hidden="true">
      <rect x="2" y="12" width="12" height="14" rx="2" fill="currentColor" />
      <circle cx="19" cy="9" r="7" fill="currentColor" />
    </svg>
    <span style={{ fontSize: 26, fontWeight: 600, letterSpacing: '-0.03em', lineHeight: 1 }}>Northwind</span>
  </span>
);

const Glyph: React.FC<{ d: string }> = ({ d }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HomeGlyph = () => <Glyph d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />;
const ChatGlyph = () => <Glyph d="M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" />;

// ─── A page that fetches its own content ─────────────────────────
// The page header's progress bar runs until the component calls setLoading(false).

const RELEASES = [
  { title: 'In-widget pages', note: 'Open docs and status pages without leaving the chat.' },
  { title: 'Conversation history', note: 'Messages lists past chats with dates and unread counts.' },
  { title: 'Voice calls', note: 'Talk to support straight from the browser.' },
];

const ChangelogPage: React.FC<ChatPageContext> = ({ setLoading }) => {
  const [items, setItems] = useState<typeof RELEASES | null>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setItems(RELEASES);
      setLoading(false);
    }, 1200);
    return () => clearTimeout(t);
  }, [setLoading]);

  return (
    <div style={{ padding: 20, display: 'grid', gap: 12, overflowY: 'auto' }}>
      {!items && <p style={{ margin: 0, color: 'var(--cb-ink-muted)' }}>Loading releases…</p>}
      {items?.map((r) => (
        <div key={r.title} style={{ padding: 14, borderRadius: 12, border: '1px solid var(--cb-border)' }}>
          <strong>{r.title}</strong>
          <p style={{ margin: '4px 0 0', fontSize: 13, color: 'var(--cb-ink-muted)' }}>{r.note}</p>
        </div>
      ))}
    </div>
  );
};

// ─── Demo config ─────────────────────────────────────────────────

const visitorName = 'Alex';
const checkedAt = new Date().toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });

export const heroHomeDemo: DemoConfig = {
  id: 'hero-home',
  title: 'Hero Home & Pages',
  description:
    'A branded home screen with a logo, a tinted background, a large greeting and a status card. Its links open pages inside the widget, with a back button and a progress bar.',
  icon: 'house',
  category: 'components',

  homeScreen: {
    variant: HomeScreenVariant.Hero,
    logo: <Wordmark />,
    // CSS variables follow the widget's light/dark mode.
    background: 'linear-gradient(180deg, color-mix(in srgb, #3B6FD8 16%, var(--cb-bg)) 0%, var(--cb-bg) 70%)',
    greeting: `Hi ${visitorName} 👋`,
    tagline: 'How can we help?',
    status: {
      title: 'Status: All Systems Operational',
      description: `Updated ${checkedAt}`,
      level: HomeStatusLevel.Operational,
    },
    actions: [
      { id: 'ask', label: 'Ask a question', description: 'AI Agent and team can help', message: 'Hi! I have a question.' },
      {
        id: 'docs',
        label: 'Documentation',
        page: { url: 'https://en.wikipedia.org/wiki/Chatbot', externalLink: true },
      },
      {
        id: 'changelog',
        label: "What's new",
        description: 'Recent updates',
        page: { title: "What's new", component: ChangelogPage, loading: true },
      },
      { id: 'github', label: 'Source on GitHub', href: 'https://github.com/enjoys-in/react-chatbot-plugin' },
    ],
    cta: null,
  },

  navigation: {
    defaultTab: 'home',
    activeBackground: 'transparent',
    tabs: [
      { id: 'home', label: 'Home', icon: <HomeGlyph /> },
      { id: 'messages', label: 'Messages', icon: <ChatGlyph /> },
    ],
  },

  flow: {
    startStep: 'root',
    steps: [
      {
        id: 'root',
        message: 'Hi there! What can I help with?',
        quickReplies: [
          { label: 'Billing', value: 'billing', next: 'billing' },
          { label: 'Something else', value: 'other', next: 'other' },
        ],
      },
      { id: 'billing', message: 'You can manage invoices from Settings → Billing.' },
      { id: 'other', message: 'Sure — tell me more and a teammate will follow up.' },
    ],
  },
};

export default heroHomeDemo;
