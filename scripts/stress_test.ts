import { calculateSalary, calculateTermination, calculateVacation, calculateThirteenth } from '../src/services/taxService';
import { SalaryInput, TerminationInput, VacationInput, ThirteenthInput, ExtrasInput, ConsignedInput } from '../src/types';

const emptyExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
};

const emptyConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

console.log('=== INICIANDO STRESS TEST MATEMÁTICO (2026) ===');

const salaryScenarios: { name: string; input: SalaryInput; expectedInss: number; expectedIrpf: number; expectedFamilySalary: number }[] = [
  {
    name: 'Cenário 1a: Salário Mínimo (R$ 1.621,00)',
    input: {
      grossSalary: 1621.00,
      otherDiscounts: 0,
      healthInsurance: 0,
      dependents: 0,
      includeTransportVoucher: false,
      transportVoucherPercent: 6,
      workDays: 22,
      includeExtras: false,
      extras: emptyExtras,
      includeConsigned: false,
      consigned: emptyConsigned,
      includeDependents: false,
    },
    expectedInss: 121.58,
    expectedIrpf: 0,
    expectedFamilySalary: 0,
  },
  {
    name: 'Cenário 1b: Salário Mínimo + 2 Filhos (Salário Família)',
    input: {
      grossSalary: 1621.00,
      otherDiscounts: 0,
      healthInsurance: 0,
      dependents: 2,
      includeTransportVoucher: false,
      transportVoucherPercent: 6,
      workDays: 22,
      includeExtras: false,
      extras: emptyExtras,
      includeConsigned: false,
      consigned: emptyConsigned,
      includeDependents: true,
    },
    expectedInss: 121.58,
    expectedIrpf: 0,
    expectedFamilySalary: 135.08,
  },
  {
    name: 'Cenário 2: Isenção IR (R$ 5.000,00)',
    input: {
      grossSalary: 5000.00,
      otherDiscounts: 0,
      healthInsurance: 0,
      dependents: 0,
      includeTransportVoucher: false,
      transportVoucherPercent: 6,
      workDays: 22,
      includeExtras: false,
      extras: emptyExtras,
      includeConsigned: false,
      consigned: emptyConsigned,
      includeDependents: false,
    },
    expectedInss: 501.51,
    expectedIrpf: 0,
    expectedFamilySalary: 0,
  },
  {
    name: 'Cenário 3: Alta Renda (R$ 10.000,00)',
    input: {
      grossSalary: 10000.00,
      otherDiscounts: 0,
      healthInsurance: 0,
      dependents: 0,
      includeTransportVoucher: false,
      transportVoucherPercent: 6,
      workDays: 22,
      includeExtras: false,
      extras: emptyExtras,
      includeConsigned: false,
      consigned: emptyConsigned,
      includeDependents: false,
    },
    expectedInss: 988.09,
    expectedIrpf: 1569.55,
    expectedFamilySalary: 0,
  },
  {
    name: 'Cenário 4: Faixa de Transição (R$ 6.000,00)',
    input: {
      grossSalary: 6000.00,
      otherDiscounts: 0,
      healthInsurance: 0,
      dependents: 0,
      includeTransportVoucher: false,
      transportVoucherPercent: 6,
      workDays: 22,
      includeExtras: false,
      extras: emptyExtras,
      includeConsigned: false,
      consigned: emptyConsigned,
      includeDependents: false,
    },
    expectedInss: 641.51,
    expectedIrpf: 385.10,
    expectedFamilySalary: 0,
  },
];

salaryScenarios.forEach((scenario) => {
  console.log(`\nTestando: ${scenario.name}`);
  const result = calculateSalary(scenario.input);

  if (Math.abs(result.inss - scenario.expectedInss) < 0.02) {
    console.log(`✅ INSS OK (R$ ${result.inss})`);
  } else {
    console.error(`❌ ERRO INSS (Esperado ${scenario.expectedInss}, Deu ${result.inss})`);
    process.exitCode = 1;
  }

  if (Math.abs(result.irpf - scenario.expectedIrpf) < 0.02) {
    console.log(`✅ IRPF OK (R$ ${result.irpf})`);
  } else {
    console.error(`❌ ERRO IRPF (Esperado ${scenario.expectedIrpf}, Deu ${result.irpf})`);
    process.exitCode = 1;
  }

  if (scenario.expectedFamilySalary > 0) {
    if (Math.abs(result.familySalary - scenario.expectedFamilySalary) < 0.02) {
      console.log(`✅ Salário Família OK (R$ ${result.familySalary})`);
    } else {
      console.error(`❌ Salário Família ERRO (Esperado ${scenario.expectedFamilySalary}, Deu ${result.familySalary})`);
      process.exitCode = 1;
    }
  }
});

// Férias
const vacationScenario: VacationInput = {
  grossSalary: 3000.00,
  daysTaken: 30,
  sellDays: false,
  daysSold: 0,
  advanceThirteenth: false,
  includeDependents: false,
  dependents: 0,
  includeExtras: false,
  extras: emptyExtras,
  includeConsigned: false,
  consigned: emptyConsigned,
};
const vacResult = calculateVacation(vacationScenario);
console.log(`\nFérias Brutas (30d): R$ ${vacResult.totalGross.toFixed(2)} | INSS: R$ ${vacResult.discountInss.toFixed(2)}`);
if (Math.abs(vacResult.discountInss - 368.60) < 0.02) console.log('✅ INSS Férias OK');
else {
  console.error('❌ ERRO INSS Férias (Esperado 368.60)');
  process.exitCode = 1;
}

// 13º Salário
const thirteenthScenario: ThirteenthInput = {
  grossSalary: 3000.00,
  monthsWorked: 12,
  includeDependents: false,
  dependents: 0,
  includeExtras: false,
  extras: emptyExtras,
  includeConsigned: false,
  consigned: emptyConsigned,
};
const decResult = calculateThirteenth(thirteenthScenario);
if (decResult.parcel1.value === 1500) console.log('✅ 1ª Parcela 13º OK');
else {
  console.error('❌ Erro 1ª Parcela 13º');
  process.exitCode = 1;
}

// Rescisão & Consignado
const terminationInput: TerminationInput = {
  startDate: '2021-01-01',
  endDate: '2026-01-01',
  grossSalary: 3000.00,
  reason: 'dismissal_no_cause',
  noticeStatus: 'indemnified',
  includeConsigned: true,
  consigned: {
    monthlyInstallment: 500,
    outstandingBalance: 15000,
    hasFgtsWarranty: true,
    fgtsBalance: 20000,
  },
  includeExtras: false,
  extras: emptyExtras,
  includeDependents: false,
  dependents: 0,
  thirteenthAdvancePaid: false,
  hasExpiredVacation: false,
};
const termResult = calculateTermination(terminationInput);
if (termResult.consignedDiscount > 0 && termResult.warrantyUsed > 0) console.log('✅ Consignado Rescisão OK');
else {
  console.error('❌ Consignado Rescisão Falhou');
  process.exitCode = 1;
}
