/** The longest line that fits the code panel without scrolling. */
const WIDTH = 78;

/** One tag and what follows it on the same line. */
interface OpenTag {
  name: string;
  attributes: string[];
  /** `>` or `/>`. */
  close: string;
  rest: string;
}

/** Split `<a b="c" d={() => e}>rest` without tripping over quotes or braces. */
function readTag(text: string): OpenTag | null {
  const name = /^<([\w.-]+)/.exec(text)?.[1];
  if (!name) return null;
  const attributes: string[] = [];
  let current = '';
  let quote = '';
  let depth = 0;
  for (let i = name.length + 1; i < text.length; i++) {
    const char = text[i];
    if (quote) {
      if (char === quote) quote = '';
    } else if (char === '"' || char === "'" || char === '`') {
      quote = char;
    } else if (char === '{') {
      depth++;
    } else if (char === '}') {
      depth--;
    } else if (depth === 0 && (char === '>' || text.startsWith('/>', i))) {
      if (current) attributes.push(current);
      const close = char === '>' ? '>' : '/>';
      return { name, attributes, close, rest: text.slice(i + close.length) };
    } else if (depth === 0 && char === ' ') {
      if (current) attributes.push(current);
      current = '';
      continue;
    }
    current += char;
  }
  return null;
}

/** Split `text` into the elements and text runs at its top level. */
function readChildren(text: string): string[] {
  const parts: string[] = [];
  let start = 0;
  let depth = 0;
  for (const match of text.matchAll(/<(\/?)[\w.-]+(?:"[^"]*"|\{[^}]*\}|[^>"{])*?(\/?)>/g)) {
    const closing = match[1] === '/';
    const single = match[2] === '/' || /^<(?:input|img|br|hr)\b/.test(match[0]);
    if (depth === 0 && !closing && match.index > start) {
      parts.push(text.slice(start, match.index));
      start = match.index;
    }
    if (closing) depth--;
    else if (!single) depth++;
    if (depth === 0) {
      parts.push(text.slice(start, match.index + match[0].length));
      start = match.index + match[0].length;
    }
  }
  if (start < text.length) parts.push(text.slice(start));
  return parts.map((part) => part.trim()).filter(Boolean);
}

/** Wrap prose at spaces, but never inside an inline tag. */
function wrapText(text: string, indent: string): string[] {
  const lines: string[] = [];
  let line = '';
  for (const word of text.match(/(?:<[^>]*>|[^\s<])+/g) ?? []) {
    if (line && indent.length + line.length + word.length + 1 > WIDTH) {
      lines.push(indent + line);
      line = word;
    } else {
      line = line ? `${line} ${word}` : word;
    }
  }
  return line ? [...lines, indent + line] : lines;
}

function wrapLine(line: string): string[] {
  if (line.length <= WIDTH) return [line];
  const indent = /^ */.exec(line)![0];
  const text = line.slice(indent.length);
  const tag = readTag(text);
  if (!tag) return [line];

  const inner = `${indent}  `;
  const oneLine = `${indent}<${[tag.name, ...tag.attributes].join(' ')}${tag.close === '/>' ? ' />' : '>'}`;
  const end = `</${tag.name}>`;
  const empty = tag.rest === end;
  const open =
    oneLine.length + (empty ? end.length : 0) <= WIDTH || tag.attributes.length < 2
      ? [oneLine]
      : [`${indent}<${tag.name}`, ...tag.attributes.map((a) => inner + a), indent + tag.close];

  if (!tag.rest) return open;
  if (empty) return [...open.slice(0, -1), open.at(-1)! + end];
  // Several siblings on one line: give each its own.
  if (tag.close === '/>' || !tag.rest.endsWith(end) || readChildren(text).length > 1) {
    const siblings = readChildren(text);
    return siblings.length > 1 ? siblings.flatMap((part) => wrapLine(indent + part)) : [line];
  }

  const content = tag.rest.slice(0, -end.length);
  const parts = readChildren(content);
  const children = parts.every((part) => part.startsWith('<'))
    ? parts.flatMap((part) => wrapLine(inner + part))
    : wrapText(content, inner);
  return [...open, ...children, indent + end];
}

/**
 * Wrap the long tags in a snippet, one attribute or child per line, the way a
 * formatter would. Script lines and short lines stay as they are.
 */
export function tidy(code: string): string {
  return code
    .split('\n')
    .flatMap((line) => (/^ *<[\w]/.test(line) ? wrapLine(line) : [line]))
    .join('\n');
}
