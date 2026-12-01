const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const decimalFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'decimal',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatCurrency = (val: number): string => currencyFormatter.format(val);

export const formatDecimal = (val: number): string => decimalFormatter.format(val);

export const formatPercent = (val: number, fractionDigits = 2): string =>
  `${val.toFixed(fractionDigits).replace('.', ',')}%`;
