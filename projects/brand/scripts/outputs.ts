// Every file derived from the brand package, with its content. `generate.ts` writes them and
// `test/generated.test.ts` checks that the committed ones are up to date.
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cssRoot, scssModule } from '../src/css.ts';
import { styleGuide } from '../src/guide.ts';
import { styleGuideMarkdown } from '../src/markdown.ts';
import { tokens } from '../src/tokens.ts';

export const brandDir = fileURLToPath(new URL('..', import.meta.url));
const assetsDir = `${brandDir}assets/`;
const uiDir = fileURLToPath(new URL('../../ui/', import.meta.url));

const { version } = JSON.parse(readFileSync(`${brandDir}package.json`, 'utf8'));
const notice = 'Generated from projects/brand by `npm run generate:brand`. Do not edit.';

/** Absolute path and content of each derived file. */
export function outputs(): Map<string, string | Buffer> {
  // The version is read here, not from src/version.ts, which is one of the derived files.
  const guide = { ...styleGuide, version };
  const files = new Map<string, string | Buffer>([
    [
      `${brandDir}src/version.ts`,
      `// Generated from package.json by \`npm run generate:brand\`. Do not edit.\nexport const BRAND_VERSION = '${version}';\n`,
    ],
    [`${brandDir}generated/charte.md`, styleGuideMarkdown(guide)],
    [
      `${brandDir}generated/tokens.css`,
      `/* Speedernet brand tokens ${version}. ${notice} */\n${cssRoot(guide.cssTokens)}\n`,
    ],
    [`${uiDir}styles/_brand.scss`, `// ${notice}\n\n${scssModule(guide, tokens)}`],
  ]);
  // The library ships its own copy of the fonts and logos: its styles and templates refer to them
  // with relative paths.
  for (const entry of readdirSync(assetsDir, { recursive: true, withFileTypes: true })) {
    if (!entry.isFile()) continue;
    const path = `${entry.parentPath}/${entry.name}`.replaceAll('\\', '/');
    const relative = path.slice(assetsDir.replaceAll('\\', '/').length);
    files.set(`${uiDir}assets/${relative}`, readFileSync(path));
  }
  return files;
}
