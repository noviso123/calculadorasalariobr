// Gera `lastmod` por página em public/sitemap.xml a partir do `git log`
// dos arquivos que determinam o conteúdo renderizado de cada rota.
//
// Leva 2 W3 (item 11): o sitemap era estático com lastmod uniforme
// (2026-12-07) nas 91 URLs. Este script recalcula cada lastmod como a
// data do último commit que tocou os arquivos da rota:
//
//   - a view da rota (resolvida a partir das <Route> de src/App.tsx);
//   - src/data/routeGuides.ts, quando a rota tem entrada própria lá;
//   - src/data/guideArticles.ts, para as rotas /guia/*;
//   - os arquivos de src/data/* importados diretamente pela view
//     (ex.: print3dCatalog, brazilHolidays).
//
// Arquivos com alterações ainda não commitadas contam como "hoje": o
// lastmod reflete o conteúdo que vai ao ar no próximo deploy, não o
// último commit. Arquivos sem nenhum commit no histórico mantêm o
// lastmod atual do sitemap (ou hoje, se não houver).
//
// Escopo deliberado: o chrome global (Layout.tsx, SEOContent.tsx, CSS)
// NÃO entra no cálculo — uma mudança no shell mudaria o lastmod de
// todas as rotas ao mesmo tempo e destruiria a granularidade por página.
// Limitação conhecida: a remoção do bloco Person das páginas legais
// (Leva 2 W3, item 10) não aparece no lastmod dessas rotas.
//
// Uso: `npm run sitemap:lastmod` (ou `node scripts/generate-sitemap-lastmod.mjs`).
// O script é idempotente: rodar duas vezes não altera o arquivo.
// Ele NÃO roda no build — é uma etapa manual antes do commit/deploy.
import { execFileSync } from 'node:child_process';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://calculadorasalariobr.vercel.app';
const SITEMAP_PATH = path.join(ROOT, 'public', 'sitemap.xml');
const ROUTES_PATH = path.join(ROOT, 'routes.txt');
const APP_PATH = path.join(ROOT, 'src', 'App.tsx');
const ROUTE_GUIDES_PATH = path.join(ROOT, 'src', 'data', 'routeGuides.ts');
const GUIDE_ARTICLES_REL = 'src/data/guideArticles.ts';

const today = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

const git = (args) => {
  try {
    return execFileSync('git', args, { cwd: ROOT, encoding: 'utf-8' }).trim();
  } catch {
    return '';
  }
};

// Arquivos com alteração não commitada (staged ou working tree).
const dirtyFiles = new Set(
  git(['status', '--porcelain'])
    .split('\n')
    .map((line) => line.slice(3).trim())
    .filter(Boolean),
);

const lastCommitDate = (relPath) => git(['log', '--format=%cs', '-1', '--', relPath]);

const lastmodOf = (relPath, fallback) => {
  if (dirtyFiles.has(relPath)) return today();
  const date = lastCommitDate(relPath);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : fallback;
};

// --- Mapeamento rota → view -------------------------------------------------
// As <Route> de src/App.tsx ficam numa linha cada e trazem o componente
// da view dentro do `element={...}`.
const appSrc = fs.readFileSync(APP_PATH, 'utf-8');
const routeToView = new Map();
for (const line of appSrc.split('\n')) {
  const routeMatch = line.match(/<Route\s+path="([^"]+)"[^>]*>/);
  if (!routeMatch) continue;
  // O componente da view é o último <Xxx ...> dentro de element={...}:
  // as rotas de calculadora aninham a view em <CalculatorPage><XxxView />,
  // e as demais usam <React.Suspense><XxxView /> (o `<React.` não casa
  // no regex, pois exige espaço, `>` ou `/` após o nome).
  const elementPart = line.slice(line.indexOf('element='));
  const viewMatches = [...elementPart.matchAll(/<([A-Z][A-Za-z0-9]*)[\s>/]/g)];
  const viewMatch = viewMatches.at(-1);
  if (!viewMatch) throw new Error(`Rota sem componente de view em App.tsx: ${line.trim()}`);
  routeToView.set(`/${routeMatch[1]}`, viewMatch[1]);
}
// A home é <Route index ...><SalaryView /></...>: sem `path`, mapeada à mão.
routeToView.set('/', 'SalaryView');

const viewFile = (component) => {
  const rel = `src/components/views/${component}.tsx`;
  if (!fs.existsSync(path.join(ROOT, rel))) {
    throw new Error(`Arquivo da view não encontrado: ${rel} (componente ${component})`);
  }
  return rel;
};

// Rotas com entrada própria em ROUTE_GUIDES (chaves de primeiro nível).
const routeGuidesSrc = fs.readFileSync(ROUTE_GUIDES_PATH, 'utf-8');
const guideKeys = new Set([...routeGuidesSrc.matchAll(/^ {2}'([^']+)': \{$/gm)].map((m) => m[1]));

// Arquivos de src/data/* importados diretamente pela view.
const dataImportsOf = (viewRelPath) => {
  const src = fs.readFileSync(path.join(ROOT, viewRelPath), 'utf-8');
  const out = [];
  for (const m of src.matchAll(/from\s+['"](\.\.?\/[^'"]+)['"]/g)) {
    const resolved = path.normalize(path.join(path.dirname(viewRelPath), m[1]));
    if (!resolved.startsWith('src/data/')) continue;
    const withExt = fs.existsSync(path.join(ROOT, resolved))
      ? resolved
      : `${resolved}.ts`;
    if (fs.existsSync(path.join(ROOT, withExt))) out.push(withExt);
  }
  return out;
};

const filesForRoute = (route) => {
  const component = routeToView.get(route);
  if (!component) throw new Error(`Rota sem view em src/App.tsx: ${route}`);
  const files = [viewFile(component)];
  const slug = route.replace(/^\//, '');
  if (guideKeys.has(slug)) files.push('src/data/routeGuides.ts');
  if (component === 'GuideArticleView') files.push(GUIDE_ARTICLES_REL);
  files.push(...dataImportsOf(files[0]));
  return [...new Set(files)];
};

// --- lastmod atual (fallback) ------------------------------------------------
const currentXml = fs.existsSync(SITEMAP_PATH) ? fs.readFileSync(SITEMAP_PATH, 'utf-8') : '';
const currentLastmod = new Map(
  [...currentXml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => [
    new URL(m[1]).pathname,
    m[2],
  ]),
);

// --- Geração ------------------------------------------------------------------
// Preserva a ordem atual do sitemap (ordem de prioridade do portal) e
// acrescenta ao fim qualquer rota de routes.txt que ainda não esteja lá.
// A união tem que fechar exatamente com routes.txt (101 rotas).
const routes = fs
  .readFileSync(ROUTES_PATH, 'utf-8')
  .split('\n')
  .map((l) => l.trim())
  .filter(Boolean);

if (new Set(routes).size !== routes.length) throw new Error('routes.txt tem rotas duplicadas');

const orderedRoutes = [...currentLastmod.keys()];
for (const route of routes) {
  if (!orderedRoutes.includes(route)) orderedRoutes.push(route);
}
const missing = routes.filter((r) => !orderedRoutes.includes(r));
const extra = orderedRoutes.filter((r) => !routes.includes(r));
if (missing.length > 0 || extra.length > 0) {
  throw new Error(
    `sitemap × routes.txt divergem — faltando: ${missing.join(', ') || 'nenhuma'}; extras: ${extra.join(', ') || 'nenhum'}`,
  );
}

const lines = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'];
const report = [];
for (const route of orderedRoutes) {
  const files = filesForRoute(route);
  const fallback = currentLastmod.get(route) ?? today();
  const lastmod = files.map((f) => lastmodOf(f, fallback)).sort().at(-1);
  report.push({ route, lastmod, files });
  const loc = route === '/' ? `${ORIGIN}/` : `${ORIGIN}${route}`;
  lines.push('  <url>', `    <loc>${loc}</loc>`, `    <lastmod>${lastmod}</lastmod>`, '  </url>');
}
lines.push('</urlset>', '');

fs.writeFileSync(SITEMAP_PATH, lines.join('\n'));

const distinct = new Set(report.map((r) => r.lastmod)).size;
console.log(`sitemap.xml: ${report.length} URLs, ${distinct} lastmods distintos.`);
for (const { route, lastmod, files } of report) {
  console.log(`  ${lastmod}  ${route}  (${files.join(', ')})`);
}
