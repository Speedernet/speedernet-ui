import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compileStyles, declaration } from './test-utils.mjs';

const css = compileStyles();
const sticky = '.speed-table-sticky-actions :is(th, td):last-child';

test('sticky actions: the last column sticks to the inline end of the scrolling wrapper', () => {
  assert.equal(declaration(css, sticky, 'position'), 'sticky');
  assert.equal(declaration(css, sticky, 'inset-inline-end'), '0');
  assert.equal(declaration(css, sticky, 'z-index'), '1');
});

test('sticky actions: cells take the background of their row, hover and inline styles included', () => {
  assert.equal(
    declaration(css, '.speed-table-sticky-actions td:last-child', 'background'),
    'inherit',
  );
  assert.equal(
    declaration(css, '.speed-table-sticky-actions tbody tr', 'background'),
    'var(--speed-table-row-background, var(--color-surface))',
  );
});

test('row hover: a translucent layer darkens the row background instead of replacing it', () => {
  assert.equal(
    declaration(css, '.speed-table tbody tr:hover > td', 'background-image'),
    'linear-gradient(var(--speed-table-row-hover), var(--speed-table-row-hover))',
  );
  assert.doesNotMatch(css, /\.speed-table tbody tr:hover \{[^}]*background/);
});

test('sticky actions: the header cell keeps the dark header background', () => {
  assert.equal(declaration(css, '.speed-table th', 'background'), 'var(--color-text)');
  assert.doesNotMatch(css, /th:last-child[^{]*\{[^}]*background/);
});

test('sticky actions: a line separates the column, a shadow while content scrolls under it', () => {
  assert.equal(declaration(css, sticky, 'box-shadow'), 'inset 1px 0 var(--color-border)');
  assert.equal(
    declaration(css, '.speed-table-wrapper:has(> .speed-table-sticky-actions)', 'container-type'),
    'scroll-state',
  );
  assert.match(
    css,
    /@container scroll-state\(scrollable: inline-end\) \{\s*\.speed-table-sticky-actions :is\(th, td\):last-child \{\s*box-shadow: inset 1px 0 var\(--color-border\), var\(--speed-table-sticky-shadow\)/,
  );
});

test('a table without the option is not sticky', () => {
  assert.doesNotMatch(declaration(css, '.speed-table th', 'padding'), /sticky/);
  assert.equal(css.match(/position: sticky/g).length, 1);
});
