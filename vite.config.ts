import { defineConfig } from 'vite';
import adapter from '@sveltejs/adapter-static';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
  plugins: [
    sveltekit({
      adapter: adapter({
        pages: 'build',
        assets: 'build',
        fallback: '404.html',
        precompress: false,
        strict: true
      }),
      alias: {
        '#lib': './src/lib',
        '#lib/*': './src/lib/*'
      },
      preprocess: vitePreprocess(),
      prerender: {
        entries: ['*']
      }
    })
  ]
});
