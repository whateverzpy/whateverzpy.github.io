import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// Keep the official test code and the runtimes it uses to evaluate compiled
// JSX outside the site dependency graph. Imports of @mdx-js/mdx in the tests
// resolve upwards to this project's installed compiler.
const version = '3.1.1';
const commit = '50aa8df0b027c893dec9f97a2b7c51539e9f1a4b';
const digest = 'd129e4454d34916e006445130f4282c0c0adb026691cd0add43ad5bc4b9c7e0e';
const manifest = new URL('./package.json', import.meta.resolve('@mdx-js/mdx'));
assert.equal(JSON.parse(await readFile(manifest, 'utf8')).version, version, 'Update the pinned upstream tests with the MDX compiler');
const pm = process.env.npm_execpath;
assert.ok(pm, 'Run this suite with pnpm run test:mdx');

const cache = fileURLToPath(new URL('../.astro/', import.meta.url));
await mkdir(cache, { recursive: true });
const fixture = await mkdtemp(join(cache, 'mdx-upstream-'));
try {
  const response = await fetch(`https://codeload.github.com/mdx-js/mdx/tar.gz/${commit}`);
  if (!response.ok) throw new Error(`Downloading MDX tests failed: HTTP ${response.status}`);
  const bytes = Buffer.from(await response.arrayBuffer());
  assert.equal(createHash('sha256').update(bytes).digest('hex'), digest, 'Unexpected MDX test archive');
  await writeFile(join(fixture, 'upstream.tar.gz'), bytes);
  const run = { cwd: fixture, stdio: 'inherit' };
  execFileSync('tar', ['-xzf', 'upstream.tar.gz', '--strip-components=3', `mdx-${commit}/packages/mdx/test`], run);

  const dependencies = {
    '@mdx-js/react': version, react: '19.1.1', 'react-dom': '19.1.1',
    hastscript: '9.0.1', 'remark-directive': '4.0.0', 'remark-frontmatter': '5.0.0',
    'rehype-raw': '7.0.0', 'remark-gfm': '4.0.1', 'source-map': '0.7.6',
    vfile: '6.0.3', dlv: '1.1.3',
  };
  await writeFile(join(fixture, 'package.json'), JSON.stringify({ name: 'mdx-upstream-test', private: true, type: 'module', dependencies }));
  const args = ['install', '--ignore-scripts', '--no-frozen-lockfile'];
  if (/\.[cm]?js$/i.test(pm)) execFileSync(process.execPath, [pm, ...args], run);
  else execFileSync(pm, args, run);
  execFileSync(process.execPath, ['--conditions=development', '--enable-source-maps', '--test', 'test/index.js'], run);
} finally {
  assert.equal(dirname(resolve(fixture)), resolve(cache));
  await rm(fixture, { recursive: true, force: true });
}
