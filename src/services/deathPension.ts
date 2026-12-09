/**
 * Pensão por morte do INSS — valor e duração (estimativa).
 *
 * Base legal (verificada em 08/12/2026, fontes gov.br/INSS):
 * - Valor: EC nº 103/2019, art. 23 — cota familiar de 50% do valor da
 *   aposentadoria que o segurado recebia (ou da aposentadoria por
 *   incapacidade permanente a que teria direito na data do óbito),
 *   acrescida de 10 pontos percentuais por dependente, até o máximo de
 *   100%. Exceção: morte por acidente de qualquer natureza ou doença
 *   profissional/do trabalho → 100%, independentemente dos dependentes.
 *   Dependente inválido ou com deficiência intelectual, mental ou grave
 *   também recebe 100% (modelado via `hasDisabledDependent`).
 * - Piso: salário mínimo (CF, art. 201, § 2º). Teto: a base do cálculo é
 *   o benefício do falecido, já limitado ao teto do INSS.
 * - Duração para o cônjuge/companheiro(a): Lei nº 13.135/2015 + Portaria
 *   ME nº 424/2020 (óbitos a partir de 01/01/2021). ATENÇÃO: a tabela do
 *   briefing (menor de 21 → 3 anos; 21–26 → 6; 27–29 → 10; 30–40 → 15;
 *   41–43 → 20; 44+ → vitalícia) era a tabela de 2016–2020 e ESTÁ
 *   DESATUALIZADA — a vigente é: menor de 22 → 3 anos; 22–27 → 6;
 *   28–30 → 10; 31–41 → 15; 42–44 → 20; 45 ou mais → vitalícia.
 * - Regra dos 4 meses: se o falecido tinha menos de 18 contribuições
 *   mensais OU o casamento/união estável durava menos de 2 anos, a pensão
 *   do cônjuge dura só 4 meses (salvo morte por acidente/doença do
 *   trabalho, que segue a tabela por idade).
 * - As cotas dos filhos cessam aos 21 anos (salvo invalidez/deficiência)
 *   e o valor é recalculado sem aquela cota — a simulação mostra o valor
 *   inicial, com todos os dependentes habilitados.
 */

import { INSS_CEILING, MINIMUM_WAGE } from '../config/taxConstants';

export const FAMILY_QUOTA_RATE = 0.5;
export const PER_DEPENDENT_QUOTA_RATE = 0.1;
export const MAX_QUOTA_RATE = 1.0;
/** Contribuições mínimas e tempo mínimo de união para fugir dos 4 meses. */

export interface DeathPensionInput {
  /** Valor do benefício do segurado falecido (ou a que ele teria direito). */
  deceasedBenefit: number;
  /** Número total de dependentes, incluindo o cônjuge/companheiro(a). Mínimo 1. */
  dependents: number;
  /** Idade do cônjuge/companheiro(a) na data do óbito. */
  spouseAge: number;
  /** O falecido tinha 18+ contribuições E o casamento/união durava 2+ anos? */
  meetsMinimumRequirements: boolean;
  /** Morte por acidente de qualquer natureza ou doença profissional/do trabalho? */
  deathByAccident?: boolean;
  /** Há dependente inválido ou com deficiência intelectual, mental ou grave?
   *  EC 103/2019, art. 23, § 2º → pensão de 100% do benefício. */
  hasDisabledDependent?: boolean;
}

export interface DeathPensionResult {
  /** Base do cálculo (benefício do falecido, travado no teto do INSS). */
  baseBenefit: number;
  dependents: number;
  /** Cota total aplicada (0,60 a 1,00). */
  quotaRate: number;
  /** Cota familiar (50%). */
  familyQuota: number;
  /** Cota por dependente (10% × nº de dependentes). Em morte por acidente/
   *  doença do trabalho ou com dependente inválido/deficiente, é o
   *  complemento até 100% (50% da base) — NÃO é "N × 10%"; a view rotula
   *  esses casos de forma diferente. */
  dependentsQuota: number;
  /** Valor mensal estimado da pensão (piso = salário mínimo). */
  monthlyValue: number;
  /** Valor por dependente (divisão em partes iguais). */
  perDependentValue: number;
  /** O piso do salário mínimo foi aplicado? */
  floorApplied: boolean;
  /** A base foi travada no teto do INSS? */
  baseCappedAtCeiling: boolean;
  /** Duração em anos para o cônjuge; null = vitalícia; 0 = regra dos 4 meses. */
  durationYears: number | null;
  /** Duração em meses (4 meses, anos × 12, ou null = vitalícia). */
  durationMonths: number | null;
  /** A regra dos 4 meses foi aplicada? */
  shortDurationApplied: boolean;
  /** Rótulo legível da duração. */
  durationLabel: string;
}

/** Tabela vigente (Portaria ME nº 424/2020, óbitos a partir de 01/01/2021). */
export function pensionDurationYears(spouseAge: number): number | null {
  const age = Math.max(0, Math.floor(Number.isFinite(spouseAge) ? spouseAge : 0));
  if (age < 22) return 3;
  if (age <= 27) return 6;
  if (age <= 30) return 10;
  if (age <= 41) return 15;
  if (age <= 44) return 20;
  return null; // vitalícia
}

export function calculateDeathPension(input: DeathPensionInput): DeathPensionResult {
  const rawBenefit = Math.max(0, Number.isFinite(input.deceasedBenefit) ? input.deceasedBenefit : 0);
  const baseBenefit = Math.min(rawBenefit, INSS_CEILING);
  const dependents = Math.min(
    10,
    Math.max(1, Math.floor(Number.isFinite(input.dependents) ? input.dependents : 1)),
  );
  const spouseAge = Math.min(
    120,
    Math.max(0, Math.floor(Number.isFinite(input.spouseAge) ? input.spouseAge : 0)),
  );
  const deathByAccident = input.deathByAccident === true;
  const hasDisabledDependent = input.hasDisabledDependent === true;
  // Acidente/doença do trabalho OU dependente inválido/deficiente → 100%.
  const fullQuota = deathByAccident || hasDisabledDependent;

  const quotaRate = fullQuota
    ? MAX_QUOTA_RATE
    : Math.min(MAX_QUOTA_RATE, FAMILY_QUOTA_RATE + PER_DEPENDENT_QUOTA_RATE * dependents);
  const familyQuota = baseBenefit * FAMILY_QUOTA_RATE;
  const dependentsQuota = fullQuota
    ? baseBenefit * (MAX_QUOTA_RATE - FAMILY_QUOTA_RATE)
    : baseBenefit * Math.min(
        MAX_QUOTA_RATE - FAMILY_QUOTA_RATE,
        PER_DEPENDENT_QUOTA_RATE * dependents,
      );

  const rawValue = baseBenefit * quotaRate;
  const monthlyValue = Math.max(MINIMUM_WAGE, Math.min(rawValue, INSS_CEILING));

  // Duração: acidente/doença do trabalho escapa da regra dos 4 meses.
  // durationYears: null = vitalícia; 0 = regra dos 4 meses (menos de 1 ano).
  const shortDurationApplied = !deathByAccident && !input.meetsMinimumRequirements;
  const durationYears = shortDurationApplied ? 0 : pensionDurationYears(spouseAge);
  // 4 meses quando a regra curta aplica; vitalícia quando durationYears é null
  // e a regra curta não aplica; caso contrário, anos × 12.
  const durationMonths = shortDurationApplied ? 4 : durationYears === null ? null : durationYears * 12;
  const durationLabel = shortDurationApplied
    ? '4 meses'
    : durationYears === null
      ? 'Vitalícia'
      : `${durationYears} ${durationYears === 1 ? 'ano' : 'anos'}`;

  const round2 = (v: number) => Math.round((v + Number.EPSILON) * 100) / 100;

  return {
    baseBenefit: round2(baseBenefit),
    dependents,
    quotaRate,
    familyQuota: round2(familyQuota),
    dependentsQuota: round2(dependentsQuota),
    monthlyValue: round2(monthlyValue),
    perDependentValue: round2(monthlyValue / dependents),
    floorApplied: rawValue < MINIMUM_WAGE,
    baseCappedAtCeiling: rawBenefit > INSS_CEILING,
    durationYears,
    durationMonths,
    shortDurationApplied,
    durationLabel,
  };
}
