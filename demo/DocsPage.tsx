import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Marked, type Tokens } from 'marked';
import indexMd from '../docs/README.md?raw';
import { escapeHtml, highlight } from './highlight';

const docs = import.meta.glob<string>(['../docs/*.md', '!../docs/README.md'], { query: '?raw', import: 'default' });

const REPO = 'https://github.com/enjoys-in/react-chatbot-plugin';
export const DOCS_INDEX = 'index';

interface DocEntry {
  slug: string;
  title: string;
  description: string;
}

/** Guide order and titles come from the table in docs/README.md. */
const GUIDES: DocEntry[] = [...indexMd.matchAll(/^\|\s*\d+\s*\|\s*\[([^\]]+)\]\(\.\/([\w-]+)\.md\)\s*\|\s*([^|]*)\|/gm)].map(
  ([, title, slug, description]) => ({ title, slug, description: description.trim() }),
);

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/<[^>]+>/g, '')
    .replace(/&[a-z]+;/g, '')
    .replace(/[^\w\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-');
}

/** Maps a link in a guide to the docs route, GitHub, or leaves it external. */
function resolveHref(href: string, current: string): { href: string; external: boolean } {
  if (/^https?:/.test(href)) return { href, external: true };
  if (href.startsWith('#')) return { href: `#/docs/${current}/${href.slice(1)}`, external: false };
  const doc = /^(?:\.\/)?([\w-]+)\.md(?:#(.*))?$/.exec(href);
  if (doc) {
    const slug = doc[1] === 'README' ? DOCS_INDEX : doc[1];
    return { href: `#/docs/${slug}${doc[2] ? `/${doc[2]}` : ''}`, external: false };
  }
  const path = href.replace(/^\.\//, 'docs/').replace(/^\.\.\//, '');
  const kind = path.endsWith('/') ? 'tree' : 'blob';
  return { href: `${REPO}/${kind}/main/${path}`, external: true };
}

function renderDoc(md: string, current: string): string {
  const marked = new Marked({ gfm: true });
  marked.use({
    renderer: {
      code({ text, lang }: Tokens.Code) {
        const language = (lang ?? '').split(/\s/)[0] || 'ts';
        return `<div class="doc-code"><button type="button" class="doc-copy" data-copy>Copy</button><pre><code>${highlight(text, language)}</code></pre></div>`;
      },
      heading({ tokens, depth }: Tokens.Heading) {
        const html = this.parser.parseInline(tokens);
        const id = slugify(html);
        const anchor = depth > 1 ? `<a class="doc-anchor" href="#/docs/${current}/${id}" aria-label="Link to this section">#</a>` : '';
        return `<h${depth} id="${id}">${html}${anchor}</h${depth}>`;
      },
      link({ href, title, tokens }: Tokens.Link) {
        const target = resolveHref(href, current);
        const ext = target.external ? ' target="_blank" rel="noopener noreferrer"' : '';
        const t = title ? ` title="${escapeHtml(title)}"` : '';
        return `<a href="${escapeHtml(target.href)}"${t}${ext}>${this.parser.parseInline(tokens)}</a>`;
      },
      table(token: Tokens.Table) {
        const head = token.header.map((c) => `<th>${this.parser.parseInline(c.tokens)}</th>`).join('');
        const body = token.rows
          .map((row) => `<tr>${row.map((c) => `<td>${this.parser.parseInline(c.tokens)}</td>`).join('')}</tr>`)
          .join('');
        return `<div class="doc-table"><table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`;
      },
    },
  });
  return marked.parse(md, { async: false }) as string;
}

export const DocsPage: React.FC<{ slug: string; anchor?: string }> = ({ slug, anchor }) => {
  const [md, setMd] = useState<string | null>(null);
  const [missing, setMissing] = useState(false);
  const articleRef = useRef<HTMLElement>(null);

  useEffect(() => {
    let live = true;
    setMd(null);
    setMissing(false);
    const load = slug === DOCS_INDEX ? () => Promise.resolve(indexMd) : docs[`../docs/${slug}.md`];
    if (!load) setMissing(true);
    else void load().then((text) => live && setMd(text));
    return () => {
      live = false;
    };
  }, [slug]);

  const html = useMemo(() => (md == null ? '' : renderDoc(md, slug)), [md, slug]);

  useEffect(() => {
    if (!html) return;
    const target = anchor ? document.getElementById(anchor) : null;
    if (target) target.scrollIntoView({ block: 'start' });
    else window.scrollTo({ top: 0 });
  }, [html, anchor]);

  const onArticleClick = (e: React.MouseEvent) => {
    const button = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-copy]');
    if (!button) return;
    const code = button.parentElement?.querySelector('pre')?.textContent ?? '';
    void navigator.clipboard.writeText(code).then(() => {
      button.textContent = 'Copied';
      setTimeout(() => (button.textContent = 'Copy'), 1500);
    });
  };

  const position = GUIDES.findIndex((g) => g.slug === slug);
  const prev = position > 0 ? GUIDES[position - 1] : null;
  const next = position >= 0 && position < GUIDES.length - 1 ? GUIDES[position + 1] : slug === DOCS_INDEX ? GUIDES[0] : null;

  return (
    <div className="docs">
      <nav className="docs-nav" aria-label="Guides">
        <a href={`#/docs/${DOCS_INDEX}`} className={`docs-nav__link ${slug === DOCS_INDEX ? 'active' : ''}`}>
          Overview
        </a>
        {GUIDES.map((g) => (
          <a key={g.slug} href={`#/docs/${g.slug}`} className={`docs-nav__link ${g.slug === slug ? 'active' : ''}`}>
            {g.title}
          </a>
        ))}
      </nav>

      <div className="docs-main">
        {missing ? (
          <p className="docs-empty">
            No guide called “{slug}”. Pick one from the list, or start with the <a href={`#/docs/${DOCS_INDEX}`}>overview</a>.
          </p>
        ) : md == null ? (
          <p className="docs-empty">Loading…</p>
        ) : (
          <article
            ref={articleRef}
            className="doc"
            onClick={onArticleClick}
            dangerouslySetInnerHTML={{ __html: html }}
          />
        )}

        <div className="docs-pager">
          {prev ? <a href={`#/docs/${prev.slug}`}>← {prev.title}</a> : <span />}
          {next && <a href={`#/docs/${next.slug}`}>{next.title} →</a>}
        </div>
        <a className="docs-edit" href={`${REPO}/blob/main/docs/${slug === DOCS_INDEX ? 'README' : slug}.md`} target="_blank" rel="noopener noreferrer">
          Edit this page on GitHub
        </a>
      </div>
    </div>
  );
};
