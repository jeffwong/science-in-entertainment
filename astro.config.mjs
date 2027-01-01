import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { site } from './src/site.ts';

export default defineConfig({
  site: site.url,
  integrations: [sitemap()],
  image: {
    layout: 'constrained',
    // Every SVG here is our own file. This lets the build turn SVG covers into PNG link previews.
    dangerouslyProcessSVG: true,
  },
});
