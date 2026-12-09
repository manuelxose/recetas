// Descarga las fotos de scripts/fotos.json desde Unsplash (WebP 1200×900 vía su CDN)
// y añade image/imageAlt/imageCredit al frontmatter de cada entrada.
// Uso: node scripts/fotos.mjs [slug...]   (sin slugs = todas; omite las ya descargadas)
import { readFile, writeFile, access } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const fotos = JSON.parse(await readFile(root + 'scripts/fotos.json', 'utf8'));
const solo = process.argv.slice(2);
const OG = 'bowl-pollo-arroz-aguacate';

const exists = (p) => access(p).then(() => true, () => false);

// El endpoint /download cuenta la descarga (lo piden las directrices de Unsplash) y redirige a la imagen original.
async function baseUrl(id) {
  const res = await fetch(`https://unsplash.com/photos/${id}/download`, { redirect: 'manual' });
  const loc = res.headers.get('location');
  if (!loc) throw new Error(`${id}: sin redirección (HTTP ${res.status})`);
  const u = new URL(loc);
  return u.origin + u.pathname;
}

async function bajar(url, dest) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  await writeFile(dest, buf);
  return buf.length;
}

async function frontmatter(f) {
  const path = `${root}src/content/${f.tipo}/${f.slug}.md`;
  const src = await readFile(path, 'utf8');
  const end = src.indexOf('\n---', 3);
  if (!src.startsWith('---') || end < 0) throw new Error(`${path}: frontmatter no encontrado`);
  if (/^image:/m.test(src.slice(0, end))) return;
  const lines = [
    `image: /img/${f.slug}.webp`,
    `imageAlt: ${JSON.stringify(f.alt)}`,
    'imageCredit:',
    `  autor: ${JSON.stringify(f.autor)}`,
    `  url: https://unsplash.com/es/fotos/${f.id}`,
  ];
  await writeFile(path, src.slice(0, end) + '\n' + lines.join('\n') + src.slice(end));
}

let total = 0;
for (const f of fotos) {
  if (solo.length && !solo.includes(f.slug)) continue;
  const dest = `${root}public/img/${f.slug}.webp`;
  const needOg = f.slug === OG && !(await exists(root + 'public/og.jpg'));
  if (!(await exists(dest)) || needOg) {
    const base = await baseUrl(f.id);
    if (!(await exists(dest))) {
      const n = await bajar(`${base}?w=1200&h=900&fit=crop&crop=entropy&fm=webp&q=75`, dest);
      total += n;
      console.log(`${f.slug}.webp  ${(n / 1024).toFixed(0)} KB`);
    }
    if (needOg) {
      const n = await bajar(`${base}?w=1200&h=630&fit=crop&crop=entropy&fm=jpg&q=80`, root + 'public/og.jpg');
      total += n;
      console.log(`og.jpg  ${(n / 1024).toFixed(0)} KB`);
    }
  }
  await frontmatter(f);
}
console.log(`Total descargado: ${(total / 1024 / 1024).toFixed(2)} MB`);
