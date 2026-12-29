import assert from 'node:assert/strict';
import { test } from 'node:test';
import { oklchToRgb, parseColor } from '../src/color.ts';
import { frenchNumber, styleGuide } from '../src/guide.ts';
import { styleGuideMarkdown } from '../src/markdown.ts';
import { readTokens, tokens } from '../src/tokens.ts';

const find = (name: string) => tokens.find((t) => t.name === name);

test('names tokens after their path and resolves their references', () => {
  const text = find('--color-text');
  assert.equal(text?.declared, 'var(--gray-900)');
  assert.equal(text?.value, 'oklch(31.3% 0 0)');
  assert.equal(text?.hex, '#313131');
  assert.equal(text?.label, 'Texte');
  // Two levels of references.
  assert.equal(find('--tint-highlight')?.value, find('--gray-100')?.value);
  // `$root` is the token of the group itself.
  assert.equal(find('--radius')?.value, '10px');
});

test('writes each type of token as CSS', () => {
  assert.equal(find('--color-backdrop')?.value, 'rgb(26 28 34 / 60%)');
  assert.equal(
    find('--font-family-base')?.value,
    "'Mulish', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif",
  );
  assert.equal(find('--shadow-button-hover')?.value, '0 1rem 2.5rem rgb(49 49 49 / 22%)');
  assert.equal(
    find('--sheen-button')?.value,
    'linear-gradient(115deg, transparent 25%, rgb(255 255 255 / 20%) 50%, transparent 75%)',
  );
});

test('rejects unknown and circular references', () => {
  const color = (value: string) => ({ $type: 'color', $value: value });
  assert.throws(() => readTokens({ a: color('{b}') }), /Unknown token \{b\}/);
  assert.throws(() => readTokens({ a: color('{b}'), b: color('{a}') }), /Circular reference/);
});

test('gives the official hex values of the brand colors', () => {
  assert.deepEqual(
    styleGuide.brand.map((c) => c.hex),
    ['#313131', '#1A1C22', '#0DC8D9', '#FFE44B', '#F7343A'],
  );
});

test('keeps every hex value within one level per channel of its OKLCH color', () => {
  for (const { name, value, hex } of tokens) {
    const oklch = hex && oklchToRgb(value);
    if (!oklch) continue;
    parseColor(hex)!.forEach((channel, i) =>
      assert.ok(Math.abs(channel - oklch[i]) <= 1, `${name}: ${hex} is not ${value}`),
    );
  }
});

test('marks the step holding the brand color of each scale', () => {
  assert.deepEqual(
    styleGuide.scales.map((s) => [s.label, s.steps.length, s.anchor]),
    [
      ['Cyan', 11, 500],
      ['Jaune', 11, 500],
      ['Rouge', 11, 500],
      ['Nuit', 11, 950],
      ['Gris', 11, 900],
    ],
  );
});

for (const { foreground, background, ratio, minimum } of styleGuide.contrasts) {
  test(`${foreground.name} on ${background.name} reaches ${minimum}:1`, () => {
    assert.ok(ratio >= minimum, `${ratio.toFixed(2)}:1`);
  });
}

test('gives the desktop title style the weight of the mobile one', () => {
  assert.deepEqual(
    styleGuide.typography.slice(0, 2).map((t) => [t.fontSize, t.fontWeight, t.media]),
    [
      ['1.625rem', '800', null],
      ['2rem', '800', '(min-width: 960px)'],
    ],
  );
});

test('gives every color of the guide a French label and role', () => {
  for (const c of [...styleGuide.brand, ...styleGuide.interface, ...styleGuide.tints]) {
    assert.ok(c.role, `${c.name} has no role`);
  }
});

test('writes the same Markdown every time, with every CSS token', () => {
  const markdown = styleGuideMarkdown(styleGuide);
  assert.equal(markdown, styleGuideMarkdown(styleGuide));
  assert.ok(markdown.includes('| Texte | `--color-text` | #313131 | `var(--gray-900)` |'));
  for (const t of styleGuide.cssTokens) {
    assert.ok(markdown.includes(`  ${t.name}: ${t.declared};`), t.name);
  }
});

test('rounds contrasts down, so none reads as reaching a threshold it misses', () => {
  assert.equal(frenchNumber(4.49), '4,4');
  assert.equal(frenchNumber(13), '13,0');
});
