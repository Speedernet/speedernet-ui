import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fileURLToPath, pathToFileURL } from 'node:url';
import * as sass from 'sass';

const stylesDir = fileURLToPath(new URL('.', import.meta.url));
const file = fileURLToPath(new URL('../src/lib/toast/toast.scss', import.meta.url));
const prefix = '@speedernet/ui/styles/';
const importer = {
  findFileUrl(url) {
    return url.startsWith(prefix) ? pathToFileURL(`${stylesDir}${url.slice(prefix.length)}`) : null;
  },
};
const css = sass.compile(file, { importers: [importer] }).css;

test('toast uses tokens only, no raw colors', () => {
  assert.doesNotMatch(css, /#[\da-f]{3,8}\b|rgba?\(|oklch\(/i);
});

test('toast centers badge and buttons vertically and wraps long messages', () => {
  assert.match(css, /\.speed-toast\s*\{[^}]*align-items: center/);
  assert.match(css, /\.speed-toast\s*\{[^}]*flex-wrap: wrap/);
});

test('toast announcer is visually hidden, not hidden from screen readers', () => {
  assert.match(css, /\.speed-toast-announcer\s*\{[^}]*clip-path: inset\(50%\)/);
  assert.doesNotMatch(css, /\.speed-toast-announcer\s*\{[^}]*display: none/);
});

test('toast disables its animation under prefers-reduced-motion', () => {
  assert.match(
    css,
    /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.speed-toast\s*\{\s*animation: none/,
  );
});

test('toast is 760px wide at most from tablet, overridable with --speed-toast-max-width', () => {
  assert.match(
    css,
    /@media \(min-width: 600px\)\s*\{\s*\.speed-toast\s*\{\s*max-width: var\(--speed-toast-max-width, 760px\)/,
  );
});

test('full-width toaster stretches its toasts from tablet, keeping its side margins', () => {
  assert.match(
    css,
    /@media \(min-width: 600px\)\s*\{[^@]*\.speed-toaster-full-width \.speed-toast-stack\s*\{\s*align-items: stretch/,
  );
  assert.match(
    css,
    /@media \(min-width: 600px\)\s*\{[^@]*\.speed-toaster-full-width \.speed-toast\s*\{\s*max-width: none/,
  );
  assert.match(css, /\.speed-toaster\s*\{[^}]*right: var\(--space-3\);[^}]*left: var\(--space-3\)/);
});

test('toaster drops the browser popover look, has no backdrop and lets clicks through', () => {
  const toaster = css.match(/\.speed-toaster\s*\{([^}]*)\}/)[1];
  for (const declaration of [
    'top: auto',
    'display: block',
    'width: auto',
    'height: auto',
    'margin: 0',
    'padding: 0',
    'overflow: visible',
    'border: none',
    'background: none',
    'pointer-events: none',
  ]) {
    assert.match(toaster, new RegExp(`${declaration.replace(/[()]/g, '\$&')};`));
  }
  assert.match(css, /\.speed-toaster::backdrop\s*\{\s*display: none/);
  assert.match(css, /\.speed-toast\s*\{[^}]*pointer-events: auto/);
});

test('a toast already in does not play its entrance again', () => {
  assert.match(css, /\.speed-toast\.speed-toast-entered\s*\{\s*animation: none/);
});
