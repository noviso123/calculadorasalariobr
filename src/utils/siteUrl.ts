export const CANONICAL_ORIGIN =
  (import.meta.env.VITE_SITE_URL as string | undefined)?.replace(/\/+$/, '') ||
  'https://calculadorasalariobr.vercel.app';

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
 * Extrai o valor numérico de um salário para validar o deep link (Fase 1
 * — M29). Aceita número ou string pt-BR ("R$ 5.000", "1.234,56"); devolve
 * `NaN` quando não há número válido. Local (não importa o parser de
 * `Shared.tsx`): `siteUrl` é util puro e `Shared` importa contexto React.
 */
function parseSalaryValue(salary: number | string): number {
  if (typeof salary === 'number') return salary;
  const cleaned = salary.replace(/[^\d.,-]/g, '');
  if (!cleaned || !/\d/.test(cleaned)) return NaN;
  const isNegative = cleaned.trim().startsWith('-');
  const digits = cleaned.replace(/-/g, '');
  const sign = isNegative ? '-' : '';
  if (digits.includes(',')) {
    const [intPart, ...decParts] = digits.split(',');
    return Number(`${sign}${intPart.replace(/\./g, '') || '0'}.${decParts.join('')}`);
  }
  const dotParts = digits.split('.');
  if (dotParts.length > 2) return Number(`${sign}${dotParts.join('')}`);
  if (dotParts.length === 2 && dotParts[1].length === 3) {
    return Number(`${sign}${dotParts.join('')}`);
  }
  return Number(`${sign}${digits}`);
}

/**
 * Link de compartilhamento com deep link de salário (`?salario=`), com o
 * valor codificado — para as views que montam o `shareUrl` com template
 * literal em vez de `getShareUrl` (ex.: `?salario=${salario}`). O
 * destinatário abre a página com o salário já preenchido (`getSavedSalary`).
 *
 * Fase 1 (M29): o `?salario=` só é incluído quando o valor é finito e
 * > 0 — antes, um salário `-` gerava o link com "NaN" literal
 * (`?salario=NaN`). Sem valor válido, o link sai sem a query.
 */
export function getSalaryShareUrl(pathname: string, salary: number | string): string {
  const normalizedPath = pathname.startsWith('/') ? pathname : `/${pathname}`;
  const value = parseSalaryValue(salary);
  if (!Number.isFinite(value) || value <= 0) return `${CANONICAL_ORIGIN}${normalizedPath}`;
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
