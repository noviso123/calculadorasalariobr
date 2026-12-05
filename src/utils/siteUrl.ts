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
/**
 * Codifica os valores da query de um caminho de compartilhamento
 * (Fase 4 — baixo: `?salario=` sem `encodeURIComponent`). Hoje só
 * números viajam nesses links ("seguro por acidente"); qualquer valor
 * não numérico quebraria a URL. Caminhos sem query não mudam, e valores
 * já seguros (ex.: `5000`) voltam idênticos. Quem monta o link deve
 * passar o valor cru — a codificação é daqui.
 */
function encodeQueryValues(pathname: string): string {
  const queryIndex = pathname.indexOf('?');
  if (queryIndex === -1) return pathname;
  const path = pathname.slice(0, queryIndex);
  const query = pathname.slice(queryIndex + 1);
  const encoded = query
    .split('&')
    .map((pair) => {
      const eqIndex = pair.indexOf('=');
      if (eqIndex === -1) return pair;
      return `${pair.slice(0, eqIndex)}=${encodeURIComponent(pair.slice(eqIndex + 1))}`;
    })
    .join('&');
  return `${path}?${encoded}`;
}

export function getShareUrl(pathname: string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${CANONICAL_ORIGIN}${encodeQueryValues(normalizedPath)}`;
}

/**
 * Link de compartilhamento com deep link de salário (`?salario=`), com o
 * valor codificado — para as views que montam o `shareUrl` com template
 * literal em vez de `getShareUrl` (ex.: `?salario=${salario}`). O
 * destinatário abre a página com o salário já preenchido (`getSavedSalary`).
 */
export function getSalaryShareUrl(pathname: string, salary: number | string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${CANONICAL_ORIGIN}${normalizedPath}?salario=${encodeURIComponent(String(salary))}`;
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
