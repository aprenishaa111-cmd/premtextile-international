// Usage: node scripts/fetch-products.mjs   (Node 18+, run from the project root)
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const PAGE = process.env.PAGE_URL || 'https://premtextile.com/products.html';
const MANIFEST = 'src/data/products.json';
const res = await fetch(PAGE, { signal: AbortSignal.timeout(20000) });
if (!res.ok) throw new Error(`Could not load ${PAGE}: ${res.status}`);
const html = await res.text();
const decode = (s) => s.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'");

const found = new Map(); // url -> alt
const add = (raw, alt = '') => {
  if (!raw || raw.startsWith('data:')) return;
  const url = new URL(decode(raw), PAGE).href;
  if (/logo|favicon|icon|certif|\.svg(\?|$)/i.test(url + ' ' + alt)) return;
  if (!found.get(url)) found.set(url, decode(alt));
};
for (const [tag] of html.matchAll(/<img\b[^>]*>/gi)) {
  const attr = (n) => tag.match(new RegExp(`\\s${n}\\s*=\\s*(["'])(.*?)\\1`, 'i'))?.[2];
  add(attr('data-src') || attr('src'), attr('alt'));
}
for (const m of html.matchAll(/url\((?:&quot;|["'])?([^"')]+?\.(?:jpe?g|png|webp|avif)[^"')]*?)(?:&quot;|["'])?\)/gi)) add(m[1]);

await mkdir('public/products', { recursive: true });
const items = [];
let failed = 0;
for (const [url, alt] of found) {
  const ext = new URL(url).pathname.match(/\.(jpe?g|png|webp|avif)$/i)?.[0].toLowerCase() || '.jpg';
  const name = `product-${String(items.length + 1).padStart(2, '0')}${ext}`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(20000) });
    if (!r.ok || !r.headers.get('content-type')?.startsWith('image/')) throw new Error(`status ${r.status}`);
    await writeFile(`public/products/${name}`, Buffer.from(await r.arrayBuffer()));
    items.push({ src: `products/${name}`, remote: url, alt });
  } catch (e) {
    failed++;
    console.warn(`Failed (using remote URL): ${url} - ${e.message}`);
    items.push({ src: url, remote: url, alt });
  }
}
if (!items.length) throw new Error('No product images found; manifest left unchanged.');

// Keep the curated copy, numbering and order already wired into the manifest.
// A fresh clone (no manifest yet) simply gets the scraped list.
let previous = [];
try {
  const saved = JSON.parse(await readFile(MANIFEST, 'utf8'));
  if (Array.isArray(saved)) previous = saved.filter((entry) => entry && typeof entry.remote === 'string');
} catch {
  // First run: the manifest does not exist yet.
}

const previousByRemote = new Map(previous.map((entry, index) => [entry.remote, { entry, index }]));
const manifest = items.map((fresh) => {
  const existing = previousByRemote.get(fresh.remote)?.entry;
  if (!existing) return fresh;
  return { ...fresh, ...existing, src: fresh.src, remote: fresh.remote, alt: existing.alt || fresh.alt };
});

if (previous.length) {
  const order = new Map(previous.map((entry, index) => [entry.remote, index]));
  const rank = (entry) => (order.has(entry.remote) ? order.get(entry.remote) : Number.MAX_SAFE_INTEGER);
  manifest.sort((a, b) => rank(a) - rank(b));
}

await writeFile(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
console.log(`${items.length} images, ${failed} failed`);
