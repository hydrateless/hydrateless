import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = fileURLToPath(
  new URL('../../../hydrateless/src/tokens/semantic.css', import.meta.url),
);

/**
 * The library's semantic color tokens, `name: value`.
 *
 * Custom properties substitute their `var()` references where they're declared,
 * so a palette set on part of a page doesn't reach the semantic tokens on
 * `:root`. A themed preview declares both.
 */
export type SemanticTokens = Record<string, string>;

declare const data: SemanticTokens;
export { data };

export default {
  watch: [source],
  load(): SemanticTokens {
    const css = readFileSync(source, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
    const root = /:root\s*\{([^}]*)\}/.exec(css)![1];
    return Object.fromEntries(
      [...root.matchAll(/(--hl-[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
        name,
        value.replace(/\s+/g, ' '),
      ]),
    );
  },
};
