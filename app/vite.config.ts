import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'
import { fileURLToPath } from 'node:url'

// https://vite.dev/config/
export default defineConfig({
  base: process.env.GITHUB_PAGES ? '/atlas-des-trouvailles/' : '/',
  plugins: [svelte()],
  resolve: {
    alias: {
      '@data': fileURLToPath(new URL('../data/real', import.meta.url)),
      '@assets-data': fileURLToPath(new URL('../data/assets', import.meta.url)),
    },
  },
  server: {
    fs: { allow: ['..'] },
  },
})
