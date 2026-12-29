// Color helpers for the foundations page: turn a token value such as "oklch(76.1% 0.129 205.7)"
// into its sRGB hex value and pick the readable text color on it (WCAG 2 contrast).
import { contrast, oklchToRgb, toHex } from '@speedernet/brand';

export interface SwatchInfo {
  hex: string;
  /** Text color with the best contrast on the swatch: the text gray or white. */
  text: 'dark' | 'light';
  /** Contrast ratio of that text color on the swatch. */
  ratio: number;
  /** WCAG level reached by that ratio. */
  level: string;
}

const TEXT_DARK = [0x31, 0x31, 0x31]; // --color-text #313131
const TEXT_LIGHT = [0xff, 0xff, 0xff];

export function swatchInfo(value: string): SwatchInfo | null {
  const rgb = oklchToRgb(value);
  if (!rgb) return null;
  const dark = contrast(rgb, TEXT_DARK);
  const light = contrast(rgb, TEXT_LIGHT);
  const ratio = Math.max(dark, light);
  return {
    hex: toHex(rgb),
    text: dark >= light ? 'dark' : 'light',
    ratio,
    level: ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA gros texte' : 'insuffisant',
  };
}
