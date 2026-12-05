# Registro de Testes — Auditoria Total

## Checkpoint Fase 0 + Fase 1 + Fase 2 Inicial (03/12/2026)
- `.\node_modules\.bin\vitest run`: **5 arquivos, 63/63 aprovados**, 0 falhas (`goldenTabelas.test.ts`: 32 casos Anexo A tolerância R$ 0,00 + 250 casos aleatórios independentes tolerância R$ 0,01).
- `.\node_modules\.bin\tsc --noEmit`: 0 erros.
- `.\node_modules\.bin\eslint . --max-warnings 0`: 0 erros, 0 avisos.
- `vite build` + `vite build --ssr src/entry-server.tsx --outDir dist-server` + `node scripts/prerender-ssr.js`: **90/90 rotas HTML** geradas.
- `check-seo.cjs`: `TOTAL: title>60=0, desc>160=0`.
- `check-headings.cjs`: `TOTAL heading skips: 0`.
- **Feito:** Governança `docs/auditoria/`, golden tests, módulos `tabelas/2026` e `tabelas/2027`, `TOTAL_CALCULADORAS=68`, substituições do Anexo B (FAQs exatos 5.300/6.000/6.500/6.700/7.000/7.900, rescisão + justa causa, remoção de buscas genéricas em rotas não-salário, cabeçalhos sem repetição de "2026", privacidade coerente com AdSense/cookies, preset R$ 4.500 em `/tabela-inss-irrf`, OG completo em `/sobre`).
- **Pendente:** Fases 3, 4, 5 e 6 (rotas sazonais de 2027, decisões humanas de `PERGUNTAS.md`, verificação final).
- **Riscos:** Lighthouse CLI indisponível localmente; `index.js` em ~1.05 MB (code-splitting por rota recomendado na Fase 2/3).
