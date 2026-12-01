import { calculateSalary, calculateVacation } from '../src/services/taxService';
import { ExtrasInput, ConsignedInput } from '../src/types';

const assert = (condition: boolean, message: string) => {
  if (!condition) {
    console.error(`❌ FAILED: ${message}`);
    process.exitCode = 1;
  } else {
    console.log(`✅ PASS: ${message}`);
  }
};

const mockExtras: ExtrasInput = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
};
const mockConsigned: ConsignedInput = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

console.log('=== STARTING LOGIC VERIFICATION (2026) ===');

// 1. Minimum Wage 2026: R$ 1.621,00
const salaryMin = calculateSalary({
  grossSalary: 1621.00,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  includeTransportVoucher: false,
  transportVoucherPercent: 6,
  includeExtras: false,
  extras: mockExtras,
  includeConsigned: false,
  consigned: mockConsigned,
});

assert(salaryMin.inss === 121.58, `Minimum Wage INSS = 121.58. Got: ${salaryMin.inss}`);
assert(salaryMin.irpf === 0, `Minimum Wage Exempt from IR. Got: ${salaryMin.irpf}`);

// 2. Ceiling INSS 2026 (Portaria MPS/MF nº 13/2026 -> R$ 988,09)
const salaryHigh = calculateSalary({
  grossSalary: 10000.00,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  includeTransportVoucher: false,
  transportVoucherPercent: 6,
  includeExtras: false,
  extras: mockExtras,
  includeConsigned: false,
  consigned: mockConsigned,
});

assert(salaryHigh.inss === 988.09, `Ceiling INSS = 988.09. Got: ${salaryHigh.inss}`);
assert(salaryHigh.irpf === 1569.55, `High Salary IRRF = 1569.55. Got: ${salaryHigh.irpf}`);

// 3. Dependents Logic (Lei 15.270/2025 transition band)
const oneDependent = calculateSalary({
  grossSalary: 6000.00,
  includeDependents: true,
  dependents: 1,
  otherDiscounts: 0,
  healthInsurance: 0,
  includeTransportVoucher: false,
  transportVoucherPercent: 6,
  includeExtras: false,
  extras: mockExtras,
  includeConsigned: false,
  consigned: mockConsigned,
});
const noDependent = calculateSalary({
  grossSalary: 6000.00,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  includeTransportVoucher: false,
  transportVoucherPercent: 6,
  includeExtras: false,
  extras: mockExtras,
  includeConsigned: false,
  consigned: mockConsigned,
});

assert(oneDependent.irpf < noDependent.irpf, `Dependent reduces IR. One: ${oneDependent.irpf}, None: ${noDependent.irpf}`);

// 4. Vacation 1/3
const vacation = calculateVacation({
  grossSalary: 3000.00,
  includeDependents: false,
  dependents: 0,
  daysTaken: 30,
  sellDays: false,
  daysSold: 0,
  advanceThirteenth: false,
  includeExtras: false,
  extras: mockExtras,
  includeConsigned: false,
  consigned: mockConsigned,
});

assert(vacation.vacationGross === 3000.00, `Vacation Gross = 3000.00. Got: ${vacation.vacationGross}`);
assert(vacation.vacationThird === 1000.00, `Vacation Third = 1000.00. Got: ${vacation.vacationThird}`);
assert(vacation.discountInss === 368.60, `Vacation INSS = 368.60. Got: ${vacation.discountInss}`);

console.log('=== END VERIFICATION ===');
