import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { BottomNav } from '../src/components/BottomNav';
import { resolveTheme } from '../src/styles/theme';
import { MAX_NAV_TABS, type NavTab } from '../src/types/navigation';

const tabs: NavTab[] = Array.from({ length: 7 }, (_, i) => ({ id: `tab${i + 1}`, label: `Tab ${i + 1}` }));

describe('BottomNav', () => {
  it(`shows at most ${MAX_NAV_TABS} tabs and drops the rest`, () => {
    const out = renderToStaticMarkup(
      <BottomNav tabs={tabs} activeId="tab1" onChange={() => {}} theme={resolveTheme(undefined)} />,
    );
    expect(out).toContain('Tab 5');
    expect(out).not.toContain('Tab 6');
    expect(out).not.toContain('Tab 7');
  });

  it('shows every tab when there are five or fewer', () => {
    const out = renderToStaticMarkup(
      <BottomNav tabs={tabs.slice(0, 3)} activeId="tab1" onChange={() => {}} theme={resolveTheme(undefined)} />,
    );
    expect(out).toContain('Tab 1');
    expect(out).toContain('Tab 3');
  });
});
