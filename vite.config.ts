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
    sourcemap: !isSsrBuild,
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (d) =>
            !d.includes('vendor-pdf') &&
            !d.includes('vendor-charts') &&
            !d.includes('vendor-markdown')
        ),
    },
    rollupOptions: isSsrBuild
      ? {
          input: 'src/entry-server.tsx',
        }
      : {
          output: {
            manualChunks(id) {
              if (!id.includes('node_modules')) return undefined;
              if (id.includes('/react/') || id.includes('/react-dom/') || id.includes('/react-is/') || id.includes('\\react\\') || id.includes('\\react-dom\\') || id.includes('\\react-is\\')) {
                return 'vendor-react';
              }
              if (id.includes('react-router') || id.includes('react-helmet-async')) {
                return 'vendor-router';
              }
              if (id.includes('recharts') || id.includes('d3-')) {
                return 'vendor-charts';
              }
              if (id.includes('jspdf') || id.includes('html2canvas') || id.includes('canvg')) {
                return 'vendor-pdf';
              }
              if (id.includes('react-markdown') || id.includes('remark') || id.includes('unified') || id.includes('micromark') || id.includes('mdast') || id.includes('hast')) {
                return 'vendor-markdown';
              }
              if (id.includes('lucide-react') || id.includes('clsx') || id.includes('tailwind-merge')) {
                return 'vendor-ui';
              }
              return undefined;
            },
          },
        },
    chunkSizeWarningLimit: 800,
  },
  ssr: {
    noExternal: ['react-router', 'react-router-dom', 'react-helmet-async'],
  },
}));
