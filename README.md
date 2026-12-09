# recetasyejercicio.com

Web de contenido (Astro, estática) con recetas saludables y rutinas de ejercicio enlazadas entre sí. Se monetiza con AdSense, Amazon Afiliados y una newsletter.

## Desarrollo

```powershell
npm install
npm run dev        # http://localhost:4321
npm run check      # tipos + build + autocomprobación (JSON-LD, enlaces rotos)
```

## Añadir contenido

- Recetas: `src/content/recetas/<slug>.md`. Rutinas: `src/content/rutinas/<slug>.md`. El slug del archivo es la URL.
- Los campos y sus límites están en `src/content.config.ts`. Si falta un campo o un enlace cruzado apunta a un slug inexistente, el build falla.
- Cruce receta↔rutina: basta con declararlo en un lado (`recetas:` en la rutina o `rutinas:` en la receta). Aparece en ambas páginas.
- Afiliados: cada `material` admite `asin` (10 caracteres, desde la URL de Amazon `/dp/XXXXXXXXXX`). Sin ASIN enlaza a una búsqueda en Amazon.es: funciona, pero convierte peor.
- Imágenes: ponlas en `public/img/` y usa `image: /img/foto.jpg` (1200 px de ancho o más), con `imageAlt` e `imageCredit`. **Sin foto, Google no muestra el rich result de receta.**
- Fotos de stock: las actuales vienen de Unsplash (licencia gratuita, uso comercial) y están listadas con su autor en `scripts/fotos.json`. Para añadir una, agrega su entrada (tipo, slug, id de Unsplash, autor, alt) y ejecuta `node scripts/fotos.mjs <slug>`: descarga el WebP 1200×900 y rellena el frontmatter. Con el tiempo, sustitúyelas por fotos propias (mejor para E-E-A-T).

## Lanzamiento (checklist)

1. **Datos legales:** rellena `titular`, `nif`, `domicilio` y `email` en `src/lib/site.ts` (obligatorio por la LSSI) y escribe la historia real en `sobre-nosotros.astro`.
2. **Hosting:** Cloudflare Pages con integración de Git (ver [Despliegue](#despliegue-en-cloudflare-pages)).
3. **Dominio:** en el proyecto de Pages > Dominios personalizados, añade `recetasyejercicio.com` y `www.recetasyejercicio.com`. Si el dominio no está en Cloudflare, añádelo primero como sitio y cambia los nameservers en tu registrador. Redirige `www` a la raíz con una regla de redirección (Reglas > Redirect Rules: `www.recetasyejercicio.com/*` → `https://recetasyejercicio.com/${1}`, 301).
4. **Analítica:** activa Cloudflare Web Analytics (sin cookies) y copia el token en `PUBLIC_CF_ANALYTICS_TOKEN`.
5. **Search Console:** verifica el dominio por DNS y envía `https://recetasyejercicio.com/sitemap-index.xml`.
6. **Amazon Afiliados** (afiliados.amazon.es): date de alta y pon tu ID en `PUBLIC_AMAZON_TAG`. Tienes 180 días para generar 3 ventas o cierran la cuenta.
7. **Newsletter:** crea un formulario embebido en Brevo o MailerLite (doble opt-in) y pon su URL `action` en `PUBLIC_NEWSLETTER_ACTION`. Verifica que el campo se llame `email`.
8. **AdSense:** solicítalo cuando haya unas 20-30 piezas de contenido propio con fotos (antes suele rechazarse). Tras la aprobación:
   - `PUBLIC_ADSENSE_CLIENT=ca-pub-…`. `ads.txt` se genera solo.
   - Crea un bloque adaptable y pon su ID en `PUBLIC_ADSENSE_SLOT`, o usa solo Anuncios automáticos.
   - **Privacidad y mensajes > Mensaje del RGPD:** actívalo. Es la CMP certificada (TCF v2.2) que Google exige en el EEE. Sin ella apenas verás anuncios.

## Despliegue en Cloudflare Pages

Cada push a `main` publica la web y cada rama o PR obtiene una URL de previsualización.

1. Cloudflare > Workers y Pages > Crear > Pages > **Conectar a Git**. Autoriza la app de Cloudflare en GitHub solo para el repo `recetas`.
2. Configuración de compilación:

   | Campo | Valor |
   |---|---|
   | Rama de producción | `main` |
   | Framework | Astro |
   | Comando de compilación | `npm run check` (tests, tipos, build y autocomprobación: un enlace roto o un JSON-LD inválido para el despliegue) |
   | Directorio de salida | `dist` |

   La versión de Node sale de `.node-version` (24); Astro necesita 22.23 o superior.
3. Variables de entorno (Producción y Previsualización): las de `.env.example`. Son públicas y se leen al compilar, así que tras cambiarlas hay que volver a desplegar. Si una falta, esa función simplemente no aparece.
4. `public/_headers` ya fija la caché (`/_astro/*` inmutable, `/img/*` una semana), cabeceras básicas de seguridad y `noindex` en `*.pages.dev` para que Google solo indexe el dominio propio.
5. Tras añadir el dominio (punto 3 del checklist), comprueba una receta en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).

## Hoja de ruta de ingresos

| Fase | Tráfico | Acción |
|---|---|---|
| 1 | 0-10k visitas/mes | Publicar 2-3 piezas por semana con long-tail (receta + objetivo + momento del entreno). Afiliados y captación de emails. |
| 2 | 10k+ sesiones/mes | Pasar de AdSense a Journey (Mediavine) o Ezoic: solo hay que tocar `AdSlot.astro` y `Base.astro`. |
| 3 | 50k+ sesiones/mes | Mediavine o Raptive. Lanzar un producto propio (planes de menú y entreno, PDF o suscripción con Stripe) para la lista de email. |
