import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the build works at a GitHub Pages project URL
  // (https://<user>.github.io/<repo>/) and on a custom domain alike.
  base: './',
  plugins: [svelte()],
})
