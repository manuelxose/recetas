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
- Afiliados: recetas, rutinas y guías aceptan `material` (lista de productos). Pon solo productos de los que hable el artículo. Cada uno admite `asin` (10 caracteres, desde la URL de Amazon `/dp/XXXXXXXXXX`). Sin ASIN enlaza a una búsqueda en Amazon.es: funciona, pero convierte peor.
- Imágenes: ponlas en `public/img/` y usa `image: /img/foto.jpg` (1200 px de ancho o más), con `imageAlt` e `imageCredit`. **Sin foto, Google no muestra el rich result de receta.**
- Fotos de stock: las actuales vienen de Unsplash (licencia gratuita, uso comercial) y están listadas con su autor en `scripts/fotos.json`. Para añadir una, agrega su entrada (tipo, slug, id de Unsplash, autor, alt) y ejecuta `node scripts/fotos.mjs <slug>`: descarga el WebP 1200×900 y rellena el frontmatter. Con el tiempo, sustitúyelas por fotos propias (mejor para E-E-A-T).

## Lanzamiento (checklist)

1. **Datos legales:** rellena `titular`, `nif`, `domicilio` y `email` en `src/lib/site.ts` (obligatorio por la LSSI) y escribe la historia real en `sobre-nosotros.astro`.
2. **Hosting:** servidor Contabo con nginx (ver [Despliegue](#despliegue-servidor-contabo--cloudflare)). Ya configurado.
3. **Dominio:** ya en Cloudflare, con `www` redirigido a la raíz en nginx.
4. **Analítica:** activa Cloudflare Web Analytics (sin cookies) y copia el token en `PUBLIC_CF_ANALYTICS_TOKEN`.
5. **Search Console:** verifica el dominio por DNS y envía `https://recetasyejercicio.com/sitemap-index.xml`.
6. **Amazon Afiliados** (afiliados.amazon.es): date de alta, pon tu ID con `gh variable set PUBLIC_AMAZON_TAG --body tu-id-21` y vuelve a desplegar. Sin ID, los enlaces funcionan pero no generan comisión ni se muestran los avisos de afiliado. Tienes 180 días para generar 3 ventas o cierran la cuenta.
7. **Newsletter:** crea un formulario embebido en Brevo o MailerLite (doble opt-in) y pon su URL `action` en `PUBLIC_NEWSLETTER_ACTION`. Verifica que el campo se llame `email`.
8. **AdSense:** solicítalo cuando haya unas 20-30 piezas de contenido propio con fotos (antes suele rechazarse). Tras la aprobación:
   - `PUBLIC_ADSENSE_CLIENT=ca-pub-…`. `ads.txt` se genera solo.
   - Crea un bloque adaptable y pon su ID en `PUBLIC_ADSENSE_SLOT`, o usa solo Anuncios automáticos.
   - **Privacidad y mensajes > Mensaje del RGPD:** actívalo. Es la CMP certificada (TCF v2.2) que Google exige en el EEE. Sin ella apenas verás anuncios.

## Despliegue (servidor Contabo + Cloudflare)

nginx sirve la web desde el VPS de Contabo y Cloudflare hace de DNS y proxy delante.

**Cada push a `main` (incluido el merge de un PR) despliega solo** con `.github/workflows/deploy.yml`: `npm ci`, `npm run check` (un enlace roto o un JSON-LD inválido para el despliegue) y envío de `dist` al servidor. Allí `/usr/local/bin/recetas-deploy` (copia en `deploy/recetas-deploy.sh`) lo deja en `/var/www/recetas/releases/<fecha>-<sha>`, cambia el enlace `current` de forma atómica y conserva las 5 últimas releases. También se puede lanzar a mano desde Actions > Desplegar > Run workflow, o desde tu equipo con `npm run deploy`.

- **Secretos del repo:** `DEPLOY_SSH_KEY` (clave que en `authorized_keys` solo puede ejecutar `recetas-deploy`), `DEPLOY_HOST` y `DEPLOY_KNOWN_HOSTS`.
- **Variables de entorno:** las de `.env.example`, como variables del repo (Settings > Secrets and variables > Actions > Variables) y, para `npm run deploy`, en un `.env` local. Se leen al compilar, así que tras cambiarlas hay que volver a desplegar.
- **Volver atrás:** `ssh contabo`, `ls /var/www/recetas/releases` y apunta `current` a la release anterior con `ln -sfn`.
- **nginx:** `deploy/nginx.conf` → `/etc/nginx/sites-enabled/recetasyejercicio.com.conf` y `deploy/recetas_headers.conf` → `/etc/nginx/snippets/`. HTTP y `www` redirigen (301) a `https://recetasyejercicio.com`, `/_astro/` es inmutable un año e `/img/` una semana. Tras editarlos: súbelos, `nginx -t` y `systemctl reload nginx`.
- **Certificado:** Let's Encrypt por webroot (`/var/www/letsencrypt`), renovación automática con recarga de nginx.
- **Cloudflare:** zona `recetasyejercicio.com` con A `@` y `www` → IP del VPS (con proxy), SSL "Full (strict)" y Email Routing activo (sin reglas: añade direcciones de destino en Correo electrónico > Email Routing). Nameservers en Namecheap: `celeste.ns.cloudflare.com` y `cullen.ns.cloudflare.com`.

Tras cada cambio de plantilla, comprueba una receta en la [prueba de resultados enriquecidos](https://search.google.com/test/rich-results).

## Hoja de ruta de ingresos

| Fase | Tráfico | Acción |
|---|---|---|
| 1 | 0-10k visitas/mes | Publicar 2-3 piezas por semana con long-tail (receta + objetivo + momento del entreno). Afiliados y captación de emails. |
| 2 | 10k+ sesiones/mes | Pasar de AdSense a Journey (Mediavine) o Ezoic: solo hay que tocar `AdSlot.astro` y `Base.astro`. |
| 3 | 50k+ sesiones/mes | Mediavine o Raptive. Lanzar un producto propio (planes de menú y entreno, PDF o suscripción con Stripe) para la lista de email. |
