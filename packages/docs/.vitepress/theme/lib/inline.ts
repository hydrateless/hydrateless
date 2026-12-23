const escape = (text: string): string =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

/**
 * Render the one bit of Markdown component data uses: `code` spans. Short ones
 * stay on one line, so `data-hl-value` never splits at a hyphen.
 */
export function renderInline(text: string): string {
  return escape(text).replace(
    /`([^`]+)`/g,
    (_, code: string) => `<code${code.length < 26 ? ' class="is-whole"' : ''}>${code}</code>`,
  );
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
