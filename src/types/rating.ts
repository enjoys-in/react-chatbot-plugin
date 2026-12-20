import type { ComponentType, ReactNode } from 'react';

export const RatingStatus = {
  Pending: 'pending',
  Submitted: 'submitted',
  Skipped: 'skipped',
} as const;

export type RatingStatus = (typeof RatingStatus)[keyof typeof RatingStatus];

/** Plugin events around a rating. `Show` asks `ratingPlugin` (with the `'custom'` trigger) to post the card. */
export const RatingEvent = {
  Show: 'rating:show',
  Submit: 'rating:submit',
  Skip: 'rating:skip',
} as const;

/** Attach to a message to render a rating card under it. `ratingPlugin` does this for you. */
export interface MessageRating {
  /** Highest score (default 5). */
  scale?: number;
  /** Show the optional comment box (default `true`). */
  allowComment?: boolean;
  status?: RatingStatus;
  value?: number;
  comment?: string;
}

export interface RatingCardProps {
  /** Highest score (default 5). */
  scale?: number;
  /** Heading above the stars. The rating message's own text usually covers this. */
  title?: ReactNode;
  /** Hover/aria label per score, lowest first, e.g. `['Terrible', …, 'Excellent']`. */
  labels?: string[];
  /** Show the optional comment box (default `true`). */
  allowComment?: boolean;
  commentPlaceholder?: string;
  submitLabel?: string;
  skipLabel?: string;
  /** Show the Skip button (default `true`). */
  showSkip?: boolean;
  /** Text shown once rated. Receives the score and scale. */
  thankYouText?: ReactNode | ((rating: number, scale: number) => ReactNode);
  /** Fill colour for selected stars and the submit button. Defaults to the theme primary. */
  primaryColor?: string;
  status?: RatingStatus;
  value?: number;
  comment?: string;
  onSubmit?: (rating: number, comment?: string) => void;
  onSkip?: () => void;
}

/**
 * `customizeChat.ratingCard` — pass any `RatingCardProps` to tweak the built-in
 * card, or `component` to replace it. The component receives the same props.
 */
export interface RatingCardSlotProps extends RatingCardProps {
  component?: ComponentType<RatingCardProps>;
}
