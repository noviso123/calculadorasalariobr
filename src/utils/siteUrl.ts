export const CANONICAL_ORIGIN =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'https://calculadorasalariobr.com.br';

/**
 * URL de compartilhamento de uma página do site — sempre na origem
 * canônica (Fase 3 — M8). A versão anterior usava `window.location.origin`,
 * então em preview do Vercel ou localhost o link compartilhado apontava
 * para o domínio de preview, não o canônico. As 11 views que usam esta
 * função não precisam mudar.
 */
export function getShareUrl(pathname: string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${CANONICAL_ORIGIN}${normalizedPath}`;
}

/**
 * URL canônica da página atual (mesma origem do `getShareUrl`, com o
 * caminho e a query da navegação — preserva deep links como `?salario=`
 * e descarta o hash). Usada pelos botões de share quando a view não
 * informou um `shareUrl` próprio.
 */
export function getCanonicalPageUrl(): string {
  if (typeof window === 'undefined') return `${CANONICAL_ORIGIN}/`;
  return `${CANONICAL_ORIGIN}${window.location.pathname}${window.location.search}`;
}
