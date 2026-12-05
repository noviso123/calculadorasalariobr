import { useCallback, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useSimulationShare, type SimulationShareData } from '../context/SimulationShareContext';
import { buildGenericPdfRows } from '../utils/simulationRows';

// Re-export para os importadores existentes (ex.: os testes do PDF
// genérico): a função vive em utils/simulationRows.ts, onde o builder
// do WhatsApp genérico também a reutiliza.
export { buildGenericPdfRows } from '../utils/simulationRows';

/**
 * Caminho único de download de PDF da simulação ativa.
 *
 * Ordem de resolução:
 * 1. A view registrou um gerador próprio via SimulationShareContext
 *    (ex.: holerite, rescisão, 13º) — ele é executado.
 * 2. A view registrou uma simulação — o PDF genérico é gerado com os
 *    campos canônicos + as linhas rotuladas, sem raspar o DOM.
 * 3. Nenhuma view registrou nada (ou registrou sem nenhum valor) —
 *    fallback para a raspagem do DOM (labels + valores exibidos).
 *
 * O botão "Baixar PDF" só existe quando há simulação registrada
 * (CalculatorPage, em App.tsx): antes do 1º cálculo — ou em rotas sem
 * simulação, como o gerador de senhas — não há botão e, portanto, não
 * há PDF via scrape. O scrape sobrevive só como defesa para o caso
 * limite de uma simulação registrada sem nenhum valor.
 *
 * Toda a geração passa por try/catch, com estado de loading e mensagem
 * de erro para o usuário — o botão nunca falha em silêncio.
 */
export type PdfDownloadResult = 'ok' | 'error' | 'busy';

/**
 * Núcleo testável do fluxo de download (sem estado React): o hook só
 * traduz o resultado em `isDownloading`/`error`. Extraído para os testes
 * cobrirem o que antes só existia dentro do hook — erro no gerador
 * dedicado, falha no import dinâmico, fallback de scrape e a trava de
 * duplo clique (`inFlight` compartilhado com o hook).
 *
 * - `'ok'`: o PDF foi gerado e a entrega iniciada.
 * - `'error'`: o gerador dedicado sinalizou falha (`false`), o import
 *   dinâmico rejeitou, ou o gerador genérico não conseguiu salvar — o
 *   hook mostra a mensagem de erro ao usuário.
 * - `'busy'`: já há um download em andamento — o segundo clique é um
 *   no-op e NÃO vira erro.
 */
export async function executePdfDownload(
  simulation: SimulationShareData | null,
  root: HTMLDivElement | null,
  inFlight: { current: boolean },
  loadPdfGenerator: () => Promise<typeof import('../utils/pdfGenerator')> = () =>
    import('../utils/pdfGenerator')
): Promise<PdfDownloadResult> {
  if (inFlight.current) return 'busy';
  inFlight.current = true;
  try {
    if (simulation?.downloadPdf) {
      const delivered = await simulation.downloadPdf();
      return delivered === false ? 'error' : 'ok';
    }
    const mod = await loadPdfGenerator();
    const title = simulation?.title ?? document.title ?? 'Simulação';
    let rows: [string, string][] = simulation ? buildGenericPdfRows(simulation) : [];
    if (rows.length === 0) {
      rows = scrapeDomRows(root);
    }
    const saved = mod.generateGenericSimulationPdf(title, window.location.href, rows);
    return saved === false ? 'error' : 'ok';
  } catch (err) {
    console.error('[PDF] Falha ao gerar o PDF da simulação', err);
    return 'error';
  } finally {
    inFlight.current = false;
  }
}

export function usePdfDownload(rootRef?: RefObject<HTMLDivElement | null>) {
  const { simulation } = useSimulationShare();
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const downloadPdf = useCallback(async () => {
    if (inFlightRef.current) return;
    setIsDownloading(true);
    setError(null);
    const result = await executePdfDownload(simulation, rootRef?.current ?? null, inFlightRef);
    if (result === 'error') {
      setError('Não foi possível gerar o PDF. Tente novamente em instantes.');
    }
    setIsDownloading(false);
  }, [simulation, rootRef]);

  return { downloadPdf, isDownloading, error };
}

/**
 * Fallback legado: extrai labels e valores exibidos no DOM da view.
 *
 * Endurecido (I6): checkbox/radio nunca entram — o `value` padrão "on"
 * não é um resultado (era ele que gerava as 5 linhas "on" do gerador de
 * senhas); elementos sob `[data-no-pdf]` são ignorados; linhas
 * duplicadas (mesmo rótulo + valor) entram uma única vez. Se nada for
 * encontrado, o gerador genérico emite só título + link — nunca lixo.
 */
export function scrapeDomRows(root: HTMLDivElement | null): [string, string][] {
  const rows: [string, string][] = [];
  if (!root) return rows;
  const seen = new Set<string>();

  const push = (label: string, value: string) => {
    const key = `${label}\n${value}`;
    if (seen.has(key)) return;
    seen.add(key);
    rows.push([label.slice(0, 100), value.slice(0, 80)]);
  };

  root.querySelectorAll('label').forEach((lbl) => {
    if (lbl.closest('[data-no-pdf]')) return;
    const labelText = lbl.textContent?.trim();
    const container = lbl.parentElement;
    const input = container?.querySelector('input, select') as HTMLInputElement | HTMLSelectElement | null;
    if (!labelText || !input || input.closest('[data-no-pdf]')) return;
    // Checkbox/radio não têm valor digitado; selects com valor vazio
    // também não entram. `value === 'on'` é o padrão do checkbox.
    const inputType = (input as HTMLInputElement).type;
    if (inputType === 'checkbox' || inputType === 'radio') return;
    if (input.value === undefined || input.value === '' || input.value === 'on') return;
    push(labelText, String(input.value));
  });

  root.querySelectorAll('h2, h3').forEach((heading) => {
    if (heading.closest('[data-no-pdf]')) return;
    const card = heading.parentElement;
    if (!card) return;
    const bigVal = card.querySelector('.text-2xl, .text-3xl, .text-xl');
    if (!bigVal || bigVal === heading || !bigVal.textContent) return;
    const k = heading.textContent?.trim();
    const v = bigVal.textContent?.trim();
    if (k && v) push(k, v);
  });

  return rows;
}
