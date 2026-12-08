const TOKEN =
  /(\/\/[^\n]*|\/\*[\s\S]*?\*\/|^\s*#[^\n]*)|('(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`)|\b(import|from|export|default|const|let|return|function|async|await|type|interface|as|new|if|else|true|false|null|undefined|npm|bun|yarn|install|add)\b|\b(\d+(?:\.\d+)?)\b|(<\/?[A-Za-z][\w.]*|\/?>)/gm;

const TOKEN_CLASS = ['', 'tk-comment', 'tk-string', 'tk-keyword', 'tk-number', 'tk-tag'];

const SHELL = new Set(['bash', 'sh', 'shell', 'zsh']);

export function escapeHtml(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** Light syntax colouring for TS/TSX/JSON/shell, returned as escaped HTML. */
export function highlight(code: string, lang = 'ts'): string {
  let out = '';
  let last = 0;
  const shell = SHELL.has(lang);
  for (const m of code.matchAll(TOKEN)) {
    const at = m.index ?? 0;
    const group = m.findIndex((g, i) => i > 0 && g !== undefined);
    // `#` starts a comment only in shell snippets; JSX tags don't exist there.
    if ((m[0].trimStart().startsWith('#') && !shell) || (group === 5 && shell)) continue;
    out += escapeHtml(code.slice(last, at));
    out += `<span class="${TOKEN_CLASS[group]}">${escapeHtml(m[0])}</span>`;
    last = at + m[0].length;
  }
  return out + escapeHtml(code.slice(last));
}
