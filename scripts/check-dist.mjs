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

if (errors.length) {
  console.error(`check-dist: ${errors.length} error(es)\n- ${[...new Set(errors)].join('\n- ')}`);
  process.exit(1);
}
console.log(`check-dist OK: ${slugs.length} recetas con JSON-LD válido, sin enlaces internos rotos.`);
