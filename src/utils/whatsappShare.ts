import type { SimulationShareData } from '../context/SimulationShareContext';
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

export interface GenericWhatsappMessageInput {
  /** Simulação registrada pela view ativa; `null` cai no fallback neutro. */
  simulation: SimulationShareData | null;
  /** Título da página (h1), usado só no fallback sem simulação. */
  fallbackTitle: string;
  /** URL da página, para o "Simule grátis" (ou o link do fallback). */
  pageUrl: string;
}

/**
 * Monta o texto do WhatsApp genérico (barra do CalculatorPage) — função
 * pura e testável; o `handleShareWhatsapp` em App.tsx só a chama e abre
 * o `wa.me`.
 *
 * Com simulação: título + canônicos (com os rótulos da simulação —
 * `grossLabel`/`netLabel` — ou "Bruto"/"Líquido") + rows, com a mesma
 * dedup do PDF genérico (`buildGenericPdfRows`: a row só é descartada
 * quando rótulo E valor duplicam um canônico — H1). Rows com rótulo
 * "líquido" mas valor diferente do canônico (lucro do motorista, lado
 * PJ do comparador, líquido antes da pensão) são mantidas.
 *
 * Sem simulação: o fallback neutro de sempre ("Confira esta simulação
 * (h1)…", sem valores).
 *
 * Nos dois casos o aviso legal vai no fim da mensagem.
 */
export function buildGenericWhatsappMessage({
  simulation,
  fallbackTitle,
  pageUrl,
}: GenericWhatsappMessageInput): string {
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
    lines.push(`Confira esta simulação (${fallbackTitle}) na Calculadora Salário BR:`, pageUrl);
  }
  lines.push('', '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._');
  return lines.join('\n');
}
