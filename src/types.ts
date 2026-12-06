export type ViewType =
  | 'salary'
  | 'thirteenth'
  | 'termination'
  | 'vacation'
  | 'consigned'
  | 'consigned_portability'
  | 'compare'
  | 'irpf'
  | 'unemployment'
  | 'overtime'
  | 'fgts'
  | 'pis'
  | 'employer_cost'
  | 'tables';

export type NoticeStatus = 'worked' | 'indemnified' | 'not_fulfilled' | 'waived';

// Hipóteses de extinção do contrato de aprendizagem (CLT, art. 433):
// 'term_end' = término do prazo ou aprendiz completa 24 anos (caput);
// 'poor_performance' = desempenho insuficiente ou inadaptação (inciso I);
// 'serious_offense' = falta disciplinar grave (inciso II, condutas do
// art. 482); 'school_absence' = ausência injustificada à escola com perda
// do ano letivo (inciso III); 'apprentice_request' = a pedido do aprendiz
// (inciso IV); 'dismissal_no_cause' = dispensa sem hipótese legal, antes
// do prazo (fora do art. 433 — leitura predominante: multa de 40% do FGTS
// e indenização do art. 479).
export type ApprenticeTerminationReason =
  | 'term_end'
  | 'poor_performance'
  | 'serious_offense'
  | 'school_absence'
  | 'apprentice_request'
  | 'dismissal_no_cause';
export type InsalubrityGrade = 'none' | 'min' | 'medium' | 'max';

export interface ExtrasInput {
  workload: number;               // Carga Horária Mensal (ex: 220, 200, 180)
  hours50: number;                // Horas Extras 50%
  hours100: number;               // Horas Extras 100%
  hoursNight: number;             // Adicional Noturno (20%)
  hoursStandby: number;           // Sobreaviso (1/3)
  hoursInterjornada: number;      // Interjornada (Supressão intervalo - 50%)
  includeDsr: boolean;            // Calcular DSR automático?
  applyNightHourReduction?: boolean; // Redução da hora noturna urbana (52m30s - Art. 73 CLT)
  // DSR proporcional (Fase 3 — M11): extras ÷ dias úteis × dias de
  // descanso. Padrão 25/5 (equivale ao reflexo fixo de 20% anterior).
  businessDays?: number;          // Dias úteis no mês (padrão 25)
  restDays?: number;              // Dias de descanso no mês (padrão 5)
}

export interface ExtrasBreakdown {
  value50: number;
  value100: number;
  valueNight: number;
  valueStandby: number;
  valueInterjornada: number;
  valueDsr: number;
  total: number;
}

export interface ConsignedInput {
  monthlyInstallment: number; // Valor da parcela mensal
  outstandingBalance: number; // Saldo devedor total (importante para rescisão)
  hasFgtsWarranty: boolean;   // Tem garantia do FGTS?
  fgtsBalance: number;        // Saldo TOTAL do FGTS (para cálculo dos 10% de garantia)
}

export interface SalaryInput {
  grossSalary: number;
  includeDependents: boolean;
  dependents: number;
  // Salário-família (Lei nº 8.213/1991, art. 65): contagem SEPARADA dos
  // dependentes de IRPF. Só filhos/enteados menores de 14 anos (ou inválidos)
  // geram a cota; um dependente de IRPF de 25 anos não gera. Desligado por
  // padrão (includeFamilySalary=false, familySalaryDependents=0) — chamadores
  // que não setarem estes campos não pagam salário-família.
  includeFamilySalary?: boolean;
  familySalaryDependents?: number;
  otherDiscounts: number;
  healthInsurance: number;
  transportVoucherPercent: number;
  includeTransportVoucher: boolean;
  transportDailyCost?: number;
  workDays?: number;
  insalubrityGrade?: InsalubrityGrade;
  hasDangerousness?: boolean;
  // Jovem Aprendiz (Lei nº 10.097/2000; FGTS 2% — Lei nº 8.036/1990,
  // art. 15): só muda a alíquota do FGTS exibida; INSS, IRRF, bruto e
  // líquido são idênticos aos de qualquer empregado CLT com o mesmo bruto.
  isApprentice?: boolean;
  alimony?: number;
  includeExtras: boolean;
  extras: ExtrasInput;
  includeConsigned: boolean;
  consigned: ConsignedInput;
}

export interface ThirteenthInput {
  grossSalary: number;
  monthsWorked: number;
  includeDependents: boolean;
  dependents: number;
  // Jovem Aprendiz (Parte 2): o cálculo não muda (13º proporcional e
  // FGTS 2% — Lei nº 8.036/1990, art. 15); a flag só habilita a nota
  // explicativa na view.
  isApprentice?: boolean;
  // Pensão alimentícia (Fase 3 — M9): dedutível da base do IRRF do 13º
  // (tributação exclusiva, IN RFB 1.500/2014), mesmo padrão do holerite.
  alimony?: number;
  includeExtras: boolean;
  extras: ExtrasInput;
  includeConsigned: boolean;
  consigned: ConsignedInput;
}

export interface TerminationInput {
  grossSalary: number;
  startDate: string;
  endDate: string;
  reason: 'dismissal_no_cause' | 'dismissal_cause' | 'resignation' | 'agreement';
  // Jovem Aprendiz (Parte 2): quando `isApprentice` é verdadeiro, a
  // extinção segue as hipóteses do art. 433 da CLT em vez do motivo CLT
  // genérico acima (que o serviço ignora nesse modo).
  isApprentice?: boolean;
  apprenticeReason?: ApprenticeTerminationReason;
  // Meses restantes até o termo do contrato — só para a indenização do
  // art. 479 CLT na dispensa do aprendiz sem hipótese legal.
  monthsRemainingToTerm?: number;
  noticeStatus: NoticeStatus;
  hasExpiredVacation: boolean;
  expiredVacationCount?: number;
  expiredVacationDouble?: boolean; // Art. 137 CLT (férias vencidas em dobro)
  thirteenthAdvancePaid: boolean;
  includeDependents: boolean;
  dependents: number;
  // Pensão alimentícia (Fase 3 — M9): dedutível da base do IRRF do saldo
  // de salário (a base do 13º, de tributação exclusiva, não a recebe —
  // a pensão é uma obrigação mensal sobre o salário).
  alimony?: number;
  includeExtras: boolean;
  extras: ExtrasInput;
  includeConsigned: boolean;
  consigned: ConsignedInput;
  unemploymentRequestNumber?: 1 | 2 | 3;
  fgtsBalanceOverride?: number;
}

export interface VacationInput {
  grossSalary: number;
  includeDependents: boolean;
  dependents: number;
  // Jovem Aprendiz (Parte 2): o cálculo não muda (férias e 1/3 iguais;
  // FGTS 2% — Lei nº 8.036/1990, art. 15); a flag só habilita a nota
  // explicativa na view (férias escolares, abono e fracionamento).
  isApprentice?: boolean;
  // Pensão alimentícia (Fase 3 — M9): dedutível da base do IRRF das
  // férias (base tributável = férias + 1/3), mesmo padrão do holerite.
  alimony?: number;
  daysTaken: number;
  sellDays: boolean;
  daysSold: number;
  advanceThirteenth: boolean;
  unjustifiedAbsences?: number; // Art. 130 CLT
  includeExtras: boolean;
  extras: ExtrasInput;
  includeConsigned: boolean;
  consigned: ConsignedInput;
}

export interface UnemploymentInput {
  salary1: number;
  salary2: number;
  salary3: number;
  monthsWorked: number;
  /** Meses trabalhados na janela de carência (18m/12m/6m conforme
   * a solicitação) — M3 (Fase 4). Opcional: sem ele, a carência
   * usa `monthsWorked` (comportamento anterior). */
  monthsWorkedRecent?: number;
  requestNumber: 1 | 2 | 3;
}

export interface UnemploymentResult {
  eligible: boolean;
  reasonMessage: string;
  averageSalary: number;
  installmentValue: number;
  parcelsCount: number;
  totalBenefit: number;
}

export interface OvertimeInput {
  grossSalary: number;
  workload: number;
  hours50: number;
  hours100: number;
  hoursNight: number;
  hoursStandby: number;
  hoursInterjornada: number;
  applyNightHourReduction: boolean;
  businessDays: number;
  restDays: number;
  includeDsr: boolean;
  dependents: number;
  // Pensão alimentícia (Fase 3 — M9): dedutível da base do IRRF (nas duas
  // bases do cálculo marginal, como no holerite).
  alimony?: number;
}

export interface OvertimeResult {
  hourlyRate: number;
  value50: number;
  value100: number;
  valueNight: number;
  effectiveNightHours: number;
  valueStandby: number;
  valueInterjornada: number;
  subtotalExtras: number;
  dsrValue: number;
  totalGrossExtras: number;
  additionalInss: number;
  additionalIrpf: number;
  netExtras: number;
  fgtsReflection: number;
  vacationThirdReflection: number;
  thirteenthReflection: number;
  totalLaborImpact: number;
  // Pensão alimentícia descontada na tela (view), fora do cálculo do
  // taxService — mesmo modelo do holerite (`alimonyDiscount` em
  // CalculationResult). O gerador de PDF a subtrai do líquido de extras.
  alimonyDiscount?: number;
}

export interface FgtsInput {
  grossSalary: number;
  currentBalance: number;
  months: number;
  annualInterestPercent: number;
  isApprentice?: boolean;
}

export interface FgtsResult {
  monthlyDeposit: number;
  projectedBalance: number;
  totalDeposited: number;
  totalInterestEarned: number;
  birthdayBracketLabel: string;
  /** Faixa do saque-aniversário sobre o SALDO ATUAL — B5 (Fase 4). */
  birthdayBracketLabelCurrent: string;
  birthdayRatePercent: number;
  birthdayAdditionalParcel: number;
  birthdayWithdrawalCurrent: number;
  birthdayWithdrawalProjected: number;
  fine40Current: number;
  fine20Current: number;
  terminationTotalWithdraw40: number;
  terminationTotalWithdraw20: number;
}

export interface PisPasepInput {
  averageMonthlySalary: number;
  monthsWorkedInBaseYear: number;
  yearsRegistered: number;
  employerReportedEsocial: boolean;
  birthMonth: number;
}

export interface PisPasepResult {
  eligible: boolean;
  failingReasons: string[];
  benefitValue: number;
  parcelsRatioLabel: string;
  paymentMonthLabel: string;
}

export type EmployerTaxRegime = 'simples_i_iii_v' | 'simples_iv' | 'lucro_presumido_real';

export interface EmployerCostInput {
  grossSalary: number;
  regime: EmployerTaxRegime;
  ratPercent: number;
  transportVoucherCompanyCost: number;
  mealVoucherMonthly: number;
  healthPlanMonthly: number;
  otherBenefitsMonthly: number;
}

export interface EmployerCostDetailedResult {
  grossSalary: number;
  inssPatronal: number;
  ratValue: number;
  terceirosValue: number;
  fgtsMonthly: number;
  provision13th: number;
  provisionVacationThird: number;
  chargesOnProvisions: number;
  fgtsFineReserve: number;
  benefitsTotal: number;
  totalChargesAndProvisions: number;
  totalMonthlyCost: number;
  totalAnnualCost: number;
  costMultiplier: number;
  overheadPercent: number;
}

export interface TaxBracket {
  limit: number | null;
  rate: number;
  deduction: number;
}

export interface IrBreakdown {
  salary: number;
  thirteenth: number;
  vacation: number;
  total: number;
}

export interface CalculationResult {
  grossSalary: number;
  insalubrityValue: number;
  dangerousnessValue: number;
  appliedHazardType: 'none' | 'insalubrity' | 'dangerousness';
  alimonyDiscount: number;
  totalExtras: number;
  extrasBreakdown: ExtrasBreakdown;
  inss: number;
  irpf: number;
  // Redutor gradual da Lei nº 15.270/2025 efetivamente aplicado no IRRF
  // (Fase 3 — B13): 0 quando o IRRF é 0 sem redutor (ex.: pensão alta).
  // Opcional até o serviço passar a preenchê-lo; fixtures manuais
  // (ex.: pdfGenerator.test.ts) não precisam declará-lo.
  irRedutor?: number;
  dependentsDeduction: number;
  transportVoucher: number;
  healthInsurance: number;
  otherDiscounts: number;
  familySalary: number;
  // Eco da contagem de dependentes elegíveis ao salário-família efetivamente
  // aplicada (0 quando não aplicável: sem opt-in, sem elegíveis ou acima do
  // teto). Opcional até o serviço passar a preenchê-lo; a view usa o valor
  // informado como fallback enquanto o eco não vem no resultado.
  familySalaryDependents?: number;
  netSalary: number; // Líquido Base (Antes do Consignado)
  totalDiscounts: number;
  effectiveRate: number;
  fgtsMonthly: number;
  // Alíquota de FGTS efetivamente aplicada (0,08 padrão; 0,02 quando
  // isApprentice). Opcional até o serviço passar a preenchê-lo; fixtures
  // manuais não precisam declará-lo (consumidores usam 0,08 como fallback).
  fgtsRateApplied?: number;
  totalConsignableMargin: number;
  availableConsignableMargin: number;
  cardMargin: number;
  consignedDiscount: number;
  finalNetSalary: number; // Líquido Final (Pós Consignado)
}

export interface ThirteenthResult {
  totalGross: number;
  totalExtrasAverage: number;
  extrasBreakdown: ExtrasBreakdown;
  totalNet: number;
  // Pensão alimentícia descontada na tela (view), fora do cálculo do
  // taxService — mesmo modelo do holerite (`alimonyDiscount` em
  // CalculationResult). O gerador de PDF a subtrai do total líquido.
  alimonyDiscount?: number;
  parcel1: {
    value: number;
  };
  parcel2: {
    grossReference: number;
    inss: number;
    irpf: number;
    discountAdvance: number;
    value: number;
    totalConsignableMargin: number;
    availableConsignableMargin: number;
    cardMargin: number;
    consignedDiscount: number;
    finalValue: number;
  };
  finalTotalNet: number;
}

export interface TerminationResult {
  balanceSalary: number;
  noticeWarning: number;
  noticeDeduction: number;
  vacationProportional: number;
  vacationMonths: number;
  vacationPeriodLabel: string;
  vacationExpired: number;
  vacationThird: number;
  thirteenthProportional: number;
  thirteenthMonths: number;
  thirteenthPeriodLabel: string;
  thirteenthAdvanceDeduction: number;
  fgtsFine: number;
  fgtsFineRate: number;
  canWithdrawFgts: boolean;
  fgtsWithdrawRate: number;
  // Indenização do art. 479 CLT (aprendiz, dispensa sem hipótese legal):
  // metade da remuneração até o termo. 0 nos demais casos.
  indemnity479?: number;
  // Alíquota de depósito do FGTS usada na estimativa do saldo (0,08 ou
  // 0,02 no modo aprendiz).
  fgtsRateApplied?: number;
  estimatedFgtsBalance: number;
  totalFgts: number;
  totalGross: number;
  totalExtrasAverage: number;
  extrasBreakdown: ExtrasBreakdown;
  discountInss: number;
  discountIr: number;
  irBreakdown: IrBreakdown;
  totalDiscounts: number;
  totalNet: number;
  totalConsignableMargin: number;
  availableConsignableMargin: number;
  cardMargin: number;
  consignedDiscount: number;
  remainingLoanBalance: number;
  warrantyUsed: number;
  fineUsed: number;
  totalFgtsDeduction: number;
  finalFgtsToWithdraw: number;
  finalNetTermination: number;
  // Pensão alimentícia descontada na tela (view), fora do cálculo do
  // taxService — mesmo modelo do holerite (`alimonyDiscount` em
  // CalculationResult). O gerador de PDF a subtrai do total líquido.
  alimonyDiscount?: number;
  unemploymentEstimate?: {
    eligible: boolean;
    estimatedInstallment: number;
    estimatedParcels: number;
    requestNumber: 1 | 2 | 3;
    reasonMessage: string;
  };
}

export interface VacationResult {
  baseSalary: number;
  entitledDays: number;
  maxDaysSold: number;
  effectiveDaysTaken: number;
  effectiveDaysSold: number;
  vacationGross: number;
  vacationThird: number;
  allowanceGross: number;
  allowanceThird: number;
  advanceThirteenth: number;
  totalGross: number;
  extrasBreakdown: ExtrasBreakdown;
  discountInss: number;
  discountIr: number;
  totalDiscounts: number;
  totalNet: number;
  totalConsignableMargin: number;
  availableConsignableMargin: number;
  cardMargin: number;
  consignedDiscount: number;
  finalNetVacation: number;
  // Pensão alimentícia descontada na tela (view), fora do cálculo do
  // taxService — mesmo modelo do holerite (`alimonyDiscount` em
  // CalculationResult). O gerador de PDF a subtrai do total líquido.
  alimonyDiscount?: number;
}

export enum CalculationStatus {
  IDLE = 'IDLE',
  CALCULATING = 'CALCULATING',
  SUCCESS = 'SUCCESS',
}

export interface AIContext {
  type: 'salary' | 'vacation' | 'thirteenth' | 'termination' | 'irpf' | 'unemployment' | 'overtime' | 'fgts';
  gross: number;
  net: number;
  discounts: number;
  inss: number;
  extras?: number;
  monthsWorked?: number;
  daysTaken?: number;
  terminationReason?: string;
}

export interface IrpfInput {
  grossIncome: number;
  dependents: number;
  alimony: number;
  otherDeductions: number;
  officialPension: number;
}

export type PjRegime = 'mei' | 'simples_nacional_3' | 'simples_nacional_5' | 'lucro_presumido';

export interface PjInput {
  grossMonthly: number;
  regime: PjRegime;
  accountantCost: number;
  otherMonthlyExpenses: number;
  taxRate?: number;
  vacationDaysTarget: number;
  useFactorR?: boolean;
}

export interface PjResult {
  netMonthly: number;
  taxValue: number;
  taxRate: number;
  regimeLabel: string;
  totalMonthlyExpenses: number;
  annualNet: number;
  annualTax: number;
  annualExpenses: number;
  monthlyAverageReal: number;
  meiLimitExceeded: boolean;
  proLaboreGross: number;
  proLaboreInss: number;
  proLaboreIrpf: number;
}

export interface IrpfResult {
  baseSalary: number;
  inssDeduction: number;
  dependentsDeduction: number;
  otherDeductionsTotal: number;
  standardDeduction: number;
  legalBase: number;
  simplifiedBase: number;
  appliedBase: number;
  isSimplifiedBest: boolean;
  deductibleAmount: number;
  preliminaryTax: number;
  redutor2026: number;
  taxValue: number;
  nominalRate: number;
  effectiveRate: number;
  highIncomeMinimumTaxAnnual?: number;
  highIncomeEffectiveRate?: number;
  /** Adicional estimado do IRPF mínimo no ajuste anual (Fase 6 — M22):
   *  mínimo de referência − IRRF anual já pago, piso zero. */
  highIncomeAdditionalTaxAnnual?: number;
  brackets: {
    limit: number;
    rate: number;
    tax: number;
  }[];
}

export interface EmployerCost {
  grossSalary: number;
  inssPatronal: number;
  fgts: number;
  rat: number;
  terceiros: number;
  provision13th: number;
  provisionVacation: number;
  totalCostMonthly: number;
  totalCostAnnual: number;
}

// Anualização CLT (Fase 3 — M10): mesma função para a view de salário
// anual e para o comparador CLT × PJ. O 1/3 de férias entra pelo líquido
// marginal (mês de férias simulado menos o mês normal) e o FGTS por
// 13 + 1/3 meses.
export interface AnnualCltResult {
  grossSalary: number;
  monthlyNet: number;
  thirteenthNet: number;
  vacationThirdNet: number;
  annualGross: number;
  annualNet: number;
  annualFgts: number;
}

export interface ComparisonChartData {
  month: string;
  cltCumulative: number;
  pjCumulative: number;
}
