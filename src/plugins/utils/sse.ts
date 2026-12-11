/** One Server-Sent Event, as framed by the `text/event-stream` format */
export interface SseEvent {
  /** `event:` field — `'message'` when the server sent none */
  event: string;
  /** `data:` lines joined with `\n` */
  data: string;
  id?: string;
}

export const SSE_DEFAULT_EVENT = 'message';

const LINE_BREAK = /\r\n|\r|\n/;

/** Read a `text/event-stream` body as SSE events. Works with POST, unlike `EventSource`. */
export async function* readSseStream(stream: ReadableStream<Uint8Array>): AsyncGenerator<SseEvent> {
  const reader = stream.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let event = '';
  let data: string[] = [];
  let id: string | undefined;

  const take = (): SseEvent | null => {
    const out = data.length > 0 ? { event: event || SSE_DEFAULT_EVENT, data: data.join('\n'), id } : null;
    event = '';
    data = [];
    return out;
  };

  try {
    for (;;) {
      const { value, done } = await reader.read();
      // A final newline terminates a last line the server left open
      buffer += done ? `${decoder.decode()}\n` : decoder.decode(value, { stream: true });

      for (;;) {
        const match = LINE_BREAK.exec(buffer);
        if (!match) break;
        // A trailing '\r' may be the first half of a '\r\n' split across chunks
        if (!done && match[0] === '\r' && match.index === buffer.length - 1) break;
        const line = buffer.slice(0, match.index);
        buffer = buffer.slice(match.index + match[0].length);

        if (line === '') {
          const ready = take();
          if (ready) yield ready;
          continue;
        }
        if (line.startsWith(':')) continue;

        const colon = line.indexOf(':');
        const field = colon === -1 ? line : line.slice(0, colon);
        let fieldValue = colon === -1 ? '' : line.slice(colon + 1);
        if (fieldValue.startsWith(' ')) fieldValue = fieldValue.slice(1);

        switch (field) {
          case 'event': event = fieldValue; break;
          case 'data': data.push(fieldValue); break;
          case 'id': id = fieldValue; break;
        }
      }

      if (done) {
        const last = take();
        if (last) yield last;
        return;
      }
    }
  } finally {
    reader.cancel().catch(() => {});
  }
}
