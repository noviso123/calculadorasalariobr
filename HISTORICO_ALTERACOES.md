# Histórico de Alterações (Sessão de Auditoria e Regra Mestra 03/12/2026)

- `src/components/SEOContent.tsx`: alinhamento dinâmico completo dos exemplos, FAQs e tabela de referência com a base oficial vigente (`taxService.ts` / `taxConstants.ts`).
- `src/components/views/CompoundInterestView.tsx`: suporte seguro para prazo `0` e taxas/aportes negativos evitados com `Math.max(0, ...)`.
- **Implementação integral da Regra Mestra (Base 2026, Comparativo 2027 e Virada Automática `01/01/2027 00h01 America/Sao_Paulo`):**
  - `src/config/taxParametersRegistry.ts` e `src/config/yearTransitionEngine.ts`: registro central versionado (`REGISTRY_2026` imutável e `REGISTRY_2027`), validação de domínio nas 10 chaves (`validateParameterUpdate`), sincronização segura cliente-servidor (`applyServerRuntimeSnapshot` / `reviveActiveTaxParameters`), fallback para 2026, idempotência, logs e rollback.
  - `src/config/nodeTransitionStorage.ts`: adaptador de persistência em disco para ambiente Node.js sem contaminar o bundle do navegador.
  - `src/config/taxConstants.ts` e `src/services/taxService.ts`: consumo ativo da base oficial `2026` (com `paramsOverride` opcional para simulações comparativas isoladas de `2027`).
  - `src/context/TaxRuntimeContext.tsx`, `src/App.tsx`, `src/components/Layout.tsx`, `index.html`, `src/utils/pdfGenerator.ts` e vistas/dados das 68 calculadoras (incluindo `CreatorIncomeView.tsx` acoplado a `getActiveTaxParameters().meiDas`): unificação para `${ACTIVE_YEAR}`, banners obrigatórios pré e pós-virada, rodapé de vigência e sincronização com `/api/parameters-state`.
  - `src/data/comparative2026x2027.ts`, `src/components/Comparative2026x2027Section.tsx` e `src/components/views/TaxTablesView.tsx`: comparativo completo `2026 × 2027` cobrindo 12 áreas obrigatórias, 10 campos e 7 classificações editoriais separadas.
  - `api/_stateStore.ts`, `api/parameters-state.ts`, `api/transition-cron.ts`, `src/services/officialSourcesMonitor.ts`, `scripts/monitor-official-sources.mjs`, `vercel.json`, `.github/workflows/official-sources-monitor.yml`: persistência Vercel KV / arquivo com guarda anti-loop de deploy hook (`shouldTriggerDeployHook`), monitor de BCB SGS / IBGE / portais gov.br e cron de virada.
  - `src/services/__tests__/audit71.test.ts`, `src/services/__tests__/taxService.test.ts` e `src/services/__tests__/yearTransition.test.ts`: suíte ampliada para **60/60 testes aprovados**.
  - Documentação atualizada: `ARQUITETURA_TRANSICAO_2026_2027.md`, `AUDITORIA_EXECUCAO_71_PAGINAS.md`, `FONTES_E_PARAMETROS_LEGAIS.md`, `TESTES_CALCULADORAS.md` e `HISTORICO_ALTERACOES.md`.

## Atualização — Recuperação P1/P2 (04/12/2026)
- Inventário unificado em `src/config/siteMetrics.ts` com fórmula explícita: 68 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato = **81 rotas**, travada por `src/config/__tests__/siteMetrics.test.ts` (confere `App.tsx` e `scripts/prerender-ssr.js`).
- `displayBaseYear` só vira 2027 quando não há pendências em fallback para 2026; novo campo separado `baseYear` (ano-base do calendário) em `yearTransitionEngine.ts` e `api/parameters-state.ts`.
- DSR com exibição uniforme (`DSR_LABEL` em `src/components/Shared.tsx`); aviso de simplificação do Lucro Presumido (14,33% fixo) em `/comparar`; aviso de câmbio sem data em `/conversor-moedas`.
- Service worker fachada removido (`public/sw.js` e registro em `index.html`); `manifest.json` sem "2027"/"oficial"; `robots.txt` com `Disallow: /api/`; headers de cache HTML em `vercel.json`.
- Acessibilidade: checkboxes `sr-only` com label associado e `aria-live="polite"` nos resultados das 16 calculadoras com checkbox.
- Validação estrutural do JSON-LD no build (`scripts/validate-jsonld.mjs`).

## Atualização — Merge P1/P2 (05/12/2026)
- Inventário atualizado para **90 rotas**: 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).
- 9 rotas novas de intenção: `/guias`, `/salario-bruto-reverso`, `/aposentadoria`, `/aviso-previo`, `/salario-minimo`, `/salario-liquido/2000`, `/3000`, `/5000`, `/10000` (allowlist do `vercel.json`, `sitemap.xml` e `prerender-ssr.js` atualizados).
- OG das 9 rotas novas registrado em `ROUTES_WITH_OWN_OG` (views emitem o próprio OG); títulos das novas views reduzidos para ≤60 caracteres e descrições para ≤160.
- Correção do teste de contagem `massive600Audit.test.ts` (68→76 calculadoras); campo `baseYear` separado de `displayBaseYear` em `yearTransitionEngine.ts`/`taxConstants.ts` (com `BASE_YEAR` como live binding).
