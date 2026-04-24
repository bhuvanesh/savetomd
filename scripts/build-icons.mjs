#!/usr/bin/env node
// Rasterize the source SVGs in assets/icon/ to PNG files in public/.
// Uses macOS `sips` (preinstalled). Run after editing the SVGs.

import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';

const root = resolve(new URL('.', import.meta.url).pathname, '..');

const renders = [
  { svg: 'assets/icon/icon-16.svg', size: 16,  out: 'public/icon-16.png'  },
  { svg: 'assets/icon/icon.svg',    size: 48,  out: 'public/icon-48.png'  },
  { svg: 'assets/icon/icon.svg',    size: 128, out: 'public/icon-128.png' },
];

for (const { svg, size, out } of renders) {
  execFileSync('sips', ['-s', 'format', 'png', '-Z', String(size), svg, '--out', out], {
    cwd: root,
    stdio: 'inherit',
  });
}

console.log('[build-icons] regenerated public/icon-{16,48,128}.png');
