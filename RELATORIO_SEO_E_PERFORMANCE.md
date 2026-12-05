# Relatório de SEO e Performance

> Atualização (merge P1/P2, 05/12/2026): inventário atualizado para **90 rotas** — 76 calculadoras + 4 institucionais + 3 sazonais + 5 guias + 1 contato + 1 índice de guias (`src/config/siteMetrics.ts`, fórmula travada por `src/config/__tests__/siteMetrics.test.ts`).

## Auditoria Automatizada em `dist/` (90/90 rotas SSR)
- **Títulos acima de 60 caracteres:** `0` (todas as 90 rotas `<= 60` caracteres)
- **Meta descriptions acima de 160 caracteres:** `0` (todas as 90 rotas `<= 160` caracteres)
- **Saltos de hierarquia de títulos (`H1 -> H3/H4`):** `0` (corrigido em `SEOContent.tsx` e `MakeMoney2027View.tsx`)
- **Sitemap (`public/sitemap.xml`):** 90 URLs válidas
- **`robots.txt`:** aberto para `*` e `Mediapartners-Google`, com `Disallow: /api/`, apontando para o sitemap
- **Favicon:** `/icon-192.png` e `/icon-512.png` configurados em `index.html`

## Performance Mobile (Otimizações Aplicadas)
- Removido `preconnect` concorrente para servidores de anúncio no `<head>` (`index.html`), substituído por `dns-prefetch`.
- Fallback do AdSense ajustado para `3.500ms` após `load` (mantendo carregamento imediato no primeiro toque/clique/scroll).
- *Nota:* uma nova leitura oficial do **PageSpeed Insights** deve ser executada após o eventual merge/deploy em produção para registrar as novas notas de Lighthouse Mobile/Desktop.
