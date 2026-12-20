import React, { useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { RatingStatus, type RatingCardProps } from '../types/rating';
import { motion, typography } from '../styles/theme';

const DEFAULT_SCALE = 5;
const PRIMARY = 'var(--cb-primary, #000000)';
const PRIMARY_INK = 'var(--cb-primary-ink, #FFFFFF)';
const INK = 'var(--cb-ink, #14161A)';
const INK_MUTED = 'var(--cb-ink-muted, #6C6F74)';
const INK_FAINT = 'var(--cb-ink-faint, #A6A9AD)';
const BORDER = 'var(--cb-border, rgba(9,14,21,0.08))';
const HOVER = 'var(--cb-hover, rgba(9,14,21,0.06))';

const STAR_PATH = 'M12 3.2l2.7 5.5 6 .9-4.35 4.25 1.03 6L12 17l-5.38 2.85 1.03-6L3.3 9.6l6-.9L12 3.2Z';

const Star: React.FC<{ filled: boolean; color: string }> = ({ filled, color }) => (
  <svg width={28} height={28} viewBox="0 0 24 24" aria-hidden="true">
    <path
      d={STAR_PATH}
      fill={filled ? color : 'none'}
      stroke={filled ? color : INK_FAINT}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </svg>
);

const defaultThankYou = (rating: number, scale: number) => `You rated ${rating}/${scale}. Thank you!`;

export const RatingCard: React.FC<RatingCardProps> = ({
  scale = DEFAULT_SCALE,
  title,
  labels,
  allowComment = true,
  commentPlaceholder = 'Tell us more (optional)',
  submitLabel = 'Submit',
  skipLabel = 'Skip',
  showSkip = true,
  thankYouText = defaultThankYou,
  primaryColor = PRIMARY,
  status = RatingStatus.Pending,
  value,
  comment: submittedComment,
  onSubmit,
  onSkip,
}) => {
  const [selected, setSelected] = useState(value ?? 0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState(submittedComment ?? '');
  const scores = Array.from({ length: scale }, (_, i) => i + 1);
  const labelFor = (score: number) => labels?.[score - 1] ?? `${score} out of ${scale}`;

  if (status === RatingStatus.Submitted && value != null) {
    return (
      <div style={cardStyle} data-cb-rating="submitted">
        <div style={{ display: 'flex', gap: 2 }} aria-label={labelFor(value)}>
          {scores.map((s) => <Star key={s} filled={s <= value} color={primaryColor} />)}
        </div>
        <div style={{ ...typography.body, color: INK }}>
          {typeof thankYouText === 'function' ? thankYouText(value, scale) : thankYouText}
        </div>
        {submittedComment && <div style={{ ...typography.subtitle, color: INK_MUTED }}>“{submittedComment}”</div>}
      </div>
    );
  }

  if (status === RatingStatus.Skipped) {
    return (
      <div style={cardStyle} data-cb-rating="skipped">
        <div style={{ ...typography.subtitle, color: INK_MUTED }}>Rating skipped</div>
      </div>
    );
  }

  const shown = hovered || selected;
  const submit = () => {
    if (!selected) return;
    const text = comment.trim();
    onSubmit?.(selected, text || undefined);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
      e.preventDefault();
      setSelected((s) => Math.min(scale, s + 1));
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
      e.preventDefault();
      setSelected((s) => Math.max(1, s - 1));
    }
  };

  return (
    <div style={cardStyle} data-cb-rating="pending">
      {title && <div style={{ ...typography.body, fontWeight: 600, color: INK }}>{title}</div>}
      <div
        role="radiogroup"
        aria-label="Rating"
        onKeyDown={onKeyDown}
        onMouseLeave={() => setHovered(0)}
        style={{ display: 'flex', gap: 2 }}
      >
        {scores.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={selected === s}
            aria-label={labelFor(s)}
            title={labelFor(s)}
            tabIndex={selected === s || (!selected && s === 1) ? 0 : -1}
            onClick={() => setSelected(s)}
            onMouseEnter={() => setHovered(s)}
            style={{
              ...starButton,
              transform: s <= shown ? 'scale(1.06)' : 'scale(1)',
            }}
          >
            <Star filled={s <= shown} color={primaryColor} />
          </button>
        ))}
      </div>
      {shown > 0 && labels?.[shown - 1] && (
        <div style={{ ...typography.meta, color: INK_MUTED }}>{labels[shown - 1]}</div>
      )}
      {allowComment && (
        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder={commentPlaceholder}
          aria-label="Comment"
          rows={2}
          style={textareaStyle}
        />
      )}
      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
        {showSkip && (
          <button type="button" onClick={onSkip} style={{ ...buttonStyle, background: 'transparent', color: INK_MUTED }}>
            {skipLabel}
          </button>
        )}
        <button
          type="button"
          onClick={submit}
          disabled={!selected}
          style={{
            ...buttonStyle,
            background: selected ? primaryColor : HOVER,
            color: selected ? PRIMARY_INK : INK_FAINT,
            cursor: selected ? 'pointer' : 'default',
          }}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
};

const cardStyle: CSSProperties = {
  display: 'grid',
  gap: 10,
  padding: 14,
  borderRadius: 16,
  border: `1px solid ${BORDER}`,
  background: 'var(--cb-bg, #FFFFFF)',
  color: INK,
};

const starButton: CSSProperties = {
  display: 'flex',
  padding: 2,
  border: 'none',
  background: 'transparent',
  cursor: 'pointer',
  borderRadius: 8,
  transition: `transform ${motion.control}`,
};

const textareaStyle: CSSProperties = {
  ...typography.input,
  width: '100%',
  boxSizing: 'border-box',
  resize: 'vertical',
  padding: '8px 10px',
  borderRadius: 12,
  border: `1px solid ${BORDER}`,
  background: 'var(--cb-input-bg, #FFFFFF)',
  color: INK,
  fontFamily: 'inherit',
  outline: 'none',
};

const buttonStyle: CSSProperties = {
  ...typography.body,
  fontWeight: 600,
  fontFamily: 'inherit',
  padding: '8px 14px',
  border: 'none',
  borderRadius: 10,
  cursor: 'pointer',
  transition: `background-color ${motion.control}, color ${motion.control}`,
};
