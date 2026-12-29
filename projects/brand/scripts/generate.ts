// Writes every file derived from the brand package. Run it with `npm run generate:brand`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { outputs } from './outputs.ts';

const files = outputs();
for (const [path, content] of files) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, content);
}
console.log(`${files.size} files generated from projects/brand`);
