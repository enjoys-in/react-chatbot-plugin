import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { HomeScreen } from '../src/components/HomeScreen';
import { PageView, resolvePageUrl } from '../src/components/PageView';
import { resolveTheme } from '../src/styles/theme';
import { HomeActionLayout, HomeScreenVariant, HomeStatusLevel, type HomeScreenContext } from '../src/types/home';

const theme = resolveTheme(undefined);
const noop = () => {};
const ctx: HomeScreenContext = {
  openChat: noop,
  sendMessage: noop,
  goToStep: noop,
  data: {},
  close: noop,
  openPage: noop,
};

describe('HomeScreen hero variant', () => {
  it('renders the logo, greeting, status card and one card per action', () => {
    const out = renderToStaticMarkup(
      <HomeScreen
        theme={theme}
        ctx={ctx}
        config={{
          variant: HomeScreenVariant.Hero,
          logo: 'https://example.com/logo.svg',
          greeting: 'Hi Alex',
          tagline: 'How can we help?',
          status: { title: 'All Systems Operational', description: 'Updated now', level: HomeStatusLevel.Operational },
          actions: [
            { id: 'ask', label: 'Ask a question', message: 'Hi' },
            { id: 'docs', label: 'Documentation', href: 'https://example.com/docs' },
          ],
          cta: null,
        }}
      />,
    );
    expect(out).toContain(`data-cb-home-variant="${HomeScreenVariant.Hero}"`);
    expect(out).toContain('src="https://example.com/logo.svg"');
    expect(out).toContain('Hi Alex');
    expect(out).toContain('All Systems Operational');
    expect(out).toContain('role="status"');
    expect(out).toContain('aria-label="Close chat"');
    expect(out).toContain('href="https://example.com/docs"');
  });

  it('leaves the default variant as it was', () => {
    const out = renderToStaticMarkup(
      <HomeScreen theme={theme} ctx={ctx} config={{ greeting: 'Hi', actions: [{ id: 'a', label: 'A' }] }} />,
    );
    expect(out).not.toContain('data-cb-home-variant');
    expect(out).not.toContain('aria-label="Close chat"');
  });
});

describe('HomeScreen action layout', () => {
  const actions = [
    { id: 'a', label: 'A' },
    { id: 'b', label: 'B' },
  ];
  const count = (html: string, attr: string) => html.split(attr).length - 1;

  it('defaults to rows for the default variant and cards for hero', () => {
    const plain = renderToStaticMarkup(<HomeScreen theme={theme} ctx={ctx} config={{ actions }} />);
    const hero = renderToStaticMarkup(
      <HomeScreen theme={theme} ctx={ctx} config={{ variant: HomeScreenVariant.Hero, actions }} />,
    );
    expect(count(plain, 'data-cb-action-row')).toBe(2);
    expect(count(hero, 'data-cb-action-card')).toBe(2);
  });

  it('lets each variant borrow the other layout', () => {
    const heroList = renderToStaticMarkup(
      <HomeScreen
        theme={theme}
        ctx={ctx}
        config={{ variant: HomeScreenVariant.Hero, actionLayout: HomeActionLayout.List, actions }}
      />,
    );
    const plainCards = renderToStaticMarkup(
      <HomeScreen theme={theme} ctx={ctx} config={{ actionLayout: HomeActionLayout.Cards, actions }} />,
    );
    expect(count(heroList, 'data-cb-action-row')).toBe(2);
    expect(count(heroList, 'data-cb-action-card')).toBe(0);
    expect(count(plainCards, 'data-cb-action-card')).toBe(2);
    expect(plainCards).not.toContain('aria-label="Close chat"');
  });

  it('shows a logo on the default variant', () => {
    const out = renderToStaticMarkup(
      <HomeScreen theme={theme} ctx={ctx} config={{ logo: 'https://example.com/logo.svg', greeting: 'Hi' }} />,
    );
    expect(out).toContain('src="https://example.com/logo.svg"');
  });
});

describe('resolvePageUrl', () => {
  it('accepts http and https', () => {
    expect(resolvePageUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(resolvePageUrl('http://localhost:3000/')).toBe('http://localhost:3000/');
  });

  it('refuses script and data URLs', () => {
    expect(resolvePageUrl('javascript:alert(1)')).toBeNull();
    expect(resolvePageUrl('data:text/html,<p>x</p>')).toBeNull();
  });
});

describe('PageView', () => {
  it('frames a URL under a header with back, close and a progress bar', () => {
    const out = renderToStaticMarkup(
      <PageView page={{ url: 'https://example.com/docs' }} theme={theme} onBack={noop} onClose={noop} />,
    );
    expect(out).toContain('<iframe');
    expect(out).toContain('src="https://example.com/docs"');
    expect(out).toContain('aria-label="Back"');
    expect(out).toContain('aria-label="Close chat"');
    expect(out).toContain('role="progressbar"');
  });

  it('does not frame a refused URL', () => {
    const out = renderToStaticMarkup(
      <PageView page={{ url: 'javascript:alert(1)' }} theme={theme} onBack={noop} onClose={noop} />,
    );
    expect(out).not.toContain('<iframe');
  });

  it('renders a component page with its context', () => {
    const Panel: React.FC<{ back: () => void }> = () => <p>Panel body</p>;
    const out = renderToStaticMarkup(
      <PageView page={{ title: 'Orders', component: Panel }} theme={theme} onBack={noop} onClose={noop} />,
    );
    expect(out).toContain('Orders');
    expect(out).toContain('Panel body');
  });
});
