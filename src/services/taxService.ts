import {
  CalculationResult,
  SalaryInput,
  ThirteenthInput,
  ThirteenthResult,
  TerminationInput,
  TerminationResult,
  ExtrasInput,
  ExtrasBreakdown,
  VacationInput,
  VacationResult,
  ConsignedInput,
  PjInput,
  PjResult,
  IrpfInput,
  IrpfResult,
  EmployerCost,
  UnemploymentInput,
  UnemploymentResult,
  OvertimeInput,
  OvertimeResult,
  FgtsInput,
  FgtsResult,
  PisPasepInput,
  PisPasepResult,
  EmployerCostInput,
  EmployerCostDetailedResult,
  AnnualCltResult,
} from '../types';
import {
  INSALUBRITY_RATES,
  DANGEROUSNESS_RATE,
  NIGHT_HOUR_REDUCTION_FACTOR,
  SimplesBracket,
} from '../config/taxConstants';
import { ActiveTaxParameters, getActiveTaxParameters } from '../config/yearTransitionEngine';

const nonNegative = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

const roundHelper = (value: number): number => {
  return Math.round((value + 1e-9) * 100) / 100;
};

// ============================================================================
// IRPF UNIFICADO — Lei nº 15.270/2025 (Tabela Progressiva + Redutor)
// ============================================================================
const calculateProgressiveIr = (
  base: number,
  params: ActiveTaxParameters
): { tax: number; rate: number; deduction: number } => {
  const safeBase = nonNegative(base);
  for (const bracket of params.irpfBrackets) {
    if (safeBase <= bracket.limit) {
      const tax = Math.max(0, safeBase * bracket.rate - bracket.deduction);
      return { tax, rate: bracket.rate, deduction: bracket.deduction };
    }
  }
  const last = params.irpfBrackets[params.irpfBrackets.length - 1];
  return {
    tax: Math.max(0, safeBase * last.rate - last.deduction),
    rate: last.rate,
    deduction: last.deduction,
  };
};

export const calculateIrRedutor = (
  preliminaryTax: number,
  grossTaxableIncome: number,
  paramsOverride?: ActiveTaxParameters
): number => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const safeGross = nonNegative(grossTaxableIncome);
  const safeTax = nonNegative(preliminaryTax);
  if (safeGross <= 0 || safeTax <= 0) return 0;

  if (safeGross <= params.irExemptionLimit) {
    return roundHelper(Math.min(safeTax, params.irMaxRedutor));
  }

  if (safeGross <= params.irTransitionCeiling) {
    const rawRedutor = params.irRedutorConstant - params.irRedutorFactor * safeGross;
    return roundHelper(Math.min(safeTax, Math.max(0, rawRedutor)));
  }

  return 0;
};

export const calculateIrpfOnly = (
  taxableBase: number,
  grossForTransition: number,
  paramsOverride?: ActiveTaxParameters
): number => {
  return calculateIrpfBreakdown(taxableBase, grossForTransition, paramsOverride).tax;
};

// Decompõe o IRRF mensal em imposto preliminar, redutor (Lei nº
// 15.270/2025) e imposto devido — o redutor efetivo é exposto para o
// holerite condicionar o banner "Redutor Gradual aplicado" (Fase 3 — B13).
export const calculateIrpfBreakdown = (
  taxableBase: number,
  grossForTransition: number,
  paramsOverride?: ActiveTaxParameters
): { preliminaryTax: number; redutor: number; tax: number } => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const safeGross = nonNegative(grossForTransition);
  if (safeGross <= 0) return { preliminaryTax: 0, redutor: 0, tax: 0 };

  // Etapa 1: Melhor opção entre Deduções Legais e Desconto Simplificado (R$ 607,20)
  const taxLegal = calculateProgressiveIr(taxableBase, params).tax;
  const baseSimplified = Math.max(0, safeGross - params.simplifiedDiscountValue);
  const taxSimplified = calculateProgressiveIr(baseSimplified, params).tax;
  const preliminaryTax = Math.min(taxLegal, taxSimplified);

  // Etapa 2: Redutor Lei nº 15.270/2025 sobre o rendimento tributável bruto
  const redutor = calculateIrRedutor(preliminaryTax, safeGross, params);

  return {
    preliminaryTax: roundHelper(preliminaryTax),
    redutor,
    tax: roundHelper(Math.max(0, preliminaryTax - redutor)),
  };
};

// Adicionais de insalubridade/periculosidade: CLT Art. 193 §2º proíbe a
// acumulação simultânea — prevalece o maior (o holerite e a view de
// adicional noturno usam a mesma regra; Fase 3 — M7).
export const pickHazardAddition = (
  rawInsalubrity: number,
  rawDangerousness: number
): {
  insalubrityValue: number;
  dangerousnessValue: number;
  appliedHazardType: 'none' | 'insalubrity' | 'dangerousness';
} => {
  const safeInsalubrity = nonNegative(rawInsalubrity);
  const safeDangerousness = nonNegative(rawDangerousness);
  if (safeDangerousness > 0 && safeDangerousness >= safeInsalubrity) {
    return { insalubrityValue: 0, dangerousnessValue: safeDangerousness, appliedHazardType: 'dangerousness' };
  }
  if (safeInsalubrity > 0) {
    return { insalubrityValue: safeInsalubrity, dangerousnessValue: 0, appliedHazardType: 'insalubrity' };
  }
  return { insalubrityValue: 0, dangerousnessValue: 0, appliedHazardType: 'none' };
};

// ============================================================================
// INSS PROGRESSIVO (Lido da configuração central versionada)
// ============================================================================
export const calculateInssOnly = (
  value: number,
  paramsOverride?: ActiveTaxParameters
): number => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const brackets = params.inssBrackets;
  const safeValue = nonNegative(value);
  let inss = 0;
  let previousLimit = 0;
  const maxLimit = brackets[brackets.length - 1].limit;

  if (safeValue > maxLimit) {
    let accumulatedTax = 0;
    let prev = 0;
    for (const bracket of brackets) {
      accumulatedTax += (bracket.limit - prev) * bracket.rate;
      prev = bracket.limit;
    }
    inss = accumulatedTax;
  } else {
    for (const bracket of brackets) {
      if (safeValue <= previousLimit) break;
      const currentLimit = bracket.limit;
      const rangeBase = Math.min(safeValue, currentLimit) - previousLimit;
      if (rangeBase > 0) inss += rangeBase * bracket.rate;
      previousLimit = currentLimit;
    }
  }
  return roundHelper(inss);
};

// ============================================================================
// HORAS EXTRAS E ADICIONAIS NOTURNOS → VALOR MONETÁRIO
// ============================================================================
const calculateExtrasValue = (grossSalary: number, extras: ExtrasInput): ExtrasBreakdown => {
  const safeSalary = nonNegative(grossSalary);
  if (!safeSalary) {
    return { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  }

  const workloadDivisor = extras.workload > 0 ? extras.workload : 220;
  const hourlyRate = safeSalary / workloadDivisor;

  const val50 = hourlyRate * 1.5 * nonNegative(extras.hours50);
  const val100 = hourlyRate * 2.0 * nonNegative(extras.hours100);
  const nightHoursEffective =
    (extras.applyNightHourReduction ?? true)
      ? nonNegative(extras.hoursNight) * NIGHT_HOUR_REDUCTION_FACTOR
      : nonNegative(extras.hoursNight);
  const valNight = hourlyRate * 0.2 * nightHoursEffective;
  const valStandby = hourlyRate * (1 / 3) * nonNegative(extras.hoursStandby);
  const valInterjornada = hourlyRate * 1.5 * nonNegative(extras.hoursInterjornada);

  const subtotal = val50 + val100 + valNight + valStandby + valInterjornada;
  // DSR proporcional (Fase 3 — M11): extras ÷ dias úteis × dias de
  // descanso — mesma regra da calculadora de horas extras. O padrão
  // 25 úteis / 5 descanso equivale ao reflexo fixo de 20% anterior.
  const safeBusinessDays = Math.max(1, Math.floor(nonNegative(extras.businessDays ?? 25)));
  const safeRestDays = Math.max(0, Math.floor(nonNegative(extras.restDays ?? 5)));
  const valDsr = extras.includeDsr ? (subtotal / safeBusinessDays) * safeRestDays : 0;
  const total = subtotal + valDsr;

  return {
    value50: val50,
    value100: val100,
    valueNight: valNight,
    valueStandby: valStandby,
    valueInterjornada: valInterjornada,
    valueDsr: valDsr,
    total,
  };
};

// ============================================================================
// CONSIGNADO — Margem e desconto (Lei 14.431/2022)
// ============================================================================
const calculateConsignedValues = (netBase: number, consigned: ConsignedInput, isActive: boolean) => {
  const safeNet = nonNegative(netBase);
  const totalLoanMargin = roundHelper(safeNet * 0.35);
  const cardMargin = roundHelper(safeNet * 0.05);

  if (!isActive || !consigned) {
    return {
      totalMargin: totalLoanMargin,
      availableMargin: totalLoanMargin,
      cardMargin,
      discount: 0,
    };
  }

  const currentInstallment = nonNegative(consigned.monthlyInstallment);
  const discount = Math.min(currentInstallment, totalLoanMargin);
  const availableMargin = Math.max(0, roundHelper(totalLoanMargin - discount));

  return {
    totalMargin: totalLoanMargin,
    availableMargin,
    cardMargin,
    discount: roundHelper(discount),
  };
};

// ============================================================================
// SALÁRIO LÍQUIDO MENSAL (Com Insalubridade, Periculosidade e Pensão)
// ============================================================================
export const calculateSalary = (
  data: SalaryInput,
  paramsOverride?: ActiveTaxParameters
): CalculationResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(data.grossSalary);
  const otherDiscounts = nonNegative(data.otherDiscounts);
  const healthInsurance = nonNegative(data.healthInsurance);
  const alimonyDiscount = nonNegative(data.alimony);
  const transportVoucherPercent = nonNegative(data.transportVoucherPercent);
  const transportDailyCost = nonNegative(data.transportDailyCost);
  const workDays = nonNegative(data.workDays ?? 22);
  const dependents = Math.floor(nonNegative(data.dependents));

  // Adicionais CLT: Art. 193 §2º proíbe acumulação simultânea (prevalece o maior)
  const grade = data.insalubrityGrade ?? 'none';
  const rawInsalubrity = grossSalary > 0 ? roundHelper(params.minimumWage * INSALUBRITY_RATES[grade]) : 0;
  const rawDangerousness = data.hasDangerousness && grossSalary > 0 ? roundHelper(grossSalary * DANGEROUSNESS_RATE) : 0;

  const { insalubrityValue, dangerousnessValue, appliedHazardType } = pickHazardAddition(
    rawInsalubrity,
    rawDangerousness
  );

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }

  const totalGrossForTax = grossSalary + insalubrityValue + dangerousnessValue + extrasBreakdown.total;

  const inss = calculateInssOnly(totalGrossForTax, params);
  // FGTS: 8% padrão; 2% para Jovem Aprendiz (Lei nº 8.036/1990, art. 15).
  // A base é a mesma (remuneração total); só a alíquota muda — o líquido,
  // o INSS e o IRRF não são afetados.
  const fgtsRateApplied = data.isApprentice ? params.fgtsRules.apprenticeRate : params.fgtsRules.monthlyRate;
  const fgtsMonthly = roundHelper(totalGrossForTax * fgtsRateApplied);

  const deductionVal = data.includeDependents ? dependents * params.deductionPerDependent : 0;
  const irBase = Math.max(0, totalGrossForTax - inss - deductionVal - alimonyDiscount);
  const { tax: irpf, redutor: irRedutor } = calculateIrpfBreakdown(irBase, totalGrossForTax, params);

  let transportVoucher = 0;
  if (data.includeTransportVoucher) {
    const legalMaxDiscount = grossSalary * (transportVoucherPercent / 100);
    if (transportDailyCost > 0 && workDays > 0) {
      const realCost = transportDailyCost * workDays;
      transportVoucher = Math.min(legalMaxDiscount, realCost);
    } else {
      transportVoucher = legalMaxDiscount;
    }
  }

  const totalDiscounts = roundHelper(inss + irpf + alimonyDiscount + otherDiscounts + transportVoucher + healthInsurance);

  // Salário-família: contagem PRÓPRIA (familySalaryDependents), separada dos
  // dependentes de IRPF. O portão do teto salarial permanece.
  let familySalary = 0;
  let appliedFamilySalaryDependents = 0;
  const familySalaryDependents = Math.floor(nonNegative(data.familySalaryDependents ?? 0));
  if (data.includeFamilySalary && familySalaryDependents > 0 && totalGrossForTax > 0 && totalGrossForTax <= params.familySalaryThreshold) {
    familySalary = roundHelper(familySalaryDependents * params.familySalaryValue);
    appliedFamilySalaryDependents = familySalaryDependents;
  }

  const netSalaryBase = totalGrossForTax - totalDiscounts + familySalary;
  const netSalary = Math.max(0, roundHelper(netSalaryBase));

  const netForConsigned = Math.max(0, totalGrossForTax - inss - irpf - alimonyDiscount);
  const { totalMargin, availableMargin, cardMargin, discount: consignedDiscount } = calculateConsignedValues(
    netForConsigned,
    data.consigned,
    data.includeConsigned
  );

  const finalNetSalary = Math.max(0, roundHelper(netSalary - consignedDiscount));

  return {
    grossSalary,
    insalubrityValue,
    dangerousnessValue,
    appliedHazardType,
    alimonyDiscount,
    totalExtras: roundHelper(extrasBreakdown.total),
    extrasBreakdown,
    inss,
    irpf: Math.max(0, roundHelper(irpf)),
    irRedutor,
    dependentsDeduction: roundHelper(deductionVal),
    transportVoucher: roundHelper(transportVoucher),
    healthInsurance,
    otherDiscounts,
    netSalary,
    totalDiscounts,
    effectiveRate: totalGrossForTax > 0 ? roundHelper((totalDiscounts / totalGrossForTax) * 100) : 0,
    fgtsMonthly,
    fgtsRateApplied,
    totalConsignableMargin: totalMargin,
    availableConsignableMargin: availableMargin,
    cardMargin,
    consignedDiscount,
    familySalary,
    familySalaryDependents: appliedFamilySalaryDependents,
    finalNetSalary,
  };
};

// ============================================================================
// 13º SALÁRIO
// ============================================================================
export const calculateThirteenth = (
  data: ThirteenthInput,
  paramsOverride?: ActiveTaxParameters
): ThirteenthResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(data.grossSalary);
  const monthsWorked = Math.min(12, Math.max(1, Math.floor(nonNegative(data.monthsWorked || 12))));
  const dependents = Math.floor(nonNegative(data.dependents));

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }

  const baseSalary = grossSalary + extrasBreakdown.total;
  const fullValue = (baseSalary / 12) * monthsWorked;
  const firstInstallmentValue = roundHelper(fullValue / 2);

  const inss = calculateInssOnly(fullValue, params);
  const deductionVal = data.includeDependents ? dependents * params.deductionPerDependent : 0;
  // Pensão alimentícia é dedutível da base do IRRF do 13º (Fase 3 — M9).
  const alimony = nonNegative(data.alimony);
  const irBase = Math.max(0, fullValue - inss - deductionVal - alimony);
  const irpf = calculateIrpfOnly(irBase, fullValue, params);

  const secondInstallmentNetBase = fullValue - inss - irpf - firstInstallmentValue;
  const secondInstallmentNetFixed = Math.max(0, roundHelper(secondInstallmentNetBase));

  const { totalMargin, availableMargin, cardMargin, discount: consignedDiscount } = calculateConsignedValues(
    secondInstallmentNetFixed + firstInstallmentValue,
    data.consigned,
    data.includeConsigned
  );

  const secondInstallmentFinal = Math.max(0, roundHelper(secondInstallmentNetFixed - consignedDiscount));

  return {
    totalGross: roundHelper(fullValue),
    totalExtrasAverage: roundHelper(extrasBreakdown.total),
    extrasBreakdown,
    totalNet: roundHelper(firstInstallmentValue + secondInstallmentNetFixed),
    parcel1: {
      value: firstInstallmentValue,
    },
    parcel2: {
      grossReference: roundHelper(fullValue),
      inss,
      irpf: Math.max(0, roundHelper(irpf)),
      discountAdvance: firstInstallmentValue,
      value: secondInstallmentNetFixed,
      totalConsignableMargin: totalMargin,
      availableConsignableMargin: availableMargin,
      cardMargin,
      consignedDiscount,
      finalValue: secondInstallmentFinal,
    },
    finalTotalNet: Math.max(0, roundHelper(firstInstallmentValue + secondInstallmentNetFixed - consignedDiscount)),
  };
};

// ============================================================================
// ANUALIZAÇÃO CLT (Fase 3 — M10)
// ============================================================================
// Mesma função para a view de salário anual e para o comparador CLT × PJ:
// 12× líquido mensal + líquido do 13º (via calculateThirteenth) + líquido
// marginal do 1/3 de férias (mês de férias simulado menos o mês normal) +
// FGTS × (13 + 1/3). O 1/3 é tributado à alíquota marginal — não à média
// (erro anterior da view anual) nem a zero (erro anterior do comparador).
export const calculateAnnualClt = (
  grossSalaryInput: number,
  benefitsMonthly = 0,
  paramsOverride?: ActiveTaxParameters,
  isApprentice = false
): AnnualCltResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(grossSalaryInput);
  const benefits = nonNegative(benefitsMonthly);

  const baseExtras: ExtrasInput = {
    workload: 220,
    hours50: 0,
    hours100: 0,
    hoursNight: 0,
    hoursStandby: 0,
    hoursInterjornada: 0,
    includeDsr: true,
    applyNightHourReduction: true,
  };
  const baseConsigned: ConsignedInput = {
    monthlyInstallment: 0,
    outstandingBalance: 0,
    hasFgtsWarranty: false,
    fgtsBalance: 0,
  };
  const salaryInput = (gross: number): SalaryInput => ({
    grossSalary: gross,
    includeDependents: false,
    dependents: 0,
    otherDiscounts: 0,
    healthInsurance: 0,
    transportVoucherPercent: 6,
    includeTransportVoucher: false,
    insalubrityGrade: 'none',
    hasDangerousness: false,
    isApprentice,
    alimony: 0,
    includeExtras: false,
    extras: baseExtras,
    includeConsigned: false,
    consigned: baseConsigned,
  });

  const monthly = calculateSalary(salaryInput(grossSalary), params);
  const vacationMonth = calculateSalary(salaryInput(grossSalary + grossSalary / 3), params);
  const thirteenth = calculateThirteenth(
    {
      grossSalary,
      monthsWorked: 12,
      includeDependents: false,
      dependents: 0,
      includeExtras: false,
      extras: baseExtras,
      includeConsigned: false,
      consigned: baseConsigned,
    },
    params
  );

  const monthlyNet = monthly.finalNetSalary;
  const thirteenthNet = thirteenth.totalNet;
  const vacationThirdNet = Math.max(0, roundHelper(vacationMonth.finalNetSalary - monthlyNet));
  const annualGross = roundHelper(grossSalary * 13 + grossSalary / 3);
  const annualNet = roundHelper(monthlyNet * 12 + thirteenthNet + vacationThirdNet + benefits * 12);
  const annualFgts = roundHelper(monthly.fgtsMonthly * (13 + 1 / 3));

  return {
    grossSalary,
    monthlyNet,
    thirteenthNet,
    vacationThirdNet,
    annualGross,
    annualNet,
    annualFgts,
  };
};

// ============================================================================
// SEGURO-DESEMPREGO (MTE — 3 a 5 parcelas)
// ============================================================================
export const calculateUnemploymentBenefit = (
  input: UnemploymentInput,
  paramsOverride?: ActiveTaxParameters
): UnemploymentResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const salaries = [nonNegative(input.salary1), nonNegative(input.salary2), nonNegative(input.salary3)].filter((s) => s > 0);
  const averageSalary = salaries.length > 0 ? roundHelper(salaries.reduce((a, b) => a + b, 0) / salaries.length) : 0;
  const monthsWorked = Math.floor(nonNegative(input.monthsWorked));
  // M3 (Fase 4): a CARÊNCIA conta só o período recente (12 meses
  // nos últimos 18 meses na 1ª solicitação; 9 nos últimos 12 na
  // 2ª; 6 imediatamente anteriores na 3ª+) — não os 36 meses. O
  // número de PARCELAS continua usando os 36 meses. Quando a
  // janela recente não é informada, usa-se monthsWorked (compat.
  // com o comportamento anterior e com os testes antigos).
  const monthsWorkedRecent =
    input.monthsWorkedRecent != null
      ? Math.floor(nonNegative(input.monthsWorkedRecent))
      : monthsWorked;
  const requestNumber = input.requestNumber;

  if (averageSalary <= 0) {
    return {
      eligible: false,
      reasonMessage: 'Informe ao menos o último salário bruto para simular o benefício.',
      averageSalary: 0,
      installmentValue: 0,
      parcelsCount: 0,
      totalBenefit: 0,
    };
  }

  let eligible = false;
  let parcelsCount = 0;
  let reasonMessage: string;

  if (requestNumber === 1) {
    if (monthsWorkedRecent < 12) {
      reasonMessage = 'Na 1ª solicitação, são exigidos pelo menos 12 meses trabalhados nos últimos 18 meses.';
    } else {
      eligible = true;
      parcelsCount = monthsWorked >= 24 ? 5 : 4;
      reasonMessage = `Elegível na 1ª solicitação (${parcelsCount} parcelas para ${monthsWorked} meses trabalhados).`;
    }
  } else if (requestNumber === 2) {
    if (monthsWorkedRecent < 9) {
      reasonMessage = 'Na 2ª solicitação, são exigidos pelo menos 9 meses trabalhados nos últimos 12 meses.';
    } else {
      eligible = true;
      if (monthsWorked <= 11) parcelsCount = 3;
      else if (monthsWorked <= 23) parcelsCount = 4;
      else parcelsCount = 5;
      reasonMessage = `Elegível na 2ª solicitação (${parcelsCount} parcelas para ${monthsWorked} meses trabalhados).`;
    }
  } else {
    if (monthsWorkedRecent < 6) {
      reasonMessage = 'A partir da 3ª solicitação, são exigidos pelo menos 6 meses trabalhados imediatamente anteriores à dispensa.';
    } else {
      eligible = true;
      if (monthsWorked <= 11) parcelsCount = 3;
      else if (monthsWorked <= 23) parcelsCount = 4;
      else parcelsCount = 5;
      reasonMessage = `Elegível a partir da 3ª solicitação (${parcelsCount} parcelas para ${monthsWorked} meses trabalhados).`;
    }
  }

  if (!eligible) {
    return {
      eligible: false,
      reasonMessage,
      averageSalary,
      installmentValue: 0,
      parcelsCount: 0,
      totalBenefit: 0,
    };
  }

  let rawInstallment: number;
  if (averageSalary <= params.unemploymentBracket1Limit) {
    rawInstallment = averageSalary * params.unemploymentBracket1Rate;
  } else if (averageSalary <= params.unemploymentBracket2Limit) {
    rawInstallment =
      params.unemploymentBracket2Base +
      (averageSalary - params.unemploymentBracket1Limit) * params.unemploymentBracket2ExcessRate;
  } else {
    rawInstallment = params.unemploymentMaxValue;
  }

  const installmentValue = roundHelper(
    Math.min(params.unemploymentMaxValue, Math.max(params.unemploymentMinValue, rawInstallment))
  );

  return {
    eligible: true,
    reasonMessage,
    averageSalary,
    installmentValue,
    parcelsCount,
    totalBenefit: roundHelper(installmentValue * parcelsCount),
  };
};

// ... HELPERS FOR TERMINATION ...
const addDays = (date: Date, days: number): Date => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

const normalizeDate = (date: Date): Date => {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 12, 0, 0);
};

const calculateAvos = (start: Date, end: Date): number => {
  let avos = 0;
  const normStart = normalizeDate(start);
  const normEnd = normalizeDate(end);
  if (normStart > normEnd) return 0;
  const current = new Date(normStart.getFullYear(), normStart.getMonth(), 1, 12, 0, 0);
  const targetEnd = new Date(normEnd.getFullYear(), normEnd.getMonth(), normEnd.getDate(), 12, 0, 0);
  while (current <= targetEnd) {
    const year = current.getFullYear();
    const month = current.getMonth();
    const monthStart = new Date(year, month, 1, 12, 0, 0);
    const monthEnd = new Date(year, month + 1, 0, 12, 0, 0);
    const effectiveStart = normStart > monthStart ? normStart : monthStart;
    const effectiveEnd = normEnd < monthEnd ? normEnd : monthEnd;
    if (effectiveStart <= effectiveEnd) {
      const timeDiff = effectiveEnd.getTime() - effectiveStart.getTime();
      const daysWorkedInMonth = Math.floor(timeDiff / (1000 * 60 * 60 * 24)) + 1;
      if (daysWorkedInMonth >= 15) {
        avos++;
      }
    }
    current.setMonth(current.getMonth() + 1);
  }
  return avos;
};

const formatDate = (date: Date): string => date.toLocaleDateString('pt-BR');

// ============================================================================
// RESCISÃO DE CONTRATO — CLT
// ============================================================================
export const calculateTermination = (
  data: TerminationInput,
  paramsOverride?: ActiveTaxParameters
): TerminationResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(data.grossSalary);
  const dependents = Math.floor(nonNegative(data.dependents));
  const start = new Date(data.startDate + 'T12:00:00');
  const end = new Date(data.endDate + 'T12:00:00');

  // Modo aprendiz (Parte 2): a extinção segue as hipóteses do art. 433 da
  // CLT. `rightsReason` traduz a hipótese para o que as seções de 13º e
  // férias precisam saber: só a falta grave (inciso II) tira o 13º
  // proporcional e as férias proporcionais, como a justa causa.
  const isApprentice = Boolean(data.isApprentice && data.apprenticeReason);
  const apprenticeReason = data.apprenticeReason;
  const rightsReason: TerminationInput['reason'] = isApprentice
    ? apprenticeReason === 'serious_offense'
      ? 'dismissal_cause'
      : 'dismissal_no_cause'
    : data.reason;

  const emptyResult: TerminationResult = {
    balanceSalary: 0,
    noticeWarning: 0,
    noticeDeduction: 0,
    vacationProportional: 0,
    vacationMonths: 0,
    vacationPeriodLabel: 'Datas Invertidas',
    vacationExpired: 0,
    vacationThird: 0,
    thirteenthProportional: 0,
    thirteenthMonths: 0,
    thirteenthPeriodLabel: 'Datas Invertidas',
    thirteenthAdvanceDeduction: 0,
    fgtsFine: 0,
    fgtsFineRate: 0,
    canWithdrawFgts: false,
    fgtsWithdrawRate: 0,
    indemnity479: 0,
    fgtsRateApplied: isApprentice ? params.fgtsRules.apprenticeRate : params.fgtsRules.monthlyRate,
    estimatedFgtsBalance: 0,
    totalFgts: 0,
    totalGross: 0,
    totalExtrasAverage: 0,
    extrasBreakdown: { value50: 0, value100: 0, valueInterjornada: 0, valueNight: 0, valueStandby: 0, valueDsr: 0, total: 0 },
    discountInss: 0,
    discountIr: 0,
    irBreakdown: { salary: 0, thirteenth: 0, vacation: 0, total: 0 },
    totalDiscounts: 0,
    totalNet: 0,
    totalConsignableMargin: 0,
    availableConsignableMargin: 0,
    cardMargin: 0,
    consignedDiscount: 0,
    remainingLoanBalance: 0,
    warrantyUsed: 0,
    fineUsed: 0,
    totalFgtsDeduction: 0,
    finalFgtsToWithdraw: 0,
    finalNetTermination: 0,
  };

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime()) || start > end) {
    return emptyResult;
  }

  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDaysTotal = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  const yearsWorked = Math.floor(diffDaysTotal / 365);

  const lastMonthStart = new Date(end.getFullYear(), end.getMonth(), 1, 12, 0, 0);
  const lastMonthEndDay = new Date(end.getFullYear(), end.getMonth() + 1, 0).getDate();
  const effectiveMonthStart = start > lastMonthStart ? start : lastMonthStart;
  const daysInLastMonth = Math.floor((end.getTime() - effectiveMonthStart.getTime()) / (1000 * 3600 * 24)) + 1;
  const workedFullMonth = effectiveMonthStart.getDate() === 1 && end.getDate() === lastMonthEndDay;
  const saldoSalaryDays = workedFullMonth ? 30 : Math.min(Math.max(1, daysInLastMonth), 30);

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }

  const remunerationBase = grossSalary + extrasBreakdown.total;
  const balanceSalary = (remunerationBase / 30) * saldoSalaryDays;

  // ========== AVISO PRÉVIO ==========
  // Aprendiz: não há aviso prévio, em regra — o contrato de aprendizagem
  // é por prazo determinado (CLT, art. 433). Ele só existiria com cláusula
  // assecuratória do direito recíproco de rescisão antecipada (art. 481),
  // incomum no contrato de aprendizagem e fora desta simulação.
  let noticeWarning = 0;
  let noticeDeduction = 0;
  let projectedEndDate = new Date(end);
  const noticeDays = Math.min(30 + yearsWorked * 3, 90);
  const hasProjectedIndemnifiedNotice =
    !isApprentice &&
    (data.reason === 'dismissal_no_cause' || data.reason === 'agreement') && data.noticeStatus === 'indemnified';

  if (!isApprentice && data.reason === 'dismissal_no_cause') {
    if (data.noticeStatus === 'indemnified') {
      noticeWarning = (remunerationBase / 30) * noticeDays;
      projectedEndDate = addDays(end, noticeDays);
    }
  } else if (!isApprentice && data.reason === 'resignation') {
    if (data.noticeStatus === 'not_fulfilled') {
      // Desconto do aviso não cumprido: um mês de remuneração base
      // (bruto + média de extras), mesma base do aviso indenizado (Fase 3 — B11).
      noticeDeduction = remunerationBase;
    }
  } else if (!isApprentice && data.reason === 'agreement') {
    if (data.noticeStatus === 'indemnified') {
      noticeWarning = ((remunerationBase / 30) * noticeDays) * 0.50;
      projectedEndDate = addDays(end, noticeDays);
    }
  }

  // ========== 13º PROPORCIONAL ==========
  let thirteenthProportional = 0;
  let thirteenthMonths = 0;
  let thirteenthPeriodLabel = 'Não devido (Justa Causa)';
  let thirteenthAdvanceDeduction = 0;

  if (rightsReason !== 'dismissal_cause') {
    const exitYear = end.getFullYear();
    const projectedYear = projectedEndDate.getFullYear();
    const startOfYearCurrent = new Date(exitYear, 0, 1, 12, 0, 0);
    const start13Current = start > startOfYearCurrent ? start : startOfYearCurrent;

    if (hasProjectedIndemnifiedNotice && projectedYear > exitYear) {
      const endOfYear = new Date(exitYear, 11, 31, 12, 0, 0);
      const avosCurrentTotal = calculateAvos(start13Current, endOfYear);
      const valueCurrentTotal = (remunerationBase / 12) * avosCurrentTotal;

      const startNextYear = new Date(projectedYear, 0, 1, 12, 0, 0);
      const avosNextYear = calculateAvos(startNextYear, projectedEndDate);
      const valueNextYear = (remunerationBase / 12) * avosNextYear;

      thirteenthMonths = avosCurrentTotal + avosNextYear;
      thirteenthProportional = valueCurrentTotal + valueNextYear;
      thirteenthPeriodLabel = `${formatDate(start13Current)} a ${formatDate(endOfYear)} + ${formatDate(startNextYear)} a ${formatDate(projectedEndDate)}`;

      if (data.thirteenthAdvancePaid) {
        thirteenthAdvanceDeduction = valueCurrentTotal / 2;
      }
    } else {
      const effectiveEnd13 = hasProjectedIndemnifiedNotice ? projectedEndDate : end;
      thirteenthMonths = calculateAvos(start13Current, effectiveEnd13);
      thirteenthProportional = (remunerationBase / 12) * thirteenthMonths;
      thirteenthPeriodLabel = `${formatDate(start13Current)} a ${formatDate(effectiveEnd13)}`;

      if (data.thirteenthAdvancePaid) {
        thirteenthAdvanceDeduction = thirteenthProportional / 2;
      }
    }
  }

  // ========== FÉRIAS ==========
  let vacationMonths = 0;
  let vacationProportional = 0;
  let vacationPeriodLabel = 'Não devidas (Justa Causa)';

  if (rightsReason !== 'dismissal_cause') {
    let vestingStart = new Date(start);
    vestingStart.setHours(12, 0, 0, 0);
    vestingStart.setFullYear(projectedEndDate.getFullYear());
    if (vestingStart > projectedEndDate) {
      vestingStart.setFullYear(projectedEndDate.getFullYear() - 1);
    }
    if (vestingStart < start) {
      vestingStart = new Date(start);
    }

    vacationMonths = calculateAvos(vestingStart, projectedEndDate);
    vacationPeriodLabel = `${formatDate(vestingStart)} a ${formatDate(projectedEndDate)}`;
    vacationProportional = (remunerationBase / 12) * vacationMonths;
  }

  const expiredCount = data.hasExpiredVacation ? Math.max(1, Math.min(5, data.expiredVacationCount || 1)) : 0;
  const expiredMultiplier = data.expiredVacationDouble ? 2 : 1;
  const vacationExpired = remunerationBase * expiredCount * expiredMultiplier;
  const vacationThird = (vacationProportional + vacationExpired) / 3;
  const vacationTotal = vacationProportional + vacationExpired + vacationThird;

  // ========== FGTS ==========
  const totalMonthsWorked = Math.max(1, Math.floor(diffDaysTotal / 30));
  // O saldo estimado usa a alíquota de depósito do modo: 2%/mês no
  // aprendiz (Lei nº 8.036/1990, art. 15), 8%/mês nos demais.
  const fgtsDepositRate = isApprentice ? params.fgtsRules.apprenticeRate : params.fgtsRules.monthlyRate;
  const estimatedFgtsBalance =
    data.fgtsBalanceOverride && data.fgtsBalanceOverride > 0
      ? roundHelper(data.fgtsBalanceOverride)
      : roundHelper(remunerationBase * fgtsDepositRate * totalMonthsWorked);

  let fgtsFineRate = 0;
  let canWithdrawFgts = false;
  let fgtsWithdrawRate = 0;

  if (isApprentice) {
    // Multa de 40% e saque do FGTS por hipótese (CLT, art. 433; Lei nº
    // 8.036/1990, arts. 18, §1º e 20):
    // - término do contrato / 24 anos: saque 100% (art. 20, IX), sem multa;
    // - dispensa sem hipótese legal: multa de 40% + saque 100%;
    // - desempenho insuficiente e ausência escolar: sem multa (leitura
    //   predominante) e saque DIVERGENTE — o saldo fica retido até a
    //   definição do código informado no eSocial (a view explica);
    // - falta grave e pedido do aprendiz: sem multa e sem saque.
    if (apprenticeReason === 'term_end') {
      canWithdrawFgts = true;
      fgtsWithdrawRate = 1.0;
    } else if (apprenticeReason === 'dismissal_no_cause') {
      fgtsFineRate = params.fgtsRules.fineDismissalNoCause;
      canWithdrawFgts = true;
      fgtsWithdrawRate = 1.0;
    }
  } else if (data.reason === 'dismissal_no_cause') {
    fgtsFineRate = params.fgtsRules.fineDismissalNoCause;
    canWithdrawFgts = true;
    fgtsWithdrawRate = 1.0;
  } else if (data.reason === 'agreement') {
    fgtsFineRate = params.fgtsRules.fineAgreement;
    canWithdrawFgts = true;
    fgtsWithdrawRate = 0.8;
  }

  const fgtsFine = roundHelper(estimatedFgtsBalance * fgtsFineRate);
  const totalFgtsFromJob = roundHelper(estimatedFgtsBalance + fgtsFine);

  // Indenização do art. 479 CLT — só na dispensa do aprendiz fora das
  // hipóteses legais (leitura predominante): metade da remuneração a que
  // teria direito até o termo do contrato. Verba indenizatória: compõe o
  // total de proventos do TRCT, sem INSS/IRRF.
  let indemnity479 = 0;
  if (isApprentice && apprenticeReason === 'dismissal_no_cause') {
    const monthsRemaining = Math.max(0, Math.floor(nonNegative(data.monthsRemainingToTerm)));
    indemnity479 = roundHelper(remunerationBase * 0.5 * monthsRemaining);
  }

  // ========== CÁLCULO TRIBUTÁRIO ==========
  const inssSalary = calculateInssOnly(balanceSalary, params);
  const inss13 = calculateInssOnly(thirteenthProportional, params);
  const totalInss = roundHelper(inssSalary + inss13);

  const deductionVal = data.includeDependents ? dependents * params.deductionPerDependent : 0;
  // Pensão alimentícia é dedutível da base do IRRF do saldo de salário
  // (Fase 3 — M9). A base do 13º (tributação exclusiva) não a recebe:
  // a pensão é uma obrigação mensal sobre o salário.
  const alimony = nonNegative(data.alimony);
  const irBaseSalary = Math.max(0, balanceSalary - inssSalary - deductionVal - alimony);
  const irSalary = calculateIrpfOnly(irBaseSalary, balanceSalary, params);

  const irBase13 = Math.max(0, thirteenthProportional - inss13 - deductionVal);
  const ir13 = calculateIrpfOnly(irBase13, thirteenthProportional, params);

  const discountIr = roundHelper(irSalary + ir13);

  // ========== TOTAIS TRCT ==========
  const totalGross = balanceSalary + noticeWarning + vacationTotal + thirteenthProportional + indemnity479;
  const totalDiscounts = totalInss + discountIr + noticeDeduction + thirteenthAdvanceDeduction;
  const totalNet = Math.max(0, roundHelper(totalGross - totalDiscounts));

  // ========== CONSIGNADO E SAQUE FGTS ==========
  let maxConsignableMargin = 0;
  let consignedDiscount = 0;
  let remainingLoanBalance = 0;
  let warrantyUsed = 0;
  let fineUsed = 0;
  let totalFgtsDeduction = 0;
  let availableConsignableMargin = 0;
  let cardMargin = 0;
  let finalFgtsToWithdraw = canWithdrawFgts ? roundHelper(totalFgtsFromJob * fgtsWithdrawRate) : 0;
  let finalNetTermination = totalNet;

  if (data.includeConsigned && data.consigned && data.consigned.outstandingBalance > 0) {
    const outstandingBalance = nonNegative(data.consigned.outstandingBalance);
    maxConsignableMargin = roundHelper(totalNet * 0.35);

    const amountToDeductTRCT = Math.min(outstandingBalance, maxConsignableMargin, totalNet);
    consignedDiscount = roundHelper(amountToDeductTRCT);
    availableConsignableMargin = Math.max(0, roundHelper(maxConsignableMargin - consignedDiscount));
    cardMargin = roundHelper(totalNet * 0.05);

    remainingLoanBalance = roundHelper(outstandingBalance - consignedDiscount);
    finalNetTermination = Math.max(0, roundHelper(totalNet - consignedDiscount));

    if (remainingLoanBalance > 0 && data.consigned.hasFgtsWarranty) {
      const totalFgtsBalanceForWarranty =
        data.consigned.fgtsBalance && data.consigned.fgtsBalance > 0
          ? nonNegative(data.consigned.fgtsBalance)
          : estimatedFgtsBalance;

      const warrantyValue = roundHelper(totalFgtsBalanceForWarranty * 0.10);

      let availableWarranty = 0;
      let availableFine = 0;

      // A garantia (10% do saldo) segue o mesmo mapa de hipóteses: no
      // aprendiz, só a falta grave zera tudo; a dispensa sem hipótese
      // legal usa garantia + multa; as demais hipóteses, só a garantia.
      const warrantyReason = isApprentice
        ? apprenticeReason === 'serious_offense'
          ? 'dismissal_cause'
          : apprenticeReason === 'dismissal_no_cause'
            ? 'dismissal_no_cause'
            : 'resignation'
        : data.reason;

      switch (warrantyReason) {
        case 'dismissal_no_cause':
          availableWarranty = warrantyValue;
          availableFine = fgtsFine;
          break;
        case 'resignation':
        case 'agreement':
          availableWarranty = warrantyValue;
          availableFine = 0;
          break;
        case 'dismissal_cause':
          availableWarranty = 0;
          availableFine = 0;
          break;
      }

      if (remainingLoanBalance > 0 && availableWarranty > 0) {
        warrantyUsed = roundHelper(Math.min(remainingLoanBalance, availableWarranty));
        remainingLoanBalance = roundHelper(remainingLoanBalance - warrantyUsed);
      }

      if (remainingLoanBalance > 0 && availableFine > 0) {
        fineUsed = roundHelper(Math.min(remainingLoanBalance, availableFine));
        remainingLoanBalance = roundHelper(remainingLoanBalance - fineUsed);
      }

      totalFgtsDeduction = roundHelper(warrantyUsed + fineUsed);
      if (canWithdrawFgts) {
        const visualDeduction = Math.min(totalFgtsDeduction, finalFgtsToWithdraw);
        finalFgtsToWithdraw = roundHelper(finalFgtsToWithdraw - visualDeduction);
      }
    }
  }

  let unemploymentEstimate: TerminationResult['unemploymentEstimate'];
  // Seguro-desemprego: no aprendiz, só na dispensa sem hipótese legal
  // (antes do prazo) e se cumprir os requisitos gerais do MTE. No término
  // normal do contrato de aprendizagem (prazo determinado) não há direito
  // ao benefício.
  const unemploymentApplies = isApprentice
    ? apprenticeReason === 'dismissal_no_cause'
    : data.reason === 'dismissal_no_cause';
  if (unemploymentApplies && remunerationBase > 0) {
    const reqNumber = data.unemploymentRequestNumber ?? 1;
    const est = calculateUnemploymentBenefit(
      {
        salary1: remunerationBase,
        salary2: remunerationBase,
        salary3: remunerationBase,
        monthsWorked: totalMonthsWorked,
        requestNumber: reqNumber,
      },
      params
    );
    unemploymentEstimate = {
      eligible: est.eligible,
      estimatedInstallment: est.installmentValue,
      estimatedParcels: est.parcelsCount,
      requestNumber: reqNumber,
      reasonMessage: est.reasonMessage,
    };
  }

  return {
    balanceSalary: roundHelper(balanceSalary),
    noticeWarning: roundHelper(noticeWarning),
    noticeDeduction: roundHelper(noticeDeduction),
    vacationProportional: roundHelper(vacationProportional),
    vacationMonths,
    vacationPeriodLabel,
    vacationExpired: roundHelper(vacationExpired),
    vacationThird: roundHelper(vacationThird),
    thirteenthProportional: roundHelper(thirteenthProportional),
    thirteenthMonths,
    thirteenthPeriodLabel,
    thirteenthAdvanceDeduction: roundHelper(thirteenthAdvanceDeduction),
    fgtsFine,
    fgtsFineRate,
    canWithdrawFgts,
    fgtsWithdrawRate,
    indemnity479,
    fgtsRateApplied: fgtsDepositRate,
    estimatedFgtsBalance,
    totalFgts: totalFgtsFromJob,
    totalGross: roundHelper(totalGross),
    totalExtrasAverage: roundHelper(extrasBreakdown.total),
    extrasBreakdown,
    discountInss: totalInss,
    discountIr,
    irBreakdown: {
      salary: irSalary,
      thirteenth: ir13,
      vacation: 0,
      total: discountIr,
    },
    totalDiscounts: roundHelper(totalDiscounts),
    totalNet,
    totalConsignableMargin: maxConsignableMargin,
    availableConsignableMargin,
    cardMargin,
    consignedDiscount,
    remainingLoanBalance,
    warrantyUsed,
    fineUsed,
    totalFgtsDeduction,
    finalFgtsToWithdraw,
    finalNetTermination,
    unemploymentEstimate,
  };
};

// ============================================================================
// FÉRIAS — CLT (Com tabela Art. 130 CLT de faltas injustificadas)
// ============================================================================
export const getVacationEntitledDays = (absences: number | undefined): number => {
  const safeAbsences = Math.floor(nonNegative(absences));
  if (safeAbsences <= 5) return 30;
  if (safeAbsences <= 14) return 24;
  if (safeAbsences <= 23) return 18;
  if (safeAbsences <= 32) return 12;
  return 0;
};

export const calculateVacation = (
  data: VacationInput,
  paramsOverride?: ActiveTaxParameters
): VacationResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(data.grossSalary);
  const dependents = Math.floor(nonNegative(data.dependents));
  const entitledDays = getVacationEntitledDays(data.unjustifiedAbsences);
  const maxDaysSold = Math.floor(entitledDays / 3);

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }

  const remunerationBase = grossSalary + extrasBreakdown.total;

  if (entitledDays === 0) {
    return {
      baseSalary: roundHelper(remunerationBase),
      entitledDays: 0,
      maxDaysSold: 0,
      effectiveDaysTaken: 0,
      effectiveDaysSold: 0,
      vacationGross: 0,
      vacationThird: 0,
      allowanceGross: 0,
      allowanceThird: 0,
      advanceThirteenth: 0,
      totalGross: 0,
      extrasBreakdown,
      discountInss: 0,
      discountIr: 0,
      totalDiscounts: 0,
      totalNet: 0,
      totalConsignableMargin: 0,
      availableConsignableMargin: 0,
      cardMargin: 0,
      consignedDiscount: 0,
      finalNetVacation: 0,
    };
  }

  const effectiveDaysSold = data.sellDays ? Math.min(maxDaysSold, Math.max(0, Math.floor(nonNegative(data.daysSold)))) : 0;
  const maxDaysTaken = entitledDays - effectiveDaysSold;
  const requestedDaysTaken = Math.floor(nonNegative(data.daysTaken || entitledDays));
  const effectiveDaysTaken = Math.min(maxDaysTaken, Math.max(1, requestedDaysTaken));

  const vacationGross = (remunerationBase / 30) * effectiveDaysTaken;
  const vacationThird = vacationGross / 3;

  let allowanceGross = 0;
  let allowanceThird = 0;
  if (effectiveDaysSold > 0) {
    allowanceGross = (remunerationBase / 30) * effectiveDaysSold;
    allowanceThird = allowanceGross / 3;
  }

  let advanceThirteenth = 0;
  if (data.advanceThirteenth) {
    advanceThirteenth = remunerationBase / 2;
  }

  const totalGross = vacationGross + vacationThird + allowanceGross + allowanceThird + advanceThirteenth;

  const taxableBase = vacationGross + vacationThird;
  const discountInss = calculateInssOnly(taxableBase, params);

  const deductionVal = data.includeDependents ? dependents * params.deductionPerDependent : 0;
  // Pensão alimentícia é dedutível da base do IRRF das férias (Fase 3 — M9).
  const alimony = nonNegative(data.alimony);
  const irBase = Math.max(0, taxableBase - discountInss - deductionVal - alimony);
  const discountIr = calculateIrpfOnly(irBase, taxableBase, params);

  const totalDiscounts = roundHelper(discountInss + discountIr);
  const totalNet = Math.max(0, roundHelper(totalGross - totalDiscounts));

  const { totalMargin, availableMargin, cardMargin, discount: consignedDiscount } = calculateConsignedValues(
    totalNet,
    data.consigned,
    data.includeConsigned
  );

  const finalNetVacation = Math.max(0, roundHelper(totalNet - consignedDiscount));

  return {
    baseSalary: roundHelper(remunerationBase),
    entitledDays,
    maxDaysSold,
    effectiveDaysTaken,
    effectiveDaysSold,
    vacationGross: roundHelper(vacationGross),
    vacationThird: roundHelper(vacationThird),
    allowanceGross: roundHelper(allowanceGross),
    allowanceThird: roundHelper(allowanceThird),
    advanceThirteenth: roundHelper(advanceThirteenth),
    totalGross: roundHelper(totalGross),
    extrasBreakdown,
    discountInss,
    discountIr,
    totalDiscounts,
    totalNet,
    totalConsignableMargin: totalMargin,
    availableConsignableMargin: availableMargin,
    cardMargin,
    consignedDiscount,
    finalNetVacation,
  };
};

// ============================================================================
// SIMULADOR IRPF DETALHADO (Lei nº 15.270/2025)
// ============================================================================
export const calculateIrpfSimulated = (
  data: IrpfInput,
  paramsOverride?: ActiveTaxParameters
): IrpfResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossIncome = nonNegative(data.grossIncome);
  const dependents = Math.floor(nonNegative(data.dependents));
  const alimony = nonNegative(data.alimony);
  const otherDeductions = nonNegative(data.otherDeductions);
  const officialPension = nonNegative(data.officialPension);

  const inssValue = officialPension > 0 ? officialPension : calculateInssOnly(grossIncome, params);

  const dependentsValue = roundHelper(dependents * params.deductionPerDependent);
  const otherDeductionsTotal = roundHelper(alimony + otherDeductions);
  const totalLegalDeductions = inssValue + dependentsValue + otherDeductionsTotal;
  const legalBase = Math.max(0, roundHelper(grossIncome - totalLegalDeductions));

  const simplifiedDiscount = params.simplifiedDiscountValue;
  const simplifiedBase = Math.max(0, roundHelper(grossIncome - simplifiedDiscount));

  const progLegal = calculateProgressiveIr(legalBase, params);
  const progSimplified = calculateProgressiveIr(simplifiedBase, params);

  const isSimplifiedBest = progSimplified.tax <= progLegal.tax && simplifiedDiscount > totalLegalDeductions;
  const chosen = isSimplifiedBest ? progSimplified : progLegal;
  const appliedBase = isSimplifiedBest ? simplifiedBase : legalBase;

  const preliminaryTax = roundHelper(chosen.tax);

  const bracketsBreakdown = params.irpfBrackets.map((bracket, index) => {
    const prevLimit = index === 0 ? 0 : params.irpfBrackets[index - 1].limit;
    const slice = Math.max(0, Math.min(appliedBase, bracket.limit) - prevLimit);
    return {
      limit: bracket.limit,
      rate: bracket.rate,
      tax: roundHelper(slice * bracket.rate),
    };
  });
  // Arredondamento só no total (Fase 3 — B12): a soma das faixas
  // arredondadas uma a uma diferia R$ 0,01 do imposto preliminar.
  // Ajusta a última faixa com valor para que a soma feche exatamente.
  const bracketsSum = roundHelper(bracketsBreakdown.reduce((acc, b) => acc + b.tax, 0));
  const bracketsDiff = roundHelper(preliminaryTax - bracketsSum);
  if (bracketsDiff !== 0) {
    for (let i = bracketsBreakdown.length - 1; i >= 0; i--) {
      if (bracketsBreakdown[i].tax > 0) {
        bracketsBreakdown[i] = {
          ...bracketsBreakdown[i],
          tax: roundHelper(bracketsBreakdown[i].tax + bracketsDiff),
        };
        break;
      }
    }
  }

  const redutor2026 = calculateIrRedutor(preliminaryTax, grossIncome, params);
  const taxValue = roundHelper(Math.max(0, preliminaryTax - redutor2026));
  const effectiveRate = grossIncome > 0 ? roundHelper((taxValue / grossIncome) * 100) : 0;

  // Regra Alta Renda (Lei nº 15.270/2025): alíquota mínima progressiva até 10% acima de R$ 600 mil/ano
  const annualProjected = grossIncome * 12;
  let highIncomeEffectiveRate = 0;
  let highIncomeMinimumTaxAnnual = 0;
  if (annualProjected > params.irHighIncomeFloorAnnual) {
    const ratio =
      (annualProjected - params.irHighIncomeFloorAnnual) /
      (params.irHighIncomeCeilingAnnual - params.irHighIncomeFloorAnnual);
    highIncomeEffectiveRate = roundHelper(Math.min(params.irHighIncomeMaxRate, Math.max(0, ratio) * params.irHighIncomeMaxRate) * 100);
    highIncomeMinimumTaxAnnual = roundHelper(annualProjected * (highIncomeEffectiveRate / 100));
  }
  // Adicional estimado do IRPF mínimo (Fase 6 — M22): do imposto mínimo de
  // referência deduzem-se o IR devido, o IRRF retido e o redutor (art. 16-A,
  // §3º da Lei nº 15.270/2025) — o adicional só existe quando o imposto já
  // pago no ano fica abaixo do mínimo. Estimativa: IRRF anual já pago ≈
  // imposto mensal devido (taxValue) × 12; piso zero. Para renda
  // exclusivamente salarial o adicional costuma ser zero (o IRRF de 27,5%
  // supera o mínimo de até 10%), mas o valor bruto nunca deve ser exibido
  // como "devido no ajuste anual".
  const highIncomeAdditionalTaxAnnual =
    highIncomeMinimumTaxAnnual > 0
      ? roundHelper(Math.max(0, highIncomeMinimumTaxAnnual - taxValue * 12))
      : 0;

  return {
    baseSalary: grossIncome,
    inssDeduction: roundHelper(inssValue),
    dependentsDeduction: dependentsValue,
    otherDeductionsTotal,
    standardDeduction: simplifiedDiscount,
    legalBase,
    simplifiedBase,
    appliedBase,
    isSimplifiedBest,
    deductibleAmount: chosen.deduction,
    preliminaryTax,
    redutor2026,
    taxValue,
    nominalRate: roundHelper(chosen.rate * 100),
    effectiveRate,
    highIncomeMinimumTaxAnnual,
    highIncomeEffectiveRate,
    highIncomeAdditionalTaxAnnual,
    brackets: bracketsBreakdown,
  };
};

// ============================================================================
// PJ CALCULATOR (Com Fator R e Pró-Labore opcional)
// ============================================================================
export const calculateSimplesEffectiveRate = (rbt12: number, brackets: SimplesBracket[]): number => {
  if (rbt12 <= 0) return brackets[0].rate * 100;
  const bracket = brackets.find((b) => rbt12 <= b.limit) ?? brackets[brackets.length - 1];
  const effectiveRate = (rbt12 * bracket.rate - bracket.deduction) / rbt12;
  return Math.max(0, effectiveRate * 100);
};

/**
 * DAS mensal do Simples Nacional — Anexo III (LC 123/2006),
 * alíquota EFETIVA sobre o faturamento anual (RBT12): a alíquota
 * nominal é progressiva (6% até R$ 180 mil/ano; 11,2% − R$ 9.360
 * de R$ 180 mil a R$ 360 mil; 13,5% − R$ 17.640 de R$ 360 mil a
 * R$ 720 mil etc.). Retorna o DAS mensal e a alíquota efetiva
 * aplicada. M4 (Fase 4): o DAS fixo de 6% subestimava o imposto
 * acima de R$ 180 mil/ano (R$ 40.000/mês → DAS real R$ 3.930,
 * não R$ 2.400).
 */
export const calculateSimplesMonthlyDas = (
  monthlyGrossBrl: number,
  paramsOverride?: ActiveTaxParameters
): { das: number; effectiveRatePct: number } => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const monthlyGross = nonNegative(monthlyGrossBrl);
  const annualGross = monthlyGross * 12;
  if (annualGross <= 0) return { das: 0, effectiveRatePct: params.simplesAnexoIII[0].rate * 100 };
  const effectiveRatePct = calculateSimplesEffectiveRate(annualGross, params.simplesAnexoIII);
  return {
    das: roundHelper((monthlyGross * effectiveRatePct) / 100),
    effectiveRatePct: roundHelper(effectiveRatePct * 100) / 100,
  };
};

export const calculatePjTax = (
  data: PjInput,
  paramsOverride?: ActiveTaxParameters
): PjResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossMonthly = nonNegative(data.grossMonthly);
  const accountantCost = nonNegative(data.accountantCost);
  const otherMonthlyExpenses = nonNegative(data.otherMonthlyExpenses);
  const vacationDaysTarget = Math.min(90, nonNegative(data.vacationDaysTarget));

  let taxRate = 0;
  let regimeLabel = '';

  const annualGrossProjected = grossMonthly * 12;
  const meiLimitExceeded = data.regime === 'mei' && annualGrossProjected > params.meiDas.annualLimit;

  switch (data.regime) {
    case 'mei':
      regimeLabel = 'MEI (Serviços)';
      break;
    case 'simples_nacional_3':
      taxRate = calculateSimplesEffectiveRate(annualGrossProjected, params.simplesAnexoIII);
      regimeLabel = data.useFactorR ? 'Simples Nacional (Anexo III c/ Fator R)' : 'Simples Nacional (Anexo III)';
      break;
    case 'simples_nacional_5':
      taxRate = calculateSimplesEffectiveRate(annualGrossProjected, params.simplesAnexoV);
      regimeLabel = 'Simples Nacional (Anexo V)';
      break;
    case 'lucro_presumido': {
      // Alíquota efetiva base 14,33% (IRPJ 4,80% + CSLL 2,88% + PIS 0,65%
      // + COFINS 3% + ISS 3%) + adicional de 10% de IRPJ sobre a parcela
      // da base presumida que exceder R$ 20 mil/mês (Fase 3 — B16).
      // Presunção de serviços (32%): o adicional começa em ~R$ 62,5 mil
      // de faturamento mensal e soma até 3,2 p.p. à alíquota efetiva.
      const presumedBase = grossMonthly * 0.32;
      const additionalIr = Math.max(0, presumedBase - 20000) * 0.1;
      taxRate = grossMonthly > 0 ? 14.33 + (additionalIr / grossMonthly) * 100 : 14.33;
      regimeLabel = 'Lucro Presumido';
      break;
    }
  }

  let proLaboreGross = 0;
  let proLaboreInss = 0;
  let proLaboreIrpf = 0;

  if (data.regime === 'simples_nacional_3' && data.useFactorR && grossMonthly > 0) {
    proLaboreGross = roundHelper(Math.max(params.minimumWage, grossMonthly * 0.28));
    proLaboreInss = roundHelper(Math.min(proLaboreGross, params.inssCeiling) * 0.11);
    proLaboreIrpf = calculateIrpfOnly(Math.max(0, proLaboreGross - proLaboreInss), proLaboreGross, params);
  }

  let taxValueMonthly: number;
  if (data.regime === 'mei') {
    taxValueMonthly = grossMonthly > 0 ? params.meiDas.services : 0;
    taxRate = grossMonthly > 0 ? (taxValueMonthly / grossMonthly) * 100 : 0;
  } else {
    const companyTax = grossMonthly * (taxRate / 100);
    taxValueMonthly = companyTax + proLaboreInss + proLaboreIrpf;
  }

  const totalMonthlyExpenses = accountantCost + otherMonthlyExpenses;
  const netMonthly = Math.max(0, grossMonthly - taxValueMonthly - totalMonthlyExpenses);

  const monthsOfIncome = Math.max(0, (360 - vacationDaysTarget) / 30);
  const annualGross = grossMonthly * monthsOfIncome;
  const annualTax = data.regime === 'mei' ? taxValueMonthly * 12 : taxValueMonthly * monthsOfIncome;
  const annualExpenses = totalMonthlyExpenses * 12;

  const annualNet = Math.max(0, annualGross - annualTax - annualExpenses);
  const monthlyAverageReal = annualNet / 12;

  return {
    netMonthly: roundHelper(netMonthly),
    taxValue: roundHelper(taxValueMonthly),
    taxRate: roundHelper(taxRate),
    regimeLabel,
    totalMonthlyExpenses: roundHelper(totalMonthlyExpenses),
    annualNet: roundHelper(annualNet),
    annualTax: roundHelper(annualTax),
    annualExpenses: roundHelper(annualExpenses),
    monthlyAverageReal: roundHelper(monthlyAverageReal),
    meiLimitExceeded,
    proLaboreGross,
    proLaboreInss,
    proLaboreIrpf,
  };
};

// ============================================================================
// EMPLOYER COST CALCULATOR
// ============================================================================
export const calculateEmployerCost = (
  grossSalaryInput: number,
  regime: 'simples' | 'lucro_real_presumido' = 'lucro_real_presumido',
  paramsOverride?: ActiveTaxParameters
): EmployerCost => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(grossSalaryInput);
  const inssRate = regime === 'simples' ? 0 : 0.20;
  const inssPatronal = grossSalary * inssRate;
  const fgts = grossSalary * params.fgtsRules.monthlyRate;
  const ratRate = regime === 'simples' ? 0 : 0.02;
  const rat = grossSalary * ratRate;
  const terceirosRate = regime === 'simples' ? 0 : 0.058;
  const terceiros = grossSalary * terceirosRate;

  const provision13th = grossSalary * (1 / 12);
  const provisionVacation = grossSalary * ((1 + 1 / 3) / 12);

  const totalCostMonthly = grossSalary + inssPatronal + fgts + rat + terceiros + provision13th + provisionVacation;

  return {
    grossSalary,
    inssPatronal: roundHelper(inssPatronal),
    fgts: roundHelper(fgts),
    rat: roundHelper(rat),
    terceiros: roundHelper(terceiros),
    provision13th: roundHelper(provision13th),
    provisionVacation: roundHelper(provisionVacation),
    totalCostMonthly: roundHelper(totalCostMonthly),
    totalCostAnnual: roundHelper(totalCostMonthly * 12),
  };
};

export const calculateEmployerCostDetailed = (
  input: EmployerCostInput,
  paramsOverride?: ActiveTaxParameters
): EmployerCostDetailedResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(input.grossSalary);
  const ratRate = input.regime === 'simples_i_iii_v' ? 0 : Math.min(0.06, Math.max(0.01, nonNegative(input.ratPercent) / 100));
  const inssPatronalRate = input.regime === 'simples_i_iii_v' ? 0 : 0.20;
  const terceirosRate = input.regime === 'lucro_presumido_real' ? 0.058 : 0;

  const inssPatronal = roundHelper(grossSalary * inssPatronalRate);
  const ratValue = roundHelper(grossSalary * ratRate);
  const terceirosValue = roundHelper(grossSalary * terceirosRate);
  const fgtsMonthly = roundHelper(grossSalary * params.fgtsRules.monthlyRate);

  const provision13th = roundHelper(grossSalary / 12);
  const provisionVacationThird = roundHelper((grossSalary * (4 / 3)) / 12);
  const provisionsBase = provision13th + provisionVacationThird;

  // Encargos mensais incidentes sobre provisões de 13º e férias
  const provisionTaxRate = inssPatronalRate + ratRate + terceirosRate + params.fgtsRules.monthlyRate;
  const chargesOnProvisions = roundHelper(provisionsBase * provisionTaxRate);

  // Reserva para multa rescisória de 40% do FGTS sobre depósitos mensais e provisões
  const fgtsFineReserve = roundHelper(
    (fgtsMonthly + provisionsBase * params.fgtsRules.monthlyRate) * params.fgtsRules.fineDismissalNoCause
  );

  const benefitsTotal = roundHelper(
    nonNegative(input.transportVoucherCompanyCost) +
      nonNegative(input.mealVoucherMonthly) +
      nonNegative(input.healthPlanMonthly) +
      nonNegative(input.otherBenefitsMonthly)
  );

  const totalChargesAndProvisions = roundHelper(
    inssPatronal +
      ratValue +
      terceirosValue +
      fgtsMonthly +
      provision13th +
      provisionVacationThird +
      chargesOnProvisions +
      fgtsFineReserve
  );

  const totalMonthlyCost = roundHelper(grossSalary + totalChargesAndProvisions + benefitsTotal);
  const totalAnnualCost = roundHelper(totalMonthlyCost * 12);
  const costMultiplier = grossSalary > 0 ? roundHelper(totalMonthlyCost / grossSalary) : 0;
  const overheadPercent = grossSalary > 0 ? roundHelper(((totalMonthlyCost - grossSalary) / grossSalary) * 100) : 0;

  return {
    grossSalary,
    inssPatronal,
    ratValue,
    terceirosValue,
    fgtsMonthly,
    provision13th,
    provisionVacationThird,
    chargesOnProvisions,
    fgtsFineReserve,
    benefitsTotal,
    totalChargesAndProvisions,
    totalMonthlyCost,
    totalAnnualCost,
    costMultiplier,
    overheadPercent,
  };
};

// ============================================================================
// HORAS EXTRAS, ADICIONAL NOTURNO (52m30s) & DSR (CLT Art. 59 / Art. 73)
// ============================================================================
export const calculateOvertime = (
  input: OvertimeInput,
  paramsOverride?: ActiveTaxParameters
): OvertimeResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(input.grossSalary);
  const workload = input.workload > 0 ? input.workload : 220;
  const dependents = Math.floor(nonNegative(input.dependents));

  if (grossSalary <= 0) {
    return {
      hourlyRate: 0,
      value50: 0,
      value100: 0,
      valueNight: 0,
      effectiveNightHours: 0,
      valueStandby: 0,
      valueInterjornada: 0,
      subtotalExtras: 0,
      dsrValue: 0,
      totalGrossExtras: 0,
      additionalInss: 0,
      additionalIrpf: 0,
      netExtras: 0,
      fgtsReflection: 0,
      vacationThirdReflection: 0,
      thirteenthReflection: 0,
      totalLaborImpact: 0,
    };
  }

  const hourlyRate = grossSalary / workload;
  const value50 = roundHelper(hourlyRate * 1.5 * nonNegative(input.hours50));
  const value100 = roundHelper(hourlyRate * 2.0 * nonNegative(input.hours100));
  const effectiveNightHours = roundHelper(
    input.applyNightHourReduction
      ? nonNegative(input.hoursNight) * NIGHT_HOUR_REDUCTION_FACTOR
      : nonNegative(input.hoursNight)
  );
  const valueNight = roundHelper(hourlyRate * 0.2 * effectiveNightHours);
  const valueStandby = roundHelper(hourlyRate * (1 / 3) * nonNegative(input.hoursStandby));
  const valueInterjornada = roundHelper(hourlyRate * 1.5 * nonNegative(input.hoursInterjornada));

  const subtotalExtras = roundHelper(value50 + value100 + valueNight + valueStandby + valueInterjornada);

  const safeBusinessDays = Math.max(1, Math.floor(nonNegative(input.businessDays || 25)));
  const safeRestDays = Math.max(0, Math.floor(nonNegative(input.restDays || 5)));
  const dsrValue = input.includeDsr ? roundHelper((subtotalExtras / safeBusinessDays) * safeRestDays) : 0;
  const totalGrossExtras = roundHelper(subtotalExtras + dsrValue);

  const inssWithoutExtras = calculateInssOnly(grossSalary, params);
  const inssWithExtras = calculateInssOnly(grossSalary + totalGrossExtras, params);
  const additionalInss = roundHelper(Math.max(0, inssWithExtras - inssWithoutExtras));

  const depDeduction = dependents * params.deductionPerDependent;
  // Pensão alimentícia é dedutível da base do IRRF (Fase 3 — M9): entra
  // nas duas bases do cálculo marginal, como no holerite.
  const alimony = nonNegative(input.alimony);
  const irWithoutExtras = calculateIrpfOnly(
    Math.max(0, grossSalary - inssWithoutExtras - depDeduction - alimony),
    grossSalary,
    params
  );
  const irWithExtras = calculateIrpfOnly(
    Math.max(0, grossSalary + totalGrossExtras - inssWithExtras - depDeduction - alimony),
    grossSalary + totalGrossExtras,
    params
  );
  const additionalIrpf = roundHelper(Math.max(0, irWithExtras - irWithoutExtras));

  const netExtras = roundHelper(Math.max(0, totalGrossExtras - additionalInss - additionalIrpf));

  const fgtsReflection = roundHelper(totalGrossExtras * params.fgtsRules.monthlyRate);
  const vacationThirdReflection = roundHelper((totalGrossExtras / 12) * (4 / 3));
  const thirteenthReflection = roundHelper(totalGrossExtras / 12);
  const totalLaborImpact = roundHelper(totalGrossExtras + fgtsReflection + vacationThirdReflection + thirteenthReflection);

  return {
    hourlyRate: roundHelper(hourlyRate),
    value50,
    value100,
    valueNight,
    effectiveNightHours,
    valueStandby,
    valueInterjornada,
    subtotalExtras,
    dsrValue,
    totalGrossExtras,
    additionalInss,
    additionalIrpf,
    netExtras,
    fgtsReflection,
    vacationThirdReflection,
    thirteenthReflection,
    totalLaborImpact,
  };
};

// ============================================================================
// SIMULADOR DE FGTS & SAQUE-ANIVERSÁRIO (Lei nº 13.932/2019)
// ============================================================================
const computeBirthdayWithdrawal = (balance: number, params: ActiveTaxParameters) => {
  const safeBalance = nonNegative(balance);
  const brackets = params.fgtsRules.birthdayBrackets;
  if (safeBalance <= 0) {
    return {
      amount: 0,
      bracket: brackets[0],
    };
  }
  const bracket = brackets.find((b) => safeBalance <= b.limit) ?? brackets[brackets.length - 1];
  const amount = roundHelper(safeBalance * bracket.rate + bracket.additionalParcel);
  return { amount, bracket };
};

export const calculateFgts = (
  input: FgtsInput,
  paramsOverride?: ActiveTaxParameters
): FgtsResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const grossSalary = nonNegative(input.grossSalary);
  const currentBalance = nonNegative(input.currentBalance);
  const months = Math.min(480, Math.floor(nonNegative(input.months)));
  const annualRate = Math.min(30, nonNegative(input.annualInterestPercent)) / 100;
  const depositRate = input.isApprentice ? params.fgtsRules.apprenticeRate : params.fgtsRules.monthlyRate;

  const monthlyDeposit = roundHelper(grossSalary * depositRate);
  const monthlyRate = annualRate > 0 ? Math.pow(1 + annualRate, 1 / 12) - 1 : 0;

  let projected = currentBalance;
  for (let i = 0; i < months; i++) {
    projected = projected * (1 + monthlyRate) + monthlyDeposit;
  }

  const projectedBalance = roundHelper(projected);
  const totalDeposited = roundHelper(currentBalance + monthlyDeposit * months);
  const totalInterestEarned = roundHelper(Math.max(0, projectedBalance - totalDeposited));

  const currentBirthday = computeBirthdayWithdrawal(currentBalance, params);
  const projectedBirthday = computeBirthdayWithdrawal(projectedBalance, params);

  const fine40Current = roundHelper(currentBalance * params.fgtsRules.fineDismissalNoCause);
  const fine20Current = roundHelper(currentBalance * params.fgtsRules.fineAgreement);

  return {
    monthlyDeposit,
    projectedBalance,
    totalDeposited,
    totalInterestEarned,
    birthdayBracketLabel: projectedBirthday.bracket.label,
    // B5 (Fase 4): faixa do SALDO ATUAL — a tabela da tela destaca
    // a faixa do "Saque-Aniversário Atual"; `birthdayBracketLabel`
    // (projetado) continua existindo para compatibilidade.
    birthdayBracketLabelCurrent: currentBirthday.bracket.label,
    birthdayRatePercent: roundHelper(projectedBirthday.bracket.rate * 100),
    birthdayAdditionalParcel: projectedBirthday.bracket.additionalParcel,
    birthdayWithdrawalCurrent: currentBirthday.amount,
    birthdayWithdrawalProjected: projectedBirthday.amount,
    fine40Current,
    fine20Current,
    terminationTotalWithdraw40: roundHelper(currentBalance + fine40Current),
    // Acordo Art. 484-A (Fase 3 — M6): a multa de 20% é depositada na
    // conta vinculada antes do saque e integra os depósitos (CLT art.
    // 484-A §1º + Lei 8.036/1990 art. 20, I-A) — o saque é 80% de
    // (saldo + multa), igual ao da rescisão.
    terminationTotalWithdraw20: roundHelper((currentBalance + fine20Current) * 0.8),
  };
};

// ============================================================================
// ABONO SALARIAL PIS/PASEP (EC nº 135/2024)
// ============================================================================
const findPaymentMonthByBirth = (
  birthMonth: number,
  calendar: ActiveTaxParameters['pisCalendar']
): string => {
  const m = Math.min(12, Math.max(1, Math.floor(birthMonth)));
  if (m === 1) return calendar[0].paymentMonth;
  if (m === 2) return calendar[1].paymentMonth;
  if (m <= 4) return calendar[2].paymentMonth;
  if (m <= 6) return calendar[3].paymentMonth;
  if (m <= 8) return calendar[4].paymentMonth;
  if (m <= 10) return calendar[5].paymentMonth;
  return calendar[6].paymentMonth;
};

// Tabela oficial do abono proporcional (Res. CODEFAT/MTE nº
// 1.032/2025, tabela do MTE/gov.br) — valores em REAIS INTEIROS,
// não a fração (1621/12)×m em centavos: 6 meses = R$ 811,00 (não
// R$ 810,50). A tabela vale para o máximo de 2026 (R$ 1.621,00);
// para outros anos (ex.: 2027, máximo projetado de R$ 1.741,00) a
// tabela oficial ainda não foi publicada pelo MTE — usa-se o
// arredondamento para o real inteiro mais próximo, sem centavos,
// e a tabela deve ser substituída quando o MTE publicar a de 2027.
export const PIS_PROPORTIONAL_TABLE_2026 = [
  136, 271, 406, 541, 675, 811, 946, 1081, 1216, 1351, 1486, 1621,
];

export const getPisProportionalValue = (monthsWorked: number, maxValue: number): number => {
  const m = Math.min(12, Math.max(0, Math.floor(monthsWorked)));
  if (m <= 0) return 0;
  if (maxValue === PIS_PROPORTIONAL_TABLE_2026[PIS_PROPORTIONAL_TABLE_2026.length - 1]) {
    return PIS_PROPORTIONAL_TABLE_2026[m - 1];
  }
  return Math.round(Math.min(maxValue, (maxValue / 12) * m));
};

export const calculatePisPasep = (
  input: PisPasepInput,
  paramsOverride?: ActiveTaxParameters
): PisPasepResult => {
  const params = paramsOverride ?? getActiveTaxParameters();
  const avgSalary = nonNegative(input.averageMonthlySalary);
  const monthsWorked = Math.min(12, Math.max(0, Math.floor(nonNegative(input.monthsWorkedInBaseYear))));
  const yearsRegistered = nonNegative(input.yearsRegistered);
  const failingReasons: string[] = [];

  if (yearsRegistered < 5) {
    failingReasons.push('Cadastro no PIS/PASEP há menos de 5 anos.');
  }
  if (monthsWorked < 1) {
    failingReasons.push(`Mínimo exigido de 30 dias (1 mês) trabalhados com carteira assinada em ${params.pisBaseYear}.`);
  }
  if (avgSalary <= 0) {
    failingReasons.push(`Informe a remuneração média mensal recebida no ano-base ${params.pisBaseYear}.`);
  } else if (avgSalary > params.pisIncomeLimit) {
    failingReasons.push(
      `Média mensal acima do limite de renda da EC nº 135/2024 (R$ ${params.pisIncomeLimit.toFixed(2).replace('.', ',')}).`
    );
  }
  if (!input.employerReportedEsocial) {
    failingReasons.push('Dados não declarados/atualizados pelo empregador no eSocial / RAIS.');
  }

  const eligible = failingReasons.length === 0;
  // M1 (Fase 4): tabela oficial em reais inteiros — 6 meses =
  // R$ 811,00, não R$ 810,50 da fração (1621/12)×m.
  const benefitValue = eligible ? getPisProportionalValue(monthsWorked, params.pisMaxValue) : 0;

  return {
    eligible,
    failingReasons,
    benefitValue,
    parcelsRatioLabel: `${monthsWorked}/12 avos`,
    paymentMonthLabel: findPaymentMonthByBirth(input.birthMonth, params.pisCalendar),
  };
};
