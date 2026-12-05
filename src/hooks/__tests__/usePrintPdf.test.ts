import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { runPrintTask } from '../usePrintPdf';

// Fase 4 — I10/M11: o núcleo testável do `usePrintPdf` (trava de duplo
// clique + erro). O estado React (`isPrinting`/`printError`) é só a
// tradução desse resultado pelo hook — sem jsdom no projeto, o teste de
// render do hook não é possível sem nova dependência; o comportamento
// está coberto aqui, no mesmo código que o hook executa. A abertura em
// nova aba em si (`openPdfInNewTab`) é testada em pdfGenerator.test.ts.
describe('runPrintTask (I10/M11 — fluxo "Imprimir / PDF")', () => {
  beforeEach(() => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('abertura com sucesso retorna "ok" e libera a trava', async () => {
    const open = vi.fn(async () => undefined);
    const inFlight = { current: false };

    expect(await runPrintTask(open, inFlight)).toBe('ok');
    expect(open).toHaveBeenCalledTimes(1);
    expect(inFlight.current).toBe(false);
  });

  it('import dinâmico falhando retorna "error" (antes era silêncio)', async () => {
    const open = vi.fn(async () => {
      throw new Error('chunk indisponível');
    });
    const inFlight = { current: false };

    expect(await runPrintTask(open, inFlight)).toBe('error');
    expect(console.error).toHaveBeenCalled();
    // A trava é liberada mesmo no erro: o usuário pode tentar de novo.
    expect(inFlight.current).toBe(false);
  });

  it('segundo clique com impressão em andamento retorna "busy" e não abre outra aba', async () => {
    const inFlight = { current: false };
    let resolveFirst!: () => void;
    const blockingOpen = vi.fn(
      () => new Promise<void>((resolve) => { resolveFirst = resolve; })
    );
    const first = runPrintTask(blockingOpen, inFlight);
    expect(inFlight.current).toBe(true);

    const secondOpen = vi.fn(async () => undefined);
    expect(await runPrintTask(secondOpen, inFlight)).toBe('busy');
    expect(secondOpen).not.toHaveBeenCalled();
    expect(blockingOpen).toHaveBeenCalledTimes(1);

    resolveFirst();
    expect(await first).toBe('ok');
    expect(inFlight.current).toBe(false);
    // Trava liberada: uma nova impressão volta a funcionar.
    expect(await runPrintTask(secondOpen, inFlight)).toBe('ok');
    expect(secondOpen).toHaveBeenCalledTimes(1);
  });
});
