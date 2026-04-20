import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';
import { manifestPlugin } from './manifest.config';
import { copyFileSync, existsSync, mkdirSync } from 'node:fs';

function copyIconsPlugin() {
  return {
    name: 'copy-icons',
    closeBundle() {
      mkdirSync('dist', { recursive: true });
      for (const size of [16, 48, 128]) {
        const src = `public/icon-${size}.png`;
        if (existsSync(src)) copyFileSync(src, `dist/icon-${size}.png`);
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [preact(), manifestPlugin(), copyIconsPlugin()],
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: false,
    target: 'es2022',
    rollupOptions: {
      input: {
        content: resolve(__dirname, 'src/content/index.ts'),
        background: resolve(__dirname, 'src/background/index.ts'),
        panel: resolve(__dirname, 'src/panel/index.html'),
      },
      output: {
        entryFileNames: (chunk) => (chunk.name === 'panel' ? 'panel/index.js' : '[name].js'),
        chunkFileNames: 'chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
});
