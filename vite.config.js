import { defineConfig } from 'vite'
import tailwind from '@tailwindcss/vite'

export default defineConfig({
  // public/ é o destino da exportação estática, não uma entrada do tema.
  publicDir: false,
  base: './',
  plugins: [tailwind()],
  build: {
    manifest: 'manifest.json',
    rollupOptions: { input: 'src/main.js' }
  }
})
