import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig(({ isSsrBuild }) => ({
  plugins: [react(), tailwindcss()],
  server: {
    host: true,
    port: 5173,
  },
  build: {
    target: 'es2022',
    // W8 F7-1 (revisão 09/12/2026): sourcemaps publicados (12 MB) — nunca
    // são necessários em produção; desligado para client e SSR.
    sourcemap: false,
    rollupOptions: isSsrBuild
      ? {
          input: 'src/entry-server.tsx',
        }
      : {
          output: {
            // codeSplitting (rolldown) no lugar de manualChunks: o manualChunks
            // era ignorado/fundido pelo Rolldown para módulos CJS (o React CJS
            // ia parar dentro de vendor-charts) e o helper __vitePreload ia
            // parar dentro de vendor-pdf — com isso o entry importava
            // vendor-pdf/vendor-charts estaticamente em TODA página (~1,2 MB).
            // Grupos mantidos só para as libs estáticas do entry. jsPDF,
            // Recharts e react-markdown NÃO têm grupo: cada lib é embutida no
            // chunk lazy que a usa (pdfGenerator, CompareChart/PieChartVisual,
            // AIAdvisor) e só baixa quando o recurso é usado.
            codeSplitting: {
              groups: [
                { name: 'vendor-react', test: /[/\\]react[/\\]|[/\\]react-dom[/\\]|[/\\]react-is[/\\]/ },
                { name: 'vendor-router', test: /react-router|react-helmet-async/ },
                { name: 'vendor-ui', test: /lucide-react|clsx|tailwind-merge/ },
              ],
            },
          },
        },
    chunkSizeWarningLimit: 800,
  },
  ssr: {
    noExternal: ['react-router', 'react-router-dom', 'react-helmet-async'],
  },
}));
