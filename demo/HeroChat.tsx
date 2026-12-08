import React from 'react';
import { ChatBot } from '@enjoys/react-chatbot-plugin';
import type { FlowConfig } from '@enjoys/react-chatbot-plugin';

const ORANGE = '#FF4D00';

const FLOW: FlowConfig = {
  startStep: 'greeting',
  steps: [
    {
      id: 'greeting',
      message: "Hi there! 👋 I'm a real widget, running live. What would you like to explore?",
      quickReplies: [
        { label: '⚡ JSON flows', value: 'flows', next: 'flows' },
        { label: '🎨 Theming', value: 'theming', next: 'theming' },
        { label: '📞 Voice calls', value: 'voice', next: 'voice' },
      ],
    },
    {
      id: 'flows',
      messages: [
        'Flows are plain JSON: steps, quick replies, forms and branching.',
        'Add async actions to call your own API between steps.',
      ],
      next: 'more',
    },
    {
      id: 'theming',
      messages: [
        'One `primaryColor` and `mode: "auto"` is all this card uses — orange here, black anywhere else.',
        'Every part of the UI is an override slot if you want more.',
      ],
      next: 'more',
    },
    {
      id: 'voice',
      message: 'Install `voiceCallPlugin` and the home screen adds a call card automatically.',
      next: 'more',
    },
    {
      id: 'more',
      message: 'Want to see something else?',
      quickReplies: [
        { label: 'Show me more', value: 'again', next: 'greeting' },
        { label: 'Read the docs', value: 'docs', next: 'docs' },
      ],
    },
    {
      id: 'docs',
      message: 'Hit **Read the docs** on the left, or try the 24 live demos below.',
    },
  ],
};

export const HeroChat: React.FC = () => (
  <ChatBot
    flow={FLOW}
    defaultOpen
    showLauncher={false}
    theme={{
      mode: 'auto',
      primaryColor: ORANGE,
      userBubbleBg: ORANGE,
      userBubbleText: '#FFFFFF',
    }}
    style={{
      window: {
        position: 'static',
        width: '100%',
        height: 560,
        maxHeight: 'none',
        borderRadius: 24,
        boxShadow: 'none',
        animation: 'none',
      },
    }}
    typingDelay={700}
    inputPlaceholder="Type a message or /help..."
    customizeChat={{
      header: {
        config: {
          title: 'Enjoys ChatBot',
          subtitle: 'Live — try it',
          showClose: false,
          showMinimize: false,
          showRestart: true,
        },
      },
      branding: { config: { showBranding: false } },
    }}
  />
);
