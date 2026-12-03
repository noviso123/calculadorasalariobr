# Histórico de Alterações (Sessão de Auditoria 03/12/2026)

- `src/components/SEOContent.tsx`: alinhamento exato dos valores de INSS/IRRF/Líquido (`R$ 2.400`, `R$ 3.000`, `R$ 4.000`, `R$ 5.000`, `R$ 10.000`–`R$ 20.000`) e Férias (`R$ 3.637,90`) com `taxService.ts`; correção de `<h3>` para `<h2>` no cabeçalho do guia; ajuste de texto do limite de renda média do PIS/PASEP.
- `src/components/views/CompoundInterestView.tsx`: suporte seguro para prazo `0` e taxas/aportes negativos evitados com `Math.max(0, ...)`.
- `src/services/__tests__/audit71.test.ts`: nova suíte de referência matemática para faixas de 2027, férias, 13º, FGTS e seguro-desemprego.
- Documentos de controle gerados na raiz: `AUDITORIA_EXECUCAO_71_PAGINAS.md`, `MATRIZ_VALIDACAO_71_PAGINAS.md`, `FONTES_E_PARAMETROS_LEGAIS.md`, `TESTES_CALCULADORAS.md`, `RELATORIO_SEO_E_PERFORMANCE.md`, `RELATORIO_FINAL_EXECUCAO.md`, `HISTORICO_ALTERACOES.md`.
