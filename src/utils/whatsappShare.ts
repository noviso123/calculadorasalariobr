import type { SimulationShareData } from '../context/SimulationShareContext';
import { buildShareMessage, SHARE_DISCLAIMER } from './shareMessage';
import { buildGenericPdfRows } from './simulationRows';

/**
 * Limite de linhas de conteúdo (título + bullets) da mensagem do
 * WhatsApp genérico (Fase 2 — M1). O teto antigo, de 9 linhas, cortava
 * conteúdo em silêncio (ex.: "Economia no SAC" do financiamento
 * imobiliário, 12 de 16 linhas nas páginas 2027). Com 15 cabem título
 * + 4 canônicos + 10 rows; acima disso o corte é indicado na última
 * linha ("+ N linhas no site") em vez de sumir sem avisar. A linha do
 * indicador é meta-informação do corte e vai além das 15 de conteúdo.
 * A ordem das linhas é a das views (canônicos primeiro, depois as
 * rows) — o corte atinge as últimas rows, nunca os canônicos.
 */
export const GENERIC_WHATSAPP_MAX_LINES = 15;

/**
 * Janela da trava de duplo clique (Fase 3 — M7): cliques repetidos no
 * WhatsApp dentro de 1 s são ignorados, para um duplo clique não abrir
 * duas abas. Mesmo padrão de `inFlight` do fluxo de PDF (`usePdfDownload`).
 */
export const SHARE_CLICK_DEBOUNCE_MS = 1000;

/**
 * Trava de duplo clique com estado interno: a primeira chamada dentro
 * da janela é aceita e as seguintes são negadas até a janela passar.
 * `now` é injetável para os testes (padrão: `Date.now()`).
 */
export function createShareClickGuard(windowMs: number = SHARE_CLICK_DEBOUNCE_MS): (now?: number) => boolean {
  let lastClickAt = 0;
  let hasClicked = false;
  return (now: number = Date.now()) => {
    if (hasClicked && now - lastClickAt < windowMs) return false;
    hasClicked = true;
    lastClickAt = now;
    return true;
  };
}

export interface GenericWhatsappMessageInput {
  /** Simulação registrada pela view ativa; `null` cai no fallback neutro. */
  simulation: SimulationShareData | null;
  /**
   * Resumo in-view registrado pelo `ShareResultActions` (Fase 3 — H3).
   * Quando existe, a mensagem genérica é IDÊNTICA à in-view
   * (`buildShareMessage`) — as duas superfícies enviam o mesmo texto.
   * Resumo em branco é tratado como ausente (cai para as rows).
   */
  summaryText?: string | null;
  /** URL que o resumo in-view usa no "Simule grátis" (já resolvida). */
  summaryShareUrl?: string | null;
  /** URL da página, para o "Simule grátis" (ou o link do fallback). */
  pageUrl: string;
}

/**
 * Monta o texto do WhatsApp genérico (barra do CalculatorPage) — função
 * pura e testável; o `handleShareWhatsapp` em App.tsx só a chama e abre
 * o `wa.me`.
 *
 * Ordem de resolução (Fase 3 — H3):
 * 1. Com resumo in-view registrado: a mensagem é a do resumo
 *    (`buildShareMessage`) — idêntica à do "Copiar Resumo" e à do
 *    WhatsApp in-view da mesma página.
 * 2. Sem resumo, com simulação: título + canônicos (com os rótulos da
 *    simulação — `grossLabel`/`netLabel` — ou "Bruto"/"Líquido") + rows,
 *    com a mesma dedup do PDF genérico (`buildGenericPdfRows`: a row só
 *    é descartada quando rótulo E valor duplicam um canônico — H1).
 * 3. Sem simulação nem resumo: o fallback neutro ("Confira esta
 *    ferramenta…", sem valores e sem chamar a página de "simulação" —
 *    M9: gerador de senhas, calendário e conversores não simulam nada).
 *
 * Nos três casos o aviso legal vai no fim da mensagem.
 */
export function buildGenericWhatsappMessage({
  simulation,
  summaryText,
  summaryShareUrl,
  pageUrl,
}: GenericWhatsappMessageInput): string {
  if (summaryText && summaryText.trim().length > 0) {
    return buildShareMessage(summaryText, summaryShareUrl ?? pageUrl);
  }
  const lines: string[] = [];
  if (simulation) {
    lines.push(`*${simulation.title}*`);
    const rows = buildGenericPdfRows(simulation, {
      grossLabel: simulation.grossLabel ?? 'Bruto',
      netLabel: simulation.netLabel ?? 'Líquido',
    });
    const bullets = rows.map(([label, value]) => `• ${label}: ${value}`);
    const maxBullets = GENERIC_WHATSAPP_MAX_LINES - 1;
    if (bullets.length > maxBullets) {
      // Última linha indica o corte, com a quantidade que ficou de fora.
      const shown = bullets.slice(0, maxBullets);
      const remaining = bullets.length - shown.length;
      lines.push(...shown, `• + ${remaining} ${remaining === 1 ? 'linha' : 'linhas'} no site`);
    } else {
      lines.push(...bullets);
    }
    lines.push('', `Simule grátis: ${pageUrl}`);
  } else {
    lines.push(`Confira esta ferramenta na Calculadora Salário BR:`, pageUrl);
  }
  lines.push('', SHARE_DISCLAIMER);
  return lines.join('\n');
}
