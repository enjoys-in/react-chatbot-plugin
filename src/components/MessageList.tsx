import React, { useRef, useEffect, useMemo, useDeferredValue, memo } from 'react';
import type { ComponentType } from 'react';
import type { ChatMessage } from '../types';
import type {
  StepComponentProps,
  FlowActionResult,
  ChatCustomizeChat,
  MessageBubbleSlotProps,
  QuickRepliesSlotProps,
} from '../types/config';
import type { FormFieldRenderMap } from '../types/form';
import type { ChatStyles } from '../styles/theme';
import { MessageBubble } from './MessageBubble';
import { QuickReplies } from './QuickReplies';
import { TypingIndicator } from './TypingIndicator';
import { DynamicForm } from './forms/DynamicForm';
import { CarouselCards } from './CarouselCards';

interface MessageListProps {
  messages: ChatMessage[];
  isTyping: boolean;
  styles: ChatStyles;
  primaryColor: string;
  onQuickReply: (value: string, label: string) => void;
  onFormSubmit: (formId: string, data: Record<string, unknown>, messageId?: string) => void;
  /** Map of custom step components */
  components?: Record<string, ComponentType<StepComponentProps>>;
  /** Called when a custom component completes */
  onComponentComplete?: (result?: FlowActionResult, messageId?: string) => void;
  /** Collected flow data — passed to custom components */
  collectedData?: Record<string, unknown>;
  /** Current step ID */
  currentStepId?: string | null;
  /** Custom form field renderers per field type */
  renderFormField?: FormFieldRenderMap;
  /** Slot overrides from customizeChat */
  customizeChat?: ChatCustomizeChat;
  /** Search filter query */
  searchQuery?: string;
}

const slotStyle: React.CSSProperties = { alignSelf: 'flex-start', width: '92%', animation: 'cb-slide-up 0.35s ease-out' };

interface MessageItemProps extends Omit<MessageListProps, 'messages' | 'isTyping' | 'customizeChat' | 'searchQuery'> {
  msg: ChatMessage;
  Bubble: NonNullable<MessageBubbleSlotProps['component']>;
  QR: NonNullable<QuickRepliesSlotProps['component']>;
}

const MessageItem = memo(function MessageItem({
  msg,
  Bubble,
  QR,
  styles,
  primaryColor,
  onQuickReply,
  onFormSubmit,
  components,
  onComponentComplete,
  collectedData,
  currentStepId,
  renderFormField,
}: MessageItemProps) {
  const Component = msg.component ? components?.[msg.component] : undefined;
  const ownStepId = msg.metadata?.stepId as string | undefined;

  return (
    <>
      <Bubble message={msg} styles={styles} />
      {msg.cards && msg.cards.length > 0 && (
        <CarouselCards
          cards={msg.cards}
          primaryColor={primaryColor}
          onCardAction={(val) => onQuickReply(val, val)}
        />
      )}
      {msg.quickReplies && msg.quickReplies.length > 0 && (
        <QR
          replies={msg.quickReplies}
          onSelect={onQuickReply}
          primaryColor={primaryColor}
        />
      )}
      {msg.form && (
        <div style={slotStyle}>
          <DynamicForm
            config={msg.form}
            onSubmit={(data) => onFormSubmit(msg.form!.id, data, msg.id)}
            primaryColor={primaryColor}
            renderFormField={renderFormField}
            submitted={!!msg.metadata?.submitted}
            draftKey={msg.id}
          />
        </div>
      )}
      {Component && (
        <div style={slotStyle}>
          <Component
            stepId={ownStepId ?? currentStepId ?? ''}
            data={collectedData ?? {}}
            onComplete={(result?: FlowActionResult) => onComponentComplete?.(result, msg.id)}
          />
        </div>
      )}
    </>
  );
});

export const MessageList = memo(function MessageList({
  messages,
  isTyping,
  styles,
  primaryColor,
  onQuickReply,
  onFormSubmit,
  components,
  onComponentComplete,
  collectedData,
  currentStepId,
  renderFormField,
  customizeChat,
  searchQuery,
}: MessageListProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const hasScrolledRef = useRef(false);

  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    el.scrollTo({ top: el.scrollHeight, behavior: hasScrolledRef.current ? 'smooth' : 'auto' });
    hasScrolledRef.current = true;
  }, [messages, isTyping]);

  const Bubble = customizeChat?.messageBubble?.component ?? MessageBubble;
  const QR = customizeChat?.quickReplies?.component ?? QuickReplies;
  const Typing = customizeChat?.typingIndicator?.component ?? TypingIndicator;

  const deferredQuery = useDeferredValue(searchQuery);
  const filteredMessages = useMemo(() => {
    if (!deferredQuery) return messages;
    const q = deferredQuery.toLowerCase();
    return messages.filter((m) => m.text?.toLowerCase().includes(q));
  }, [messages, deferredQuery]);

  return (
    <div ref={listRef} style={styles.messageList} className="cb-scrollbar">
      {filteredMessages.map((msg) => (
        <MessageItem
          key={msg.id}
          msg={msg}
          Bubble={Bubble}
          QR={QR}
          styles={styles}
          primaryColor={primaryColor}
          onQuickReply={onQuickReply}
          onFormSubmit={onFormSubmit}
          components={components}
          onComponentComplete={onComponentComplete}
          collectedData={msg.component ? collectedData : undefined}
          currentStepId={msg.component ? currentStepId : undefined}
          renderFormField={renderFormField}
        />
      ))}
      {isTyping && <Typing color={primaryColor} />}
    </div>
  );
});
