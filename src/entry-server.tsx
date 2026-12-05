import React from 'react';
import ReactDOMServer from 'react-dom/server';
import { StaticRouter } from 'react-router-dom';
import { HelmetProvider, HelmetServerState } from 'react-helmet-async';
import App, { preloadAllViews } from './App';

let viewsPreloaded: Promise<unknown> | null = null;

export async function render(url: string) {
  // Pré-carrega os chunks lazy das views antes de renderizar, para os
  // módulos já estarem resolvidos no cache quando o React.lazy os pedir.
  viewsPreloaded ??= (async () => {
    await preloadAllViews();
    // Deixa os microtasks do preload assentarem antes de renderizar.
    await new Promise((resolve) => setTimeout(resolve, 0));
  })();
  await viewsPreloaded;

  const tree = (helmetContext: { helmet?: HelmetServerState }) => (
    <React.StrictMode>
      <HelmetProvider context={helmetContext}>
        <StaticRouter location={url}>
          <App />
        </StaticRouter>
      </HelmetProvider>
    </React.StrictMode>
  );

  // O renderToString não espera Suspense: cada pass dispara os loaders dos
  // React.lazy da rota (payload -1 -> 0) e cai no fallback. Os .then dos lazy
  // rodam como microtasks; após o tick os payloads estão resolvidos e o
  // próximo pass sai com o conteúdo completo. Até 3 passes cobrem lazy
  // aninhado (view -> gráfico/IA, ex.: /fgts). Para quando o HTML não traz
  // mais o aviso de Suspense do React.
  let html = '';
  let helmet: HelmetServerState | undefined;
  for (let attempt = 0; attempt < 3; attempt++) {
    const helmetContext: { helmet?: HelmetServerState } = {};
    html = ReactDOMServer.renderToString(tree(helmetContext));
    helmet = helmetContext.helmet;
    if (!html.includes('Switched to client rendering')) break;
    await new Promise((resolve) => setTimeout(resolve, 0));
  }

  return { html, helmet };
}
