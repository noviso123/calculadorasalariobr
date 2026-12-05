# Plano Mestre — Auditoria Total + SEO (calculadorasalariobr.com.br)

- **Data-base:** 03/12/2026
- **Stack detectada (T-001):** React 19 + TypeScript + Vite 8 + Tailwind CSS v4 + `react-router-dom` + `react-helmet-async` + SSR estático via `scripts/prerender-ssr.js` + Vercel Serverless (`api/`).
- **Tabelas legais atuais:** `src/config/taxParametersRegistry.ts` + `src/config/yearTransitionEngine.ts` + `src/config/taxConstants.ts` (a serem expostas também como módulos dedicados `src/config/tabelas/2026.ts` e `src/config/tabelas/2027.ts`).
- **Rotas atuais (T-002):** 90 rotas pré-renderizadas (76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias), todas com `<h1>` e `<main>` no HTML inicial.

## Fases de Execução
- **Fase 0:** Linha de base, `tests/golden-tabelas.json` (32 casos do Anexo A, tolerância R$ 0,00), módulos `tabelas/2026` e `tabelas/2027`, constante `TOTAL_CALCULADORAS`.
- **Fase 1:** Aplicar todas as 12 substituições do Anexo B, corrigir preset `R$ 4.500` em `/tabela-inss-irrf`, aviso de estimativa FGTS em `/rescisao`, teste independente de ≥200 casos aleatórios.
- **Fase 2:** SEO técnico nas 90 rotas (OG completo em `/sobre` e institucionais, `title`/`og:title` consistentes, canonical, `robots.txt`/`sitemap.xml`).
- **Fase 3:** Páginas sazonais dedicadas (`/salario-minimo-2027`, `/tabela-inss-2027`, `/salario-liquido-2027`) com selo `PROJEÇÃO` e chaveamento controlado apenas quando `status = "oficial"`.
- **Fase 4 e 5:** UX/Anúncios sem CLS, privacidade coerente com AdSense/cookies, metodologia/changelog de tabelas e `sameAs` no JSON-LD.
- **Fase 6:** Verificador independente + `docs/auditoria/RELATORIO_FINAL.md`.

## Checklist de Virada 2027 (quando saírem Decreto e Portaria oficiais)
1. Atualizar `src/config/tabelas/2027.ts` e `REGISTRY_2027` (`status: 'OFICIAL_E_VIGENTE'`, `validated: true`, `publishedAt`).
2. Atualizar `tests/golden-tabelas.json` com casos oficiais de 2027 e rodar `vitest run`.
3. Reconstruir SSR (`vite build` + `prerender-ssr.js`), atualizar `lastmod` do `sitemap.xml` e remover selos `PROJEÇÃO`.
