// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';

export default defineConfig({
  site: 'https://recetasyejercicio.com',
  trailingSlash: 'always',
  integrations: [sitemap()],
  // Fuentes autoalojadas en el build: sin peticiones a Google desde el navegador (RGPD).
  fonts: [
    { provider: fontProviders.google(), name: 'Fraunces', cssVariable: '--font-display', weights: [400, 500], styles: ['normal'], subsets: ['latin'], fallbacks: ['Georgia', 'serif'] },
    { provider: fontProviders.google(), name: 'Figtree', cssVariable: '--font-sans', weights: [400, 500, 600], styles: ['normal'], subsets: ['latin'], fallbacks: ['system-ui', 'sans-serif'] },
  ],
});
