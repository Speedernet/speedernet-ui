// Reads tokens.json (W3C Design Tokens format, 2025.10) into a flat list of tokens, each with its
// CSS custom property name and CSS value. Every other output is built from this list.
import { toHex, parseColor } from './color.ts';
import document from './tokens.json' with { type: 'json' };

/** Key of the Speedernet data in the `$extensions` of a token or group. */
const EXTENSION = 'com.speedernet.brand';

interface Dimension {
  value: number;
  unit: string;
}

interface Color {
  colorSpace: string;
  components: number[];
  alpha?: number;
  hex?: string;
}

interface Shadow {
  color: Color;
  offsetX: Dimension;
  offsetY: Dimension;
  blur: Dimension;
  spread: Dimension;
}

interface Extension {
  /** French name shown in the style guide. */
  label?: string;
  /** French description of what the token is for, shown in the style guide. */
  role?: string;
  /** Direction of a gradient, in degrees: the format has none. */
  angle?: number;
}

export interface Token {
  /** CSS custom property, e.g. "--color-text". */
  name: string;
  /** First level of the path, e.g. "color". */
  group: string;
  /** Type in the design tokens format, e.g. "color" or "dimension". */
  type: string;
  /** CSS value, references kept, e.g. "var(--gray-900)". */
  declared: string;
  /** CSS value once references are resolved, e.g. "oklch(31.3% 0 0)". */
  value: string;
  /** Token this one points to, e.g. "--gray-900", or null for a raw value. */
  reference: string | null;
  /** sRGB value of a color, e.g. "#313131"; the official one when the token gives it. */
  hex: string | null;
  label: string;
  role: string;
}

type Node = Record<string, unknown>;

/** Every token of a design tokens document, in document order. */
export function readTokens(root: Node): Token[] {
  const found = new Map<string, { node: Node; type: string; path: string[] }>();
  const visit = (node: Node, path: string[], inherited: string) => {
    const type = (node['$type'] as string | undefined) ?? inherited;
    if ('$value' in node) {
      found.set(path.join('.'), { node, type, path });
      return;
    }
    for (const [key, child] of Object.entries(node)) {
      // `$root` is the token a group carries itself; other `$` keys are properties of the group.
      if (key.startsWith('$') && key !== '$root') continue;
      visit(child as Node, [...path, key], type);
    }
  };
  visit(root, [], '');

  const resolve = (path: string, seen: string[] = []): { value: string; hex: string | null } => {
    const token = found.get(path);
    if (!token) throw new Error(`Unknown token {${path}} (referenced by ${seen.at(-1)})`);
    if (seen.includes(path)) throw new Error(`Circular reference: ${[...seen, path].join(' > ')}`);
    const target = referencedPath(token.node['$value']);
    if (target) return resolve(target, [...seen, path]);
    const value = cssValue(token.type, token.node['$value'], extension(token.node), path);
    if (token.type !== 'color') return { value, hex: null };
    const { hex } = token.node['$value'] as Color;
    return { value, hex: hex?.toUpperCase() ?? toHex(parseColor(value)!) };
  };

  return [...found].map(([key, { node, type, path }]) => {
    const target = referencedPath(node['$value']);
    const reference = target ? cssName(target.split('.')) : null;
    const { value, hex } = resolve(key);
    const { label = humanize(path), role = '' } = extension(node);
    return {
      name: cssName(path),
      group: path[0],
      type,
      declared: reference ? `var(${reference})` : value,
      value,
      reference,
      hex,
      label,
      role,
    };
  });
}

/** French label of a group, e.g. "Jaune" for "yellow". */
export function groupLabel(root: Node, ...path: string[]): string {
  const group = path.reduce((node, key) => node[key] as Node, root);
  return extension(group).label ?? humanize(path);
}

function extension(node: Node): Extension {
  return ((node['$extensions'] as Node | undefined)?.[EXTENSION] as Extension | undefined) ?? {};
}

/** "color.text" for "{color.text}", null for a raw value. */
function referencedPath(value: unknown): string | null {
  return (typeof value === 'string' && value.match(/^\{(.+)\}$/)?.[1]) || null;
}

function cssName(path: string[]): string {
  return `--${path.filter((key) => key !== '$root').join('-')}`;
}

function humanize(path: string[]): string {
  const text = path.join(' ').replace(/-/g, ' ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function cssValue(type: string, value: unknown, { angle }: Extension, path: string): string {
  switch (type) {
    case 'color':
      return cssColor(value as Color, path);
    case 'dimension':
      return cssDimension(value as Dimension);
    case 'number':
    case 'fontWeight':
      return String(value);
    case 'fontFamily':
      // The brand font and the names with a space are quoted; keywords must not be.
      return (value as string[])
        .map((name, i) => (i === 0 || name.includes(' ') ? `'${name}'` : name))
        .join(', ');
    case 'shadow': {
      const { color, offsetX, offsetY, blur, spread } = value as Shadow;
      const lengths = [offsetX, offsetY, blur, ...(spread.value ? [spread] : [])];
      return [...lengths.map(cssDimension), cssColor(color, path)].join(' ');
    }
    case 'gradient': {
      const stops = (value as { color: Color; position: number }[]).map(
        (stop) => `${cssColor(stop.color, path)} ${percent(stop.position)}`,
      );
      return `linear-gradient(${[`${angle ?? 180}deg`, ...stops].join(', ')})`;
    }
    default:
      throw new Error(`Unsupported type "${type}" for {${path}}`);
  }
}

function cssColor({ colorSpace, components, alpha = 1, hex }: Color, path: string): string {
  if (alpha === 0) return 'transparent';
  if (colorSpace === 'oklch' && alpha === 1) {
    const [l, c, h] = components;
    return `oklch(${percent(l)} ${c} ${h})`;
  }
  if (colorSpace === 'srgb' && hex) {
    return alpha === 1 ? hex : `rgb(${parseColor(hex)!.join(' ')} / ${percent(alpha)})`;
  }
  throw new Error(`Unsupported color for {${path}}: opaque oklch, or srgb with its hex value`);
}

function cssDimension({ value, unit }: Dimension): string {
  return value === 0 ? '0' : `${value}${unit}`;
}

function percent(ratio: number): string {
  return `${Number((ratio * 100).toFixed(4))}%`;
}

/** The Speedernet design tokens document, as written in tokens.json. */
export const tokensDocument: Node = document;

/** The Speedernet tokens. */
export const tokens: Token[] = readTokens(tokensDocument);
