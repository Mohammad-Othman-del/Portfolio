import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// base: './' makes every asset path relative, so the built site works at
// https://mohammad-othman-del.github.io/Portfolio/ (or any other path) unchanged.
export default defineConfig({
  base: './',
  plugins: [react()],
})
