import type { Plugin } from 'vite';
import { writeFileSync, mkdirSync, renameSync, rmdirSync, existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';

export const manifest = {
  manifest_version: 3,
  name: 'SaveToMD',
  version: '0.1.0',
  description: 'Save LinkedIn posts as markdown — one click, no account, no cloud.',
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
        // Remove the now-empty mirrored source dirs
        try { rmdirSync(resolve('dist/src/panel')); } catch { /* ignore */ }
        try { rmdirSync(resolve('dist/src')); } catch { /* ignore */ }
      }
    },
  };
}
