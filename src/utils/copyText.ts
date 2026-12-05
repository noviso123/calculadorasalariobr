/**
 * Cópia de texto com fallback (Fase 3 — H4).
 *
 * `navigator.clipboard.writeText` é `undefined` em contexto não seguro
 * (HTTP), falha em iOS antigo ou com a permissão negada — e o "Copiar
 * Resumo" falhava em silêncio nesses casos (`catch` vazio). Esta função
 * tenta o clipboard e, se ele não existir ou rejeitar, cai para o
 * fallback clássico (`textarea` temporária + `document.execCommand('copy')`).
 *
 * Os três desfechos são explícitos para o chamador mostrar o estado certo:
 * - `'clipboard'`: copiado pelo clipboard — sucesso.
 * - `'fallback'`: copiado pelo `execCommand` — sucesso.
 * - `'failed'`: nenhum dos dois funcionou — o chamador DEVE mostrar um
 *   erro visível ao usuário (nunca falhar em silêncio).
 *
 * Função pura/testável: as dependências de plataforma são injetáveis
 * (`CopyTextDeps`) — os testes cobrem os três desfechos sem tocar no DOM.
 */
export type CopyOutcome = 'clipboard' | 'fallback' | 'failed';

export interface CopyTextDeps {
  /** Escrita no clipboard; o padrão usa `navigator.clipboard.writeText`. */
  writeToClipboard?: (text: string) => Promise<void>;
  /** Cópia via `execCommand`; o padrão usa `textarea` + `execCommand('copy')`. */
  copyViaExecCommand?: (text: string) => boolean;
}

async function defaultWriteToClipboard(text: string): Promise<void> {
  if (typeof navigator === 'undefined' || !navigator.clipboard?.writeText) {
    throw new Error('clipboard indisponível');
  }
  await navigator.clipboard.writeText(text);
}

function defaultCopyViaExecCommand(text: string): boolean {
  if (typeof document === 'undefined' || typeof document.execCommand !== 'function') return false;
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.setAttribute('readonly', '');
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  try {
    textarea.select();
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    document.body.removeChild(textarea);
  }
}

export async function copyTextWithFallback(text: string, deps: CopyTextDeps = {}): Promise<CopyOutcome> {
  const writeToClipboard = deps.writeToClipboard ?? defaultWriteToClipboard;
  const copyViaExecCommand = deps.copyViaExecCommand ?? defaultCopyViaExecCommand;
  try {
    await writeToClipboard(text);
    return 'clipboard';
  } catch {
    // Clipboard ausente ou negado — tenta o fallback antes de desistir.
  }
  try {
    return copyViaExecCommand(text) ? 'fallback' : 'failed';
  } catch {
    return 'failed';
  }
}
