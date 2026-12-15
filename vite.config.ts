import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// base: './' — сайт работает и на GitHub Pages (в подпапке репозитория), и на любом хостинге.
export default defineConfig({
  base: './',
  plugins: [react(), tailwindcss()],
})
