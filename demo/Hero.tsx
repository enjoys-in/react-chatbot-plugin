import React from 'react';
import { ArrowRight, GithubLogo } from '@phosphor-icons/react';
import { allDemos } from './demos';
import { DOCS_INDEX } from './DocsPage';
import { RibbonCanvas } from './RibbonCanvas';
import { HeroChat } from './HeroChat';

const CAPABILITIES = [
  'JSON flows',
  'Async actions',
  `${__FIELD_TYPE_COUNT__} field types`,
  'customizeChat',
  'Light/dark/auto',
  'Live agent',
  'Voice calls',
  'Slash commands',
];

const NpmIcon: React.FC = () => (
  <svg width={15} height={15} viewBox="0 0 576 512" fill="currentColor" aria-hidden="true">
    <path d="M288 288h-32v-64h32v64zm288-128v192H288v32H160v-32H0V160h576zm-416 32H32v128h64v-96h32v96h32V192zm160 0H192v160h64v-32h64V192zm224 0H352v128h64v-96h32v96h32v-96h32v96h32V192z" />
  </svg>
);

export const Hero: React.FC = () => {
  const stats = [
    { value: __PLUGIN_COUNT__, label: 'Plugins' },
    { value: __SLOT_COUNT__, label: 'UI slots' },
    { value: allDemos.length, label: 'Demos' },
    { value: __DOC_COUNT__, label: 'Doc guides' },
  ];

  return (
    <section className="hero">
      <RibbonCanvas className="hero__art" />
      <div className="hero__inner">
        <div className="hero__copy">
          <div className="hero__badge">
            <span className="hero__badge-icon"><GithubLogo size={12} weight="fill" /></span>
            v{__PKG_VERSION__} · MIT
          </div>
          <h1 className="hero__title">
            Conversational Chatbots,<br />Built for React
          </h1>
          <p className="hero__subtitle">
            Drop-in support chat driven by JSON flows — async actions, forms and conditional
            branching, with {__PLUGIN_COUNT__} plugins and {__SLOT_COUNT__} override slots for
            every piece of the UI. Flat, monochrome design that follows the OS in light, dark
            or auto. Explore {allDemos.length} live demos below.
          </p>
          <div className="hero__actions">
            <a className="hero-btn hero-btn--primary" href={`#/docs/${DOCS_INDEX}`}>
              Read the docs <ArrowRight size={16} weight="bold" />
            </a>
            <a className="hero-btn" href="#/docs/getting-started">Getting started</a>
          </div>
          <div className="hero__install">
            <span className="hero__install-icon"><NpmIcon /></span>
            <span>npm i</span>
            <span className="pkg">@enjoys/react-chatbot-plugin</span>
          </div>
          <div className="hero__chips">
            {CAPABILITIES.map((cap) => (
              <span key={cap} className="chip">{cap}</span>
            ))}
          </div>
          <dl className="hero__stats">
            {stats.map(({ value, label }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <aside className="hero-card" aria-label="Live chat widget">
          <HeroChat />
        </aside>
      </div>
    </section>
  );
};
