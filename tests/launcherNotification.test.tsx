import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { LauncherNotification } from '../src/components/LauncherNotification';
import { formatElapsed, notificationItems } from '../src/utils/launcherNotification';
import type { LauncherNotificationConfig } from '../src/types/config';

const render = (config: LauncherNotificationConfig) =>
  renderToStaticMarkup(
    <LauncherNotification
      config={config}
      onClick={() => {}}
      onDismiss={() => {}}
      isDark={false}
      primaryColor="#000"
      position="bottom-right"
    />,
  );

describe('notificationItems', () => {
  it('yields one slide from message alone', () => {
    expect(notificationItems({ heading: 'Hi', message: 'Need help?' })).toEqual([
      { heading: 'Hi', message: 'Need help?', avatar: undefined, sender: undefined, timestamp: undefined },
    ]);
  });

  it('prefers messages and fills slides from the config', () => {
    const items = notificationItems({
      heading: 'Hi',
      sender: 'Fin',
      message: 'ignored',
      messages: ['First', { heading: 'Sale', message: 'Second' }, <b key="x">Third</b>, '', null],
    });
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ heading: 'Hi', message: 'First', sender: 'Fin' });
    expect(items[1]).toMatchObject({ heading: 'Sale', message: 'Second', sender: 'Fin' });
    expect(React.isValidElement(items[2].message)).toBe(true);
    expect(items[2].heading).toBe('Hi');
  });

  it('falls back to message when messages is empty', () => {
    expect(notificationItems({ message: 'Only', messages: [] })[0].message).toBe('Only');
  });
});

describe('formatElapsed', () => {
  it('reads as just now, minutes, then hours', () => {
    expect(formatElapsed(0)).toBe('Just now');
    expect(formatElapsed(59_000)).toBe('Just now');
    expect(formatElapsed(60_000)).toBe('1 min ago');
    expect(formatElapsed(5 * 60_000 + 10)).toBe('5 min ago');
    expect(formatElapsed(2 * 60 * 60_000)).toBe('2 hr ago');
  });
});

describe('LauncherNotification', () => {
  it('shows the first of several messages', () => {
    const out = render({ messages: ['First message', 'Second message'] });
    expect(out).toContain('First message');
    expect(out).not.toContain('Second message');
    expect(out).toContain('data-cb-slide="0"');
  });

  it('keeps the dismiss button outside the clickable body', () => {
    const out = render({ message: 'Hello' });
    const body = /<div role="button"[^>]*>([\s\S]*?)<\/div><button/.exec(out);
    expect(body).not.toBeNull();
    expect(body![1]).not.toContain('Dismiss notification');
    expect(out).toMatch(/<button type="button"[^>]*aria-label="Dismiss notification"/);
  });

  it('drops the button role when the popup does not open the chat', () => {
    expect(render({ message: 'Hi', openOnClick: false })).not.toContain('role="button"');
  });

  it('defaults the meta line to Just now and honours an explicit timestamp', () => {
    expect(render({ message: 'Hi', sender: 'Fin' })).toContain('Fin • Just now');
    expect(render({ message: 'Hi', sender: 'Fin', timestamp: '2m' })).toContain('Fin • 2m');
    expect(render({ message: 'Hi', timestamp: '' })).not.toContain('Just now');
  });
});
