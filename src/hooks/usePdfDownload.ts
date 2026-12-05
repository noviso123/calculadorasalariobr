import { useCallback, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { useSimulationShare } from '../context/SimulationShareContext';

/**
 * Caminho único de download de PDF da simulação ativa.
 *
 * Ordem de resolução:
 * 1. A view registrou um gerador próprio via SimulationShareContext
 *    (ex.: holerite, rescisão, 13º) — ele é executado.
 * 2. A view registrou linhas rotuladas — o PDF genérico é gerado com
 *    esses valores reais, sem raspar o DOM.
 * 3. Nenhuma view registrou nada — fallback para a raspagem do DOM
 *    (labels + valores exibidos), mantendo o comportamento anterior
 *    para as demais calculadoras até que também migrem.
 *
 * Toda a geração passa por try/catch, com estado de loading e mensagem
 * de erro para o usuário — o botão nunca falha em silêncio.
 */
export function usePdfDownload(rootRef?: RefObject<HTMLDivElement | null>) {
  const { simulation } = useSimulationShare();
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const downloadPdf = useCallback(async () => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    setIsDownloading(true);
    setError(null);
    try {
      if (simulation?.downloadPdf) {
        await simulation.downloadPdf();
        return;
      }
      const mod = await import('../utils/pdfGenerator');
      const title = simulation?.title ?? document.title ?? 'Simulação';
      const rows: [string, string][] =
        simulation && simulation.rows.length > 0 ? simulation.rows : scrapeDomRows(rootRef?.current ?? null);
      mod.generateGenericSimulationPdf(title, window.location.href, rows.slice(0, 30));
    } catch (err) {
      console.error('[PDF] Falha ao gerar o PDF da simulação', err);
      setError('Não foi possível gerar o PDF. Tente novamente em instantes.');
    } finally {
      inFlightRef.current = false;
      setIsDownloading(false);
    }
  }, [simulation, rootRef]);

  return { downloadPdf, isDownloading, error };
}

/** Fallback legado: extrai labels e valores exibidos no DOM da view. */
function scrapeDomRows(root: HTMLDivElement | null): [string, string][] {
  const rows: [string, string][] = [];
  if (!root) return rows;

  root.querySelectorAll('label').forEach((lbl) => {
    const labelText = lbl.textContent?.trim();
    const container = lbl.parentElement;
    const input = container?.querySelector('input, select') as HTMLInputElement | HTMLSelectElement | null;
    if (labelText && input && input.value !== undefined && input.value !== '') {
      rows.push([labelText.slice(0, 65), String(input.value).slice(0, 45)]);
    }
  });

  root.querySelectorAll('h2, h3').forEach((heading) => {
    const card = heading.parentElement;
    if (!card) return;
    const bigVal = card.querySelector('.text-2xl, .text-3xl, .text-xl');
    if (bigVal && bigVal !== heading && bigVal.textContent) {
      const k = heading.textContent?.trim();
      const v = bigVal.textContent?.trim();
      if (k && v && rows.length < 30) {
        rows.push([k.slice(0, 65), v.slice(0, 45)]);
      }
    }
  });

  return rows;
}
