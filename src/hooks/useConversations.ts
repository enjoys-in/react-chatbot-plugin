import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChatMessage } from '../types/message';
import type { ConversationsConfig, ConversationSummary } from '../types/conversation';
import { uid } from '../utils/helpers';
import {
  conversationPreview,
  conversationTitle,
  countIncoming,
  hasUserMessage,
  sortConversations,
} from '../utils/conversations';

export const ConversationEvent = {
  Open: 'conversation:open',
  Create: 'conversation:create',
  Delete: 'conversation:delete',
} as const;

const DEFAULT_STORAGE_KEY = 'cb-conversations';
const DEFAULT_TITLE = 'New conversation';

interface StoredConversation extends ConversationSummary {
  messages: ChatMessage[];
}

function storageKeyOf(config?: ConversationsConfig): string | null {
  if (!config?.persist || config.items) return null;
  return typeof config.persist === 'string' ? config.persist : DEFAULT_STORAGE_KEY;
}

function readStored(key: string | null): StoredConversation[] {
  if (!key || typeof localStorage === 'undefined') return [];
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(key) ?? '[]');
    return Array.isArray(parsed) ? (parsed as StoredConversation[]).filter((c) => c && typeof c.id === 'string') : [];
  } catch {
    return [];
  }
}

const lastActivity = (messages: ChatMessage[], fallback: number) =>
  messages.length ? messages[messages.length - 1].timestamp : fallback;

interface UseConversationsArgs {
  config?: ConversationsConfig;
  messages: ChatMessage[];
  /** The thread is on screen, so incoming messages count as read. */
  viewing: boolean;
  replaceMessages: (messages: ChatMessage[]) => void;
  startNewSession: () => void;
  emit?: (type: string, payload?: unknown) => void;
}

/**
 * Conversation list state. Built-in mode keeps each thread's messages and promotes
 * the live thread to a listed conversation once the visitor has written in it.
 * With `config.items` the app owns the list and this only tracks the open id.
 */
export function useConversations({
  config,
  messages,
  viewing,
  replaceMessages,
  startNewSession,
  emit,
}: UseConversationsArgs) {
  const enabled = !!config && config.enabled !== false;
  const controlled = !!config?.items;
  const storageKey = storageKeyOf(config);

  const [stored, setStored] = useState<StoredConversation[]>(() => readStored(storageKey));
  const [activeId, setActiveId] = useState<string | null>(null);
  const seenRef = useRef(messages.length);
  const activeIdRef = useRef(activeId);
  activeIdRef.current = activeId;
  const configRef = useRef(config);
  configRef.current = config;
  const messagesRef = useRef(messages);
  messagesRef.current = messages;

  useEffect(() => {
    if (!enabled || controlled) return;
    if (seenRef.current > messages.length) seenRef.current = 0;
    const incoming = viewing ? 0 : countIncoming(messages, seenRef.current);
    seenRef.current = messages.length;

    if (activeId === null) {
      if (!hasUserMessage(messages)) return;
      const id = uid();
      setActiveId(id);
      setStored((prev) => [
        {
          id,
          title: conversationTitle(messages),
          preview: conversationPreview(messages),
          updatedAt: lastActivity(messages, Date.now()),
          unreadCount: incoming,
          messages,
        },
        ...prev,
      ]);
      return;
    }

    setStored((prev) =>
      prev.map((c) =>
        c.id !== activeId
          ? c
          : {
              ...c,
              messages,
              title: c.title ?? conversationTitle(messages),
              preview: conversationPreview(messages),
              updatedAt: lastActivity(messages, c.updatedAt),
              unreadCount: viewing ? 0 : (c.unreadCount ?? 0) + incoming,
            },
      ),
    );
  }, [enabled, controlled, messages, viewing, activeId]);

  useEffect(() => {
    if (!storageKey) return;
    try {
      localStorage.setItem(storageKey, JSON.stringify(stored));
    } catch { /* quota or privacy mode */ }
  }, [storageKey, stored]);

  const conversations = useMemo<ConversationSummary[]>(() => {
    if (config?.items) return config.items;
    const fallbackTitle = config?.defaultTitle ?? DEFAULT_TITLE;
    // Preview is derived on read so lists saved by an older version display cleanly.
    return sortConversations(stored).map(({ messages, ...summary }) => ({
      ...summary,
      title: summary.title ?? fallbackTitle,
      preview: conversationPreview(messages ?? []),
    }));
  }, [config?.items, config?.defaultTitle, stored]);

  const open = useCallback(async (id: string) => {
    const cfg = configRef.current;
    cfg?.onSelect?.(id);
    emit?.(ConversationEvent.Open, { id });
    if (id === activeIdRef.current) return;
    setActiveId(id);

    if (!cfg?.items) {
      const target = stored.find((c) => c.id === id);
      seenRef.current = target?.messages.length ?? 0;
      replaceMessages(target?.messages ?? []);
      setStored((prev) => prev.map((c) => (c.id === id ? { ...c, unreadCount: 0 } : c)));
      return;
    }

    seenRef.current = 0;
    replaceMessages([]);
    if (!cfg.loadMessages) return;
    const loaded = await cfg.loadMessages(id);
    if (activeIdRef.current === id) replaceMessages(loaded);
  }, [emit, replaceMessages, stored]);

  const create = useCallback(async () => {
    const cfg = configRef.current;
    const freshDraft = activeIdRef.current === null && !hasUserMessage(messagesRef.current);
    const result = cfg?.onCreate?.();
    // Awaiting only a real promise keeps the id switch and the reset in one render.
    const created = result instanceof Promise ? await result : result;
    const id = cfg?.items && typeof created === 'string' ? created : null;
    emit?.(ConversationEvent.Create, { id });
    if (freshDraft && !id) return;
    setActiveId(id);
    seenRef.current = 0;
    startNewSession();
  }, [emit, startNewSession]);

  const remove = useCallback((id: string) => {
    configRef.current?.onDelete?.(id);
    emit?.(ConversationEvent.Delete, { id });
    if (!configRef.current?.items) setStored((prev) => prev.filter((c) => c.id !== id));
    if (id !== activeIdRef.current) return;
    setActiveId(null);
    seenRef.current = 0;
    startNewSession();
  }, [emit, startNewSession]);

  return { enabled, controlled, conversations, activeId, open, create, remove };
}
