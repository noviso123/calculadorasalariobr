/**
 * Limites de entrada e sanitização central (Fase 1 — H1/H2/M26/M27).
 *
 * Um `-` sozinho ou um valor não-finito digitado num campo NUNCA pode
 * propagar `NaN`/`Infinity` para o estado: `Math.max(0, NaN)` é `NaN`,
 * então o clamp das views não sanitiza. Estes helpers são o ponto único
 * de sanitização usado pelos `onChange` que precisam de teto, e o teto
 * de dígitos do `InputGroup` (`parsePtBrNumberString`) impede o
 * `Infinity` por colagem de ~400 dígitos.
 */

/** Teto de dígitos da parte inteira de um valor digitado (M26). */
export const MAX_INPUT_INTEGER_DIGITS = 15;

/** Teto de prazo dos loops mês a mês (H2): juros compostos. */
export const MAX_LOOP_YEARS = 100;
/** Teto de prazo dos loops mês a mês (H2): poupança e renda fixa. */
export const MAX_LOOP_MONTHS = 1200;
/** Teto de parcelas do loop de valor presente (H2): à vista × parcelas. */
export const MAX_INSTALLMENTS = 360;

/**
 * Converte qualquer entrada em número finito: `NaN`/`Infinity` (ou
 * string inválida) vira o `fallback`. `''` vira `0` (`Number('') === 0`),
 * que é o comportamento histórico de campo vazio.
 */
export function toSafeNumber(value: string | number, fallback = 0): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

/**
 * Sanitiza e trava um valor digitado entre `min` e `max` (inclusive).
 * Usado nos `onChange` de prazo/taxa: nunca devolve `NaN` nem
 * `Infinity`, e nunca passa do teto — o loop que consome o estado não
 * pode travar a aba.
 */
export function clampNumber(
  value: string | number,
  min: number,
  max: number,
  fallback: number,
): number {
  return Math.min(max, Math.max(min, toSafeNumber(value, fallback)));
}
