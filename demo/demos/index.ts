export type { DemoConfig } from './types';

import basicGreeting from './basic-greeting';
import multiStep from './multi-step';
import conditionalBranching from './conditional-branching';
import slashCommands from './slash-commands';
import formsShowcase from './forms-showcase';
import loginForm from './login-form';
import fileUpload from './file-upload';
import asyncActions from './async-actions';
import customComponents from './custom-components';
import dynamicRouting from './dynamic-routing';
import errorHandling from './error-handling';
import ecommerceBot from './ecommerce-bot';
import onboardingWizard from './onboarding-wizard';
import customFields from './custom-fields';
import keywordFallback from './keyword-fallback';
import inputValidation from './input-validation';
import pluginShowcase from './plugin-showcase';
import aiChat from './ai-chat';
import customizeChat from './customize-chat';
import liveAgent from './live-agent';
import markdownRendering from './markdown-rendering';
import allPluginsDemo from './all-plugins-demo';
import voiceCall from './voice-call';
import { homeScreenDemo } from './home-screen';
import { messengerNavDemo } from './messenger-nav';
import { heroHomeDemo } from './hero-home';
import { homeCombinedDemo } from './home-combined';
import { conversationsDemo } from './conversations';

export const allDemos = [
  // Basic
  basicGreeting,
  multiStep,
  conditionalBranching,
  slashCommands,
  // Forms
  formsShowcase,
  loginForm,
  fileUpload,
  inputValidation,
  // Advanced
  asyncActions,
  dynamicRouting,
  errorHandling,
  ecommerceBot,
  onboardingWizard,
  keywordFallback,
  // Components
  homeScreenDemo,
  messengerNavDemo,
  heroHomeDemo,
  homeCombinedDemo,
  conversationsDemo,
  customComponents,
  customFields,
  customizeChat,
  // Plugins
  aiChat,
  pluginShowcase,
  // Live Agent
  liveAgent,
  // Markdown
  markdownRendering,
  // All Plugins
  allPluginsDemo,
  // Voice
  voiceCall,
];

export const categories = [
  { id: 'basic', label: 'Basic', icon: '📦' },
  { id: 'forms', label: 'Forms', icon: '📝' },
  { id: 'advanced', label: 'Advanced', icon: '⚡' },
  { id: 'components', label: 'Components', icon: '🧩' },
  { id: 'plugins', label: 'Plugins', icon: '🔌' },
] as const;
