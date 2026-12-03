// Helpers shared by the style tests (*.test.mjs).
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as sass from 'sass';

export const stylesDir = fileURLToPath(new URL('.', import.meta.url));
const prefix = '@speedernet/ui/styles/';
const importer = {
  findFileUrl(url) {
    if (!url.startsWith(prefix)) return null;
    const name = url.slice(prefix.length);
    return pathToFileURL(`${stylesDir}_${name}.scss`);
  },
};

/** Compiles the global styles (`@speedernet/ui/styles`). */
export function compileStyles() {
  return sass.compile(`${stylesDir}index.scss`).css;
}

/** Compiles a component stylesheet, given relative to `src/lib` (for example `menu/menu.scss`). */
export function compileComponent(path) {
  const file = fileURLToPath(new URL(`../src/lib/${path}`, import.meta.url));
  return sass.compile(file, { importers: [importer] }).css;
}

/** The declarations of the first rule whose whole selector is `selector`. */
function ruleBody(css, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rule = css.match(new RegExp(`(?:^|[{}])\\s*${escaped}\\s*\\{([^}]*)\\}`));
  if (!rule) throw new Error(`No rule for ${selector}`);
  return rule[1];
}

/** The value of `property` in the first rule whose whole selector is `selector`. */
export function declaration(css, selector, property) {
  const value = ruleBody(css, selector).match(new RegExp(`(?:^|[;\\s])${property}:\\s*([^;]+);`));
  if (!value) throw new Error(`No ${property} in ${selector}`);
  return value[1].trim();
}

/** Every custom property declared in the first rule whose whole selector is `selector`. */
export function customProperties(css, selector) {
  return Object.fromEntries(
    [...ruleBody(css, selector).matchAll(/(--[\w-]+):\s*([^;]+);/g)].map(([, name, value]) => [
      name,
      value.trim(),
    ]),
  );
}

/**
 * Computes a CSS length in pixels, as a browser would with a 16px root font size: resolves
 * `var()` from `variables` (custom properties, themselves resolved recursively) and evaluates
 * `calc()`, `clamp()`, `min()`, `max()`, `rem`, `em` and `px`.
 */
export function toPx(value, variables = {}, { rem = 16, em = 16 } = {}) {
  let expression = String(value);
  for (let i = 0; expression.includes('var(') && i < 20; i++) {
    expression = expression.replace(
      /var\((--[\w-]+)(?:,\s*([^()]+|[^()]*\([^()]*\)[^()]*))?\)/g,
      (_, name, fallback) => {
        if (name in variables) return `(${variables[name]})`;
        if (fallback !== undefined) return `(${fallback})`;
        throw new Error(`Unknown ${name}`);
      },
    );
  }
  const js = expression
    .replace(/(-?[\d.]+)rem\b/g, `($1*${rem})`)
    .replace(/(-?[\d.]+)em\b/g, `($1*${em})`)
    .replace(/(-?[\d.]+)px\b/g, '($1)')
    .replace(/\bcalc\(/g, '(')
    .replace(/\bclamp\(/g, 'clamp(')
    .replace(/\bmax\(/g, 'Math.max(')
    .replace(/\bmin\(/g, 'Math.min(');
  if (
    !/^[\d\s.+\-*/(),a-zA-Z]*$/.test(js) ||
    /[a-zA-Z]/.test(js.replace(/Math\.(max|min)|clamp/g, ''))
  ) {
    throw new Error(`Cannot evaluate ${value} (${js})`);
  }
  const clamp = (lo, v, hi) => Math.max(lo, Math.min(v, hi));
  return Function('clamp', `return ${js};`)(clamp);
}

/** The first space-separated term of a CSS value, ignoring spaces inside parentheses. */
export function firstTerm(value) {
  let depth = 0;
  for (let i = 0; i < value.length; i++) {
    if (value[i] === '(') depth++;
    else if (value[i] === ')') depth--;
    else if (depth === 0 && /\s/.test(value[i])) return value.slice(0, i);
  }
  return value;
}
