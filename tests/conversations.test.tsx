import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  conversationPreview,
  conversationTitle,
  countIncoming,
  filterConversations,
  formatConversationDate,
  sortConversations,
} from '../src/utils/conversations';
import { ConversationList } from '../src/components/ConversationList';
import { chatReducer, ChatActionType, initialState } from '../src/context/ChatContext';
import type { ChatMessage } from '../src/types/message';
import type { ConversationItemProps, ConversationSummary } from '../src/types/conversation';

const msg = (sender: ChatMessage['sender'], text?: string, extra: Partial<ChatMessage> = {}): ChatMessage => ({
  id: Math.random().toString(36),
  sender,
  text,
  timestamp: 0,
  ...extra,
});

describe('formatConversationDate', () => {
  const now = new Date(2026, 11, 21, 15, 0).getTime();

  it('shows the time for today', () => {
    const out = formatConversationDate(new Date(2026, 11, 21, 9, 5).getTime(), now);
    expect(out).toMatch(/9:05/);
  });

  it('shows Yesterday for the previous day', () => {
    expect(formatConversationDate(new Date(2026, 11, 20, 23, 59).getTime(), now)).toBe('Yesterday');
  });

  it('shows a weekday within the week and a date beyond it', () => {
    const weekday = formatConversationDate(new Date(2026, 11, 17).getTime(), now);
    expect(weekday).not.toMatch(/\d/);
    const older = formatConversationDate(new Date(2026, 10, 2).getTime(), now);
    expect(older).toMatch(/2/);
    expect(older).not.toMatch(/2026/);
    expect(formatConversationDate(new Date(2025, 10, 2).getTime(), now)).toMatch(/2025/);
  });
});

describe('conversation helpers', () => {
  it('previews the last visible message as one plain line', () => {
    expect(conversationPreview([msg('bot', 'Hi'), msg('user', '**Where**  is\nmy order?')])).toBe('You: Where is my order?');
    expect(conversationPreview([msg('user', 'x'), msg('bot', 'On its way'), msg('system', 'Agent joined')])).toBe('On its way');
    expect(conversationPreview([msg('user', undefined, { attachments: [{ name: 'a', url: 'u', type: 't' }] })])).toBe('You: 📎 Attachment');
    expect(conversationPreview([])).toBe('');
    expect(conversationPreview([msg('bot', '## 💰 Pricing Plans\n- **Free** — [see](https://x.io)\n1. Pro')])).toBe('💰 Pricing Plans Free — see Pro');
  });

  it('titles from the first user message, truncated', () => {
    expect(conversationTitle([msg('bot', 'Hello'), msg('user', 'Refund please')])).toBe('Refund please');
    expect(conversationTitle([msg('bot', 'Hello')])).toBeUndefined();
    expect(conversationTitle([msg('user', 'a'.repeat(80))])!.length).toBe(48);
  });

  it('counts incoming messages after an index', () => {
    const list = [msg('bot', 'a'), msg('user', 'b'), msg('agent', 'c'), msg('system', 'd')];
    expect(countIncoming(list, 0)).toBe(2);
    expect(countIncoming(list, 2)).toBe(1);
  });

  it('sorts newest first and filters by title or preview', () => {
    const items: ConversationSummary[] = [
      { id: 'a', title: 'Billing', preview: 'Invoice sent', updatedAt: 1 },
      { id: 'b', title: 'Shipping', preview: 'Out for delivery', updatedAt: 3 },
    ];
    expect(sortConversations(items).map((c) => c.id)).toEqual(['b', 'a']);
    expect(filterConversations(items, 'invoice').map((c) => c.id)).toEqual(['a']);
    expect(filterConversations(items, '  ')).toBe(items);
  });
});

describe('LoadMessages action', () => {
  it('swaps the thread and clears per-thread state', () => {
    const state = {
      ...initialState({}),
      messages: [msg('user', 'old')],
      isTyping: true,
      currentStepId: 'step',
      collectedData: { a: 1 },
    };
    const loaded = [msg('bot', 'new')];
    const next = chatReducer(state, { type: ChatActionType.LoadMessages, payload: loaded });
    expect(next.messages).toBe(loaded);
    expect(next.isTyping).toBe(false);
    expect(next.currentStepId).toBeNull();
    expect(next.collectedData).toEqual({});
  });
});

describe('ConversationList', () => {
  const items: ConversationSummary[] = [
    { id: 'read', title: 'Billing', preview: 'Invoice sent', updatedAt: new Date(2020, 0, 5).getTime() },
    { id: 'unread', title: 'Shipping', preview: 'Out for delivery', updatedAt: Date.now(), unreadCount: 120 },
    { id: 'empty', title: 'Fresh', updatedAt: Date.now() },
  ];
  const base = { conversations: items, activeId: 'read', onSelect: () => {}, primaryColor: '#000' };

  it('keeps long text from widening the list', () => {
    const out = renderToStaticMarkup(<ConversationList {...base} />);
    expect(out).toContain('grid-template-columns:minmax(0, 1fr)');
    expect(out).toContain('overflow-x:hidden');
    expect(out).toContain('text-overflow:ellipsis');
  });

  it('renders rows with unread state, badge, date and placeholder', () => {
    const out = renderToStaticMarkup(<ConversationList {...base} onCreate={() => {}} />);
    expect(out).toContain('data-cb-conversation="unread" data-unread="true"');
    expect(out).toContain('data-cb-conversation="read" data-unread="false"');
    expect(out).toContain('99+');
    expect(out).toContain('No messages yet');
    expect(out).toContain('2020');
    expect(out).toContain('aria-current="true"');
    expect(out).toContain('New conversation');
  });

  it('hides create and delete controls unless enabled', () => {
    const out = renderToStaticMarkup(<ConversationList {...base} />);
    expect(out).not.toContain('New conversation');
    expect(out).not.toContain('Delete conversation');
    const withDelete = renderToStaticMarkup(<ConversationList {...base} onDelete={() => {}} />);
    expect(withDelete).toContain('Delete conversation');
  });

  it('filters by search and shows empty states', () => {
    const out = renderToStaticMarkup(<ConversationList {...base} searchQuery="invoice" />);
    expect(out).toContain('Billing');
    expect(out).not.toContain('Shipping');
    expect(renderToStaticMarkup(<ConversationList {...base} searchQuery="zzz" />)).toContain('No matching conversations');
    expect(renderToStaticMarkup(<ConversationList {...base} conversations={[]} emptyText="Nothing here" />)).toContain('Nothing here');
  });

  it('uses a custom row renderer and date formatter', () => {
    const Row: React.FC<ConversationItemProps> = ({ conversation, formatDate }) => (
      <div data-row={conversation.id}>{formatDate(conversation.updatedAt)}</div>
    );
    const out = renderToStaticMarkup(<ConversationList {...base} renderItem={Row} formatDate={() => 'DATE'} />);
    expect(out).toContain('data-row="unread"');
    expect(out).toContain('DATE');
    expect(out).not.toContain('role="listitem"');
  });
});
