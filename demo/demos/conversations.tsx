import React from 'react';
import { Robot } from '@phosphor-icons/react';
import { ratingPlugin } from '@enjoys/react-chatbot-plugin';
import type { DemoConfig } from './types';

const Glyph: React.FC<{ d: string }> = ({ d }) => (
  <svg width={20} height={20} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d={d} stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const HomeGlyph = () => <Glyph d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1v-9.5Z" />;
const ChatGlyph = () => <Glyph d="M21 12a8 8 0 0 1-8 8H8l-5 3V12a8 8 0 0 1 8-8h2a8 8 0 0 1 8 8Z" />;

export const conversationsDemo: DemoConfig = {
  id: 'conversations',
  title: 'Conversations + Rating',
  description:
    'Messages tab lists past conversations with date, last message and unread count. Opening one slides it in; back slides to the list. Each flow ends with a 1–5 rating card.',
  icon: '💬',
  category: 'components',

  botAvatar: <Robot size={16} weight="fill" color="#fff" />,

  homeScreen: {
    greeting: 'Hi there 👋',
    tagline: 'How can we help?',
    actions: [
      { id: 'chat', label: 'Send us a message', icon: <ChatGlyph /> },
      {
        id: 'history',
        label: 'Your conversations',
        icon: <ChatGlyph />,
        onSelect: (ctx) => ctx.openConversations?.(),
      },
    ],
  },

  navigation: {
    tabs: [
      { id: 'home', label: 'Home', icon: <HomeGlyph /> },
      { id: 'messages', label: 'Messages', icon: <ChatGlyph /> },
    ],
  },

  conversations: {
    persist: 'cb-demo-conversations',
    allowDelete: true,
  },

  plugins: [ratingPlugin({ prompt: 'How did we do?' })],

  customizeChat: {
    launcherNotification: {
      config: {
        delay: 2000,
        interval: 3500,
        sender: 'Acme Support',
        messages: [
          { heading: 'Hi there 👋', message: 'Questions about your order? We reply in minutes.' },
          { heading: 'Pick up where you left off', message: 'Your past conversations are saved under Messages.' },
          { heading: 'Tell us how we did', message: 'Every chat ends with a quick 1–5 rating.' },
        ],
      },
    },
    ratingCard: {
      labels: ['Terrible', 'Bad', 'Okay', 'Good', 'Excellent'],
      commentPlaceholder: 'Anything we could do better?',
    },
  },

  flow: {
    startStep: 'root',
    steps: [
      {
        id: 'root',
        message: 'What can I help with?',
        quickReplies: [
          { label: 'Track an order', value: 'order', next: 'order' },
          { label: 'Billing question', value: 'billing', next: 'billing' },
        ],
      },
      { id: 'order', message: 'It is out for delivery and arrives tomorrow. 📦' },
      { id: 'billing', message: 'Your last invoice was paid on the 3rd. Anything else? 💳' },
    ],
  },
};

export default conversationsDemo;
