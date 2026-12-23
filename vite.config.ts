import { svelte } from '@sveltejs/vite-plugin-svelte'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  // Relative asset paths, so the build works in a subfolder and at the root
  // of a domain alike.
  base: './',
  plugins: [svelte()],
})
