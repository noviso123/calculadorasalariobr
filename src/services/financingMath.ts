// Matemática de financiamento e renda fixa — funções puras e
// testáveis, usadas por HomeFinancingView, McmvSimulatorView e
// FixedIncomeView.
//
// M2 (Fase 4): no SFH/SFI e no MCMV as taxas são NOMINAIS ao ano
// (a tabela do MCID diz "São taxas nominais ao ano") e a mensal é
// nominal/12 — convenção Caixa. A conversão efetiva
// (1+aa)^(1/12)−1 subestimava a parcela (Price 280k/360m/10,5%:
// R$ 2.462,62 em vez de R$ 2.561,27).

/**
 * Taxa mensal nominal (convenção Caixa/SFH): taxa anual nominal
 * dividida por 12. NÃO é a conversão efetiva (1+aa)^(1/12)−1.
 */
export function nominalMonthlyRate(annualRatePercent: number): number {
  return annualRatePercent / 100 / 12;
}

/** Parcela fixa da Tabela Price. `monthlyRate` é a taxa mensal (decimal). */
export function priceInstallment(principal: number, monthlyRate: number, months: number): number {
  if (!Number.isFinite(principal) || !Number.isFinite(months) || principal <= 0 || months <= 0) return 0;
  const i = Number.isFinite(monthlyRate) ? monthlyRate : 0;
  if (i <= 0) return principal / months;
  const factor = Math.pow(1 + i, months);
  return (principal * (i * factor)) / (factor - 1);
}

/** 1ª parcela da Tabela SAC (amortização + juros sobre o saldo inicial). */
export function sacFirstInstallment(principal: number, monthlyRate: number, months: number): number {
  if (!Number.isFinite(principal) || !Number.isFinite(months) || principal <= 0 || months <= 0) return 0;
  const i = Number.isFinite(monthlyRate) ? monthlyRate : 0;
  return principal / months + principal * i;
}

/** Última parcela da Tabela SAC (amortização + juros sobre uma amortização). */
export function sacLastInstallment(principal: number, monthlyRate: number, months: number): number {
  if (!Number.isFinite(principal) || !Number.isFinite(months) || principal <= 0 || months <= 0) return 0;
  const i = Number.isFinite(monthlyRate) ? monthlyRate : 0;
  const amort = principal / months;
  return amort + amort * i;
}

// --- IR regressivo da renda fixa (CDB) — M16 (Fase 4) ---
//
// Faixas POR MESES (convenção adotada na tela): até 6 meses 22,5%;
// até 12 meses 20%; até 24 meses 17,5%; acima de 24 meses 15%.
// O cálculo anterior usava dias = meses × 30, o que tratava 12
// meses como 360 dias exatos — 12 meses corridos têm ~365 dias e
// cairiam na faixa de 17,5% pela contagem de dias. A tela declara
// a convenção por meses, e 12 meses = 20%.

/** Alíquota do IR regressivo (decimal) pelo prazo em meses. */
export function regressiveIncomeTaxRateByMonths(months: number): number {
  const m = Math.max(0, Number.isFinite(months) ? months : 0);
  if (m <= 6) return 0.225;
  if (m <= 12) return 0.2;
  if (m <= 24) return 0.175;
  return 0.15;
}
