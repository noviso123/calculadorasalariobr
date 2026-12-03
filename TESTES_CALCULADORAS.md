# Testes das Calculadoras — Evidências Executadas

## Suíte Automatizada (`vitest run`)
- `src/utils/__tests__/cookieConsent.test.ts`: **5/5 aprovados**
- `src/services/__tests__/taxService.test.ts`: **29/29 aprovados**
- `src/services/__tests__/audit71.test.ts`: **8/8 aprovados** (casos zero, salário mínimo R$ 1.741, faixas R$ 2.400 / R$ 3.000 / R$ 4.000 / R$ 5.000 / R$ 7.350 / R$ 8.933,23 / R$ 10.000 / R$ 12.000, Férias R$ 3.000 -> R$ 3.637,90, 13º, FGTS e Seguro-Desemprego)

**Total observado:** **3 arquivos, 42 testes aprovados, 0 falhas.**

## Verificação de Tipos, Lint e Build SSR
- `tsc --noEmit`: **0 erros**
- `eslint . --max-warnings 0`: **0 erros, 0 avisos**
- `vite build` + `vite build --ssr src/entry-server.tsx --outDir dist-server` + `node scripts/prerender-ssr.js`: **71/71 rotas pré-renderizadas** com sucesso.
