import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  base: './',
  plugins: [tailwind()],
  build: {
    manifest: 'manifest.json',
    rollupOptions: { input: 'src/main.js' }
  }
})
