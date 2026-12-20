import { afterEach, beforeEach, describe, expect, it, mock } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ratingPlugin } from '../src/plugins/ratingPlugin';
import { RatingCard } from '../src/components/RatingCard';
import { MessageList } from '../src/components/MessageList';
import { ChatConfigContext } from '../src/context/ChatContext';
import { buildStyles, resolveTheme } from '../src/styles/theme';
import { RatingEvent, RatingStatus, type RatingCardProps } from '../src/types/rating';
import type { PluginContext } from '../src/types/plugin';
import type { ChatMessage } from '../src/types/message';
import type { ChatCustomizeChat } from '../src/types/config';

function fakeContext() {
  const addBotMessage = mock((_text: string, _extras?: Partial<ChatMessage>) => {});
  return { ctx: { addBotMessage } as unknown as PluginContext, addBotMessage };
}

const event = (type: string, payload?: unknown) => ({ type, payload, timestamp: Date.now() });

describe('ratingPlugin', () => {
  const realFetch = globalThis.fetch;
  let fetchMock: ReturnType<typeof mock>;

  beforeEach(() => {
    fetchMock = mock(() => Promise.resolve(new Response(null)));
    globalThis.fetch = fetchMock as unknown as typeof fetch;
  });
  afterEach(() => {
    globalThis.fetch = realFetch;
  });

  it('posts a rating card message on flowEnd', () => {
    const { ctx, addBotMessage } = fakeContext();
    ratingPlugin({ scale: 5, prompt: 'Rate us' }).onEvent!(event('flowEnd'), ctx);
    expect(addBotMessage).toHaveBeenCalledTimes(1);
    const [text, extras] = addBotMessage.mock.calls[0];
    expect(text).toBe('Rate us');
    expect(extras?.rating).toEqual({ scale: 5, allowComment: true, status: RatingStatus.Pending });
  });

  it('falls back to a plain prompt when card is false', () => {
    const { ctx, addBotMessage } = fakeContext();
    ratingPlugin({ card: false }).onEvent!(event('flowEnd'), ctx);
    expect(addBotMessage.mock.calls[0][0]).toBe('How was your experience? (Rate 1-5)');
    expect(addBotMessage.mock.calls[0][1]).toBeUndefined();
  });

  it('only shows on rating:show with the custom trigger', () => {
    const { ctx, addBotMessage } = fakeContext();
    const plugin = ratingPlugin({ triggers: ['custom'] });
    plugin.onEvent!(event('flowEnd'), ctx);
    expect(addBotMessage).not.toHaveBeenCalled();
    plugin.onEvent!(event(RatingEvent.Show), ctx);
    expect(addBotMessage).toHaveBeenCalledTimes(1);
  });

  it('passes rating and comment to onRate and the endpoint', () => {
    const { ctx, addBotMessage } = fakeContext();
    const onRate = mock((_rating: number, _comment?: string) => {});
    ratingPlugin({ onRate, endpoint: '/rate', headers: { 'X-Key': 'k' } })
      .onEvent!(event(RatingEvent.Submit, { rating: 4, comment: '  Great help  ' }), ctx);

    expect(onRate).toHaveBeenCalledWith(4, 'Great help');
    const [url, init] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe('/rate');
    expect((init.headers as Record<string, string>)['X-Key']).toBe('k');
    const body = JSON.parse(init.body as string);
    expect(body.rating).toBe(4);
    expect(body.comment).toBe('Great help');
    expect(typeof body.timestamp).toBe('number');
    expect(addBotMessage.mock.calls[0][0]).toBe('Thanks for your 4/5 rating! 🙏');
  });

  it('still accepts a bare numeric payload', () => {
    const { ctx } = fakeContext();
    const onRate = mock((_rating: number, _comment?: string) => {});
    ratingPlugin({ onRate }).onEvent!(event(RatingEvent.Submit, 3), ctx);
    expect(onRate).toHaveBeenCalledWith(3, undefined);
  });

  it('supports a custom or disabled thank-you message', () => {
    const custom = fakeContext();
    ratingPlugin({ thankYouMessage: (r, s) => `Got ${r} of ${s}` }).onEvent!(event(RatingEvent.Submit, 2), custom.ctx);
    expect(custom.addBotMessage.mock.calls[0][0]).toBe('Got 2 of 5');

    const silent = fakeContext();
    ratingPlugin({ thankYouMessage: null }).onEvent!(event(RatingEvent.Submit, 2), silent.ctx);
    expect(silent.addBotMessage).not.toHaveBeenCalled();
  });

  it('reports skips', () => {
    const { ctx } = fakeContext();
    const onSkip = mock(() => {});
    ratingPlugin({ onSkip }).onEvent!(event(RatingEvent.Skip), ctx);
    expect(onSkip).toHaveBeenCalledTimes(1);
  });
});

describe('RatingCard', () => {
  it('renders 1–N radio stars, a comment box and actions', () => {
    const out = renderToStaticMarkup(<RatingCard scale={5} labels={['Bad', 'Meh', 'OK', 'Good', 'Great']} />);
    expect(out.match(/role="radio"/g)?.length).toBe(5);
    expect(out).toContain('aria-label="Great"');
    expect(out).toContain('<textarea');
    expect(out).toContain('>Submit<');
    expect(out).toContain('>Skip<');
    // Nothing chosen yet, so submit is disabled.
    expect(out).toMatch(/<button[^>]*disabled=""[^>]*>Submit</);
  });

  it('hides the comment box and skip when turned off', () => {
    const out = renderToStaticMarkup(<RatingCard allowComment={false} showSkip={false} />);
    expect(out).not.toContain('<textarea');
    expect(out).not.toContain('>Skip<');
  });

  it('shows the thank-you state once submitted', () => {
    const out = renderToStaticMarkup(
      <RatingCard status={RatingStatus.Submitted} value={4} comment="Quick reply" />,
    );
    expect(out).toContain('data-cb-rating="submitted"');
    expect(out).toContain('You rated 4/5. Thank you!');
    expect(out).toContain('Quick reply');
  });
});

describe('MessageList rating slot', () => {
  const styles = buildStyles(resolveTheme(undefined));
  const message: ChatMessage = {
    id: 'm1',
    sender: 'bot',
    text: 'How was it?',
    timestamp: 0,
    rating: { scale: 3, status: RatingStatus.Pending },
  };

  const renderWith = (customizeChat?: ChatCustomizeChat) =>
    renderToStaticMarkup(
      <ChatConfigContext.Provider value={{ props: { customizeChat }, dispatch: () => {} } as never}>
        <MessageList
          messages={[message]}
          isTyping={false}
          styles={styles}
          primaryColor="#000"
          onQuickReply={() => {}}
          onFormSubmit={() => {}}
        />
      </ChatConfigContext.Provider>,
    );

  it('renders the default card using the message scale', () => {
    const out = renderWith();
    expect(out.match(/role="radio"/g)?.length).toBe(3);
  });

  it('applies slot props to the default card', () => {
    const out = renderWith({ ratingCard: { submitLabel: 'Send feedback' } });
    expect(out).toContain('>Send feedback<');
  });

  it('replaces the card with a custom component', () => {
    const Custom: React.FC<RatingCardProps> = ({ scale }) => <div data-custom-rating="">{`custom ${scale}`}</div>;
    const out = renderWith({ ratingCard: { component: Custom } });
    expect(out).toContain('data-custom-rating');
    expect(out).toContain('custom 3');
    expect(out).not.toContain('role="radio"');
  });
});
