/**
 * Registro Central Versionado de Parâmetros Tributários, Previdenciários e Trabalhistas
 * Abrange a base oficial vigente de 2026 (imutável) e os parâmetros/previsões de 2027
 * com controle independente de vigência, fonte, confirmação e testes associados.
 */

export type ParameterStatus =
  | 'OFICIAL_E_VIGENTE'
  | 'APROVADO_VIGENCIA_FUTURA'
  | 'PROPOSTA'
  | 'PROJECAO'
  | 'ESTIMATIVA'
  | 'PENDENTE_DE_PUBLICACAO'
  | 'NAO_CONFIRMADO';

export const PARAMETER_STATUS_LABELS: Record<ParameterStatus, string> = {
  OFICIAL_E_VIGENTE: 'OFICIAL E VIGENTE',
  APROVADO_VIGENCIA_FUTURA: 'APROVADO COM VIGÊNCIA FUTURA',
  PROPOSTA: 'PROPOSTA',
  PROJECAO: 'PROJEÇÃO',
  ESTIMATIVA: 'ESTIMATIVA',
  PENDENTE_DE_PUBLICACAO: 'PENDENTE DE PUBLICAÇÃO',
  NAO_CONFIRMADO: 'NÃO CONFIRMADO',
};

export interface InssBracketParam {
  limit: number;
  rate: number;
}

export interface FamilySalaryParam {
  threshold: number;
  value: number;
}

export interface IrpfBracketParam {
  limit: number;
  rate: number;
  deduction: number;
}

export interface IrpfTableParam {
  brackets: IrpfBracketParam[];
  deductionPerDependent: number;
  simplifiedDiscount: number;
}

export interface IrRedutorParam {
  exemptionLimit: number;
  transitionFloor: number;
  transitionCeiling: number;
  maxRedutor: number;
  redutorConstant: number;
  redutorFactor: number;
  highIncomeFloorAnnual: number;
  highIncomeCeilingAnnual: number;
  highIncomeMaxRate: number;
  dividendsMonthlyLimit: number;
  dividendsRate: number;
}

export interface UnemploymentTableParam {
  minValue: number;
  bracket1Limit: number;
  bracket1Rate: number;
  bracket2Limit: number;
  bracket2Base: number;
  bracket2ExcessRate: number;
  maxValue: number;
}

export interface PisPaymentWindow {
  birthMonths: string;
  paymentMonth: string;
}

export interface PisPasepParam {
  incomeLimit: number;
  baseYear: number;
  maxValue: number;
  calendar: PisPaymentWindow[];
}

export interface FgtsBirthdayBracket {
  min: number;
  limit: number;
  rate: number;
  additionalParcel: number;
  label: string;
}

export interface FgtsRulesParam {
  monthlyRate: number;
  apprenticeRate: number;
  fineDismissalNoCause: number;
  fineAgreement: number;
  birthdayBrackets: FgtsBirthdayBracket[];
}

export interface MeiDasParam {
  inss5Percent: number;
  commerce: number;
  services: number;
  both: number;
  truckerInss: number;
  annualLimit: number;
}

export interface SimplesBracket {
  limit: number;
  rate: number;
  deduction: number;
}

export interface SimplesNacionalParam {
  anexoIII: SimplesBracket[];
  anexoV: SimplesBracket[];
}

export interface ParameterValueMap {
  minimumWage: number;
  inssTable: {
    brackets: InssBracketParam[];
    ceiling: number;
    maxContribution: number;
  };
  familySalary: FamilySalaryParam;
  irpfTable: IrpfTableParam;
  irRedutor: IrRedutorParam;
  unemploymentTable: UnemploymentTableParam;
  pisPasep: PisPasepParam;
  fgtsRules: FgtsRulesParam;
  meiDas: MeiDasParam;
  simplesNacional: SimplesNacionalParam;
}

export type ParameterKey = keyof ParameterValueMap;

export interface VersionedParameter<K extends ParameterKey = ParameterKey> {
  key: K;
  label: string;
  baseYear: 2026 | 2027;
  versionId: string;
  value: ParameterValueMap[K];
  source: string;
  sourceUrl: string;
  publishedAt: string | null;
  checkedAt: string;
  effectiveFrom: string;
  effectiveUntil: string | null;
  status: ParameterStatus;
  validated: boolean;
  pendingNotice: string | null;
  associatedTests: string[];
}

export type ParameterRegistry = {
  [K in ParameterKey]: VersionedParameter<K>;
};

export interface RegistrySnapshot {
  baseYear: 2026 | 2027;
  versionId: string;
  createdAt: string;
  parameters: ParameterRegistry;
}

const SHARED_IRPF_TABLE: IrpfTableParam = {
  brackets: [
    { limit: 2428.80, rate: 0.00, deduction: 0.00 },
    { limit: 2826.65, rate: 0.075, deduction: 182.16 },
    { limit: 3751.05, rate: 0.15, deduction: 394.16 },
    { limit: 4664.68, rate: 0.225, deduction: 675.49 },
    { limit: Infinity, rate: 0.275, deduction: 908.73 },
  ],
  deductionPerDependent: 189.59,
  simplifiedDiscount: 607.20,
};

const SHARED_IR_REDUTOR: IrRedutorParam = {
  exemptionLimit: 5000.00,
  transitionFloor: 5000.00,
  transitionCeiling: 7350.00,
  maxRedutor: 312.89,
  redutorConstant: 978.62,
  redutorFactor: 0.133145,
  highIncomeFloorAnnual: 600000.00,
  highIncomeCeilingAnnual: 1200000.00,
  highIncomeMaxRate: 0.10,
  dividendsMonthlyLimit: 50000.00,
  dividendsRate: 0.10,
};

const SHARED_FGTS_RULES: FgtsRulesParam = {
  monthlyRate: 0.08,
  apprenticeRate: 0.02,
  fineDismissalNoCause: 0.40,
  fineAgreement: 0.20,
  birthdayBrackets: [
    { min: 0, limit: 500.00, rate: 0.50, additionalParcel: 0.00, label: 'Até R$ 500,00' },
    { min: 500.01, limit: 1000.00, rate: 0.40, additionalParcel: 50.00, label: 'De R$ 500,01 até R$ 1.000,00' },
    { min: 1000.01, limit: 5000.00, rate: 0.30, additionalParcel: 150.00, label: 'De R$ 1.000,01 até R$ 5.000,00' },
    { min: 5000.01, limit: 10000.00, rate: 0.20, additionalParcel: 650.00, label: 'De R$ 5.000,01 até R$ 10.000,00' },
    { min: 10000.01, limit: 15000.00, rate: 0.15, additionalParcel: 1150.00, label: 'De R$ 10.000,01 até R$ 15.000,00' },
    { min: 15000.01, limit: 20000.00, rate: 0.10, additionalParcel: 1900.00, label: 'De R$ 15.000,01 até R$ 20.000,00' },
    { min: 20000.01, limit: Infinity, rate: 0.05, additionalParcel: 2900.00, label: 'Acima de R$ 20.000,00' },
  ],
};

const SHARED_SIMPLES_NACIONAL: SimplesNacionalParam = {
  anexoIII: [
    { limit: 180000.00, rate: 0.06, deduction: 0.00 },
    { limit: 360000.00, rate: 0.112, deduction: 9360.00 },
    { limit: 720000.00, rate: 0.135, deduction: 17640.00 },
    { limit: 1800000.00, rate: 0.16, deduction: 35640.00 },
    { limit: 3600000.00, rate: 0.21, deduction: 125640.00 },
    { limit: 4800000.00, rate: 0.33, deduction: 648000.00 },
  ],
  anexoV: [
    { limit: 180000.00, rate: 0.155, deduction: 0.00 },
    { limit: 360000.00, rate: 0.18, deduction: 4500.00 },
    { limit: 720000.00, rate: 0.195, deduction: 9900.00 },
    { limit: 1800000.00, rate: 0.205, deduction: 17100.00 },
    { limit: 3600000.00, rate: 0.23, deduction: 62100.00 },
    { limit: 4800000.00, rate: 0.305, deduction: 540000.00 },
  ],
};

export const OFFICIAL_VERSION_2026 = '2026.1.0-oficial';
export const INITIAL_VERSION_2027 = '2027.0.1-pre-transicao';

/**
 * Registro oficial e imutável de 2026.
 * Todos os parâmetros estão publicados, validados e vigentes até 31/12/2026 às 23h59.
 */
export const REGISTRY_2026: ParameterRegistry = {
  minimumWage: {
    key: 'minimumWage',
    label: 'Salário Mínimo Nacional',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: 1621.00,
    source: 'Decreto nº 12.797/2025 (Presidência da República)',
    sourceUrl: 'https://www.planalto.gov.br/',
    publishedAt: '2025-12-23',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: '2026-12-31T23:59:59-03:00',
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts', 'yearTransition.test.ts'],
  },
  inssTable: {
    key: 'inssTable',
    label: 'Tabela Progressiva e Teto do INSS',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: {
      brackets: [
        { limit: 1621.00, rate: 0.075 },
        { limit: 2902.84, rate: 0.09 },
        { limit: 4354.27, rate: 0.12 },
        { limit: 8475.55, rate: 0.14 },
      ],
      ceiling: 8475.55,
      maxContribution: 988.09,
    },
    source: 'Portaria Interministerial MPS/MF nº 13/2026',
    sourceUrl: 'https://www.gov.br/previdencia/pt-br',
    publishedAt: '2026-01-09',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: '2026-12-31T23:59:59-03:00',
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts', 'yearTransition.test.ts'],
  },
  familySalary: {
    key: 'familySalary',
    label: 'Salário-Família (Cota e Teto de Renda)',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: {
      threshold: 1980.38,
      value: 67.54,
    },
    source: 'Portaria Interministerial MPS/MF nº 13/2026',
    sourceUrl: 'https://www.gov.br/previdencia/pt-br',
    publishedAt: '2026-01-09',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: '2026-12-31T23:59:59-03:00',
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  irpfTable: {
    key: 'irpfTable',
    label: 'Tabela Progressiva Mensal do IRRF/IRPF e Deduções',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_IRPF_TABLE,
    source: 'Lei nº 15.270/2025 e Medida Provisória/Receita Federal',
    sourceUrl: 'https://www.gov.br/receitafederal/pt-br',
    publishedAt: '2025-11-26',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts', 'yearTransition.test.ts'],
  },
  irRedutor: {
    key: 'irRedutor',
    label: 'Isenção IRRF até R$ 5.000, Redutor até R$ 7.350 e IRPFM Alta Renda',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_IR_REDUTOR,
    source: 'Lei nº 15.270/2025 (Art. 3º-A da Lei nº 9.250/1995)',
    sourceUrl: 'https://www.planalto.gov.br/',
    publishedAt: '2025-11-26',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts', 'yearTransition.test.ts'],
  },
  unemploymentTable: {
    key: 'unemploymentTable',
    label: 'Tabela do Seguro-Desemprego (MTE / CODEFAT)',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: {
      minValue: 1621.00,
      bracket1Limit: 2222.17,
      bracket1Rate: 0.80,
      bracket2Limit: 3703.99,
      bracket2Base: 1777.74,
      bracket2ExcessRate: 0.50,
      maxValue: 2518.65,
    },
    source: 'Ministério do Trabalho e Emprego (MTE) — Tabela vigente desde 11/01/2026',
    sourceUrl: 'https://www.gov.br/trabalho-e-emprego/pt-br',
    publishedAt: '2026-01-11',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-11T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts', 'yearTransition.test.ts'],
  },
  pisPasep: {
    key: 'pisPasep',
    label: 'Abono Salarial PIS/PASEP (Limite de Renda e Valor)',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: {
      incomeLimit: 2765.93,
      baseYear: 2024,
      maxValue: 1621.00,
      calendar: [
        { birthMonths: 'Janeiro', paymentMonth: 'Fevereiro de 2026' },
        { birthMonths: 'Fevereiro', paymentMonth: 'Março de 2026' },
        { birthMonths: 'Março e Abril', paymentMonth: 'Abril de 2026' },
        { birthMonths: 'Maio e Junho', paymentMonth: 'Maio de 2026' },
        { birthMonths: 'Julho e Agosto', paymentMonth: 'Junho de 2026' },
        { birthMonths: 'Setembro e Outubro', paymentMonth: 'Julho de 2026' },
        { birthMonths: 'Novembro e Dezembro', paymentMonth: 'Agosto de 2026' },
      ],
    },
    source: 'Emenda Constitucional nº 135/2024 + Resolução CODEFAT (Ano-base 2024)',
    sourceUrl: 'https://www.gov.br/trabalho-e-emprego/pt-br',
    publishedAt: '2025-12-18',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: '2026-12-31T23:59:59-03:00',
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  fgtsRules: {
    key: 'fgtsRules',
    label: 'Regras de FGTS e Tabela Saque-Aniversário',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_FGTS_RULES,
    source: 'Lei nº 8.036/1990 e Lei nº 13.932/2019 (Caixa Econômica Federal)',
    sourceUrl: 'https://www.caixa.gov.br/beneficios-trabalhador/fgts/Paginas/default.aspx',
    publishedAt: '2019-12-11',
    checkedAt: '2026-12-03',
    effectiveFrom: '2020-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'audit71.test.ts'],
  },
  meiDas: {
    key: 'meiDas',
    label: 'Guia Mensal DAS-MEI e Limite de Faturamento',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: {
      inss5Percent: 81.05,
      commerce: 82.05,
      services: 86.05,
      both: 87.05,
      truckerInss: 194.52,
      annualLimit: 81000.00,
    },
    source: 'Decreto nº 12.797/2025 + LC nº 123/2006 (Portal do Simples Nacional / PGMEI)',
    sourceUrl: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
    publishedAt: '2025-12-23',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: '2026-12-31T23:59:59-03:00',
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  simplesNacional: {
    key: 'simplesNacional',
    label: 'Tabelas Simples Nacional (Anexos III e V)',
    baseYear: 2026,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_SIMPLES_NACIONAL,
    source: 'Lei Complementar nº 123/2006 e LC nº 155/2016',
    sourceUrl: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
    publishedAt: '2016-10-27',
    checkedAt: '2026-12-03',
    effectiveFrom: '2018-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts'],
  },
};

/**
 * Registro de referência para 2027.
 * Parâmetros já garantidos por lei permanente (Lei nº 15.270/2025, FGTS, Simples) têm status OFICIAL_E_VIGENTE.
 * Parâmetros sujeitos a Decreto/Portaria de 2027 permanecem marcados com validated=false (PROPOSTA/PROJECAO/ESTIMATIVA)
 * e NÃO podem ser ativados automaticamente nas simulações sem confirmação oficial e aprovação em testes.
 */
export const REGISTRY_2027: ParameterRegistry = {
  minimumWage: {
    key: 'minimumWage',
    label: 'Salário Mínimo Nacional 2027 (PLOA)',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: 1741.00,
    source: 'PLOA 2027 (Proposta Orçamentária) — Aguardando Decreto Presidencial de dez/2026',
    sourceUrl: 'https://www.gov.br/planejamento/pt-br',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-01T00:01:00-03:00',
    effectiveUntil: null,
    status: 'PROPOSTA',
    validated: false,
    pendingNotice: 'Salário mínimo de 2027 (R$ 1.741,00 no PLOA) aguarda Decreto Presidencial oficial; mantida última base validada até publicação.',
    associatedTests: ['yearTransition.test.ts'],
  },
  inssTable: {
    key: 'inssTable',
    label: 'Tabela Progressiva e Teto do INSS 2027',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: {
      brackets: [
        { limit: 1741.00, rate: 0.075 },
        { limit: 3059.59, rate: 0.09 },
        { limit: 4589.40, rate: 0.12 },
        { limit: 8933.23, rate: 0.14 },
      ],
      ceiling: 8933.23,
      maxContribution: 1040.96,
    },
    source: 'Projeção PLOA 2027 + INPC estimado de 5,40% — Aguardando Portaria MPS/MF de jan/2027',
    sourceUrl: 'https://www.gov.br/previdencia/pt-br',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-01T00:01:00-03:00',
    effectiveUntil: null,
    status: 'PROJECAO',
    validated: false,
    pendingNotice: 'Tabela e teto do INSS 2027 aguardam Portaria Interministerial MPS/MF no DOU; mantida última base validada até publicação.',
    associatedTests: ['yearTransition.test.ts'],
  },
  familySalary: {
    key: 'familySalary',
    label: 'Salário-Família 2027',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: {
      threshold: 2087.32,
      value: 71.19,
    },
    source: 'Projeção INPC 5,40% sobre 2026 — Aguardando Portaria MPS/MF de jan/2027',
    sourceUrl: 'https://www.gov.br/previdencia/pt-br',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-01T00:01:00-03:00',
    effectiveUntil: null,
    status: 'PROJECAO',
    validated: false,
    pendingNotice: 'Cota e limite do Salário-Família 2027 aguardam Portaria Interministerial MPS/MF.',
    associatedTests: ['yearTransition.test.ts'],
  },
  irpfTable: {
    key: 'irpfTable',
    label: 'Tabela Progressiva Mensal do IRRF/IRPF 2027',
    baseYear: 2027,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_IRPF_TABLE,
    source: 'Lei nº 15.270/2025 (vigência contínua a partir de 2026)',
    sourceUrl: 'https://www.gov.br/receitafederal/pt-br',
    publishedAt: '2025-11-26',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  irRedutor: {
    key: 'irRedutor',
    label: 'Isenção até R$ 5.000, Redutor até R$ 7.350 e IRPFM 2027',
    baseYear: 2027,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_IR_REDUTOR,
    source: 'Lei nº 15.270/2025 (vigência contínua a partir de 2026)',
    sourceUrl: 'https://www.planalto.gov.br/',
    publishedAt: '2025-11-26',
    checkedAt: '2026-12-03',
    effectiveFrom: '2026-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  unemploymentTable: {
    key: 'unemploymentTable',
    label: 'Tabela do Seguro-Desemprego 2027 (MTE)',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: {
      minValue: 1741.00,
      bracket1Limit: 2342.17,
      bracket1Rate: 0.80,
      bracket2Limit: 3904.01,
      bracket2Base: 1873.74,
      bracket2ExcessRate: 0.50,
      maxValue: 2654.66,
    },
    source: 'Projeção MTE/INPC 5,40% + PLOA 2027 — Aguardando atualização oficial em jan/2027',
    sourceUrl: 'https://www.gov.br/trabalho-e-emprego/pt-br',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-11T00:00:00-03:00',
    effectiveUntil: null,
    status: 'PROJECAO',
    validated: false,
    pendingNotice: 'Tabela do Seguro-Desemprego 2027 aguarda divulgação oficial do MTE em janeiro/2027.',
    associatedTests: ['yearTransition.test.ts'],
  },
  pisPasep: {
    key: 'pisPasep',
    label: 'Abono Salarial PIS/PASEP 2027 (Ano-base 2025)',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: {
      incomeLimit: 2873.87,
      baseYear: 2025,
      maxValue: 1741.00,
      calendar: [
        { birthMonths: 'Janeiro', paymentMonth: 'Fevereiro de 2027' },
        { birthMonths: 'Fevereiro', paymentMonth: 'Março de 2027' },
        { birthMonths: 'Março e Abril', paymentMonth: 'Abril de 2027' },
        { birthMonths: 'Maio e Junho', paymentMonth: 'Maio de 2027' },
        { birthMonths: 'Julho e Agosto', paymentMonth: 'Junho de 2027' },
        { birthMonths: 'Setembro e Outubro', paymentMonth: 'Julho de 2027' },
        { birthMonths: 'Novembro e Dezembro', paymentMonth: 'Agosto de 2027' },
      ],
    },
    source: 'Regra EC nº 135/2024 (teto estimado pela variação estimada do INPC) — Aguardando Resolução CODEFAT 2027',
    sourceUrl: 'https://www.gov.br/trabalho-e-emprego/pt-br',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-01T00:01:00-03:00',
    effectiveUntil: null,
    status: 'ESTIMATIVA',
    validated: false,
    pendingNotice: 'Limite final de renda e calendário do PIS/PASEP 2027 aguardam Resolução CODEFAT após INPC fechado.',
    associatedTests: ['yearTransition.test.ts'],
  },
  fgtsRules: {
    key: 'fgtsRules',
    label: 'Regras de FGTS e Saque-Aniversário 2027',
    baseYear: 2027,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_FGTS_RULES,
    source: 'Lei nº 8.036/1990 e Lei nº 13.932/2019 (regra permanente vigente)',
    sourceUrl: 'https://www.caixa.gov.br/beneficios-trabalhador/fgts/Paginas/default.aspx',
    publishedAt: '2019-12-11',
    checkedAt: '2026-12-03',
    effectiveFrom: '2020-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts', 'yearTransition.test.ts'],
  },
  meiDas: {
    key: 'meiDas',
    label: 'Guia Mensal DAS-MEI 2027',
    baseYear: 2027,
    versionId: INITIAL_VERSION_2027,
    value: {
      inss5Percent: 87.05,
      commerce: 88.05,
      services: 92.05,
      both: 93.05,
      truckerInss: 208.92,
      annualLimit: 81000.00,
    },
    source: 'Cálculo vinculado ao Salário Mínimo proposto no PLOA 2027 (5% de R$ 1.741 + ICMS/ISS)',
    sourceUrl: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
    publishedAt: null,
    checkedAt: '2026-12-03',
    effectiveFrom: '2027-01-01T00:01:00-03:00',
    effectiveUntil: null,
    status: 'PROPOSTA',
    validated: false,
    pendingNotice: 'DAS-MEI 2027 depende da publicação oficial do Salário Mínimo 2027 por Decreto Presidencial.',
    associatedTests: ['yearTransition.test.ts'],
  },
  simplesNacional: {
    key: 'simplesNacional',
    label: 'Tabelas Simples Nacional (Anexos III e V) 2027',
    baseYear: 2027,
    versionId: OFFICIAL_VERSION_2026,
    value: SHARED_SIMPLES_NACIONAL,
    source: 'Lei Complementar nº 123/2006 (regra permanente vigente)',
    sourceUrl: 'https://www8.receita.fazenda.gov.br/SimplesNacional/',
    publishedAt: '2016-10-27',
    checkedAt: '2026-12-03',
    effectiveFrom: '2018-01-01T00:00:00-03:00',
    effectiveUntil: null,
    status: 'OFICIAL_E_VIGENTE',
    validated: true,
    pendingNotice: null,
    associatedTests: ['taxService.test.ts'],
  },
};

export function cloneRegistry(registry: ParameterRegistry): ParameterRegistry {
  return {
    minimumWage: { ...registry.minimumWage },
    inssTable: {
      ...registry.inssTable,
      value: {
        ...registry.inssTable.value,
        brackets: registry.inssTable.value.brackets.map((b) => ({ ...b })),
      },
    },
    familySalary: {
      ...registry.familySalary,
      value: { ...registry.familySalary.value },
    },
    irpfTable: {
      ...registry.irpfTable,
      value: {
        ...registry.irpfTable.value,
        brackets: registry.irpfTable.value.brackets.map((b) => ({ ...b })),
      },
    },
    irRedutor: {
      ...registry.irRedutor,
      value: { ...registry.irRedutor.value },
    },
    unemploymentTable: {
      ...registry.unemploymentTable,
      value: { ...registry.unemploymentTable.value },
    },
    pisPasep: {
      ...registry.pisPasep,
      value: {
        ...registry.pisPasep.value,
        calendar: registry.pisPasep.value.calendar.map((c) => ({ ...c })),
      },
    },
    fgtsRules: {
      ...registry.fgtsRules,
      value: {
        ...registry.fgtsRules.value,
        birthdayBrackets: registry.fgtsRules.value.birthdayBrackets.map((b) => ({ ...b })),
      },
    },
    meiDas: {
      ...registry.meiDas,
      value: { ...registry.meiDas.value },
    },
    simplesNacional: {
      ...registry.simplesNacional,
      value: {
        anexoIII: registry.simplesNacional.value.anexoIII.map((b) => ({ ...b })),
        anexoV: registry.simplesNacional.value.anexoV.map((b) => ({ ...b })),
      },
    },
  };
}
