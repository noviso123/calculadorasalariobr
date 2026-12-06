// Custo de impressão 3D — lógica pura (Fase 5, M15).
//
// Extraída de `Print3DCostView` sem mudar a fórmula: o preço de venda
// é `custo / (1 − taxas − imposto − margem)`, com o denominador travado
// em 0,05 quando taxas+imposto+margem ≥ 95% (`exceedsMarginCap`) —
// nesse caso o preço explode até 20× o custo e a tela deve avisar.

export interface Print3DInputs {
  filamentPricePerKg: number;
  partWeightGrams: number;
  wastePercent: number;
  printHours: number;
  printMinutes: number;
  printerWatts: number;
  kwhPrice: number;
  printerPrice: number;
  printerLifespanHours: number;
  maintenancePerHour: number;
  failureRatePercent: number;
  laborMinutes: number;
  laborHourlyRate: number;
  packagingCost: number;
  marketplaceFeePercent: number;
  taxPercent: number;
  desiredProfitPercent: number;
  discountPercent: number;
}

export function calculatePrint3DCost(input: Print3DInputs) {
  const totalPrintHours = Math.max(0.01, input.printHours + input.printMinutes / 60);

  const effectiveGrams = input.partWeightGrams * (1 + input.wastePercent / 100);
  const materialCost = (effectiveGrams / 1000) * input.filamentPricePerKg;

  const kwhUsed = (input.printerWatts / 1000) * totalPrintHours;
  const energyCost = kwhUsed * input.kwhPrice;

  const depreciationPerHour = input.printerLifespanHours > 0 ? input.printerPrice / input.printerLifespanHours : 0;
  const depreciationCost = depreciationPerHour * totalPrintHours;
  const maintenanceCost = input.maintenancePerHour * totalPrintHours;

  const laborCost = (input.laborMinutes / 60) * input.laborHourlyRate;

  const baseProductionCost =
    materialCost + energyCost + depreciationCost + maintenanceCost + laborCost + input.packagingCost;

  const failureReserve =
    (materialCost + energyCost + depreciationCost + maintenanceCost) * (input.failureRatePercent / 100);

  const totalProductionCost = baseProductionCost + failureReserve;

  const totalDeductionPct = input.marketplaceFeePercent + input.taxPercent + input.desiredProfitPercent;
  const denominator = Math.max(0.05, 1 - totalDeductionPct / 100);
  const suggestedPrice = totalProductionCost / denominator;

  const effectiveSellingPrice = suggestedPrice * (1 - input.discountPercent / 100);
  const marketplaceFeeValue = effectiveSellingPrice * (input.marketplaceFeePercent / 100);
  const taxValue = effectiveSellingPrice * (input.taxPercent / 100);
  const netProfitValue = effectiveSellingPrice - totalProductionCost - marketplaceFeeValue - taxValue;
  const realNetMarginPct = effectiveSellingPrice > 0 ? (netProfitValue / effectiveSellingPrice) * 100 : 0;
  const markupMultiplier = totalProductionCost > 0 ? effectiveSellingPrice / totalProductionCost : 0;
  const breakEvenPrice =
    1 - (input.marketplaceFeePercent + input.taxPercent) / 100 > 0
      ? totalProductionCost / (1 - (input.marketplaceFeePercent + input.taxPercent) / 100)
      : totalProductionCost;

  return {
    totalPrintHours,
    effectiveGrams,
    materialCost,
    kwhUsed,
    energyCost,
    depreciationCost,
    maintenanceCost,
    laborCost,
    failureReserve,
    totalProductionCost,
    suggestedPrice: effectiveSellingPrice,
    originalSuggestedPrice: suggestedPrice,
    marketplaceFeeValue,
    taxValue,
    netProfitValue,
    realNetMarginPct,
    markupMultiplier,
    breakEvenPrice,
    discountedPrice: effectiveSellingPrice,
    discountedNetProfit: netProfitValue,
    discountedMarginPct: realNetMarginPct,
    exceedsMarginCap: totalDeductionPct >= 95,
  };
}

/** Cenário-padrão da tela (defaults da view) com os valores do catálogo. */
export const PRINT3D_DEFAULT_INPUTS: Print3DInputs = {
  filamentPricePerKg: 110,
  partWeightGrams: 85,
  wastePercent: 10,
  printHours: 4,
  printMinutes: 30,
  printerWatts: 120,
  kwhPrice: 0.95,
  // Bambu Lab A1 no catálogo: R$ 2.900 / 3.500 h (o estado inicial da
  // tela usava R$ 2.800 / 3.000 h — R$ 0,50/peça a mais).
  printerPrice: 2900,
  printerLifespanHours: 3500,
  maintenancePerHour: 0.65,
  failureRatePercent: 5,
  laborMinutes: 20,
  laborHourlyRate: 45,
  packagingCost: 3.5,
  marketplaceFeePercent: 14,
  taxPercent: 6,
  desiredProfitPercent: 35,
  discountPercent: 0,
};
