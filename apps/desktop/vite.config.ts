import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [tailwindcss(), react()],
  clearScreen: false,
  server: {
    strictPort: true,
  },
  envPrefix: ['VITE_', 'TAURI_ENV_'],
  build: {
    target: 'chrome105',
    minify: !process.env['TAURI_ENV_DEBUG'] ? 'oxc' : false,
    sourcemap: !!process.env['TAURI_ENV_DEBUG'],
  },
})
