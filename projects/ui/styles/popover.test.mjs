import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compileComponent } from './test-utils.mjs';

// The panel rule lives in menu.scss, shared with `speed-menu`.
const panel = compileComponent('menu/menu.scss');
const css = compileComponent('popover/popover.scss');

test('popover uses tokens only, no raw colors', () => {
  assert.doesNotMatch(css, /#[\da-f]{3,8}\b|rgba?\(|oklch\(/i);
});

test('popover shares the menu panel, fixed in the top layer and hidden when closed', () => {
  assert.match(panel, /\.speed-menu,\s*\.speed-popover\s*\{[^}]*position: fixed;[^}]*inset: auto/);
  assert.match(panel, /\.speed-popover\[hidden\]\s*\{\s*display: none/);
});

test('popover flows its content and stays within the screen', () => {
  assert.match(css, /\.speed-popover\s*\{[^}]*display: block;/);
  assert.match(css, /\.speed-popover\s*\{[^}]*max-width: min\(360px, (calc\()?100vw - /);
});

test('popover actions sit at the end of the panel', () => {
  assert.match(css, /\.speed-popover-actions\s*\{[^}]*justify-content: flex-end/);
});
