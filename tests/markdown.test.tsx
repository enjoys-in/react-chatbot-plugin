import { describe, expect, it } from 'bun:test';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { renderMarkdown, sanitizeLinkUrl } from '../src/utils/markdown';
import type { MarkdownOptions } from '../src/types/config';

const html = (text: string, options?: MarkdownOptions) => renderToStaticMarkup(<>{renderMarkdown(text, options)}</>);

describe('sanitizeLinkUrl', () => {
  it('allows https, mailto and tel by default', () => {
    expect(sanitizeLinkUrl('https://example.com/a')).toBe('https://example.com/a');
    expect(sanitizeLinkUrl('mailto:hi@example.com')).toBe('mailto:hi@example.com');
    expect(sanitizeLinkUrl('tel:+15550100')).toBe('tel:+15550100');
  });

  it('always blocks script-capable protocols', () => {
    for (const url of ['javascript:alert(1)', 'JaVaScRiPt:alert(1)', 'data:text/html,<b>x</b>', 'vbscript:msgbox(1)']) {
      expect(sanitizeLinkUrl(url, { allowHttp: true })).toBeNull();
    }
  });

  it('blocks http unless allowHttp is set', () => {
    expect(sanitizeLinkUrl('http://example.com')).toBeNull();
    expect(sanitizeLinkUrl('http://example.com', { allowHttp: true })).toBe('http://example.com/');
  });

  it('blocks relative and unknown-protocol links', () => {
    expect(sanitizeLinkUrl('/docs')).toBeNull();
    expect(sanitizeLinkUrl('ftp://example.com/file')).toBeNull();
  });

  it('enforces allowedDomains with www and wildcard handling', () => {
    const opts = { allowedDomains: ['example.com', '*.trusted.io'] };
    expect(sanitizeLinkUrl('https://example.com/x', opts)).not.toBeNull();
    expect(sanitizeLinkUrl('https://WWW.Example.com/x', opts)).not.toBeNull();
    expect(sanitizeLinkUrl('https://www.example.com/x', { ...opts, allowWww: false })).toBeNull();
    expect(sanitizeLinkUrl('https://evil.com/x', opts)).toBeNull();
    expect(sanitizeLinkUrl('https://example.com.evil.com/x', opts)).toBeNull();
    expect(sanitizeLinkUrl('https://docs.trusted.io', opts)).not.toBeNull();
    expect(sanitizeLinkUrl('https://trusted.io', opts)).not.toBeNull();
    expect(sanitizeLinkUrl('https://nottrusted.io', opts)).toBeNull();
  });

  it('does not domain-check mailto and tel', () => {
    expect(sanitizeLinkUrl('mailto:a@b.com', { allowedDomains: ['example.com'] })).toBe('mailto:a@b.com');
  });
});

describe('renderMarkdown links', () => {
  it('renders allowed links as anchors', () => {
    const out = html('See [docs](https://example.com/docs)');
    expect(out).toContain('<a href="https://example.com/docs"');
    expect(out).toContain('rel="noopener noreferrer"');
  });

  it('renders blocked links as plain text with a title', () => {
    const out = html('Click [here](javascript:alert(1))');
    expect(out).not.toContain('<a');
    expect(out).not.toContain('javascript:');
    expect(out).toContain('title="Link blocked"');
    expect(out).toContain('here');
  });

  it('blocks links outside allowedDomains', () => {
    const out = html('[a](https://example.com) [b](https://evil.com)', { allowedDomains: ['example.com'] });
    expect(out).toContain('href="https://example.com/"');
    expect(out).not.toContain('evil.com');
  });
});
