import type { ChatMessage } from '../types/message';
import type { ConversationSummary } from '../types/conversation';

const DAY_MS = 24 * 60 * 60 * 1000;
const WEEK_DAYS = 7;
const TITLE_MAX = 48;
const ATTACHMENT_PREVIEW = '📎 Attachment';
const USER_PREFIX = 'You: ';
const MARKDOWN_NOISE = /(\*\*|__|~~|`|\*|_)/g;
const LINE_MARKERS = /^\s*(#{1,6}\s+|[-*•]\s+|>\s?|\d+\.\s+)/gm;
const MARKDOWN_LINK = /\[([^\]]+)\]\([^)]*\)/g;

const startOfDay = (ts: number) => {
  const d = new Date(ts);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
};

/** Time today, "Yesterday", weekday within a week, else a short date (with year when it differs). */
export function formatConversationDate(timestamp: number, now: number = Date.now()): string {
  const days = Math.round((startOfDay(now) - startOfDay(timestamp)) / DAY_MS);
  const date = new Date(timestamp);
  if (days <= 0) return date.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  if (days === 1) return 'Yesterday';
  if (days < WEEK_DAYS) return date.toLocaleDateString(undefined, { weekday: 'short' });
  const sameYear = date.getFullYear() === new Date(now).getFullYear();
  return date.toLocaleDateString(undefined, sameYear
    ? { month: 'short', day: 'numeric' }
    : { month: 'short', day: 'numeric', year: 'numeric' });
}

const isIncoming = (m: ChatMessage) => m.sender === 'bot' || m.sender === 'agent';

const oneLine = (text: string) =>
  text
    .replace(MARKDOWN_LINK, '$1')
    .replace(LINE_MARKERS, '')
    .replace(MARKDOWN_NOISE, '')
    .replace(/\s+/g, ' ')
    .trim();

/** Last visible message as one plain line, "You: …" for the visitor's own. */
export function conversationPreview(messages: ChatMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.sender === 'system') continue;
    const text = m.text ? oneLine(m.text) : m.attachments?.length ? ATTACHMENT_PREVIEW : '';
    if (!text) continue;
    return m.sender === 'user' ? `${USER_PREFIX}${text}` : text;
  }
  return '';
}

/** The visitor's first message, trimmed to a title. */
export function conversationTitle(messages: ChatMessage[]): string | undefined {
  const first = messages.find((m) => m.sender === 'user' && m.text?.trim());
  if (!first?.text) return undefined;
  const text = oneLine(first.text);
  return text.length > TITLE_MAX ? `${text.slice(0, TITLE_MAX - 1)}…` : text;
}

export const hasUserMessage = (messages: ChatMessage[]) => messages.some((m) => m.sender === 'user');

/** Bot/agent messages after index `from`. */
export const countIncoming = (messages: ChatMessage[], from: number) =>
  messages.slice(from).filter(isIncoming).length;

/** Newest first; ties keep their order. */
export const sortConversations = <T extends ConversationSummary>(items: T[]): T[] =>
  [...items].sort((a, b) => b.updatedAt - a.updatedAt);

export function filterConversations<T extends ConversationSummary>(items: T[], query?: string): T[] {
  const q = query?.trim().toLowerCase();
  if (!q) return items;
  return items.filter((c) => c.title?.toLowerCase().includes(q) || c.preview?.toLowerCase().includes(q));
}
