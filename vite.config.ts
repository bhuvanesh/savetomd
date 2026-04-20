import { defineConfig } from 'vite';
import preact from '@preact/preset-vite';
import { resolve } from 'node:path';
import { manifestPlugin } from './manifest.config';

export default defineConfig({
  plugins: [preact(), manifestPlugin()],
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    sourcemap: true,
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
        assetFileNames: (info) => {
          if (info.name?.endsWith('.html')) return 'panel/index.html';
          return 'assets/[name]-[hash][extname]';
        },
      },
    },
  },
});
