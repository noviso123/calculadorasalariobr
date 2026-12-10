// Leva 2 W3 (itens 10–13): travas dos quatro itens do RELATORIO-FINAL.md §7.
//   10 — Person JSON-LD só em /sobre; nada de identificação pessoal nas legais.
//   11 — lastmod por página no sitemap (a partir do git log da view/rota).
//   12 — FAQ de suporte em /contato, sem nenhum dado pessoal novo.
//   13 — avisos em /melhores-cartoes-credito e /custo-impressao-3d;
//        "5.570 cidades" em /feriados-nacionais conferido contra o IBGE.
import { describe, expect, it } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { spawnSync } from 'node:child_process';
import { ROUTE_GUIDES } from '../../data/routeGuides';

const ROOT = process.cwd();
const read = (p: string) => fs.readFileSync(path.join(ROOT, p), 'utf-8');
const AUTHOR_NAME = 'Jhonatan Satiro';

const sitemapEntries = () => {
  const xml = read('public/sitemap.xml');
  return [...xml.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map((m) => ({
    path: new URL(m[1]).pathname,
    lastmod: m[2],
  }));
};

describe('Leva 2 W3 — item 10: Person JSON-LD só em /sobre', () => {
  it('GAP-08 (versão estrita): o nome do autor NÃO aparece no Layout nem no grafo global', () => {
    const layout = read('src/components/Layout.tsx');
    expect(layout).not.toContain('GLOBAL_ORG_SCHEMA');
    expect(layout).not.toContain('PERSON_SCHEMA');
    expect(layout).not.toContain(AUTHOR_NAME);
    // O grafo global não recebe mais pathname nem Person condicional.
    expect(layout).toContain('buildGlobalOrgSchema()');
    expect(layout).not.toContain("pathname === '/sobre'");
    // A Organization mantém o founder como referência @id, sem nome.
    expect(layout).toContain("founder: { '@id': 'https://calculadorasalariobr.vercel.app/sobre#autor' }");
  });

  it('GAP-08: o nome do autor existe em exatamente 1 arquivo-fonte (AboutView)', () => {
    const hits: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const full = path.join(dir, entry.name);
        if (entry.isDirectory()) {
          if (entry.name !== '__tests__' && entry.name !== 'node_modules') walk(full);
        } else if (/\.(ts|tsx)$/.test(entry.name)) {
          if (read(path.relative(ROOT, full)).includes(AUTHOR_NAME)) hits.push(path.relative(ROOT, full));
        }
      }
    };
    walk(path.join(ROOT, 'src'));
    expect(hits).toEqual(['src/components/views/AboutView.tsx']);
  });

  it('as páginas legais não trazem o nome do autor no código renderizado', () => {
    for (const view of ['TermsView', 'PrivacyView', 'CookiesPolicyView', 'ContactView']) {
      expect(read(`src/components/views/${view}.tsx`)).not.toContain(AUTHOR_NAME);
    }
  });

  it('/sobre mantém o nome do autor na bio e emite o Person JSON-LD', () => {
    const about = read('src/components/views/AboutView.tsx');
    expect(about).toContain(AUTHOR_NAME);
    expect(about).toContain('Foto de Jhonatan Satiro');
    // O PERSON_SCHEMA vive no chunk do AboutView e é emitido como script próprio.
    expect(about).toContain('const PERSON_SCHEMA = {');
    expect(about).toContain("'@type': 'Person'");
    expect(about).toContain('<script type="application/ld+json">');
    expect(about).toContain("JSON.stringify({ '@context': 'https://schema.org', ...PERSON_SCHEMA })");
  });

  it.skipIf(!fs.existsSync(path.join(ROOT, 'dist', 'sobre', 'index.html')))(
    'GAP-08 (dist): o nome aparece só no chunk do AboutView e no HTML de /sobre',
    () => {
      const assetsDir = path.join(ROOT, 'dist', 'assets');
      const jsFiles = fs.readdirSync(assetsDir).filter((f) => f.endsWith('.js'));
      expect(jsFiles.length).toBeGreaterThan(0);
      const withName = jsFiles.filter((f) =>
        fs.readFileSync(path.join(assetsDir, f), 'utf-8').includes(AUTHOR_NAME),
      );
      // Exatamente 1 chunk JS contém o nome: o do AboutView (lazy).
      expect(withName).toHaveLength(1);
      const chunk = fs.readFileSync(path.join(assetsDir, withName[0]), 'utf-8');
      expect(chunk).toContain('Sobre Nós e Metodologia');
      // /sobre pré-renderizado continua emitindo o Person JSON-LD.
      const sobre = read('dist/sobre/index.html');
      expect(sobre).toContain('"@type":"Person"');
      expect(sobre).toContain(AUTHOR_NAME);
      // Nenhum outro HTML pré-renderizado carrega o Person.
      const otherPerson: string[] = [];
      const walkHtml = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walkHtml(full);
          else if (entry.name === 'index.html' && full !== path.join(ROOT, 'dist', 'sobre', 'index.html')) {
            if (fs.readFileSync(full, 'utf-8').includes('"@type":"Person"')) otherPerson.push(full);
          }
        }
      };
      walkHtml(path.join(ROOT, 'dist'));
      expect(otherPerson).toEqual([]);
    },
  );
});

describe('Leva 2 W3 — item 11: lastmod por página no sitemap', () => {
  it('o script de lastmod existe e tem sintaxe válida', () => {
    expect(fs.existsSync(path.join(ROOT, 'scripts/generate-sitemap-lastmod.mjs'))).toBe(true);
    const check = spawnSync('node', ['--check', 'scripts/generate-sitemap-lastmod.mjs'], {
      cwd: ROOT,
      encoding: 'utf-8',
    });
    expect(check.status).toBe(0);
  });

  it('todas as URLs de routes.txt têm lastmod válido, no passado/hoje, e não é uniforme', () => {
    const entries = sitemapEntries();
    const routes = read('routes.txt').split('\n').map((s) => s.trim()).filter(Boolean);
    expect(entries).toHaveLength(routes.length);
    const today = new Date().toISOString().slice(0, 10);
    const lastmods = new Set<string>();
    for (const { lastmod } of entries) {
      expect(lastmod).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(lastmod <= today).toBe(true);
      expect(lastmod >= '2026-12-05').toBe(true);
      lastmods.add(lastmod);
    }
    // Era uniforme (2026-12-07 nas 91); agora há granularidade por página.
    expect(lastmods.size).toBeGreaterThanOrEqual(3);
  });

  it('as 4 rotas tocadas nesta leva têm o lastmod mais recente do sitemap', () => {
    const entries = sitemapEntries();
    const max = [...entries].map((e) => e.lastmod).sort().at(-1);
    for (const route of ['/contato', '/melhores-cartoes-credito', '/custo-impressao-3d', '/feriados-nacionais']) {
      expect(entries.find((e) => e.path === route)?.lastmod).toBe(max);
    }
  });
});

describe('Leva 2 W3 — item 12: FAQ de suporte em /contato', () => {
  it('a página tem seção visível de FAQ com FAQPage JSON-LD', () => {
    const contact = read('src/components/views/ContactView.tsx');
    expect(contact).toContain('Perguntas frequentes');
    expect(contact).toContain("'@type': 'FAQPage'");
    expect(contact).toContain('O site armazena o que eu digito no formulário de contato?');
    expect(contact).toContain('Como exerço meus direitos previstos na LGPD?');
    expect(contact).toContain('Posso enviar CPF, holerite ou documentos por e-mail?');
  });

  it('o FAQ não acrescenta nenhum dado pessoal (sem telefone, sem e-mail novo)', () => {
    const contact = read('src/components/views/ContactView.tsx');
    const faqsBlock = contact.match(/const CONTACT_FAQS = \[([\s\S]*?)\] as const;/)?.[1] ?? '';
    expect(faqsBlock.length).toBeGreaterThan(0);
    expect(faqsBlock).not.toContain('@');
    expect(faqsBlock).not.toMatch(/\(\d{2}\)\s?\d{4,5}-\d{4}/);
    expect(faqsBlock).not.toContain('telefone');
    expect(faqsBlock).not.toContain('WhatsApp');
  });
});

describe('Leva 2 W3 — item 13: avisos e verificação de número', () => {
  it('/melhores-cartoes-credito avisa que compara categorias, não ofertas', () => {
    const view = read('src/components/views/CreditCardsView.tsx');
    expect(view).toContain('categorias de cartão');
    expect(view).toContain('não ofertas de bancos específicos');
    const faqs = ROUTE_GUIDES['melhores-cartoes-credito']?.faqs ?? [];
    expect(faqs.some((f) => f.q.includes('ofertas reais de bancos'))).toBe(true);
    expect(faqs.some((f) => f.a.includes('compara categorias de cartão'))).toBe(true);
  });

  it('/custo-impressao-3d enquadra a venda de peças como renda extra', () => {
    const view = read('src/components/views/Print3DCostView.tsx');
    expect(view).toContain('Vender peças impressas em 3D é uma forma de');
    expect(view).toContain('renda extra');
    expect(view).toContain('to="/como-ganhar-renda-extra"');
  });

  it('"5.570 cidades" conferido contra o IBGE e com a fonte citada', () => {
    const view = read('src/components/views/NationalHolidaysView.tsx');
    expect(view).toContain('Fonte do total de municípios: IBGE');
    expect(view).toContain('5.568 municípios');
    expect(view).toContain('Fernando de Noronha');
    const faqs = ROUTE_GUIDES['feriados-nacionais']?.faqs ?? [];
    const faq = faqs.find((f) => f.q.includes('Quantos municípios tem o Brasil?'));
    expect(faq).toBeDefined();
    expect(faq?.a).toContain('5.570');
    expect(faq?.a).toContain('IBGE');
  });
});
