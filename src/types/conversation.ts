import type { ComponentType, ReactNode } from 'react';
import type { ChatMessage } from './message';

/** Which conversation screen is showing. */
export const ConversationView = {
  List: 'list',
  Thread: 'thread',
} as const;

export type ConversationView = (typeof ConversationView)[keyof typeof ConversationView];

/** One row in the conversation list. */
export interface ConversationSummary {
  id: string;
  title?: string;
  /** Last-message line. Empty shows `previewPlaceholder`. */
  preview?: string;
  /** Epoch ms of the latest activity; drives sort order and the date column. */
  updatedAt: number;
  /** Unread messages. Any value above 0 marks the row unread. */
  unreadCount?: number;
  /** Image URL or a custom node. */
  avatar?: ReactNode | string;
  metadata?: Record<string, unknown>;
}

/** Props of one list row — the built-in `ConversationItem` and any replacement. */
export interface ConversationItemProps {
  conversation: ConversationSummary;
  active: boolean;
  onSelect: () => void;
  /** Present only when deleting is allowed. */
  onDelete?: () => void;
  formatDate: (timestamp: number) => string;
  previewPlaceholder: string;
  primaryColor: string;
}

/** Props of the whole list — the built-in `ConversationList` and any replacement. */
export interface ConversationListProps {
  conversations: ConversationSummary[];
  activeId: string | null;
  onSelect: (id: string) => void;
  /** Present only when starting a conversation is allowed. */
  onCreate?: () => void;
  /** Present only when deleting is allowed. */
  onDelete?: (id: string) => void;
  /** Header search text; the built-in list filters titles and previews by it. */
  searchQuery?: string;
  newLabel?: string;
  emptyText?: string;
  previewPlaceholder?: string;
  formatDate?: (timestamp: number) => string;
  primaryColor: string;
  /** Row renderer. Defaults to `ConversationItem`. */
  renderItem?: ComponentType<ConversationItemProps>;
}

/** `customizeChat.conversationList` — tweak the built-in list's props, or replace it with `component`. */
export interface ConversationListSlotProps extends ConversationListProps {
  component?: ComponentType<ConversationListProps>;
}

/** `customizeChat.conversationItem` — replace just the row. */
export interface ConversationItemSlotProps {
  component?: ComponentType<ConversationItemProps>;
}

/**
 * Split chat history into separate conversations, listed with their date,
 * last message and unread count. Opening one slides it in; back slides to the list.
 *
 * Leave out `items` and the widget keeps the list itself (optionally in
 * `localStorage` via `persist`). Pass `items` to own it — e.g. from your server —
 * and supply `loadMessages` so opening a row fills the thread.
 */
export interface ConversationsConfig {
  /** Default `true` when the config is given. */
  enabled?: boolean;
  /** Your own list. Omit to let the widget manage conversations. */
  items?: ConversationSummary[];
  /** Messages for a conversation being opened. */
  loadMessages?: (id: string) => ChatMessage[] | Promise<ChatMessage[]>;
  onSelect?: (id: string) => void;
  /** With `items`, return the new conversation's id. */
  onCreate?: () => string | void | Promise<string | void>;
  onDelete?: (id: string) => void;
  /** Show the "New conversation" button (default `true`). */
  allowCreate?: boolean;
  /** Show a delete button on each row (default `false`). */
  allowDelete?: boolean;
  /** Header title on the list screen (default `'Messages'`). */
  title?: string;
  /** Default `'New conversation'`. */
  newLabel?: string;
  /** Default `'No conversations yet'`. */
  emptyText?: string;
  /** Shown in place of an empty preview (default `'No messages yet'`). */
  previewPlaceholder?: string;
  /** Title for a built-in conversation before it has a user message (default `'New conversation'`). */
  defaultTitle?: string;
  /** Date column formatter. Default: time today, "Yesterday", weekday this week, else a short date. */
  formatDate?: (timestamp: number) => string;
  /** Open on the list rather than the current thread (default `true`). */
  startOnList?: boolean;
  /** Built-in mode only: keep conversations in `localStorage`. `true` uses the key `'cb-conversations'`. */
  persist?: boolean | string;
}
