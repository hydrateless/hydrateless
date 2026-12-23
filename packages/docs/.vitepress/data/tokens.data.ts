import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

/** One design token, read from the library's CSS. */
export interface TokenRow {
  name: string;
  value: string;
  /** The comment above the declaration, when there is one. */
  description: string;
}

export interface TokenGroup {
  title: string;
  tokens: TokenRow[];
}

export interface TokenData {
  /** Color ramps, by name: `gray`, `brand`, and so on. */
  ramps: Record<string, TokenRow[]>;
  /** Color roles and elevation, from semantic.css. */
  semantic: TokenGroup[];
  /** Intent colors, by intent. Each has the same roles. */
  intents: Record<string, TokenRow[]>;
  /** Sizes, type, and motion, from scale.css. */
  scale: TokenGroup[];
}

declare const data: TokenData;
export { data };

const path = (file: string): string =>
  fileURLToPath(new URL(`../../../hydrateless/src/tokens/${file}.css`, import.meta.url));

/** The first `:root` block's custom properties, each with its own comment. */
function read(file: string): TokenRow[] {
  const css = readFileSync(path(file), 'utf8');
  const start = css.indexOf(':root');
  const block = css.slice(start, css.indexOf('\n  }', start));
  const pattern = /(?:\/\*\s*((?:(?!\*\/)[\s\S])*?)\s*\*\/\n\s*)?(--hl-[\w-]+):\s*([^;]+);/g;
  return [...block.matchAll(pattern)].map(([, comment = '', name, value]) => ({
    name,
    value: value.replace(/\s+/g, ' ').trim(),
    description: comment.replace(/\s+/g, ' '),
  }));
}

const INTENT = /^--hl-(primary|danger|success|warning|info)(-|$)/;

const SEMANTIC: [string, RegExp][] = [
  ['Surfaces', /^--hl-(bg|surface)/],
  ['Text', /^--hl-fg/],
  ['Borders', /^--hl-border/],
  ['Focus', /^--hl-(ring|focus)/],
  ['Overlays', /^--hl-(scrim|overlay)/],
  ['Shadows', /^--hl-shadow/],
];

const SCALE: [string, RegExp][] = [
  ['Spacing', /^--hl-space/],
  ['Corners', /^--hl-radius/],
  ['Borders', /^--hl-border/],
  ['Type', /^--hl-(font|text|leading)/],
  ['Controls', /^--hl-(control|disabled|focus)/],
  ['Overlay sizes', /^--hl-(overlay|modal)/],
  ['Stacking', /^--hl-z/],
  ['Motion', /^--hl-(duration|ease)/],
];

/** Sort tokens into groups, and fail the build when one has no home. */
function group(rows: TokenRow[], groups: [string, RegExp][]): TokenGroup[] {
  const stray = rows.find(({ name }) => !groups.some(([, pattern]) => pattern.test(name)));
  if (stray) throw new Error(`${stray.name} belongs to no group in tokens.data.ts`);
  return groups.map(([title, pattern]) => ({
    title,
    tokens: rows.filter(({ name }) => pattern.test(name)),
  }));
}

function groupBy(rows: TokenRow[], pattern: RegExp): Record<string, TokenRow[]> {
  const out: Record<string, TokenRow[]> = {};
  for (const row of rows) (out[pattern.exec(row.name)![1]] ??= []).push(row);
  return out;
}

export default {
  watch: ['palette', 'semantic', 'scale'].map(path),
  load(): TokenData {
    const semantic = read('semantic');
    return {
      ramps: groupBy(read('palette'), /^--hl-(\w+)-/),
      semantic: group(
        semantic.filter(({ name }) => !INTENT.test(name)),
        SEMANTIC,
      ),
      intents: groupBy(
        semantic.filter(({ name }) => INTENT.test(name)),
        INTENT,
      ),
      scale: group(read('scale'), SCALE),
    };
  },
};
