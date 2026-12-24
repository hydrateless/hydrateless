import { withBase } from 'vitepress';

const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Render the Markdown that component data uses: `code`, **bold**, and links to
 * other pages. Short code stays on one line, so `data-hl-value` never splits at
 * a hyphen.
 */
export function renderInline(text: string): string {
  return escape(text)
    .split(/(`[^`]+`)/)
    .map((part, index) =>
      index % 2
        ? `<code${part.length < 28 ? ' class="is-whole"' : ''}>${part.slice(1, -1)}</code>`
        : part
            .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
            .replace(
              /\[([^\]]+)\]\((\/[^)\s]*)\)/g,
              (_, label: string, path: string) => `<a href="${withBase(path)}">${label}</a>`,
            ),
    )
    .join('');
}

/** Render `Shift + Tab` or `Home / End` as keycaps joined by their separators. */
export function renderKeys(keys: string): string {
  return keys
    .split(/(\s[+/]\s)/)
    .map((part, index) =>
      index % 2
        ? `<span aria-hidden="true">${part}</span>`
        : `<kbd class="docs-key">${escape(part)}</kbd>`,
    )
    .join('');
}
