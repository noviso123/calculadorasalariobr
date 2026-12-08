// Leva 4 — W6: checagem de elegibilidade ao BPC/LOAS.
// Regras oficiais verificadas em 08/12/2026:
// - Lei nº 8.742/1993 (LOAS), art. 20, caput: idoso com 65 anos ou mais
//   ou pessoa com deficiência, sem meios de prover a própria manutenção.
// - Art. 20, § 3º (redação da Lei nº 14.176/2021): renda familiar mensal
//   per capita igual ou inferior a 1/4 do salário mínimo.
// - Art. 20, § 10: impedimento de longo prazo = efeitos pelo prazo mínimo
//   de 2 (dois) anos. § 6º: avaliação médica e avaliação social pelo INSS.
// - Art. 20, § 12: CPF e CadÚnico são requisitos para concessão,
//   manutenção e revisão. Art. 21: revisão a cada 2 anos; o pagamento
//   cessa com a morte do beneficiário (não gera pensão por morte).
// - Decreto nº 6.214/2007, art. 4º, IV: família incapaz de prover a
//   manutenção é aquela cuja renda per capita seja igual ou inferior a
//   1/4 do salário mínimo; art. 5º: não acumula com outro benefício da
//   Seguridade Social (salvo assistência médica e pensão indenizatória).
// - Salário mínimo 2026: R$ 1.621,00 (Decreto nº 12.797/2025) — logo o
//   limite de renda per capita é R$ 405,25.
// - Art. 20, § 14 (incluído pela Lei nº 13.982/2020): o BPC ou o benefício
//   previdenciário de até 1 salário mínimo concedido a idoso acima de 65
//   anos ou a pessoa com deficiência da mesma família NÃO é computado no
//   cálculo da renda per capita — esta checagem aplica a exclusão quando
//   o usuário marca a opção correspondente.
// - CUIDADO NO LIMITE: a comparação com o limite usa a renda per capita
//   EXATA (sem arredondamento). Arredondar antes de comparar classificaria
//   como elegível um per capita real de R$ 405,2525 (ex.: renda de
//   R$ 1.621,01 com 4 membros), que está acima do limite de R$ 405,25.
// - Flexibilização (Lei nº 14.176/2021, art. 20, § 11-A e art. 20-B):
//   o regulamento PODE ampliar o limite para até 1/2 salário mínimo,
//   conforme grau da deficiência, dependência de terceiros e gastos com
//   saúde — escalas graduais definidas em regulamento. Na prática
//   administrativa o INSS aplica 1/4; esta checagem usa 1/4 e apenas
//   informa a possibilidade legal, sem prometer a ampliação.
// CUIDADO CENTRAL: o BPC NÃO é aposentadoria, NÃO exige contribuição,
// NÃO paga 13º e NÃO gera pensão por morte. Esta checagem nunca mistura
// o benefício assistencial com benefício previdenciário.
import { MINIMUM_WAGE_2026, MINIMUM_WAGE_2027 } from '../config/taxConstants';

/** Idade mínima do BPC ao idoso (LOAS, art. 20, caput). */
export const LOAS_MINIMUM_AGE = 65;
/** Fração do salário mínimo do limite de renda per capita (LOAS, art. 20, § 3º). */
export const LOAS_INCOME_LIMIT_FRACTION = 1 / 4;
/** Prazo mínimo do impedimento de longo prazo, em anos (LOAS, art. 20, § 10). */
export const LOAS_LONG_TERM_IMPAIRMENT_YEARS = 2;
/** Salário mínimo de 2026 — valor do BPC (Decreto nº 12.797/2025). */
export const LOAS_MINIMUM_WAGE_2026 = MINIMUM_WAGE_2026;
/** Limite de renda familiar per capita em 2026: 1/4 de R$ 1.621,00. */
export const LOAS_INCOME_LIMIT_2026 = Math.round(MINIMUM_WAGE_2026 * LOAS_INCOME_LIMIT_FRACTION * 100) / 100;
/** Valor do benefício em 2026: 1 salário mínimo. */
export const LOAS_BENEFIT_VALUE_2026 = MINIMUM_WAGE_2026;

/**
 * Projeção para 2027 — NÃO é valor oficial. Salário mínimo projetado de
 * R$ 1.741,00 (PLOA 2027, mesma base usada no restante do site); o limite
 * de 1/4 seria R$ 435,25. Os valores oficiais de 2027 dependem da portaria
 * de janeiro de 2027.
 */
export const LOAS_2027_PROJECTION = {
  minimumWage: MINIMUM_WAGE_2027,
  incomeLimit: Math.round(MINIMUM_WAGE_2027 * LOAS_INCOME_LIMIT_FRACTION * 100) / 100,
  benefitValue: MINIMUM_WAGE_2027,
} as const;

export interface LoasEligibilityInput {
  /** Renda familiar total mensal (soma dos rendimentos brutos da família). */
  familyIncome: number;
  /** Número de membros da família que vivem sob o mesmo teto. */
  familyMembers: number;
  /** Idade do requerente, em anos. */
  age: number;
  /** Tem deficiência com impedimento de longo prazo (mínimo 2 anos)? */
  hasLongTermDisability: boolean;
  /** Família inscrita no CadÚnico com dados atualizados? */
  cadUnicoUpToDate: boolean;
  /**
   * Outro idoso (65+) ou pessoa com deficiência da mesma família recebe
   * BPC ou benefício previdenciário de até 1 salário mínimo? (LOAS,
   * art. 20, § 14 — Lei nº 13.982/2020: esse valor NÃO é computado na
   * renda familiar per capita.) Opcional; padrão false.
   */
  otherBenefitUpToMinimumWage?: boolean;
}

export type LoasEligibilityStatus =
  | 'eligible'
  | 'probably_eligible_pending_assessment'
  | 'not_eligible_income'
  | 'not_eligible_requirement';

export interface LoasRequirement {
  key: 'subject' | 'income' | 'cadunico';
  label: string;
  met: boolean;
  detail: string;
}

export interface LoasEligibilityResult {
  /** Renda familiar mensal per capita calculada (arredondada aos centavos, só para exibição). */
  perCapitaIncome: number;
  /** Renda familiar total mensal contada no cálculo (após a exclusão do § 14, se marcada). */
  countedIncome: number;
  /** Valor excluído da renda familiar pela regra do art. 20, § 14 (0 ou 1 salário mínimo). */
  excludedIncome: number;
  /** Limite legal de renda per capita (1/4 do salário mínimo vigente). */
  incomeLimit: number;
  /** Valor do benefício se concedido: 1 salário mínimo. */
  benefitValue: number;
  /** Salário mínimo vigente usado na conta. */
  minimumWage: number;
  status: LoasEligibilityStatus;
  statusLabel: string;
  /** Cumpre o requisito pessoal (65+ ou deficiência de longo prazo)? */
  subjectEligible: boolean;
  /** Renda per capita dentro do limite legal? */
  incomeEligible: boolean;
  requirements: LoasRequirement[];
  /** O que falta para o pedido (rótulos dos requisitos não cumpridos). */
  missing: string[];
}

const STATUS_LABELS: Record<LoasEligibilityStatus, string> = {
  eligible: 'Elegível — requisitos conferidos',
  probably_eligible_pending_assessment: 'Provavelmente elegível — pendente de avaliação',
  not_eligible_income: 'Não elegível por renda',
  not_eligible_requirement: 'Não elegível por requisito',
};

const roundCents = (v: number): number => Math.round(v * 100) / 100;
const brl = (v: number): string =>
  `R$ ${v.toFixed(2).replace('.', ',')}`;

export function checkLoasEligibility(input: LoasEligibilityInput): LoasEligibilityResult {
  const familyIncome = Math.max(0, Number.isFinite(input.familyIncome) ? input.familyIncome : 0);
  const familyMembers = Math.max(1, Math.floor(Number.isFinite(input.familyMembers) ? input.familyMembers : 1));
  const age = Math.max(0, Math.floor(Number.isFinite(input.age) ? input.age : 0));
  const hasLongTermDisability = Boolean(input.hasLongTermDisability);
  const cadUnicoUpToDate = Boolean(input.cadUnicoUpToDate);
  const otherBenefitUpToMinimumWage = Boolean(input.otherBenefitUpToMinimumWage);

  const minimumWage = LOAS_MINIMUM_WAGE_2026;
  const incomeLimit = LOAS_INCOME_LIMIT_2026;
  // Exclusão do art. 20, § 14 (Lei nº 13.982/2020): BPC ou benefício
  // previdenciário de até 1 salário mínimo de outro idoso (65+) ou PcD
  // da mesma família não entra na renda familiar per capita.
  const excludedIncome = otherBenefitUpToMinimumWage ? minimumWage : 0;
  const countedIncome = Math.max(0, familyIncome - excludedIncome);
  // A comparação com o limite usa o per capita EXATO (sem arredondar):
  // arredondar antes de comparar aprovaria um per capita real acima do
  // limite (ex.: R$ 1.621,01 / 4 = R$ 405,2525 exibiria R$ 405,25 e
  // passaria, quando o correto é reprovar). O valor exibido continua
  // arredondado aos centavos.
  const perCapitaExact = countedIncome / familyMembers;
  const perCapitaIncome = roundCents(perCapitaExact);

  const subjectEligible = age >= LOAS_MINIMUM_AGE || hasLongTermDisability;
  const incomeEligible = perCapitaExact <= incomeLimit;

  const subjectDetail = hasLongTermDisability
    ? age >= LOAS_MINIMUM_AGE
      ? `Idoso com ${age} anos e pessoa com deficiência de longo prazo — cumpre o requisito pessoal.`
      : 'Pessoa com deficiência de longo prazo (impedimento de no mínimo 2 anos) — cumpre o requisito pessoal, sujeito à avaliação médica e social do INSS.'
    : age >= LOAS_MINIMUM_AGE
      ? `Idoso com ${age} anos — cumpre o requisito de idade (65 anos ou mais).`
      : `Idade de ${age} anos, sem deficiência de longo prazo — o BPC ao idoso exige 65 anos ou mais.`;

  const exclusionNote =
    excludedIncome > 0
      ? ` (após excluir ${brl(excludedIncome)} de BPC/benefício de outro membro da família — LOAS, art. 20, § 14)`
      : '';
  const incomeDetail = incomeEligible
    ? `Renda per capita de ${brl(perCapitaIncome)} dentro do limite legal.${exclusionNote}`
    : perCapitaIncome === incomeLimit
      ? `Renda per capita de ${brl(perCapitaIncome)} — o valor exato, sem arredondamento, passa do limite legal de ${brl(incomeLimit)} por centavos.${exclusionNote}`
      : `Renda per capita de ${brl(perCapitaIncome)} acima do limite legal de ${brl(incomeLimit)}.${exclusionNote}`;

  const requirements: LoasRequirement[] = [
    {
      key: 'subject',
      label: 'Idoso com 65 anos ou mais ou pessoa com deficiência (impedimento de longo prazo, mínimo 2 anos)',
      met: subjectEligible,
      detail: subjectDetail,
    },
    {
      key: 'income',
      label: `Renda familiar per capita de até 1/4 do salário mínimo (${brl(incomeLimit)} em 2026)`,
      met: incomeEligible,
      detail: incomeDetail,
    },
    {
      key: 'cadunico',
      label: 'CadÚnico inscrito e atualizado',
      met: cadUnicoUpToDate,
      detail: cadUnicoUpToDate
        ? 'Família inscrita no CadÚnico com dados atualizados — requisito cumprido.'
        : 'CadÚnico desatualizado ou sem inscrição — é preciso inscrever/atualizar a família no CRAS antes de pedir.',
    },
  ];

  let status: LoasEligibilityStatus;
  if (!subjectEligible) {
    status = 'not_eligible_requirement';
  } else if (!incomeEligible) {
    status = 'not_eligible_income';
  } else if (!cadUnicoUpToDate) {
    status = 'probably_eligible_pending_assessment';
  } else if (hasLongTermDisability) {
    // Mesmo com tudo conferido, a deficiência ainda passa pela avaliação
    // médica e social do INSS (LOAS, art. 20, § 6º).
    status = 'probably_eligible_pending_assessment';
  } else {
    status = 'eligible';
  }

  const missing: string[] = requirements.filter((r) => !r.met).map((r) => r.label);
  if (status === 'probably_eligible_pending_assessment' && hasLongTermDisability) {
    missing.push('Avaliação médica e social do INSS (perícia médica e avaliação social)');
  }
  if (status === 'probably_eligible_pending_assessment' && !cadUnicoUpToDate) {
    missing.push('Atualização do CadÚnico no CRAS');
  }

  return {
    perCapitaIncome,
    countedIncome: roundCents(countedIncome),
    excludedIncome,
    incomeLimit,
    benefitValue: LOAS_BENEFIT_VALUE_2026,
    minimumWage,
    status,
    statusLabel: STATUS_LABELS[status],
    subjectEligible,
    incomeEligible,
    requirements,
    missing,
  };
}
