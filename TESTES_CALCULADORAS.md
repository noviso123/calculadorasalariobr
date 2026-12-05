# Testes das Calculadoras e Transição 2026 → 2027 — Evidências Executadas

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

## Suíte Automatizada (`.\node_modules\.bin\vitest run`)
- `src/utils/__tests__/cookieConsent.test.ts`: **5/5 aprovados**
- `src/services/__tests__/audit71.test.ts`: **10/10 aprovados** (valida exclusividade da base oficial 2026 antes da virada e isolamento do comparativo 2027 via `paramsOverride`)
- `src/services/__tests__/taxService.test.ts`: **30/30 aprovados** (INSS 2026 e teto R$ 988,09, IRRF Lei nº 15.270/2025, Salário-Família R$ 67,54, Adicionais CLT, Férias, Seguro-Desemprego R$ 1.621,00–R$ 2.518,65, 13º, Rescisão, Horas Extras, FGTS, PIS/PASEP ano-base 2024 R$ 2.766,00, Custo Patronal, IRPFM e DAS-MEI R$ 86,05)
- `src/services/__tests__/yearTransition.test.ts`: **15/15 aprovados**:
  - **10 cenários obrigatórios da Regra Mestra** (`31/12/2026 23h59`, `01/01/2027 00h00`, `01/01/2027 00h01`, restart em disco, deploy na fronteira com idempotência, falha no monitor oficial, rejeição sem publicação/inconsistente, vigência futura `effectiveFrom`, atualização repetida idempotente e rollback preservando `REGISTRY_2026`).
  - Integridade do comparativo `2026 × 2027` (`12` áreas × `10` campos × `7` classificações) e verificação programática das `90` rotas (`76` calculadoras + `4` institucionais + `3` sazonais + `5` guias + `1` contato + `1` índice de guias).
  - **Blindagem Serverless & Validação Completa (3 novos testes):** rejeição em `validateParameterUpdate` para `irpfTable`, `irRedutor`, `fgtsRules` e `simplesNacional`; idempotência KV e bloqueio anti-loop em modo `ephemeral_tmp` (`shouldTriggerDeployHook`); e sincronização `applyServerRuntimeSnapshot` com revive de `Infinity` pós-virada e bloqueio pré-2027.

**Total observado:** **4 arquivos, 60 testes aprovados, 0 falhas.**

## Verificação de Tipos, Lint, Build SSR, SEO e Monitoramento
- `.\node_modules\.bin\tsc --noEmit`: **0 erros**
- `.\node_modules\.bin\eslint . --max-warnings 0`: **0 erros, 0 avisos**
- `.\node_modules\.bin\vite build` + `.\node_modules\.bin\vite build --ssr src/entry-server.tsx --outDir dist-server` + `node scripts/prerender-ssr.js` + `node scripts/validate-jsonld.mjs`: **90/90 rotas HTML geradas em `dist/`** (com validação estrutural do JSON-LD)
- Auditoria em `dist/`: `check-seo.cjs` -> **`title>60=0, desc>160=0`**; `check-headings.cjs` -> **`TOTAL heading skips: 0`**; banners presentes em **`90/90`** páginas HTML.
