import { aiChatPlugin, AiChatSseEvent, type AiChatRequest } from '@enjoys/react-chatbot-plugin';
import type { DemoConfig } from './types';

const SIGNUP_FORM = {
  id: 'ai-signup',
  title: 'Start your free trial',
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true, placeholder: 'Ada Lovelace' },
    { name: 'email', type: 'email', label: 'Work email', required: true, placeholder: 'ada@company.com' },
    { name: 'team', type: 'select', label: 'Team size', options: [
      { label: '1–10', value: 'small' },
      { label: '11–50', value: 'medium' },
      { label: '50+', value: 'large' },
    ] },
  ],
  submitLabel: 'Create account',
};

const QUICK_REPLIES = [
  { label: '💰 Pricing', value: 'pricing' },
  { label: '🚀 Start a trial', value: 'trial' },
  { label: '🧠 How does streaming work?', value: 'streaming' },
];

function reply(request: AiChatRequest): { text: string; form?: object; quickReplies?: object[] } {
  const last = request.messages[request.messages.length - 1];
  if (last.form) {
    const name = String(last.form.data.name ?? 'there');
    return { text: `Thanks **${name}**! 🎉 Your trial is ready — check your inbox for the login link. Anything else?`, quickReplies: QUICK_REPLIES };
  }
  const text = last.content.toLowerCase();
  if (/trial|sign ?up|start/.test(text)) {
    return { text: 'Happy to set that up. Fill in a few details and I\'ll create your account:', form: SIGNUP_FORM };
  }
  if (/pric|cost|plan/.test(text)) {
    return { text: 'We have three plans:\n\n- **Starter** — $9/mo\n- **Pro** — $29/mo\n- **Enterprise** — talk to us\n\nEvery plan starts with a 14-day free trial.', quickReplies: QUICK_REPLIES };
  }
  if (/stream|sse|how/.test(text)) {
    return { text: 'Your backend answers the POST with `text/event-stream`. Each `delta` event appends text to this bubble, and `form` or `quick_replies` events attach UI. This reply is coming in word by word from a mock backend in the demo.' };
  }
  return { text: `I'm a mock AI streaming over SSE. You said: "${last.content}". Try asking about **pricing** or say **start a trial**.`, quickReplies: QUICK_REPLIES };
}

function sse(event: string, data: unknown): string {
  return `event: ${event}\ndata: ${JSON.stringify(data)}\n\n`;
}

/** Stands in for a real backend: streams the reply word by word as SSE */
async function mockSseFetch(_url: string, init: RequestInit): Promise<Response> {
  const request = JSON.parse(String(init.body)) as AiChatRequest;
  const answer = reply(request);
  const encoder = new TextEncoder();
  const signal = init.signal;

  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      await new Promise((r) => setTimeout(r, 500));
      for (const word of answer.text.split(/(?<=\s)/)) {
        if (signal?.aborted) return;
        controller.enqueue(encoder.encode(sse(AiChatSseEvent.Delta, { text: word })));
        await new Promise((r) => setTimeout(r, 35));
      }
      if (answer.form) controller.enqueue(encoder.encode(sse(AiChatSseEvent.Form, answer.form)));
      if (answer.quickReplies) controller.enqueue(encoder.encode(sse(AiChatSseEvent.QuickReplies, answer.quickReplies)));
      controller.enqueue(encoder.encode(sse(AiChatSseEvent.Done, {})));
      controller.close();
    },
  });
  return new Response(body, { headers: { 'Content-Type': 'text/event-stream' } });
}

const demo: DemoConfig = {
  id: 'ai-chat',
  title: 'AI Chat (SSE Streaming)',
  description: 'aiChatPlugin streams AI replies token by token over Server-Sent Events. The AI can also send forms and quick replies.',
  icon: '✨',
  category: 'plugins',
  markdown: true,
  plugins: [
    aiChatPlugin({
      endpoint: '/api/chat',
      systemPrompt: 'You are a friendly product assistant.',
      greeting: { text: "Hi! I'm an AI assistant streaming over **SSE**. Ask me anything:", quickReplies: QUICK_REPLIES },
      fetch: mockSseFetch,
    }),
  ],
};

export default demo;
