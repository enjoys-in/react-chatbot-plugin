import type { ChatPlugin, PluginContext } from '../types/plugin';
import type { ChatMessage, CarouselCard, FlowQuickReply } from '../types/message';
import type { FormConfig } from '../types/form';
import { filesFromValue } from '../utils/helpers';
import { readSseStream, SSE_DEFAULT_EVENT, type SseEvent } from './utils/sse';

/** SSE `event:` names the default parser understands */
export const AiChatSseEvent = {
  Delta: 'delta',
  Form: 'form',
  QuickReplies: 'quick_replies',
  Cards: 'cards',
  Error: 'error',
  Done: 'done',
} as const;

export type AiChatSseEvent = (typeof AiChatSseEvent)[keyof typeof AiChatSseEvent];

/** Events the plugin emits on the plugin bus; emit `AiChatEvent.Stop` to cancel the reply in progress */
export const AiChatEvent = {
  Start: 'ai:start',
  End: 'ai:end',
  Error: 'ai:error',
  Stop: 'ai:stop',
} as const;

export type AiChatEvent = (typeof AiChatEvent)[keyof typeof AiChatEvent];

export const AiChatRole = {
  System: 'system',
  User: 'user',
  Assistant: 'assistant',
} as const;

export type AiChatRole = (typeof AiChatRole)[keyof typeof AiChatRole];

/** One piece of a streamed reply, produced by `parseEvent` */
export type AiChatChunk =
  | { type: typeof AiChatSseEvent.Delta; text: string }
  | { type: typeof AiChatSseEvent.Form; form: FormConfig }
  | { type: typeof AiChatSseEvent.QuickReplies; quickReplies: FlowQuickReply[] }
  | { type: typeof AiChatSseEvent.Cards; cards: CarouselCard[] }
  | { type: typeof AiChatSseEvent.Error; message: string }
  | { type: typeof AiChatSseEvent.Done };

export interface AiChatHistoryMessage {
  role: AiChatRole;
  content: string;
  /** Present when the user turn is the answer to a form the AI sent */
  form?: { id: string; data: Record<string, unknown> };
}

/** What the plugin POSTs to `endpoint` (unless `body` reshapes it) */
export interface AiChatRequest {
  messages: AiChatHistoryMessage[];
  /** Data collected in the chat so far */
  data: Record<string, unknown>;
  sessionId?: string;
}

export interface AiChatPluginOptions {
  /** Your backend URL. It receives a POST with `AiChatRequest` JSON and must answer with `text/event-stream`. */
  endpoint: string;
  headers?: Record<string, string> | (() => Record<string, string> | Promise<Record<string, string>>);
  /** Reshape the request body, e.g. to call a provider API directly */
  body?: (request: AiChatRequest) => unknown;
  /** Turn one SSE event into chunks. Defaults to `parseAiChatEvent`, which also reads OpenAI and Anthropic streams. */
  parseEvent?: (event: SseEvent) => AiChatChunk | AiChatChunk[] | null | undefined;
  systemPrompt?: string;
  /** Opening bot message shown in an empty chat and after a restart. Not sent to the AI. */
  greeting?: string | { text: string; quickReplies?: FlowQuickReply[] };
  sessionId?: string;
  /** Most history messages sent per request, system prompt excluded. Default: 20 */
  maxHistory?: number;
  /** Decide which user messages the AI answers. Default: any text while no flow step or live agent is active. */
  shouldRespond?: (message: ChatMessage, ctx: PluginContext) => boolean;
  /** Abort when the stream is silent this long, in ms. Default: 30000 */
  idleTimeout?: number;
  credentials?: RequestCredentials;
  /** Shown when the request fails. Default: "Sorry, something went wrong. Please try again." */
  errorMessage?: string;
  /** Custom fetch, e.g. for tests or a mock backend */
  fetch?: (url: string, init: RequestInit) => Promise<Response>;
  onComplete?: (reply: ChatMessage, ctx: PluginContext) => void;
  onError?: (error: unknown, ctx: PluginContext) => void;
}

const DEFAULT_MAX_HISTORY = 20;
const DEFAULT_IDLE_TIMEOUT = 30_000;
const DEFAULT_ERROR_MESSAGE = 'Sorry, something went wrong. Please try again.';
const OPENAI_DONE = '[DONE]';
const ANTHROPIC_TEXT_DELTA = 'content_block_delta';
const ANTHROPIC_STOP = 'message_stop';

function tryJson(raw: string): unknown {
  try { return JSON.parse(raw); } catch { return undefined; }
}

function asRecord(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

function deltaText(json: unknown): string | undefined {
  if (typeof json === 'string') return json;
  const obj = asRecord(json);
  if (!obj) return undefined;
  for (const key of ['text', 'delta', 'content'] as const) {
    if (typeof obj[key] === 'string') return obj[key] as string;
  }
  const openAi = (obj.choices as Array<{ delta?: { content?: unknown } }> | undefined)?.[0]?.delta?.content;
  if (typeof openAi === 'string') return openAi;
  if (obj.type === ANTHROPIC_TEXT_DELTA) {
    const text = asRecord(obj.delta)?.text;
    if (typeof text === 'string') return text;
  }
  return undefined;
}

/**
 * Default `parseEvent`. Understands:
 * - `event: delta` (or no event) with `data: {"text": "..."}`, a JSON string, or plain text
 * - `event: form` / `quick_replies` / `cards` with JSON payloads
 * - `event: error` with `{"message": "..."}`, and `event: done` or `data: [DONE]`
 * - OpenAI chat-completion and Anthropic Messages stream events
 */
export function parseAiChatEvent(event: SseEvent): AiChatChunk | null {
  if (event.data === OPENAI_DONE) return { type: AiChatSseEvent.Done };
  const json = tryJson(event.data);
  const obj = asRecord(json);

  switch (event.event) {
    case AiChatSseEvent.Done:
    case ANTHROPIC_STOP:
      return { type: AiChatSseEvent.Done };
    case AiChatSseEvent.Error:
      return { type: AiChatSseEvent.Error, message: typeof obj?.message === 'string' ? obj.message : event.data };
    case AiChatSseEvent.Form: {
      const form = asRecord(obj?.form) ?? obj;
      return form && Array.isArray(form.fields) ? { type: AiChatSseEvent.Form, form: form as unknown as FormConfig } : null;
    }
    case AiChatSseEvent.QuickReplies: {
      const list = Array.isArray(json) ? json : obj?.quickReplies;
      return Array.isArray(list) ? { type: AiChatSseEvent.QuickReplies, quickReplies: list as FlowQuickReply[] } : null;
    }
    case AiChatSseEvent.Cards: {
      const list = Array.isArray(json) ? json : obj?.cards;
      return Array.isArray(list) ? { type: AiChatSseEvent.Cards, cards: list as CarouselCard[] } : null;
    }
    case AiChatSseEvent.Delta:
    case SSE_DEFAULT_EVENT:
    case ANTHROPIC_TEXT_DELTA: {
      if (obj?.type === ANTHROPIC_STOP) return { type: AiChatSseEvent.Done };
      const text = json === undefined ? event.data : deltaText(json);
      return text ? { type: AiChatSseEvent.Delta, text } : null;
    }
    default:
      return null;
  }
}

function serializableFormData(data: Record<string, unknown>): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data)) {
    const files = filesFromValue(value);
    out[key] = files.length > 0 ? files.map((f) => f.name) : value;
  }
  return out;
}

class AiStreamError extends Error {}

/**
 * AI Chat Plugin — streams AI replies over Server-Sent Events.
 * The AI can also send forms, quick replies and cards; form answers go back to it.
 */
export function aiChatPlugin(options: AiChatPluginOptions): ChatPlugin {
  const maxHistory = options.maxHistory ?? DEFAULT_MAX_HISTORY;
  const idleTimeout = options.idleTimeout ?? DEFAULT_IDLE_TIMEOUT;
  const parse = options.parseEvent ?? parseAiChatEvent;
  const history: AiChatHistoryMessage[] = [];
  const issuedForms = new Set<string>();
  let active: { controller: AbortController; stopped: boolean } | null = null;
  let greeted = false;

  const greet = (ctx: PluginContext) => {
    if (!options.greeting || greeted || ctx.getMessages().length > 0) return;
    greeted = true;
    const greeting = typeof options.greeting === 'string' ? { text: options.greeting } : options.greeting;
    ctx.addMessage({ sender: 'bot', ...greeting });
  };

  const stop = () => {
    if (!active) return;
    active.stopped = true;
    active.controller.abort();
  };

  const defaultShouldRespond = (_message: ChatMessage, ctx: PluginContext) =>
    !ctx.getCurrentStep() && !ctx.isLiveAgent();

  const buildRequest = (ctx: PluginContext): AiChatRequest => ({
    messages: [
      ...(options.systemPrompt ? [{ role: AiChatRole.System, content: options.systemPrompt }] : []),
      ...history.slice(-maxHistory),
    ],
    data: ctx.getData(),
    ...(options.sessionId ? { sessionId: options.sessionId } : {}),
  });

  const respond = async (turn: AiChatHistoryMessage, ctx: PluginContext) => {
    stop();
    const run = { controller: new AbortController(), stopped: false };
    active = run;
    const turnIndex = history.push(turn) - 1;

    let replyId: string | undefined;
    const reply: Partial<ChatMessage> = { text: '' };
    let frame: ReturnType<typeof setTimeout> | undefined;
    let idle: ReturnType<typeof setTimeout> | undefined;
    let timedOut = false;
    let failed = false;

    const render = (streaming: boolean) => {
      frame = undefined;
      const updates: Partial<ChatMessage> = { ...reply, metadata: { streaming } };
      if (replyId) {
        ctx.updateMessage(replyId, updates);
      } else {
        if (active === run) ctx.setTyping(false);
        replyId = ctx.addMessage({ sender: 'bot', ...updates });
      }
    };
    const scheduleRender = () => {
      frame ??= setTimeout(() => render(true), 16);
    };
    const resetIdle = () => {
      clearTimeout(idle);
      idle = setTimeout(() => {
        timedOut = true;
        run.controller.abort();
      }, idleTimeout);
    };

    ctx.setTyping(true);
    ctx.emit(AiChatEvent.Start, turn);
    resetIdle();

    try {
      const headers = typeof options.headers === 'function' ? await options.headers() : options.headers;
      const request = buildRequest(ctx);
      const res = await (options.fetch ?? fetch)(options.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'text/event-stream', ...headers },
        body: JSON.stringify(options.body ? options.body(request) : request),
        credentials: options.credentials,
        signal: run.controller.signal,
      });
      if (!res.ok || !res.body) throw new AiStreamError(`AI endpoint responded ${res.status}`);

      stream: for await (const event of readSseStream(res.body)) {
        resetIdle();
        const parsed = parse(event);
        for (const chunk of Array.isArray(parsed) ? parsed : parsed ? [parsed] : []) {
          switch (chunk.type) {
            case AiChatSseEvent.Delta:
              reply.text += chunk.text;
              scheduleRender();
              break;
            case AiChatSseEvent.Form:
              reply.form = chunk.form;
              issuedForms.add(chunk.form.id);
              scheduleRender();
              break;
            case AiChatSseEvent.QuickReplies:
              reply.quickReplies = chunk.quickReplies;
              scheduleRender();
              break;
            case AiChatSseEvent.Cards:
              reply.cards = chunk.cards;
              scheduleRender();
              break;
            case AiChatSseEvent.Error:
              throw new AiStreamError(chunk.message);
            case AiChatSseEvent.Done:
              break stream;
          }
        }
      }
    } catch (err) {
      if (!run.stopped) {
        failed = true;
        const error = timedOut ? new AiStreamError(`No data from the AI endpoint for ${idleTimeout}ms`) : err;
        console.error('[ai-chat] Stream failed:', error);
        options.onError?.(error, ctx);
        ctx.emit(AiChatEvent.Error, error);
        const errorText = options.errorMessage ?? DEFAULT_ERROR_MESSAGE;
        if (replyId || reply.text) {
          clearTimeout(frame);
          render(false);
          ctx.addMessage({ sender: 'system', text: errorText });
        } else {
          reply.text = errorText;
        }
      }
    } finally {
      clearTimeout(idle);
      clearTimeout(frame);
      const isCurrent = active === run;
      const hasReply = !!(reply.text || reply.form || reply.quickReplies || reply.cards);
      if (replyId || hasReply) render(false);
      if (isCurrent) {
        ctx.setTyping(false);
        active = null;
      }
      // Slot the answer right after its own question, even if a newer turn has started
      if (reply.text && !failed && history[turnIndex] === turn) {
        history.splice(turnIndex + 1, 0, { role: AiChatRole.Assistant, content: reply.text });
      }
      ctx.emit(AiChatEvent.End, turn);
      if (replyId && !failed) {
        options.onComplete?.({ id: replyId, sender: 'bot', timestamp: Date.now(), ...reply }, ctx);
      }
    }
  };

  return {
    name: 'ai-chat',

    onInit(ctx) {
      ctx.on(AiChatEvent.Stop, stop);
      ctx.on('restart', () => {
        stop();
        history.length = 0;
        issuedForms.clear();
        greeted = false;
        // Wait for the reset to land, so the thread reads as empty
        setTimeout(() => greet(ctx), 0);
      });
      greet(ctx);
    },

    onMessage(message, ctx) {
      if (message.sender !== 'user' || !message.text) return;

      const formId = message.metadata?.formId as string | undefined;
      if (message.formData) {
        if (!formId || !issuedForms.delete(formId)) return;
      } else if (!(options.shouldRespond ?? defaultShouldRespond)(message, ctx)) {
        return;
      }

      const turn: AiChatHistoryMessage = {
        role: AiChatRole.User,
        content: message.text,
        ...(message.formData && formId ? { form: { id: formId, data: serializableFormData(message.formData) } } : {}),
      };
      // Defer so the user's message lands in the thread before the reply starts
      setTimeout(() => void respond(turn, ctx), 0);
    },

    onDestroy() {
      stop();
    },
  };
}
