import type { ThemeRegistrationRaw } from 'shiki';

/**
 * Shiki theme for fenced code. Every color is a CSS variable from
 * `theme/styles/tokens.css`, the same ones the runtime highlighter uses, so
 * static and live examples match and both follow light and dark mode.
 */
const rule = (color: string, scope: string[]) => ({
  scope,
  settings: { foreground: `var(--code-${color})` },
});

export const syntaxTheme: ThemeRegistrationRaw = {
  name: 'hydrateless',
  type: 'light',
  fg: 'var(--code-fg)',
  bg: 'var(--code-bg)',
  colors: {},
  settings: [
    { settings: { foreground: 'var(--code-fg)', background: 'var(--code-bg)' } },
    rule('comment', ['comment', 'punctuation.definition.comment']),
    rule('string', ['string', 'punctuation.definition.string', 'constant.character.escape']),
    rule('keyword', ['keyword', 'storage', 'constant.language', 'variable.language']),
    rule('number', ['constant.numeric', 'constant.other.color', 'keyword.other.unit']),
    rule('tag', ['entity.name.tag', 'support.class.component']),
    rule('attr', [
      'entity.other.attribute-name',
      'support.type.property-name',
      'variable.css',
      'variable.scss',
    ]),
    rule('punct', ['punctuation', 'meta.brace', 'keyword.operator']),
  ],
};
