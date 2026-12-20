import React, { useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import type { ConversationItemProps, ConversationListProps } from '../types/conversation';
import { filterConversations, formatConversationDate } from '../utils/conversations';
import { motion, typography } from '../styles/theme';
import { TrashIcon } from './icons';

const MAX_BADGE = 99;
const DEFAULT_NEW_LABEL = 'New conversation';
const DEFAULT_EMPTY = 'No conversations yet';
const NO_MATCHES = 'No matching conversations';
const DEFAULT_PREVIEW_PLACEHOLDER = 'No messages yet';

const INK = 'var(--cb-ink, #14161A)';
const INK_MUTED = 'var(--cb-ink-muted, #6C6F74)';
const INK_FAINT = 'var(--cb-ink-faint, #A6A9AD)';
const HOVER = 'var(--cb-hover, rgba(9,14,21,0.06))';
const PRIMARY_INK = 'var(--cb-primary-ink, #FFFFFF)';

const PlusGlyph: React.FC = () => (
  <svg width={16} height={16} viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M12 5v14M5 12h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Avatar: React.FC<{ avatar: ConversationItemProps['conversation']['avatar']; title?: string }> = ({ avatar, title }) => {
  if (avatar != null && typeof avatar !== 'string') return <span style={avatarShell}>{avatar}</span>;
  return (
    <span style={avatarShell}>
      {avatar
        ? <img src={avatar} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        : (title?.trim().charAt(0).toUpperCase() || '#')}
    </span>
  );
};

/** One row: avatar, title, last message, date and unread count. */
export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  active,
  onSelect,
  onDelete,
  formatDate,
  previewPlaceholder,
  primaryColor,
}) => {
  const [hover, setHover] = useState(false);
  const unread = conversation.unreadCount ?? 0;
  const isUnread = unread > 0;
  const preview = conversation.preview?.trim();

  return (
    <div
      role="listitem"
      data-cb-conversation={conversation.id}
      data-unread={isUnread ? 'true' : 'false'}
      style={{ position: 'relative', minWidth: 0 }}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      onFocus={() => setHover(true)}
      onBlur={() => setHover(false)}
    >
      <button
        type="button"
        onClick={onSelect}
        aria-current={active ? 'true' : undefined}
        aria-label={`${conversation.title ?? ''}${isUnread ? `, ${unread} unread` : ''}`}
        style={{ ...rowStyle, background: hover || active ? HOVER : 'transparent' }}
      >
        <Avatar avatar={conversation.avatar} title={conversation.title} />
        <span style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 2, minWidth: 0, flex: 1 }}>
          <span style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
            <span style={{ ...typography.body, ...ellipsis, flex: 1, color: INK, fontWeight: isUnread ? 700 : 600 }}>
              {conversation.title}
            </span>
            <span style={{ ...typography.meta, flex: '0 0 auto', color: isUnread ? primaryColor : INK_MUTED, fontWeight: isUnread ? 600 : 400 }}>
              {formatDate(conversation.updatedAt)}
            </span>
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                ...typography.subtitle,
                ...ellipsis,
                flex: 1,
                color: preview ? (isUnread ? INK : INK_MUTED) : INK_FAINT,
                fontStyle: preview ? 'normal' : 'italic',
              }}
            >
              {preview || previewPlaceholder}
            </span>
            {isUnread && (
              <span style={{ ...badgeStyle, background: primaryColor }} aria-hidden="true">
                {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
              </span>
            )}
          </span>
        </span>
      </button>
      {onDelete && (
        <button
          type="button"
          onClick={onDelete}
          aria-label="Delete conversation"
          title="Delete conversation"
          style={{ ...deleteStyle, opacity: hover ? 1 : 0, pointerEvents: hover ? 'auto' : 'none' }}
        >
          <TrashIcon size={15} />
        </button>
      )}
    </div>
  );
};

/** Scrollable conversation list with a "New conversation" button. */
export const ConversationList: React.FC<ConversationListProps> = ({
  conversations,
  activeId,
  onSelect,
  onCreate,
  onDelete,
  searchQuery,
  newLabel = DEFAULT_NEW_LABEL,
  emptyText = DEFAULT_EMPTY,
  previewPlaceholder = DEFAULT_PREVIEW_PLACEHOLDER,
  formatDate = formatConversationDate,
  primaryColor,
  renderItem: Item = ConversationItem,
}) => {
  const shown = useMemo(() => filterConversations(conversations, searchQuery), [conversations, searchQuery]);

  return (
    <div style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }}>
      <div role="list" aria-label="Conversations" className="cb-scrollbar" style={listStyle}>
        {shown.length === 0 && (
          <div style={{ ...typography.subtitle, color: INK_MUTED, textAlign: 'center', padding: '32px 16px' }}>
            {searchQuery?.trim() ? NO_MATCHES : emptyText}
          </div>
        )}
        {shown.map((c) => (
          <Item
            key={c.id}
            conversation={c}
            active={c.id === activeId}
            onSelect={() => onSelect(c.id)}
            onDelete={onDelete ? () => onDelete(c.id) : undefined}
            formatDate={formatDate}
            previewPlaceholder={previewPlaceholder}
            primaryColor={primaryColor}
          />
        ))}
      </div>
      {onCreate && (
        <div style={{ padding: '8px 16px 12px', flexShrink: 0 }}>
          <button type="button" onClick={onCreate} style={{ ...newButtonStyle, background: primaryColor }}>
            <PlusGlyph />
            {newLabel}
          </button>
        </div>
      )}
    </div>
  );
};

const ellipsis: CSSProperties = { overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' };

// A grid column sizes to its content by default, so one long nowrap preview
// widened every row past the window; minmax(0, 1fr) lets the text ellipsize.
const listStyle: CSSProperties = {
  flex: 1,
  minHeight: 0,
  overflowY: 'auto',
  overflowX: 'hidden',
  padding: '8px',
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  alignContent: 'start',
  gap: 2,
};

const rowStyle: CSSProperties = {
  width: '100%',
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: '10px 12px',
  border: 'none',
  borderRadius: 12,
  font: 'inherit',
  textAlign: 'left',
  color: 'inherit',
  cursor: 'pointer',
  transition: `background-color ${motion.surface}`,
};

const avatarShell: CSSProperties = {
  width: 40,
  height: 40,
  flex: '0 0 auto',
  borderRadius: '50%',
  overflow: 'hidden',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  background: HOVER,
  color: INK,
  fontWeight: 600,
};

const badgeStyle: CSSProperties = {
  ...typography.meta,
  flex: '0 0 auto',
  minWidth: 18,
  height: 18,
  padding: '0 6px',
  boxSizing: 'border-box',
  borderRadius: 9,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: PRIMARY_INK,
  fontWeight: 600,
};

const deleteStyle: CSSProperties = {
  position: 'absolute',
  right: 8,
  bottom: 8,
  width: 28,
  height: 28,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  border: 'none',
  borderRadius: 8,
  background: 'var(--cb-bg, #FFFFFF)',
  color: INK_MUTED,
  cursor: 'pointer',
  transition: `opacity ${motion.surface}`,
};

const newButtonStyle: CSSProperties = {
  ...typography.body,
  width: '100%',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 8,
  padding: '11px 16px',
  border: 'none',
  borderRadius: 12,
  color: PRIMARY_INK,
  fontWeight: 600,
  fontFamily: 'inherit',
  cursor: 'pointer',
};
