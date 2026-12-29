// The files derived from the brand are committed: this checks that they match their source.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { extname, relative } from 'node:path';
import { test } from 'node:test';
import { outputs } from '../scripts/outputs.ts';

// Git may check text files out with CRLF line endings on Windows.
const text = (content: string | Buffer) => content.toString().replaceAll('\r\n', '\n');

for (const [path, expected] of outputs()) {
  test(`${relative('.', path)} is up to date`, () => {
    const hint = 'run `npm run generate:brand`';
    assert.ok(existsSync(path), hint);
    const actual = readFileSync(path);
    if (extname(path) === '.woff2') assert.ok(actual.equals(expected as Buffer), hint);
    else assert.equal(text(actual), text(expected), hint);
  });
}
