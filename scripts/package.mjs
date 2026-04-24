#!/usr/bin/env node
// Build a Chrome Web Store-ready zip from the dist/ directory.
// Reads the version from package.json and writes savetomd-<version>.zip
// at the repo root. Fails loudly if dist/ is missing or icons are placeholders.

import { readFileSync, statSync, existsSync, createWriteStream, readdirSync } from 'node:fs';
import { resolve, join, relative } from 'node:path';
import { execFileSync } from 'node:child_process';

const root = resolve(new URL('.', import.meta.url).pathname, '..');
const dist = join(root, 'dist');

if (!existsSync(dist)) {
  console.error('[package] dist/ does not exist. Run `npm run build` first.');
  process.exit(1);
}

const requiredFiles = [
  'manifest.json',
  'background.js',
  'content.js',
  'icon-16.png',
  'icon-48.png',
  'icon-128.png',
  'panel/index.html',
  'panel/index.js',
];
for (const f of requiredFiles) {
  const p = join(dist, f);
  if (!existsSync(p)) {
    console.error(`[package] missing required file in dist/: ${f}`);
    process.exit(1);
  }
}

// Sanity-check icons aren't 1x1 placeholders. PNG width lives at bytes 16..19.
for (const size of [16, 48, 128]) {
  const buf = readFileSync(join(dist, `icon-${size}.png`));
  const w = buf.readUInt32BE(16);
  const h = buf.readUInt32BE(20);
  if (w !== size || h !== size) {
    console.error(`[package] icon-${size}.png is ${w}x${h}, expected ${size}x${size}`);
    process.exit(1);
  }
}

const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));
const out = join(root, `savetomd-${pkg.version}.zip`);

// Use system zip; portable across macOS/Linux. Exclude any stray .DS_Store.
execFileSync('zip', ['-r', '-X', out, '.', '-x', '*.DS_Store'], {
  cwd: dist,
  stdio: 'inherit',
});

const size = statSync(out).size;
console.log(`[package] wrote ${relative(root, out)} (${(size / 1024).toFixed(1)} KB)`);
