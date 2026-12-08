import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Check, Copy } from '@phosphor-icons/react';
import type { DemoConfig } from './demos';

const sources = import.meta.glob<string>('./demos/*.{ts,tsx}', { query: '?raw', import: 'default' });

const REPO = 'https://github.com/enjoys-in/react-chatbot-plugin';

const CodeTab = {
  Usage: 'usage',
  Source: 'source',
  Flow: 'flow',
} as const;
type CodeTab = (typeof CodeTab)[keyof typeof CodeTab];

const META_KEYS = new Set(['id', 'title', 'description', 'icon', 'category']);

const DOCS: Record<string, [file: string, label: string]> = {
  'basic-greeting': ['basic-flows', 'Basic flows'],
  'multi-step': ['basic-flows', 'Basic flows'],
  'conditional-branching': ['conditional-branching', 'Conditional branching'],
  'slash-commands': ['slash-commands', 'Slash commands'],
  'forms-showcase': ['forms', 'Forms'],
  'login-form': ['forms', 'Forms'],
  'file-upload': ['file-upload', 'File upload'],
  'input-validation': ['forms', 'Forms & validation'],
  'async-actions': ['async-actions', 'Async actions'],
  'dynamic-routing': ['dynamic-routing', 'Dynamic routing'],
  'error-handling': ['async-actions', 'Async actions'],
  'ecommerce-bot': ['advanced-patterns', 'Advanced patterns'],
  'onboarding-wizard': ['advanced-patterns', 'Advanced patterns'],
  'keyword-fallback': ['keywords-fallback', 'Keywords & fallback'],
  'home-screen': ['home-screen', 'Home screen'],
  'messenger-nav': ['navigation', 'Navigation'],
  'custom-components': ['custom-components', 'Custom components'],
  'custom-fields': ['forms', 'Custom form fields'],
  'customize-chat': ['custom-header-input', 'customizeChat slots'],
  'plugin-showcase': ['plugins', 'Plugins'],
  'live-agent': ['live-agent', 'Live agent'],
  'markdown-rendering': ['api-reference', 'API reference'],
  'all-plugins-demo': ['plugins', 'Plugins'],
  'voice-call': ['voice-calls', 'Voice calls'],
};

function loadSource(id: string): Promise<string> | null {
  const load = sources[`./demos/${id}.ts`] ?? sources[`./demos/${id}.tsx`];
  return load ? load() : null;
}

/** How the demo file exports its config: `default` or a named const. */
function exportName(source: string): string | null {
  if (/export default /.test(source)) return null;
  return /export const (\w+)\s*:\s*DemoConfig/.exec(source)?.[1] ?? null;
}

function usageSnippet(demo: DemoConfig, source: string): string {
  const named = exportName(source);
  const binding = named ? `{ ${named} as demo }` : 'demo';
  const props = Object.keys(demo)
    .filter((k) => !META_KEYS.has(k) && demo[k as keyof DemoConfig] !== undefined)
    .map((k) => `      ${k}={demo.${k}}`)
    .join('\n');
  return `import { ChatBot } from '@enjoys/react-chatbot-plugin';
import ${binding} from './${demo.id}'; // the Source tab

export default function App() {
  return (
    <ChatBot
${props}
    />
  );
}`;
}

function flowJson(demo: DemoConfig): string | null {
  if (!demo.flow) return null;
  return JSON.stringify(
    demo.flow,
    (_, v) => (typeof v === 'function' ? '[function]' : v),
    2,
  );
}

// ─── Tiny highlighter: comments, strings, keywords, numbers, JSX tags ───

const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|return|function|async|await|type|interface|as|new|if|else|true|false|null|undefined)\b|\b(\d+(?:\.\d+)?)\b|(<\/?[A-Za-z][\w.]*|\/?>)/g;

const TOKEN_CLASS = ['', 'tk-comment', 'tk-string', 'tk-keyword', 'tk-number', 'tk-tag'];

function highlight(code: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  let last = 0;
  let key = 0;
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    if (at > last) out.push(code.slice(last, at));
    const group = m.findIndex((g, i) => i > 0 && g !== undefined);
    out.push(<span key={key++} className={TOKEN_CLASS[group]}>{m[0]}</span>);
    last = at + m[0].length;
  }
  if (last < code.length) out.push(code.slice(last));
  return out;
}

const CopyButton: React.FC<{ text: string }> = ({ text }) => {
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = setTimeout(() => setCopied(false), 1500);
    return () => clearTimeout(t);
  }, [copied]);

  return (
    <button
      type="button"
      className="code-copy"
      onClick={() => void navigator.clipboard.writeText(text).then(() => setCopied(true))}
    >
      {copied ? <Check size={14} weight="bold" /> : <Copy size={14} />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
};

export const CodePanel: React.FC<{ demo: DemoConfig }> = ({ demo }) => {
  const [tab, setTab] = useState<CodeTab>(CodeTab.Usage);
  const [source, setSource] = useState<string | null>(null);

  useEffect(() => {
    setSource(null);
    setTab(CodeTab.Usage);
    let live = true;
    loadSource(demo.id)?.then((s) => live && setSource(s));
    return () => {
      live = false;
    };
  }, [demo.id]);

  const json = useMemo(() => flowJson(demo), [demo]);
  const usage = useMemo(() => (source ? usageSnippet(demo, source) : ''), [demo, source]);

  const tabs: [CodeTab, string][] = [
    [CodeTab.Usage, 'Usage'],
    [CodeTab.Source, `${demo.id}.ts${source && /<[A-Z]/.test(source) ? 'x' : ''}`],
    ...(json ? [[CodeTab.Flow, 'Flow JSON'] as [CodeTab, string]] : []),
  ];

  const code = tab === CodeTab.Usage ? usage : tab === CodeTab.Source ? source ?? '' : json ?? '';
  const highlighted = useMemo(() => highlight(code), [code]);
  const doc = DOCS[demo.id];

  return (
    <section className="code-panel">
      <div className="code-panel__bar">
        <div className="code-tabs" role="tablist">
          {tabs.map(([id, label]) => (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={tab === id}
              className={`code-tab ${tab === id ? 'active' : ''}`}
              onClick={() => setTab(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="code-panel__actions">
          {doc && (
            <a className="code-doc" href={`${REPO}/blob/main/docs/${doc[0]}.md`} target="_blank" rel="noopener noreferrer">
              <BookOpen size={14} /> {doc[1]} docs
            </a>
          )}
          <CopyButton text={code} />
        </div>
      </div>
      {tab === CodeTab.Flow && (
        <p className="code-note">The flow is plain data, so you can store it as JSON and load it at runtime.</p>
      )}
      {tab === CodeTab.Source && (
        <p className="code-note">
          <code>DemoConfig</code> is just a typed bag of <code>&lt;ChatBot /&gt;</code> props; swap it for <code>ChatBotProps</code> in your app.
        </p>
      )}
      <pre className="code-block">
        <code>{source == null && tab !== CodeTab.Flow ? 'Loading…' : highlighted}</code>
      </pre>
    </section>
  );
};
