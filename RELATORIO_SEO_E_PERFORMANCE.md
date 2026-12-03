# Relatório de SEO e Performance

## Auditoria Automatizada em `dist/` (71/71 rotas SSR)
- **Títulos acima de 60 caracteres:** `0` (todas as 71 rotas `<= 60` caracteres)
- **Meta descriptions acima de 160 caracteres:** `0` (todas as 71 rotas `<= 160` caracteres)
- **Saltos de hierarquia de títulos (`H1 -> H3/H4`):** `0` (corrigido em `SEOContent.tsx` e `MakeMoney2027View.tsx`)
- **Sitemap (`public/sitemap.xml`):** 71 URLs válidas
- **`robots.txt`:** aberto para `*` e `Mediapartners-Google`, apontando para o sitemap
- **Favicon:** `/icon-192.png` e `/icon-512.png` configurados em `index.html`

## Performance Mobile (Otimizações Aplicadas)
- Removido `preconnect` concorrente para servidores de anúncio no `<head>` (`index.html`), substituído por `dns-prefetch`.
- Fallback do AdSense ajustado para `3.500ms` após `load` (mantendo carregamento imediato no primeiro toque/clique/scroll).
- *Nota:* uma nova leitura oficial do **PageSpeed Insights** deve ser executada após o eventual merge/deploy em produção para registrar as novas notas de Lighthouse Mobile/Desktop.
