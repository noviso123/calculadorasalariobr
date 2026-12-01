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
} from '../types';
import {
  INSS_BRACKETS,
  DEDUCTION_PER_DEPENDENT,
  FAMILY_SALARY_THRESHOLD,
  FAMILY_SALARY_VALUE,
  IRPF_BRACKETS,
  SIMPLIFIED_DISCOUNT_VALUE,
  IR_EXEMPTION_LIMIT,
  IR_TRANSITION_CEILING,
  IR_MAX_REDUTOR,
  IR_REDUTOR_CONSTANT,
  IR_REDUTOR_FACTOR,
  MEI_DAS_SERVICES_2026,
  MEI_ANNUAL_LIMIT,
  SIMPLES_ANEXO_III_BRACKETS,
  SIMPLES_ANEXO_V_BRACKETS,
  SimplesBracket,
} from '../config/taxConstants';

const nonNegative = (value: number | undefined): number =>
  typeof value === 'number' && Number.isFinite(value) ? Math.max(0, value) : 0;

const roundHelper = (value: number): number => {
  return Math.round((value + 1e-9) * 100) / 100;
};

// ============================================================================
// IRPF UNIFICADO 2026 — Lei nº 15.270/2025 (Tabela Progressiva + Redutor)
// ============================================================================
const calculateProgressiveIr = (base: number): { tax: number; rate: number; deduction: number } => {
  const safeBase = nonNegative(base);
  for (const bracket of IRPF_BRACKETS) {
    if (safeBase <= bracket.limit) {
      const tax = Math.max(0, safeBase * bracket.rate - bracket.deduction);
      return { tax, rate: bracket.rate, deduction: bracket.deduction };
    }
  }
  const last = IRPF_BRACKETS[IRPF_BRACKETS.length - 1];
  return {
    tax: Math.max(0, safeBase * last.rate - last.deduction),
    rate: last.rate,
    deduction: last.deduction,
  };
};

export const calculateIrRedutor = (preliminaryTax: number, grossTaxableIncome: number): number => {
  const safeGross = nonNegative(grossTaxableIncome);
  const safeTax = nonNegative(preliminaryTax);
  if (safeGross <= 0 || safeTax <= 0) return 0;

  if (safeGross <= IR_EXEMPTION_LIMIT) {
    return roundHelper(Math.min(safeTax, IR_MAX_REDUTOR));
  }

  if (safeGross <= IR_TRANSITION_CEILING) {
    const rawRedutor = IR_REDUTOR_CONSTANT - IR_REDUTOR_FACTOR * safeGross;
    return roundHelper(Math.min(safeTax, Math.max(0, rawRedutor)));
  }

  return 0;
};

export const calculateIrpfOnly = (taxableBase: number, grossForTransition: number): number => {
  const safeGross = nonNegative(grossForTransition);
  if (safeGross <= 0) return 0;

  // Etapa 1: Melhor opção entre Deduções Legais e Desconto Simplificado (R$ 607,20)
  const taxLegal = calculateProgressiveIr(taxableBase).tax;
  const baseSimplified = Math.max(0, safeGross - SIMPLIFIED_DISCOUNT_VALUE);
  const taxSimplified = calculateProgressiveIr(baseSimplified).tax;
  const preliminaryTax = Math.min(taxLegal, taxSimplified);

  // Etapa 2: Redutor Lei nº 15.270/2025 sobre o rendimento tributável bruto
  const redutor = calculateIrRedutor(preliminaryTax, safeGross);

  return roundHelper(Math.max(0, preliminaryTax - redutor));
};

// ============================================================================
// INSS PROGRESSIVO (Portaria MPS/MF nº 13/2026)
// ============================================================================
export const calculateInssOnly = (value: number): number => {
  const safeValue = nonNegative(value);
  let inss = 0;
  let previousLimit = 0;
  const maxLimit = INSS_BRACKETS[INSS_BRACKETS.length - 1].limit;

  if (safeValue > maxLimit) {
    let accumulatedTax = 0;
    let prev = 0;
    for (const bracket of INSS_BRACKETS) {
      accumulatedTax += (bracket.limit - prev) * bracket.rate;
      prev = bracket.limit;
    }
    inss = accumulatedTax;
  } else {
    for (const bracket of INSS_BRACKETS) {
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
// HORAS EXTRAS → VALOR MONETÁRIO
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
  const valNight = hourlyRate * 0.2 * nonNegative(extras.hoursNight);
  const valStandby = hourlyRate * (1 / 3) * nonNegative(extras.hoursStandby);
  const valInterjornada = hourlyRate * 1.5 * nonNegative(extras.hoursInterjornada);

  const subtotal = val50 + val100 + valNight + valStandby + valInterjornada;
  const valDsr = extras.includeDsr ? subtotal * 0.20 : 0;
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
// SALÁRIO LÍQUIDO MENSAL
// ============================================================================
export const calculateSalary = (data: SalaryInput): CalculationResult => {
  const grossSalary = nonNegative(data.grossSalary);
  const otherDiscounts = nonNegative(data.otherDiscounts);
  const healthInsurance = nonNegative(data.healthInsurance);
  const transportVoucherPercent = nonNegative(data.transportVoucherPercent);
  const transportDailyCost = nonNegative(data.transportDailyCost);
  const workDays = nonNegative(data.workDays ?? 22);
  const dependents = Math.floor(nonNegative(data.dependents));

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }
  const totalGrossForTax = grossSalary + extrasBreakdown.total;

  const inss = calculateInssOnly(totalGrossForTax);
  const fgtsMonthly = roundHelper(totalGrossForTax * 0.08);

  const deductionVal = data.includeDependents ? dependents * DEDUCTION_PER_DEPENDENT : 0;
  const irBase = Math.max(0, totalGrossForTax - inss - deductionVal);
  const irpf = calculateIrpfOnly(irBase, totalGrossForTax);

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

  const totalDiscounts = roundHelper(inss + irpf + otherDiscounts + transportVoucher + healthInsurance);

  let familySalary = 0;
  if (data.includeDependents && dependents > 0 && totalGrossForTax > 0 && totalGrossForTax <= FAMILY_SALARY_THRESHOLD) {
    familySalary = roundHelper(dependents * FAMILY_SALARY_VALUE);
  }

  const netSalaryBase = totalGrossForTax - totalDiscounts + familySalary;
  const netSalary = Math.max(0, roundHelper(netSalaryBase));

  const netForConsigned = Math.max(0, totalGrossForTax - inss - irpf);
  const { totalMargin, availableMargin, cardMargin, discount: consignedDiscount } = calculateConsignedValues(
    netForConsigned,
    data.consigned,
    data.includeConsigned
  );

  const finalNetSalary = Math.max(0, roundHelper(netSalary - consignedDiscount));

  return {
    grossSalary,
    totalExtras: roundHelper(extrasBreakdown.total),
    extrasBreakdown,
    inss,
    irpf: Math.max(0, roundHelper(irpf)),
    dependentsDeduction: roundHelper(deductionVal),
    transportVoucher: roundHelper(transportVoucher),
    healthInsurance,
    otherDiscounts,
    netSalary,
    totalDiscounts,
    effectiveRate: totalGrossForTax > 0 ? roundHelper((totalDiscounts / totalGrossForTax) * 100) : 0,
    fgtsMonthly,
    totalConsignableMargin: totalMargin,
    availableConsignableMargin: availableMargin,
    cardMargin,
    consignedDiscount,
    familySalary,
    finalNetSalary,
  };
};

// ============================================================================
// 13º SALÁRIO
// ============================================================================
export const calculateThirteenth = (data: ThirteenthInput): ThirteenthResult => {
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

  const inss = calculateInssOnly(fullValue);
  const deductionVal = data.includeDependents ? dependents * DEDUCTION_PER_DEPENDENT : 0;
  const irBase = Math.max(0, fullValue - inss - deductionVal);
  const irpf = calculateIrpfOnly(irBase, fullValue);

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
// RESCISÃO DE CONTRATO — CLT 2026
// ============================================================================
export const calculateTermination = (data: TerminationInput): TerminationResult => {
  const grossSalary = nonNegative(data.grossSalary);
  const dependents = Math.floor(nonNegative(data.dependents));
  const start = new Date(data.startDate + 'T12:00:00');
  const end = new Date(data.endDate + 'T12:00:00');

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

  // Dias trabalhados no último mês (considerando admissão no mesmo mês e mês completo)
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
  let noticeWarning = 0;
  let noticeDeduction = 0;
  let projectedEndDate = new Date(end);
  const noticeDays = Math.min(30 + yearsWorked * 3, 90);
  const hasProjectedIndemnifiedNotice =
    (data.reason === 'dismissal_no_cause' || data.reason === 'agreement') && data.noticeStatus === 'indemnified';

  if (data.reason === 'dismissal_no_cause') {
    if (data.noticeStatus === 'indemnified') {
      noticeWarning = (remunerationBase / 30) * noticeDays;
      projectedEndDate = addDays(end, noticeDays);
    }
  } else if (data.reason === 'resignation') {
    if (data.noticeStatus === 'not_fulfilled') {
      noticeDeduction = grossSalary;
    }
  } else if (data.reason === 'agreement') {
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

  if (data.reason !== 'dismissal_cause') {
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
  // Súmula 171 TST: Na justa causa não há férias proporcionais, apenas vencidas + 1/3
  let vacationMonths = 0;
  let vacationProportional = 0;
  let vacationPeriodLabel = 'Não devidas (Justa Causa)';

  if (data.reason !== 'dismissal_cause') {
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
  const vacationExpired = remunerationBase * expiredCount;
  const vacationThird = (vacationProportional + vacationExpired) / 3;
  const vacationTotal = vacationProportional + vacationExpired + vacationThird;

  // ========== FGTS ==========
  const totalMonthsWorked = Math.max(1, Math.floor(diffDaysTotal / 30));
  const estimatedFgtsBalance = roundHelper(remunerationBase * 0.08 * totalMonthsWorked);

  let fgtsFineRate = 0;
  let canWithdrawFgts = false;
  let fgtsWithdrawRate = 0;

  if (data.reason === 'dismissal_no_cause') {
    fgtsFineRate = 0.40;
    canWithdrawFgts = true;
    fgtsWithdrawRate = 1.00;
  } else if (data.reason === 'agreement') {
    fgtsFineRate = 0.20;
    canWithdrawFgts = true;
    fgtsWithdrawRate = 0.80; // Art. 484-A CLT / Lei 8.036/90 art. 20, I-A
  }

  const fgtsFine = roundHelper(estimatedFgtsBalance * fgtsFineRate);
  const totalFgtsFromJob = roundHelper(estimatedFgtsBalance + fgtsFine);

  // ========== CÁLCULO TRIBUTÁRIO ==========
  const inssSalary = calculateInssOnly(balanceSalary);
  const inss13 = calculateInssOnly(thirteenthProportional);
  const totalInss = roundHelper(inssSalary + inss13);

  const deductionVal = data.includeDependents ? dependents * DEDUCTION_PER_DEPENDENT : 0;
  const irBaseSalary = Math.max(0, balanceSalary - inssSalary - deductionVal);
  const irSalary = calculateIrpfOnly(irBaseSalary, balanceSalary);

  const irBase13 = Math.max(0, thirteenthProportional - inss13 - deductionVal);
  const ir13 = calculateIrpfOnly(irBase13, thirteenthProportional);

  const irVacation = 0; // Súmula 386 STJ
  const discountIr = roundHelper(irSalary + ir13 + irVacation);

  // ========== TOTAIS TRCT ==========
  const totalGross = balanceSalary + noticeWarning + vacationTotal + thirteenthProportional;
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

      switch (data.reason) {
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
  };
};

// ============================================================================
// FÉRIAS — CLT 2026
// ============================================================================
export const calculateVacation = (data: VacationInput): VacationResult => {
  const grossSalary = nonNegative(data.grossSalary);
  const dependents = Math.floor(nonNegative(data.dependents));
  const effectiveDaysSold = data.sellDays ? Math.min(10, Math.max(0, Math.floor(nonNegative(data.daysSold)))) : 0;
  const maxDaysTaken = 30 - effectiveDaysSold;
  const effectiveDaysTaken = Math.min(maxDaysTaken, Math.max(1, Math.floor(nonNegative(data.daysTaken || 30))));

  let extrasBreakdown: ExtrasBreakdown = { value50: 0, value100: 0, valueNight: 0, valueStandby: 0, valueInterjornada: 0, valueDsr: 0, total: 0 };
  if (data.includeExtras && data.extras) {
    extrasBreakdown = calculateExtrasValue(grossSalary, data.extras);
  }

  const remunerationBase = grossSalary + extrasBreakdown.total;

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

  // Abono pecuniário e adiantamento de 13º não sofrem desconto de INSS/IR aqui
  const taxableBase = vacationGross + vacationThird;
  const discountInss = calculateInssOnly(taxableBase);

  const deductionVal = data.includeDependents ? dependents * DEDUCTION_PER_DEPENDENT : 0;
  const irBase = Math.max(0, taxableBase - discountInss - deductionVal);
  const discountIr = calculateIrpfOnly(irBase, taxableBase);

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
export const calculateIrpfSimulated = (data: IrpfInput): IrpfResult => {
  const grossIncome = nonNegative(data.grossIncome);
  const dependents = Math.floor(nonNegative(data.dependents));
  const alimony = nonNegative(data.alimony);
  const otherDeductions = nonNegative(data.otherDeductions);
  const officialPension = nonNegative(data.officialPension);

  const inssValue = officialPension > 0 ? officialPension : calculateInssOnly(grossIncome);

  const dependentsValue = roundHelper(dependents * DEDUCTION_PER_DEPENDENT);
  const otherDeductionsTotal = roundHelper(alimony + otherDeductions);
  const totalLegalDeductions = inssValue + dependentsValue + otherDeductionsTotal;
  const legalBase = Math.max(0, roundHelper(grossIncome - totalLegalDeductions));

  const simplifiedDiscount = SIMPLIFIED_DISCOUNT_VALUE;
  const simplifiedBase = Math.max(0, roundHelper(grossIncome - simplifiedDiscount));

  const progLegal = calculateProgressiveIr(legalBase);
  const progSimplified = calculateProgressiveIr(simplifiedBase);

  const isSimplifiedBest = progSimplified.tax <= progLegal.tax && simplifiedDiscount > totalLegalDeductions;
  const chosen = isSimplifiedBest ? progSimplified : progLegal;
  const appliedBase = isSimplifiedBest ? simplifiedBase : legalBase;

  // Composição por faixa progressiva da base escolhida
  const bracketsBreakdown = IRPF_BRACKETS.map((bracket, index) => {
    const prevLimit = index === 0 ? 0 : IRPF_BRACKETS[index - 1].limit;
    const slice = Math.max(0, Math.min(appliedBase, bracket.limit) - prevLimit);
    return {
      limit: bracket.limit,
      rate: bracket.rate,
      tax: roundHelper(slice * bracket.rate),
    };
  });

  const preliminaryTax = roundHelper(chosen.tax);
  const redutor2026 = calculateIrRedutor(preliminaryTax, grossIncome);
  const taxValue = roundHelper(Math.max(0, preliminaryTax - redutor2026));
  const effectiveRate = grossIncome > 0 ? roundHelper((taxValue / grossIncome) * 100) : 0;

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
    brackets: bracketsBreakdown,
  };
};

// ============================================================================
// PJ CALCULATOR (2026)
// ============================================================================
const calculateSimplesEffectiveRate = (rbt12: number, brackets: SimplesBracket[]): number => {
  if (rbt12 <= 0) return brackets[0].rate * 100;
  const bracket = brackets.find((b) => rbt12 <= b.limit) ?? brackets[brackets.length - 1];
  const effectiveRate = (rbt12 * bracket.rate - bracket.deduction) / rbt12;
  return Math.max(0, effectiveRate * 100);
};

export const calculatePjTax = (data: PjInput): PjResult => {
  const grossMonthly = nonNegative(data.grossMonthly);
  const accountantCost = nonNegative(data.accountantCost);
  const otherMonthlyExpenses = nonNegative(data.otherMonthlyExpenses);
  const vacationDaysTarget = Math.min(90, nonNegative(data.vacationDaysTarget));

  let taxRate = 0;
  let regimeLabel = '';

  const annualGrossProjected = grossMonthly * 12;
  const meiLimitExceeded = data.regime === 'mei' && annualGrossProjected > MEI_ANNUAL_LIMIT;

  switch (data.regime) {
    case 'mei':
      regimeLabel = 'MEI (Serviços 2026)';
      break;
    case 'simples_nacional_3':
      taxRate = calculateSimplesEffectiveRate(annualGrossProjected, SIMPLES_ANEXO_III_BRACKETS);
      regimeLabel = 'Simples Nacional (Anexo III)';
      break;
    case 'simples_nacional_5':
      taxRate = calculateSimplesEffectiveRate(annualGrossProjected, SIMPLES_ANEXO_V_BRACKETS);
      regimeLabel = 'Simples Nacional (Anexo V)';
      break;
    case 'lucro_presumido':
      taxRate = 14.33;
      regimeLabel = 'Lucro Presumido';
      break;
  }

  let taxValueMonthly = 0;
  if (data.regime === 'mei') {
    taxValueMonthly = grossMonthly > 0 ? MEI_DAS_SERVICES_2026 : 0;
    taxRate = grossMonthly > 0 ? (taxValueMonthly / grossMonthly) * 100 : 0;
  } else {
    taxValueMonthly = grossMonthly * (taxRate / 100);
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
  };
};

// ============================================================================
// EMPLOYER COST CALCULATOR
// ============================================================================
export const calculateEmployerCost = (
  grossSalaryInput: number,
  regime: 'simples' | 'lucro_real_presumido' = 'lucro_real_presumido'
): EmployerCost => {
  const grossSalary = nonNegative(grossSalaryInput);
  const inssRate = regime === 'simples' ? 0 : 0.20;
  const inssPatronal = grossSalary * inssRate;
  const fgts = grossSalary * 0.08;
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
