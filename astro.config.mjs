// @ts-check
import { defineConfig, fontProviders } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, existsSync } from 'node:fs';

// Fecha e imagen de cada artículo, leídas de su frontmatter (aquí no hay acceso a las colecciones).
/** @param {any} item */
function conFechaEImagen(item) {
  const md = new URL(`./src/content${new URL(item.url).pathname.replace(/\/$/, '')}.md`, import.meta.url);
  if (!existsSync(md)) return item;
  const cabecera = readFileSync(md, 'utf8').split(/^---\s*$/m)[1];
  /** @param {string} campo */
  const leer = (campo) => cabecera.match(new RegExp(`^${campo}: *(\\S+)`, 'm'))?.[1];
  const imagen = leer('image');
  return {
    ...item,
    lastmod: new Date(leer('actualizado') ?? leer('fecha') ?? '').toISOString(),
    ...(imagen && { img: [{ url: new URL(imagen, item.url).href }] }),
  };
}

export default defineConfig({
  site: 'https://recetasyejercicio.com',
  trailingSlash: 'always',
  integrations: [
    sitemap({
      // Las páginas legales no buscan tráfico: fuera del sitemap, aunque siguen siendo accesibles.
      filter: (url) => !/\/(aviso-legal|privacidad|cookies|afiliados)\/$/.test(url),
      serialize: conFechaEImagen,
      namespaces: { news: false, video: false, xhtml: false, image: true },
    }),
  ],
  // Fuentes autoalojadas en el build: sin peticiones a Google desde el navegador (RGPD).
  fonts: [
    { provider: fontProviders.google(), name: 'Fraunces', cssVariable: '--font-display', weights: [400, 500], styles: ['normal'], subsets: ['latin'], fallbacks: ['Georgia', 'serif'] },
    { provider: fontProviders.google(), name: 'Figtree', cssVariable: '--font-sans', weights: [400, 500, 600], styles: ['normal'], subsets: ['latin'], fallbacks: ['system-ui', 'sans-serif'] },
  ],
});
