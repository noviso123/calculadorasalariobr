# Auditoria e Execução — 90 Páginas (Calculadora Salário BR)

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

- **Branch de trabalho:** `main` (commit local controlado; sem push e sem deploy automático sem autorização explícita)
- **Data da última atualização:** 2026-12-03
- **Escopo:** 76 calculadoras/ferramentas + 4 páginas institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias = **90 rotas SSR pré-renderizadas** (`src/App.tsx` + `scripts/prerender-ssr.js` + `dist/`)

## Status da Regra Mestra (Base 2026, Comparativo 2027 e Virada Automática)
1. **Base Oficial Exclusiva 2026 (até 31/12/2026 às 23h59 `America/Sao_Paulo`):** CONCLUÍDA. Todas as 68 calculadoras, FAQs dinâmicos, tabelas operacionais e exportação em PDF utilizam exclusivamente parâmetros oficiais de 2026 via `taxParametersRegistry.ts`, `yearTransitionEngine.ts`, `taxConstants.ts` e `taxService.ts` (corrigido também o acoplamento dinâmico do MEI em `CreatorIncomeView.tsx`).
2. **Conteúdo Comparativo 2026 × 2027 (12 áreas × 10 campos × 7 classificações):** CONCLUÍDA (`src/data/comparative2026x2027.ts` + `src/components/Comparative2026x2027Section.tsx` integrado em `/tabela-inss-irrf`).
3. **Virada Automática (`01/01/2027 às 00h01 America/Sao_Paulo`), Fallback, Sincronização e Serverless KV/Anti-Loop:** CONCLUÍDA (`TransitionStateManager` com validação de domínio em todas as 10 chaves, `applyServerRuntimeSnapshot`, `TaxRuntimeContext`, `api/_stateStore.ts` com Vercel KV REST / fallback em arquivo com guarda anti-loop de deploy).
4. **Monitoramento Real de Fontes Oficiais & Cron:** CONCLUÍDA (`src/services/officialSourcesMonitor.ts`, `scripts/monitor-official-sources.mjs`, `api/parameters-state.ts`, `api/transition-cron.ts`, `vercel.json`, `.github/workflows/official-sources-monitor.yml`).
5. **Banners Visíveis nas 90 Rotas:** CONCLUÍDA e verificada em `dist/` (`90/90` arquivos HTML com `Simulações: parâmetros oficiais de 2026.` e `Comparativo: mudanças e previsões para 2027.`).
6. **Testes, Build SSR e Auditoria SEO/Semântica:** CONCLUÍDA:
   - `vitest run`: **4 arquivos, 60 testes aprovados, 0 falhas** (inclui 10 cenários obrigatórios da virada + testes de validação completa das 10 chaves, persistência KV/guarda anti-loop e sincronização cliente-servidor).
   - `tsc --noEmit`: **0 erros**.
   - `eslint . --max-warnings 0`: **0 erros e 0 avisos**.
   - `vite build` + SSR + `prerender-ssr.js`: **90/90 rotas HTML geradas**.
   - Auditoria SEO/Headings sobre os 90 HTMLs em `dist/`: **`title > 60 = 0`**, **`description > 160 = 0`**, **`heading skips = 0`**.
7. **Documentação Operacional:** Atualizados `ARQUITETURA_TRANSICAO_2026_2027.md`, `AUDITORIA_EXECUCAO_71_PAGINAS.md`, `FONTES_E_PARAMETROS_LEGAIS.md`, `TESTES_CALCULADORAS.md` e `HISTORICO_ALTERACOES.md`.
