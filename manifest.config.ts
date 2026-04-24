import type { Plugin } from 'vite';
import { writeFileSync, readFileSync, mkdirSync, renameSync, rmdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

export const manifest = {
  manifest_version: 3,
  name: 'SaveToMD',
  version: '1.0.0',
  description: 'Save LinkedIn posts as clean markdown files. One click. No account. No cloud. No telemetry.',
  author: 'Bhuvanesh',
  homepage_url: 'https://github.com/bhuvanesh/savetomd',
  action: { default_title: 'SaveToMD', default_popup: 'panel/index.html' },
  background: { service_worker: 'background.js', type: 'module' },
  content_scripts: [
    {
      matches: ['https://www.linkedin.com/*'],
      js: ['content.js'],
      run_at: 'document_idle',
    },
  ],
  permissions: ['storage', 'downloads'],
  host_permissions: ['https://www.linkedin.com/*'],
  commands: {
    'save-post': {
      suggested_key: { default: 'Ctrl+Shift+S', mac: 'Command+Shift+S' },
      description: 'Save hovered or focused post as markdown',
    },
  },
  icons: { '16': 'icon-16.png', '48': 'icon-48.png', '128': 'icon-128.png' },
// NOTE: `satisfies chrome.runtime.ManifestV3` would be ideal here but
// manifest.config.ts is compiled under tsconfig.node.json which sets
// `types: ["node"]`, so the `chrome` namespace is not in scope for this file.
// The shape is validated at runtime via the manifest plugin.
} as const;

export function manifestPlugin(): Plugin {
  return {
    name: 'savetomd-manifest',
    apply: 'build',
    closeBundle() {
      writeFileSync(resolve('dist/manifest.json'), JSON.stringify(manifest, null, 2));
      // Vite mirrors source dir structure for HTML entries; move to expected location.
      const src = resolve('dist/src/panel/index.html');
      const dest = resolve('dist/panel/index.html');
      if (existsSync(src)) {
        mkdirSync(dirname(dest), { recursive: true });
        renameSync(src, dest);
        // base:'./' generates paths relative to the original src location (dist/src/panel/).
        // After moving one level up to dist/panel/, strip one leading '../' segment so
        // paths resolve correctly from the final location.
        const html = readFileSync(dest, 'utf-8');
        writeFileSync(dest, html.replace(/(src|href)="\.\.\/\.\.\//g, '$1="../'));
        // Remove the now-empty mirrored source dirs
        try { rmdirSync(resolve('dist/src/panel')); } catch { /* ignore */ }
        try { rmdirSync(resolve('dist/src')); } catch { /* ignore */ }
      } else if (!existsSync(dest)) {
        throw new Error(
          `[savetomd-manifest] Expected HTML at ${src} or ${dest} — Vite output structure may have changed`,
        );
      }
    },
  };
}
