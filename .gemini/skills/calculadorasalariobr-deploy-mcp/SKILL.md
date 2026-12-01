---
name: calculadorasalariobr-deploy-mcp
description: Workflow completo de validação, build SSR (22 rotas), deploy no GitHub/Vercel e checklist MCP/SEO/AdSense do projeto Calculadora Salário BR.
---

# Calculadora Salário BR — Deploy, SSR & MCP Checklist

Use esta skill sempre que alterar calculadoras, tabelas 2027, rotas, SEO, PWA ou componentes do projeto `calculadorasalariobr`.

## 1. Pré-requisitos de Qualidade (Obrigatório antes do Push)

Execute na raiz do repositório (`calculadorasalariobr`):

```powershell
.\node_modules\.bin\tsc --noEmit
.\node_modules\.bin\eslint . --max-warnings 0
.\node_modules\.bin\vitest run
```

## 2. Build Cliente + SSR (22 Rotas)

```powershell
.\node_modules\.bin\vite build --outDir dist
.\node_modules\.bin\vite build --ssr src/entry-server.tsx --outDir dist-server
node scripts/prerender-ssr.js
```

## 3. Publicação no GitHub e Vercel

O push para `origin/main` dispara automaticamente o deploy de produção no Vercel:

```powershell
git add -A
git commit -m "chore: update site"
git push origin main
```

## 4. Checklist MCP, SEO, PWA e AdSense

- **Rotas & Sitemap:** ao adicionar/remover rota, atualizar `src/App.tsx`, `src/components/Layout.tsx`, `scripts/prerender-ssr.js` e `public/sitemap.xml` (e reenviar `sitemap.xml` no Google Search Console).
- **AdSense:** manter `public/ads.txt`, Consent Mode v2 em `index.html`, `format="auto"`/`"horizontal"`/`"rectangle"` em `AdUnit` e e-mail oficial `jtsatiro@hotmail.com`.
- **PWA:** manter `public/sw.js` registrado em `index.html`, `public/manifest.json` e ícones `public/icon-192.png` e `public/icon-512.png`.
