import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    emptyOutDir: false,
    rollupOptions: {
      input: {
        content: resolve(import.meta.dirname, 'src/content/index.ts')
      },
      output: {
        format: 'iife',
        entryFileNames: 'src/content/index.js',
        inlineDynamicImports: true
      }
    }
  }
});
