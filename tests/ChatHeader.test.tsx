import { describe, expect, it, mock } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ChatConfigContext } from '../src/context/ChatContext';
import { buildStyles, resolveTheme } from '../src/styles/theme';
import { ChatHeader } from '../src/components/ChatHeader';

describe('ChatHeader actions', () => {
  it('renders custom header action buttons before built-in controls with accessible labels', () => {
    const onCall = mock(() => {});
    const theme = resolveTheme(undefined);
    const styles = buildStyles(theme);
    const html = renderToStaticMarkup(
      <ChatConfigContext.Provider value={{ props: {}, dispatch: () => {} } as never}>
        <ChatHeader
          config={{
            title: 'Chat with us',
            showClose: true,
            actions: [{ id: 'agentlabs-call', label: 'Call us', icon: <svg data-testid="phone" />, onClick: onCall }],
          }}
          styles={styles}
          onClose={() => {}}
        />
      </ChatConfigContext.Provider>
    );
    const callIdx = html.indexOf('aria-label="Call us"');
    const closeIdx = html.indexOf('aria-label="Close chat"');
    expect(callIdx).toBeGreaterThan(-1);
    expect(closeIdx).toBeGreaterThan(callIdx);
    expect(html).toContain('title="Call us"');
  });
});
