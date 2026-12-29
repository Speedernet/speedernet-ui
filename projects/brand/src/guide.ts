// The style guide: the tokens sorted into sections, with the computed contrasts. Every readable
// version of the guide (Markdown, PDF, demo pages) is written from it.
import { contrast, contrastLevel, parseColor } from './color.ts';
import guidelines from './guidelines.json' with { type: 'json' };
import { groupLabel, type Token, tokens, tokensDocument } from './tokens.ts';
import { BRAND_VERSION } from './version.ts';

export interface ColorToken extends Token {
  hex: string;
  /** 8-bit sRGB channels. */
  rgb: number[];
}

export interface ScaleStep {
  step: number;
  token: ColorToken;
  /** Readable text color on the step and its contrast. */
  text: 'dark' | 'light';
  ratio: number;
}

export interface Scale {
  name: string;
  label: string;
  steps: ScaleStep[];
  /** Step referenced by a brand color, if any. */
  anchor: number | null;
}

export interface ContrastPair {
  foreground: ColorToken;
  background: ColorToken;
  ratio: number;
  /** Contrast this pair must reach: 4.5 for text, 3 for graphics. */
  minimum: number;
  level: string;
  usage: string;
}

export interface SizeToken extends Token {
  /** Size in CSS pixels (1rem = 16px). */
  px: number;
}

export interface TypeStyle {
  label: string;
  selector: string;
  /** Media condition the style applies from, e.g. "(min-width: 960px)", or null. */
  media: string | null;
  fontSize: string;
  lineHeight: string;
  fontWeight: string;
}

export interface StyleGuide {
  /** Version of the brand package the guide describes. */
  version: string;
  fontFamily: string;
  brand: ColorToken[];
  interface: ColorToken[];
  tints: ColorToken[];
  scales: Scale[];
  contrasts: ContrastPair[];
  typography: TypeStyle[];
  /** Declarations of the `.speed-highlight` class. */
  highlight: Record<string, string>;
  /** Widths in pixels, e.g. [600, 960, 1280]. */
  breakpoints: number[];
  spacing: SizeToken[];
  radii: SizeToken[];
  shadows: Token[];
  /** The tokens declared as CSS custom properties, in document order. */
  cssTokens: Token[];
}

const BRAND = [
  '--color-text',
  '--color-night',
  '--color-primary',
  '--color-accent',
  '--color-brand',
];
const SCALES = ['cyan', 'yellow', 'red', 'night', 'gray'];
const TYPE_STYLES = ['h1', 'h2', 'h3', 'body'];
/** Groups that CSS custom properties can't express: media queries don't read them, and the
 * typography is applied by selector. */
const NOT_IN_CSS = ['breakpoint', 'typography'];

function buildStyleGuide(): StyleGuide {
  const byName = new Map(tokens.map((t) => [t.name, t]));
  const token = (name: string): Token => {
    const found = byName.get(name);
    if (!found) throw new Error(`Unknown token ${name}`);
    return found;
  };
  const color = (t: Token): ColorToken => {
    if (!t.hex) throw new Error(`${t.name} is not a color`);
    return { ...t, hex: t.hex, rgb: parseColor(t.hex)! };
  };
  const group = (...names: string[]) => tokens.filter((t) => names.includes(t.group));
  const size = (t: Token): SizeToken => ({ ...t, px: toPx(t.value)! });

  const dark = color(token('--color-text')).rgb;
  const light = color(token('--color-on-dark')).rgb;
  const brand = BRAND.map((name) => color(token(name)));
  const anchors = brand.map((c) => c.reference);

  const scales = SCALES.map((name): Scale => {
    const steps = group(name).map((t): ScaleStep => {
      const step = color(t);
      const onDark = contrast(step.rgb, dark);
      const onLight = contrast(step.rgb, light);
      return {
        step: Number(t.name.slice(`--${name}-`.length)),
        token: step,
        text: onDark >= onLight ? 'dark' : 'light',
        ratio: Math.max(onDark, onLight),
      };
    });
    return {
      name,
      label: groupLabel(tokensDocument, name),
      steps,
      anchor: steps.find((s) => anchors.includes(s.token.name))?.step ?? null,
    };
  });

  const contrasts = guidelines.associations.map((pair): ContrastPair => {
    const foreground = color(token(pair.foreground));
    const background = color(token(pair.background));
    const ratio = contrast(foreground.rgb, background.rgb);
    // Field borders are graphics: WCAG asks 3:1 for them, not the 4.5:1 of text.
    const graphic = ratio >= pair.minimum ? 'AA élément graphique' : 'insuffisant';
    const level = pair.minimum === 3 ? graphic : contrastLevel(ratio);
    return { foreground, background, ratio, minimum: pair.minimum, level, usage: pair.usage };
  });

  // Mobile style first, then the desktop one, which inherits what it doesn't override.
  const typography = TYPE_STYLES.flatMap((selector): TypeStyle[] => {
    const read = (style: string, property: string) =>
      byName.get(`--typography-${style}-${property}`)?.value;
    const base: TypeStyle = {
      label: groupLabel(tokensDocument, 'typography', selector),
      selector,
      media: null,
      fontSize: token(`--typography-${selector}-font-size`).value,
      lineHeight: token(`--typography-${selector}-line-height`).value,
      fontWeight: token(`--typography-${selector}-font-weight`).value,
    };
    const fontSize = read(`${selector}-desktop`, 'font-size');
    if (!fontSize) return [base];
    return [
      base,
      {
        ...base,
        media: `(min-width: ${token('--breakpoint-desktop').value})`,
        fontSize,
        lineHeight: read(`${selector}-desktop`, 'line-height') ?? base.lineHeight,
        fontWeight: read(`${selector}-desktop`, 'font-weight') ?? base.fontWeight,
      },
    ];
  });

  return {
    version: BRAND_VERSION,
    fontFamily: token('--font-family-base').value,
    brand,
    interface: group('color')
      .filter((t) => !BRAND.includes(t.name))
      .map(color),
    tints: group('tint').map(color),
    scales,
    contrasts,
    typography,
    highlight: guidelines.highlight,
    breakpoints: group('breakpoint').map((t) => toPx(t.value)!),
    spacing: group('space').map(size),
    radii: group('radius').map(size),
    shadows: group('shadow', 'sheen'),
    cssTokens: tokens.filter((t) => !NOT_IN_CSS.includes(t.group)),
  };
}

/** Converts "0.25rem", "10px" or "0" to CSS pixels (1rem = 16px). */
export function toPx(value: string): number | null {
  const match = value.trim().match(/^(-?[\d.]+)(px|rem|em)?$/);
  if (!match) return null;
  const n = Number(match[1]);
  return match[2] === 'rem' || match[2] === 'em' ? n * 16 : n;
}

/** "1,6" for 1.625, as French numbers are written. Rounded down, so that a contrast just under a
 * WCAG threshold never reads as reaching it. */
export function frenchNumber(n: number, digits = 1): string {
  return (Math.floor(n * 10 ** digits) / 10 ** digits).toFixed(digits).replace('.', ',');
}

/** The Speedernet style guide. */
export const styleGuide: StyleGuide = buildStyleGuide();
