import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  build: {
    modulePreload: false,
    rollupOptions: {
      input: {
        popup: 'index.html',
        options: 'options.html',
        background: 'src/background/index.ts'
      },
      output: {
        entryFileNames: 'src/[name]/index.js',
        chunkFileNames: 'src/chunks/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash].[ext]'
      }
    }
  },
  // @ts-ignore
  test: {
    include: ['tests/**/*.test.ts']
  }
})
