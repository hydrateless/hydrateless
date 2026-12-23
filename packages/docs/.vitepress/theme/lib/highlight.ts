/**
 * A tiny, dependency-free syntax highlighter. The docs render code snippets at
 * runtime (the framework switcher and the live demos change them on the fly),
 * so a build-time highlighter like Shiki cannot help here, and shipping one to
 * the client would betray the whole "near-zero runtime" point.
 *
 * This is a scanner, not a parser, but it does track where it is: inside a tag,
 * in the text between tags, or in code. That keeps prose such as "Don't switch"
 * from lighting up as a string and a keyword. Anything unexpected degrades to
 * plain text rather than throwing. One pass covers HTML, Vue, Svelte, and TSX.
 */

type TokenType = 'comment' | 'string' | 'tag' | 'attr' | 'keyword' | 'number' | 'punct' | 'text';

const KEYWORDS = new Set(
  (
    'import from export default const let var function return if else for while switch case break ' +
    'continue new class extends async await yield type interface enum typeof instanceof in of as ' +
    'this super true false null undefined void try catch finally throw'
  ).split(' '),
);

/** Elements that never have a closing tag, so they don't open a text region. */
const VOID = /^(?:area|base|br|col|embed|hr|img|input|link|meta|source|track|wbr)$/;

const escapeHtml = (value: string): string =>
  value.replace(/[&<>]/g, (ch) => (ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : '&gt;'));

interface Token {
  type: TokenType;
  value: string;
}

/** The tag the scanner is inside, between its `<` and `>`. */
type CurrentTag = { name: string; closing: boolean } | null;

function tokenize(code: string, css: boolean): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  // Open elements. `script` and `style` bodies are code; other bodies are text.
  const open: string[] = [];
  let tag: CurrentTag = null as CurrentTag;
  // One entry per unclosed `{`, remembering whether it opened inside a tag, so
  // `onClick={() => a > b}` doesn't end the tag at the `>`.
  const braces: CurrentTag[] = [];
  let depthAtBrace: number[] = [];

  const push = (type: TokenType, value: string): void => {
    if (value) tokens.push({ type, value });
  };
  const until = (needle: string, from: number): number => {
    const at = code.indexOf(needle, from);
    return at === -1 ? code.length : at + needle.length;
  };
  /** Between tags, outside any `{expression}` opened since the last tag. */
  const inText = (): boolean =>
    !css &&
    !tag &&
    open.length > (depthAtBrace.at(-1) ?? 0) &&
    !/^(?:script|style)$/.test(open.at(-1) ?? '');

  while (i < code.length) {
    const ch = code[i];

    if (code.startsWith('<!--', i)) {
      const end = until('-->', i);
      push('comment', code.slice(i, end));
      i = end;
      continue;
    }

    if (inText() && ch !== '<' && ch !== '{') {
      const rest = code.slice(i).search(/[<{]/);
      const end = rest === -1 ? code.length : i + rest;
      push('text', code.slice(i, end));
      i = end;
      continue;
    }

    if (code.startsWith('/*', i)) {
      const end = until('*/', i + 2);
      push('comment', code.slice(i, end));
      i = end;
      continue;
    }
    if (!tag && !css && code.startsWith('//', i)) {
      const end = code.indexOf('\n', i);
      push('comment', code.slice(i, end === -1 ? undefined : end));
      i = end === -1 ? code.length : end;
      continue;
    }

    if (ch === '"' || ch === "'" || ch === '`') {
      let j = i + 1;
      while (j < code.length && code[j] !== ch) j += code[j] === '\\' ? 2 : 1;
      push('string', code.slice(i, j + 1));
      i = j + 1;
      continue;
    }

    // A tag opens after `<`, but not in `a < b` or the generic `ref<string>`.
    const tagName = /^<(\/?)([A-Za-z][\w.:-]*)?/.exec(code.slice(i, i + 80));
    if (
      !css &&
      tagName &&
      (tagName[1] || (tagName[2] && (inText() || !/\w/.test(code[i - 1] ?? ' '))))
    ) {
      push('punct', `<${tagName[1]}`);
      push('tag', tagName[2] ?? '');
      tag = { name: tagName[2] ?? '', closing: Boolean(tagName[1]) };
      i += tagName[0].length;
      continue;
    }
    if (!css && code.startsWith('<>', i)) {
      push('punct', '<>');
      open.push('');
      i += 2;
      continue;
    }
    if (tag && (ch === '>' || code.startsWith('/>', i))) {
      const selfClosing = ch === '/';
      push('punct', selfClosing ? '/>' : '>');
      if (tag.closing) open.pop();
      else if (!selfClosing && !VOID.test(tag.name)) open.push(tag.name);
      tag = null;
      i += selfClosing ? 2 : 1;
      continue;
    }

    if (ch === '{') {
      braces.push(tag);
      depthAtBrace.push(open.length);
      tag = null;
      push('punct', ch);
      i += 1;
      continue;
    }
    if (ch === '}') {
      tag = braces.pop() ?? null;
      depthAtBrace = depthAtBrace.slice(0, -1);
      push('punct', ch);
      i += 1;
      continue;
    }

    if (/\s/.test(ch)) {
      const space = /^\s+/.exec(code.slice(i))![0];
      push('text', space);
      i += space.length;
      continue;
    }

    if (css) {
      const word = /^(?:--)?[\w-]+/.exec(code.slice(i))?.[0];
      if (word) {
        const after = code.slice(i + word.length);
        const property =
          braces.length > 0 && /^\s*:/.test(after) && !/^\s*:[\w-]*\s*[{,]/.test(after);
        push(/^\d/.test(word) ? 'number' : property ? 'attr' : 'text', word);
        i += word.length;
        continue;
      }
      if (ch === '@') {
        const rule = /^@[\w-]+/.exec(code.slice(i))?.[0] ?? ch;
        push('keyword', rule);
        i += rule.length;
        continue;
      }
      const hex = /^#[\da-f]{3,8}\b/i.exec(code.slice(i))?.[0];
      if (hex) {
        push('number', hex);
        i += hex.length;
        continue;
      }
    } else if (tag) {
      const attribute = /^[@:#]?[\w$][\w$:.@-]*|^[@:#.][\w-]+/.exec(code.slice(i))?.[0];
      if (attribute) {
        push(code[i - 1] === '=' ? 'string' : 'attr', attribute);
        i += attribute.length;
        continue;
      }
    } else {
      const number = /^\d[\d._]*/.exec(code.slice(i))?.[0];
      if (number) {
        push('number', number);
        i += number.length;
        continue;
      }
      const word = /^[A-Za-z_$][\w$]*/.exec(code.slice(i))?.[0];
      if (word) {
        const property = code[i - 1] === '.' || /^\s*:(?!:)/.test(code.slice(i + word.length));
        push(KEYWORDS.has(word) && !property ? 'keyword' : 'text', word);
        i += word.length;
        continue;
      }
    }

    push('punct', ch);
    i += 1;
  }

  return tokens;
}

/** Highlight `code` and return an HTML string of `<span>`s. */
export function highlight(code: string, lang?: string): string {
  return tokenize(code, lang === 'css')
    .map(({ type, value }) =>
      type === 'text' ? escapeHtml(value) : `<span class="tok-${type}">${escapeHtml(value)}</span>`,
    )
    .join('');
}
