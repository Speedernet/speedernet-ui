// The tokens in CSS and SCSS.
import type { StyleGuide } from './guide.ts';
import type { Token } from './tokens.ts';

/** The `:root` rule declaring the tokens as custom properties. */
export function cssRoot(tokens: Token[]): string {
  return [':root {', ...declarations(tokens), '}'].join('\n');
}

/**
 * The SCSS module the ui library builds its styles on. It emits no CSS by itself: `tokens` and
 * `highlight` are mixins, and the values the library computes from (spacing and font sizes
 * scaled by the density, media queries) are variables.
 */
export function scssModule(guide: StyleGuide, tokens: Token[]): string {
  const variables = tokens.filter((t) => ['space', 'breakpoint', 'typography'].includes(t.group));
  return [
    '// The custom properties of the brand, to include in `:root`.',
    '@mixin tokens {',
    ...declarations(guide.cssTokens.filter((t) => t.group !== 'space')),
    '}',
    '',
    '// Yellow marker highlight behind one or two words of every page title (h1).',
    '@mixin highlight {',
    ...Object.entries(guide.highlight).map(([property, value]) => `  ${property}: ${value};`),
    '}',
    '',
    ...variables.map((t) => `${t.name.replace(/^--(typography-)?/, '$')}: ${t.value};`),
    '',
  ].join('\n');
}

function declarations(tokens: Token[]): string[] {
  return tokens.map((t) => `  ${t.name}: ${t.declared};`);
}
