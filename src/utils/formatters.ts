const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'decimal',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

/**
 * Guard central (Fase 1 — H1, segunda linha de defesa): um valor
 * não-finito NUNCA vira "R$ NaN"/"R$ ∞" na tela, no PDF genérico ou no
 * WhatsApp. O fallback é "R$ 0,00" (não "—"): `formatCurrency` é usada
 * em 78 arquivos e testes existentes esperam o formato monetário.
 * Negativos passam intactos (`Intl` formata "-R$ 1.234,56").
 */
export const formatCurrency = (val: number): string =>
  currencyFormatter.format(Number.isFinite(val) ? val : 0);

export const formatDecimal = (val: number): string =>
  decimalFormatter.format(Number.isFinite(val) ? val : 0);

export const formatPercent = (val: number, fractionDigits = 2): string =>
  `${(Number.isFinite(val) ? val : 0).toFixed(fractionDigits).replace('.', ',')}%`;
