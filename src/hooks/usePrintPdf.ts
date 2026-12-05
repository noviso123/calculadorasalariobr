import { useCallback, useRef, useState } from 'react';

/**
 * "Imprimir / PDF" — mesmo tratamento do fluxo genérico (`usePdfDownload`):
 * trava de duplo clique, `try/catch` com mensagem visível ao usuário e
 * estado de loading no botão. Antes cada view tinha o handler "nu"
 * (`import(...).then(...)` sem `.catch()`): um import dinâmico falhando
 * era um botão que não fazia nada, e um duplo clique abria duas abas
 * (M11/B4). Usado pelas 4 views com botão próprio de impressão
 * (3D, financiamento imobiliário, MCMV e feriados).
 *
 * O trabalho em si (import dinâmico + `openPdfInNewTab` do pdfGenerator)
 * fica no callback que a view passa — o hook só endurece o fluxo, não
 * redesenha: a abertura em nova aba com fallback de download continua
 * sendo a do `openPdfInNewTab`.
 */

export type PrintTaskResult = 'ok' | 'error' | 'busy';

/**
 * Núcleo testável do fluxo (sem estado React): o hook só traduz o
 * resultado em `isPrinting`/`printError`. `'busy'` é um no-op — o
 * segundo clique NÃO vira erro.
 */
export async function runPrintTask(
  open: () => Promise<void>,
  inFlight: { current: boolean }
): Promise<PrintTaskResult> {
  if (inFlight.current) return 'busy';
  inFlight.current = true;
  try {
    await open();
    return 'ok';
  } catch (err) {
    console.error('[PDF] Falha ao abrir o PDF para impressão', err);
    return 'error';
  } finally {
    inFlight.current = false;
  }
}

export function usePrintPdf() {
  const [isPrinting, setIsPrinting] = useState(false);
  const [printError, setPrintError] = useState<string | null>(null);
  const inFlightRef = useRef(false);

  const printPdf = useCallback(async (open: () => Promise<void>) => {
    if (inFlightRef.current) return;
    setIsPrinting(true);
    setPrintError(null);
    const result = await runPrintTask(open, inFlightRef);
    if (result === 'error') {
      setPrintError('Não foi possível abrir o PDF. Tente novamente em instantes.');
    }
    setIsPrinting(false);
  }, []);

  return { printPdf, isPrinting, printError };
}
