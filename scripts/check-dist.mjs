// Autocomprobación tras `astro build`: JSON-LD de recetas, archivos SEO y enlaces internos rotos.
import { readFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const errors = [];
const fail = (msg) => errors.push(msg);

const htmlFiles = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });

for (const f of ['sitemap-index.xml', 'robots.txt', '404.html']) if (!existsSync(join(dist, f))) fail(`falta ${f}`);

// 1. Cada receta tiene un JSON-LD Recipe válido.
const recetasDir = join(dist, 'recetas');
const slugs = readdirSync(recetasDir).filter((d) => d !== 'categoria' && statSync(join(recetasDir, d)).isDirectory());
if (slugs.length === 0) fail('no se generó ninguna receta');
for (const slug of slugs) {
  const html = readFileSync(join(recetasDir, slug, 'index.html'), 'utf8');
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
  const r = blocks.find((b) => b['@type'] === 'Recipe');
  if (!r) { fail(`${slug}: sin JSON-LD Recipe`); continue; }
  for (const k of ['name', 'description', 'prepTime', 'totalTime', 'recipeYield']) if (!r[k]) fail(`${slug}: Recipe sin ${k}`);
  if (!r.recipeIngredient?.length) fail(`${slug}: Recipe sin ingredientes`);
  if (!r.recipeInstructions?.length) fail(`${slug}: Recipe sin instrucciones`);
  if (!/^PT\d+M$/.test(r.totalTime ?? '')) fail(`${slug}: totalTime no es ISO-8601`);
}

// 2. Ningún enlace interno apunta a una página inexistente.
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const target = join(dist, href);
    const ok = href.endsWith('/') ? existsSync(join(target, 'index.html')) : existsSync(target);
    if (!ok) fail(`${relative(dist, file)}: enlace roto ${href}`);
  }
}

// 3. Enlaces a Amazon: todos marcados como patrocinados y, si hay ID de afiliado, ninguno sin él.
const amazon = htmlFiles(dist).flatMap((file) => [...readFileSync(file, 'utf8').matchAll(/<a [^>]*href="https:\/\/www\.amazon\.es[^>]*>/g)].map(([a]) => ({ a, file: relative(dist, file) })));
const conTag = amazon.filter(({ a }) => /[?&;]tag=[^"&]+/.test(a)).length;
if (conTag && conTag !== amazon.length) fail(`${amazon.length - conTag} enlaces a Amazon sin ID de afiliado`);
for (const { a, file } of amazon) if (!/rel="[^"]*sponsored/.test(a)) fail(`${file}: enlace a Amazon sin rel="sponsored"`);

// 4. El sitemap lleva fecha e imagen en cada artículo, y las imágenes existen.
const sitemap = readFileSync(join(dist, 'sitemap-0.xml'), 'utf8');
for (const [, url] of sitemap.matchAll(/<url>(.*?)<\/url>/gs)) {
  const path = new URL(url.match(/<loc>(.*?)<\/loc>/)[1]).pathname;
  if (!/^\/(recetas|rutinas|guias)\/(?!categoria\/)[^/]+\/$/.test(path)) continue;
  if (!url.includes('<lastmod>')) fail(`sitemap: ${path} sin lastmod`);
  const img = url.match(/<image:loc>(.*?)<\/image:loc>/)?.[1];
  if (!img || !existsSync(join(dist, new URL(img).pathname))) fail(`sitemap: ${path} sin imagen válida`);
}

if (errors.length) {
  console.error(`check-dist: ${errors.length} error(es)\n- ${[...new Set(errors)].join('\n- ')}`);
  process.exit(1);
}
console.log(`check-dist OK: ${slugs.length} recetas con JSON-LD válido, sin enlaces internos rotos.`);
