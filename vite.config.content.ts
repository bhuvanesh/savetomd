import { defineConfig } from 'vite';
import { resolve } from 'node:path';

export default defineConfig({
  resolve: { alias: { '@': resolve(__dirname, 'src') } },
  build: {
    // emptyOutDir:false — this build runs AFTER the main one and must not wipe it
    emptyOutDir: false,
    outDir: 'dist',
    target: 'es2022',
    sourcemap: false,
    lib: {
      entry: resolve(__dirname, 'src/content/index.ts'),
      formats: ['iife'],
      // The IIFE needs a global name even though we don't attach to window
      name: 'SaveToMD',
      fileName: () => 'content.js',
    },
    rollupOptions: {
      output: {
        // Force everything to inline — no chunks
        inlineDynamicImports: true,
      },
    },
  },
});
