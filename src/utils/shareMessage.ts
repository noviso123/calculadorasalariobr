/**
 * Monta a mensagem de "Copiar Resumo" / "Compartilhar no WhatsApp"
 * (in-view) a partir do `summaryText` da view.
 *
 * Fase 2 (H11): o resumo é estruturado por LINHAS (`\n`) — um bullet por
 * linha. O `split(' | ')` antigo quebrava segmentos que contêm `' | '`
 * dentro deles (ex.: "Impressão 3D (85g | 4h30m)"). Fallback de segurança:
 * textos legados sem `\n` continuam sendo quebrados por `' | '`, para
 * nenhuma view ficar sem bullets durante a migração. Linhas vazias são
 * descartadas — um resumo vazio não gera bullets vazios.
 *
 * Fase 3 (H3): a função vive aqui (util puro, sem React) para o builder
 * do WhatsApp genérico (`utils/whatsappShare.ts`) reutilizá-la — as duas
 * superfícies enviam a MESMA mensagem quando há resumo in-view
 * registrado. `Shared.tsx` re-exporta para os importadores existentes.
 */
export const SHARE_DISCLAIMER =
  '_Estimativa informativa sem valor oficial. Confirme com RH, contador ou instituição responsável._';

export function buildShareMessage(summaryText: string, shareUrl: string): string {
  const segments = summaryText.includes('\n') ? summaryText.split('\n') : summaryText.split(' | ');
  const lines = segments
    .map((item) => item.trim())
    .filter((item) => item.length > 0)
    .map((item) => `• ${item}`)
    .join('\n');
  return lines
    ? `*Calculadora Salário BR*\n${lines}\n\n${SHARE_DISCLAIMER}\nSimule grátis: ${shareUrl}`
    : `*Calculadora Salário BR*\n\n${SHARE_DISCLAIMER}\nSimule grátis: ${shareUrl}`;
}
