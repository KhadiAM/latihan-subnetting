import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Di-host di GitHub Pages: https://khadiam.github.io/latihan-subnetting/
export default defineConfig({
  base: '/latihan-subnetting/',
  plugins: [react(), tailwindcss()],
})
