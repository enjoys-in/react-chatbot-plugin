import React from 'react';
import { HomeActionLayout, HomeScreenVariant, HomeStatusLevel } from '@enjoys/react-chatbot-plugin';
import type { DemoConfig } from './types';

// ─── Brand ───────────────────────────────────────────────────────

const Wordmark: React.FC = () => (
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

const Glyph: React.FC<{ d: string }> = ({ d }) => (
  <svg width={18} height={18} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const ChatGlyph = () => <Glyph d="M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" />;
const BoxGlyph = () => <Glyph d="M3.5 7.5 12 3l8.5 4.5v9L12 21l-8.5-4.5v-9Zm0 0L12 12m0 0 8.5-4.5M12 12v9" />;
const DocsGlyph = () => <Glyph d="M6 3h9l4 4v13a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Zm8 0v5h5M8.5 12.5h7M8.5 16h7" />;

// ─── Demo config ─────────────────────────────────────────────────
// The hero's logo, background and large greeting, with the default
// variant's grouped action list. Swap `actionLayout` to Cards for the
// full hero look, or drop `variant` to keep the header bar instead.

export const homeCombinedDemo: DemoConfig = {
  id: 'home-combined',
  title: 'Home: Mix & Match',
  description:
    'The hero top (logo, tinted background, large greeting, no header bar) combined with the classic grouped action list, via actionLayout.',
  icon: 'house',
  category: 'components',

  homeScreen: {
    variant: HomeScreenVariant.Hero,
    actionLayout: HomeActionLayout.List,
    logo: <Wordmark />,
    background: 'linear-gradient(180deg, color-mix(in srgb, #1FAD66 14%, var(--cb-bg)) 0%, var(--cb-bg) 70%)',
    greeting: 'Hi there 👋',
    tagline: 'How can we help?',
    status: { title: 'All systems normal', description: 'Checked a minute ago', level: HomeStatusLevel.Operational },
    actions: [
      { id: 'chat', label: 'Send us a message', description: 'We reply in a few minutes', icon: <ChatGlyph />, message: 'Hello!' },
      { id: 'order', label: 'Track an order', icon: <BoxGlyph />, stepId: 'order' },
      { id: 'docs', label: 'Read the docs', icon: <DocsGlyph />, page: { url: '/#/docs/home-screen', title: 'Docs' } },
    ],
    cta: { label: 'Ask a question' },
  },

  flow: {
    startStep: 'root',
    steps: [
      {
        id: 'root',
        message: 'What can I help with?',
        quickReplies: [{ label: 'Track an order', value: 'order', next: 'order' }],
      },
      { id: 'order', message: 'Sure — what is your order number?', next: 'orderDone' },
      { id: 'orderDone', message: 'Thanks! It is out for delivery and arrives tomorrow.' },
    ],
  },
};

export default homeCombinedDemo;
