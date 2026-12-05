# Registro de Decisões — Auditoria Total

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

- **[2026-12-03] T-001/T-002:** Mantida a arquitetura atual React + Vite + SSR prerender (`scripts/prerender-ssr.js`), pois todas as 81 rotas já entregam `<h1>` e `<main>` no HTML inicial.
- **[2026-12-03] T-003:** Lighthouse CLI não está instalado no ambiente local Windows; registrado como limitação em `TESTES.md`, mantendo medição de tamanho de bundles JS (`index.js: 1024.2 KB`).
- **[2026-12-03] T-004/T-005:** `tests/golden-tabelas.json` protege os 32 casos do Anexo A com tolerância R$ 0,00 sem alterar a fórmula validada de INSS/IRRF. No caso R$ 6.500,00, o arredondamento intermediário por etapa (`irTabela` 683,10 − `redutor` 113,18 = 569,92) difere em R$ 0,01 do cálculo sem arredondamento intermediário (569,93); preservada a regra existente do app (`569,92` / líquido `5.218,57`) conforme Regra 1. Os módulos `src/config/tabelas/2026.ts` e `src/config/tabelas/2027.ts` derivam de `taxParametersRegistry.ts` para evitar duplicação.
- **[2026-12-03] T-401 (Decisão Humana):** Mantido o e-mail de contato atualmente publicado no site (`jtsatiro@hotmail.com`) por solicitação explícita do proprietário.
- **[2026-12-03] T-301:** Criadas as 3 rotas sazonais `/salario-minimo-2027`, `/tabela-inss-2027` e `/salario-liquido-2027` (`Seasonal2027View.tsx`) com selo `PROJEÇÃO` explícito, adicionadas ao SSR prerender (81 rotas totais) e ao `public/sitemap.xml`.
