import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  compileComponent,
  compileStyles,
  customProperties,
  declaration,
  firstTerm,
  toPx,
} from './test-utils.mjs';

const css = compileStyles();
const scopes =
  ':root, .speed-density, .speed-density-compact, .speed-density-dense, .speed-app-header';
const tokens = customProperties(css, scopes);
const coarseTokens = customProperties(
  css.match(/@media \(pointer: coarse\) \{([\s\S]*?\n)\}/)[1],
  scopes,
);

const libDir = fileURLToPath(new URL('../src/lib/', import.meta.url));
const components = Object.fromEntries(
  readdirSync(libDir, { recursive: true })
    .filter((path) => path.endsWith('.scss'))
    .map((path) => [path.replaceAll('\\', '/'), compileComponent(path.replaceAll('\\', '/'))]),
);
const allCss = [css, ...Object.values(components)].join('\n');

/** The custom properties seen by an element at density `density`. */
function at(density, { coarse = false } = {}) {
  return {
    ...tokens,
    ...(coarse ? coarseTokens : {}),
    ...(density !== undefined && { '--speed-density': String(density) }),
  };
}

const px = (value, density, options) => toPx(value, at(density, options), options);

test('density factor is --speed-density bounded to [0.75, 1.25], 1 by default', () => {
  assert.equal(tokens['--speed-density-factor'], 'clamp(0.75, var(--speed-density, 1), 1.25)');
  const factor = (density) =>
    toPx('var(--speed-density-factor)', {
      ...tokens,
      ...(density && { '--speed-density': density }),
    });
  assert.equal(factor(undefined), 1);
  assert.equal(factor('0.85'), 0.85);
  assert.equal(factor('0.5'), 0.75);
  assert.equal(factor('2'), 1.25);
});

test('named density classes set the factor', () => {
  assert.equal(declaration(css, '.speed-density-compact', '--speed-density'), '0.85');
  assert.equal(declaration(css, '.speed-density-dense', '--speed-density'), '0.75');
});

test('the app header keeps density 1, and its text size once the application sets a density', () => {
  const header = '.speed-app-header';
  assert.equal(declaration(css, header, '--speed-density-factor'), '1');
  const headerTokens = { ...tokens, '--speed-density-factor': '1' };
  const fontSize = declaration(css, header, '--speed-font-size');
  assert.equal(toPx(fontSize, { ...headerTokens, '--speed-density': '0.75' }), 16);
  assert.throws(() => toPx(fontSize, headerTokens), /Unknown --speed-density/);
});

test('without --speed-density, body text keeps inheriting its size', () => {
  // The token is then invalid: body and density containers inherit their font size, as before
  // density existed (an explicit size would change the browser's size of code and pre).
  assert.throws(() => px('var(--speed-font-size)', undefined), /Unknown --speed-density/);
});

test('density containers set their own body text size, the root element does not', () => {
  const containers =
    '.speed-density, .speed-density-compact, .speed-density-dense, .speed-app-header';
  assert.equal(declaration(css, containers, 'font-size'), 'var(--speed-font-size)');
  assert.equal(declaration(css, 'body', 'font-size'), 'var(--speed-font-size)');
  assert.ok(!/(^|[\s,])(:root|html)\b[^{}]*\{[^}]*[{;]\s*font-size:/.test(css));
});

test('density scales spacing, control heights and font sizes', () => {
  for (const density of [0.85, 0.75]) {
    assert.equal(px('var(--space-3)', density), 16 * density);
    assert.equal(px('var(--space-4)', density), 24 * density);
    assert.equal(px('var(--speed-control-height)', density), 48 * density);
    assert.equal(px('var(--speed-item-height)', density), 44 * density);
    assert.equal(px(declaration(css, 'h1', 'font-size'), density), 26 * density);
  }
  assert.equal(px('var(--speed-font-size)', 0.9), 14.4);
  assert.equal(px(declaration(css, '.speed-table', 'font-size'), 0.95), 15 * 0.95);
});

const close = (actual, expected, message) =>
  assert.ok(Math.abs(actual - expected) < 1e-9, `${message}: ${actual} instead of ${expected}`);

test('table cells tighten twice as fast as the density under 1, and follow it above', () => {
  const cell = (selector, density) => {
    const padding = declaration(css, selector, 'padding');
    const block = firstTerm(padding);
    const inline = padding.slice(block.length).trim();
    return { block: px(block, density), inline: px(inline, density) };
  };
  // `headerScale`: the header keeps more vertical room under density 1.
  for (const [density, scale, headerScale] of [
    [0.75, 0.5, 0.625],
    [0.85, 0.7, 0.775],
    [1, 1, 1],
    [1.25, 1.25, 1.25],
  ]) {
    close(cell('.speed-table th', density).block, 16 * headerScale, `th block at ${density}`);
    close(cell('.speed-table th', density).inline, 24 * scale, `th inline at ${density}`);
    close(cell('.speed-table td', density).block, 12 * scale, `td block at ${density}`);
    close(cell('.speed-table td', density).inline, 24 * scale, `td inline at ${density}`);
  }
});

test('table lines tighten from 1.625 to 1.25 at the minimum density', () => {
  const lineHeight = declaration(css, '.speed-table', 'line-height');
  // A unitless value: as many px as the ratio with a 1px font.
  const ratio = (density) => px(lineHeight, density, { em: 1 });
  close(ratio(0.75), 1.25, 'at 0.75');
  close(ratio(1), 1.625, 'at 1');
  close(ratio(1.25), 1.625, 'at 1.25');
  close(ratio(undefined), 1.625, 'without --speed-density');
});

// Sizes of the library before density existed (2.2.0), with a 16px root font size.
const unchanged = [
  [css, 'body', 'font-size', 16],
  [css, 'h1', 'font-size', 26],
  [css, 'h1', 'line-height', 32],
  [css, 'h2', 'font-size', 24],
  [css, 'h3', 'font-size', 20],
  [css, 'h3', 'line-height', 28],
  [css, '.speed-table', 'font-size', 15],
  [css, '.speed-table th', 'font-size', 12],
  [css, 'textarea', 'padding-block', 8],
  [components['button/button.scss'], '.speed-button', 'min-height', 48],
  [components['button/button.scss'], '.speed-button-icon', 'width', 48],
  [components['badge/badge.scss'], '.speed-badge', 'min-height', 30],
  [components['badge/badge.scss'], '.speed-badge', 'font-size', 12],
  [components['field/field.scss'], '.speed-field-hint', 'font-size', 14],
  [components['field/field.scss'], '.speed-field-hint', 'line-height', 20],
  [components['card/card.scss'], '.speed-card', 'padding', 24],
  [components['dialog/dialog.scss'], '.speed-dialog .speed-dialog-title', 'font-size', 20],
  [components['menu/menu.scss'], '.speed-menu-item', 'min-height', 44],
  [
    components['message/message.scss'],
    '.speed-message,\n.speed-info-banner-body',
    'min-height',
    44,
  ],
  [components['filter-tabs/filter-tabs.scss'], '.speed-filter-tabs', 'gap', 10],
  [components['filter-tabs/filter-tabs.scss'], '.speed-filter-tab', 'font-size', 14],
  [components['screen-state/screen-state.scss'], '.speed-state-icon', 'width', 56],
  [components['file-input/file-input.scss'], '.speed-file-input-button', 'min-height', 40],
  [components['file-input/file-input.scss'], '.speed-file-input-file', 'min-height', 48],
  [components['file-input/file-input.scss'], '.speed-file-input-remove', 'width', 40],
  [components['toast/toast.scss'], '.speed-toast-close', 'width', 40],
  [components['toast/toast.scss'], '.speed-toast-buttons', 'margin-block', -5],
  [components['toast/toast.scss'], '.speed-toast-message', 'padding-top', 2],
];

test('density 1 renders the former sizes exactly', () => {
  for (const [source, selector, property, expected] of unchanged) {
    const value = firstTerm(declaration(source, selector, property));
    assert.equal(px(value, 1), expected, `${selector} ${property}`);
    if (value.includes('--speed-font-size')) continue;
    assert.equal(px(value, undefined), expected, `${selector} ${property} without --speed-density`);
  }
  for (const [name, value] of Object.entries({ 1: 4, 2: 8, 3: 16, 4: 24, 5: 32, 6: 48 })) {
    assert.equal(px(`var(--space-${name})`, 1), value);
  }
  assert.equal(px(firstTerm(declaration(css, '.speed-table th', 'padding')), 1), 16);
  assert.equal(px(firstTerm(declaration(css, '.speed-table td', 'padding')), 1), 12);
});

test('no density-scaled text goes under 12px, body text under 14px, table text under 13px', () => {
  // The table headers, uppercase and bold, are the one exception: 10px (see the next test).
  const header = declaration(css, '.speed-table th', 'font-size');
  const fontSizes = [...allCss.matchAll(/font-size: ([^;]*--speed-density-factor[^;]*);/g)]
    .map(([, value]) => value)
    .filter((value) => value !== header);
  assert.ok(fontSizes.length >= 10, `only ${fontSizes.length} scaled font sizes`);
  for (const density of [0.75, 0.5, 0]) {
    for (const value of fontSizes) assert.ok(px(value, density) >= 12, `${value} at ${density}`);
    assert.equal(px('var(--speed-font-size)', density), 14);
    assert.equal(px(declaration(css, '.speed-table', 'font-size'), density), 13);
  }
});

test('table headers go down to 10px under density 1, and keep 12px at density 1', () => {
  const header = declaration(css, '.speed-table th', 'font-size');
  assert.equal(px(header, 1), 12);
  assert.equal(px(header, undefined), 12);
  close(px(header, 0.85), 12 * 0.85, 'at 0.85');
  for (const density of [0.75, 0.5]) assert.equal(px(header, density), 10);
});

test('line heights keep their ratio when a font floor holds', () => {
  const hint = components['field/field.scss'];
  const size = px(declaration(hint, '.speed-field-hint', 'font-size'), 0.75);
  const lineHeight = px(declaration(hint, '.speed-field-hint', 'line-height'), 0.75);
  assert.equal(size, 12);
  assert.ok(Math.abs(lineHeight / size - 20 / 14) < 1e-9);
});

const heights = ['--speed-control-height', '--speed-control-height-sm', '--speed-item-height'];

test('touch targets stay 44px high on a touch screen, whatever the density', () => {
  for (const density of [1.25, 1, 0.85, 0.75, 0.5]) {
    for (const name of heights) {
      assert.ok(px(`var(${name})`, density, { coarse: true }) >= 44, `${name} at ${density}`);
    }
  }
  assert.equal(px('var(--speed-control-height)', 1, { coarse: true }), 48);
});

test('targets stay at least 24px high with a mouse, whatever the density', () => {
  for (const name of heights) assert.ok(px(`var(${name})`, 0.5) >= 24, name);
});

test('interactive heights use the density height tokens', () => {
  assert.match(css, /select,\ntextarea \{[^}]*min-height: var\(--speed-control-height\)/);
  assert.match(components['button/button.scss'], /min-height: var\(--speed-control-height\)/);
  assert.match(components['menu/menu.scss'], /min-height: var\(--speed-item-height\)/);
  assert.match(components['select/select.scss'], /min-height: var\(--speed-item-height\)/);
  assert.match(components['toast/toast.scss'], /width: var\(--speed-control-height-sm\)/);
  assert.match(
    components['file-input/file-input.scss'],
    /\.speed-file-input-remove \{[^}]*width: var\(--speed-control-height-sm\)/,
  );
  // No hard-coded target height is left in a scaled component.
  const scaled = Object.entries(components)
    .filter(([path]) => !/app-header|tooltip/.test(path))
    .map(([, source]) => source);
  for (const source of [css, ...scaled]) assert.ok(!/min-height: (40|44|48)px/.test(source));
});

test('the app header and the tooltip keep fixed sizes', () => {
  assert.doesNotMatch(components['tooltip/tooltip.scss'], /--speed-density-factor/);
  assert.doesNotMatch(components['app-header/app-header.scss'], /--speed-density-factor/);
});
