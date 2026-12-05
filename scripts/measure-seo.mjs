// Mede SEO no HTML prerenderizado: título, descrição, tags OG, BreadcrumbList e FAQPage.
// Uso: node scripts/measure-seo.mjs [distDir] [routesFile]
// routesFile: um caminho por linha (ex.: measure-after.txt sem as colunas, ou lista simples).
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const distDir = process.argv[2] ?? 'dist';
const routesFile = process.argv[3];

function routesFromFile(path) {
  return readFileSync(path, 'utf8')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => l.split(' | ')[0].trim())
    .filter((r) => r.startsWith('/'));
}

const routes = routesFile ? routesFromFile(routesFile) : [];

function htmlPath(route) {
  if (route === '/') return join(distDir, 'index.html');
  return join(distDir, route.slice(1), 'index.html');
}

function decodeEntities(s) {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/gi, "'")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
}

function count(html, re) {
  return (html.match(re) ?? []).length;
}

function metaContent(html, attr, value) {
  const m = html.match(new RegExp(`<meta[^>]*${attr}="${value}"[^>]*content="([^"]*)"`, 'i'))
    ?? html.match(new RegExp(`<meta[^>]*content="([^"]*)"[^>]*${attr}="${value}"`, 'i'));
  return m ? m[1] : '';
}

const rows = [];
for (const route of routes) {
  const p = htmlPath(route);
  if (!existsSync(p)) {
    rows.push({ route, missing: true });
    continue;
  }
  const html = readFileSync(p, 'utf8');
  const title = decodeEntities((html.match(/<title>([^<]*)<\/title>/i) ?? [])[1] ?? '');
  const desc = decodeEntities(metaContent(html, 'name', 'description'));
  const og = {
    title: count(html, /property="og:title"/gi),
    description: count(html, /property="og:description"/gi),
    url: count(html, /property="og:url"/gi),
    image: count(html, /property="og:image"/gi),
    type: count(html, /property="og:type"/gi),
    site_name: count(html, /property="og:site_name"/gi),
    locale: count(html, /property="og:locale"/gi),
  };
  const bc = count(html, /"@type"\s*:\s*"BreadcrumbList"/g);
  const faq = count(html, /"@type"\s*:\s*"FAQPage"/g);
  const flags = [];
  if (title.length > 60) flags.push(`TITLE>60(${title.length})`);
  if (desc.length > 160) flags.push(`DESC>160(${desc.length})`);
  if (bc > 1) flags.push(`BCx${bc}`);
  if (faq > 1) flags.push(`FAQx${faq}`);
  for (const [k, v] of Object.entries(og)) if (v !== 1) flags.push(`OG:${k}x${v}`);
  rows.push({
    route,
    titleLen: title.length,
    descLen: desc.length,
    title,
    desc,
    ogTitle: decodeEntities(metaContent(html, 'property', 'og:title')),
    ogDesc: decodeEntities(metaContent(html, 'property', 'og:description')),
    ogUrl: metaContent(html, 'property', 'og:url'),
    ogImage: metaContent(html, 'property', 'og:image'),
    ogType: metaContent(html, 'property', 'og:type'),
    og,
    bc,
    faq,
    status: flags.length ? flags.join(' ') : 'ok',
  });
}

for (const r of rows) {
  if (r.missing) { console.log(`${r.route} | MISSING`); continue; }
  console.log(`${r.route} | T=${r.titleLen} D=${r.descLen} | ${r.status} | ${r.title}`);
}
console.log(JSON.stringify(rows, null, 2));
