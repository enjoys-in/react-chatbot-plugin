import type { ChatPlugin } from '../types/plugin';
import { RatingEvent, RatingStatus } from '../types/rating';

export type RatingTrigger = 'flowEnd' | 'agentDisconnect' | 'custom';

export interface RatingPluginOptions {
  /** Rating scale (default: 5) */
  scale?: number;
  /** Prompt text shown above the card */
  prompt?: string;
  /** Trigger events that show the rating (default: ['flowEnd']) */
  triggers?: RatingTrigger[];
  /** Render the interactive rating card (default: true). `false` posts the prompt as plain text. */
  card?: boolean;
  /** Show the optional comment box on the card (default: true) */
  allowComment?: boolean;
  /** Bot reply after a rating. `null` sends none. */
  thankYouMessage?: string | null | ((rating: number, scale: number) => string);
  /** Called when user submits a rating */
  onRate?: (rating: number, comment?: string) => void;
  /** Called when user skips the rating */
  onSkip?: () => void;
  /** Endpoint to POST `{ rating, comment, timestamp }` */
  endpoint?: string;
  /** Custom headers for the POST */
  headers?: Record<string, string>;
}

interface RatingAnswer {
  rating: number;
  comment?: string;
}

/** `rating:submit` takes a bare number (legacy) or `{ rating, comment }`. */
function readAnswer(payload: unknown): RatingAnswer | null {
  if (typeof payload === 'number') return { rating: payload };
  if (payload && typeof payload === 'object' && typeof (payload as RatingAnswer).rating === 'number') {
    const { rating, comment } = payload as RatingAnswer;
    return { rating, comment: typeof comment === 'string' && comment.trim() ? comment.trim() : undefined };
  }
  return null;
}

/**
 * Rating Plugin — shows a 1–N satisfaction card with an optional comment at the
 * end of a conversation. Restyle or replace the card via `customizeChat.ratingCard`.
 */
export function ratingPlugin(options?: RatingPluginOptions): ChatPlugin {
  const cfg = {
    scale: options?.scale ?? 5,
    prompt: options?.prompt ?? 'How was your experience?',
    triggers: options?.triggers ?? ['flowEnd'],
    card: options?.card ?? true,
    allowComment: options?.allowComment ?? true,
  };

  const thankYou = (rating: number): string | null => {
    const msg = options?.thankYouMessage;
    if (msg === null) return null;
    if (typeof msg === 'function') return msg(rating, cfg.scale);
    return msg ?? `Thanks for your ${rating}/${cfg.scale} rating! 🙏`;
  };

  return {
    name: 'rating',

    onEvent(event, ctx) {
      const shouldTrigger =
        (cfg.triggers.includes('flowEnd') && event.type === 'flowEnd') ||
        (cfg.triggers.includes('agentDisconnect') && event.type === 'agent:left') ||
        (cfg.triggers.includes('custom') && event.type === RatingEvent.Show);

      if (shouldTrigger) {
        if (cfg.card) {
          ctx.addBotMessage(cfg.prompt, {
            rating: { scale: cfg.scale, allowComment: cfg.allowComment, status: RatingStatus.Pending },
          });
        } else {
          ctx.addBotMessage(`${cfg.prompt} (Rate 1-${cfg.scale})`);
        }
      }

      if (event.type === RatingEvent.Skip) {
        options?.onSkip?.();
      }

      if (event.type === RatingEvent.Submit) {
        const answer = readAnswer(event.payload);
        if (!answer) return;
        options?.onRate?.(answer.rating, answer.comment);
        if (options?.endpoint) {
          fetch(options.endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...options.headers },
            body: JSON.stringify({ rating: answer.rating, comment: answer.comment, timestamp: Date.now() }),
          }).catch(() => { /* silent */ });
        }
        const reply = thankYou(answer.rating);
        if (reply) ctx.addBotMessage(reply);
      }
    },
  };
}
