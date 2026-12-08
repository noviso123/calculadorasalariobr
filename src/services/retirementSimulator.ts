// Simulador de aposentadoria — motor puro (sem React).
// Leva 4 — W1. Regras verificadas em 08/12/2026 nas fontes oficiais
// (EC nº 103/2019, LC nº 142/2013, Lei nº 8.213/1991, INSS/gov.br).
//
// CORREÇÕES ao briefing inicial, encontradas na verificação oficial:
// 1. APOSENTADORIA ESPECIAL — a idade mínima de 55/58/60 anos da regra
//    permanente foi declarada INCONSTITUCIONAL pelo STF na ADI 6.309
//    (julgada em 03/06/2026, acórdão publicado em 02/10/2026). A regra
//    permanente passa a exigir só o tempo de exposição (15/20/25 anos).
//    Ressalva: há embargos de declaração pendentes e o processo ainda não
//    transitou em julgado — o INSS continua exigindo a idade mínima
//    administrativamente. O motor calcula sem a idade e AVISA disso no
//    `reason`/`nextSteps`. A transição por pontos (66/76/86, fixa, sem
//    progressão anual) foi CONFIRMADA e está implementada.
// 2. INCAPACIDADE PERMANENTE — 100% da média vale SOMENTE para acidente
//    de trabalho, doença profissional ou doença do trabalho (EC 103/2019,
//    art. 26, § 3º, II). A doença grave listada DISPENSA a carência, mas
//    NÃO dá 100%: o valor é 60% + 2%/ano (o STF confirmou a
//    constitucionalidade dessa regra no Tema 1300, dez/2025). O briefing
//    incluía "doença grave especificada" no 100% — corrigido.
//    REVISÃO W1: a carência também é dispensada pelo acidente de QUALQUER
//    natureza (Lei 8.213/1991, art. 26, II) — não só pelo acidente de
//    trabalho. O campo antigo `workAccident` misturava as duas coisas:
//    acidente comum dispensava nada no modelo, quando na lei dispensa a
//    carência (mas não dá os 100%). Novo campo `anyAccident` separa isso.
// 3. PEDÁGIO DE 50% — só vale para quem estava a ATÉ 2 ANOS de completar
//    o tempo em 13/11/2019 (EC 103/2019, art. 17). Acima disso, a regra
//    não se aplica (status 'nao-se-aplica').
// 4. PCD POR TEMPO — a redação original da LC 142/2013, art. 8º, previa
//    a média dos 80% maiores salários, mas o INSS hoje aplica a média de
//    100% dos salários desde jul/1994; a tese dos 80% está pendente no STF
//    (Tema 1.497, RE 1.597.638). O simulador usa a média informada como
//    aproximação e avisa disso.
//
// TODOS os valores de benefício são ESTIMATIVAS (campo `isEstimate: true`):
// o valor oficial só sai da simulação do Meu INSS, com o CNIS completo.
// Piso = salário mínimo; teto = teto do INSS (constantes ativas de 2026).
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../config/taxConstants';

export type Sex = 'F' | 'M';
export type DisabilityDegree = 'leve' | 'moderada' | 'grave';
export type SpecialDegree = 15 | 20 | 25;

export type RuleStatus = 'atingida' | 'futura' | 'nao-se-aplica' | 'nao-avaliavel' | 'orientacao';

export interface DisabilityInput {
  /** Tem laudo médico ou perícia reconhecendo a incapacidade permanente? */
  hasMedicalReport: boolean;
  /** Acidente de qualquer natureza (inclusive fora do trabalho) — dispensa a carência (Lei 8.213/1991, art. 26, II). Não dá 100% da média. */
  anyAccident: boolean;
  /** Acidente de trabalho, doença profissional ou doença do trabalho — 100% da média (EC 103/2019, art. 26, § 3º, II). */
  workAccident: boolean;
  /** Doença grave da lista legal (art. 151 da Lei 8.213/1991) — dispensa carência. */
  listedSeriousDisease: boolean;
}

export interface RetirementSimulatorInput {
  /** Data de nascimento (AAAA-MM-DD). */
  birthDate: string;
  sex: Sex;
  /** Tempo de contribuição atual. */
  contributionYears: number;
  contributionMonths: number;
  /** Salário médio de contribuição informado (base da estimativa). */
  averageSalary: number;
  /** Tempo de contribuição em 13/11/2019 (opcional; sem ele os pedágios não são avaliáveis). */
  timeIn2019Years?: number;
  timeIn2019Months?: number;
  /** Tempo em atividade especial. */
  specialYears?: number;
  specialMonths?: number;
  /** Grau da atividade especial: 15, 20 ou 25 anos de exposição. */
  specialDegree?: SpecialDegree;
  /** Tempo de atividade rural. */
  ruralYears?: number;
  ruralMonths?: number;
  /** Tempo exclusivo de magistério (educação infantil, fundamental e médio). */
  teachingYears?: number;
  teachingMonths?: number;
  /** Grau da deficiência (LC 142/2013). Ausente = não se aplica. */
  disabilityDegree?: DisabilityDegree | null;
  /** Incapacidade permanente (antiga invalidez). Ausente = não se aplica. */
  disability?: DisabilityInput | null;
  /** Servidor público (RPPS): só altera o texto da orientação RPPS. */
  isPublicServant?: boolean;
}

export interface RuleResult {
  ruleId: string;
  name: string;
  status: RuleStatus;
  /** Data estimada de cumprimento dos requisitos (AAAA-MM-DD) ou null. */
  eligibleDate: string | null;
  /** Meses de idade que faltam na data de referência (0 se já cumprido). */
  missingAgeMonths: number;
  /** Meses de tempo que faltam na data de referência (0 se já cumprido). */
  missingTimeMonths: number;
  /** Valor mensal estimado do benefício (R$) ou null quando não calculável. */
  estimatedBenefit: number | null;
  /** Todo valor de benefício deste simulador é uma estimativa. */
  isEstimate: true;
  reason: string;
  nextSteps: string[];
}

export interface RetirementSimulation {
  rules: RuleResult[];
  /** Regra com a menor data estimada (atingida ou futura); null se nenhuma. */
  bestRule: RuleResult | null;
  /** Data de referência da simulação (AAAA-MM-DD). */
  referenceDate: string;
}

// ---------------------------------------------------------------------------
// Datas e durações (tudo em UTC para não depender do fuso do navegador).
// ---------------------------------------------------------------------------

function parseIsoDate(value: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  if (
    d.getUTCFullYear() !== Number(m[1]) ||
    d.getUTCMonth() !== Number(m[2]) - 1 ||
    d.getUTCDate() !== Number(m[3])
  ) {
    return null;
  }
  return d;
}

function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}

function addMonths(d: Date, months: number): Date {
  const year = d.getUTCFullYear();
  const month = d.getUTCMonth() + months;
  const day = d.getUTCDate();
  const targetYear = year + Math.floor(month / 12);
  const targetMonth = ((month % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(targetYear, targetMonth + 1, 0)).getUTCDate();
  return new Date(Date.UTC(targetYear, targetMonth, Math.min(day, lastDay)));
}

/** Meses completos entre duas datas (data final menos inicial). */
function fullMonthsBetween(from: Date, to: Date): number {
  let months =
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
  if (to.getUTCDate() < from.getUTCDate()) months -= 1;
  return months;
}

/** Meses corridos entre duas datas, ignorando o dia do mês (a data elegível é sempre ref + N meses). */
function calendarMonthsBetween(from: Date, to: Date): number {
  return (to.getUTCFullYear() - from.getUTCFullYear()) * 12 + (to.getUTCMonth() - from.getUTCMonth());
}

export function formatDurationMonths(months: number): string {
  const m = Math.max(0, Math.round(months));
  if (m === 0) return '0 meses';
  const years = Math.floor(m / 12);
  const rest = m % 12;
  if (years === 0) return rest === 1 ? '1 mês' : `${rest} meses`;
  if (rest === 0) return years === 1 ? '1 ano' : `${years} anos`;
  const y = years === 1 ? '1 ano' : `${years} anos`;
  const r = rest === 1 ? '1 mês' : `${rest} meses`;
  return `${y} e ${r}`;
}

export function formatDateBr(iso: string): string {
  const d = parseIsoDate(iso);
  if (!d) return iso;
  return d.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

// ---------------------------------------------------------------------------
// Valores de 2026 e progressões legais (EC 103/2019).
// ---------------------------------------------------------------------------

/** Idade mínima progressiva em meses, por ano (F: 59a6m em 2026 → 62; M: 64a6m → 65). */
function progressiveAgeMonths(sex: Sex, year: number): number {
  const base = sex === 'F' ? 59 * 12 + 6 : 64 * 12 + 6;
  const cap = sex === 'F' ? 62 * 12 : 65 * 12;
  return Math.min(cap, base + 6 * Math.max(0, year - 2026));
}

/** Pontos exigidos por ano (F: 93 em 2026 → 100; M: 103 → 105). */
function pointsTarget(sex: Sex, year: number): number {
  const base = sex === 'F' ? 93 : 103;
  const cap = sex === 'F' ? 100 : 105;
  return Math.min(cap, base + Math.max(0, year - 2026));
}

/** Pontos do professor por ano (F: 88 em 2026 → 92; M: 98 → 100). */
function teacherPointsTarget(sex: Sex, year: number): number {
  const base = sex === 'F' ? 88 : 98;
  const cap = sex === 'F' ? 92 : 100;
  return Math.min(cap, base + Math.max(0, year - 2026));
}

/** Idade progressiva do professor em meses (F: 54a6m em 2026 → 57; M: 59a6m → 60). */
function teacherProgressiveAgeMonths(sex: Sex, year: number): number {
  const base = sex === 'F' ? 54 * 12 + 6 : 59 * 12 + 6;
  const cap = sex === 'F' ? 57 * 12 : 60 * 12;
  return Math.min(cap, base + 6 * Math.max(0, year - 2026));
}

const MIN_TIME_MONTHS: Record<Sex, number> = { F: 30 * 12, M: 35 * 12 };
const MIN_TIME_TEACHER_MONTHS: Record<Sex, number> = { F: 25 * 12, M: 30 * 12 };

function round2(v: number): number {
  return Math.round(v * 100) / 100;
}

function clampBenefit(v: number): number {
  return round2(Math.min(INSS_CEILING, Math.max(MINIMUM_WAGE, v)));
}

/**
 * Coeficiente geral (EC 103/2019, art. 26): 60% da média + 2% por ano de
 * contribuição acima de 15 anos (mulher) ou 20 anos (homem), até 100%.
 * Usa os anos INTEIROS de contribuição na data considerada.
 */
function generalCoefficient(contribMonths: number, sex: Sex): number {
  const fullYears = Math.floor(contribMonths / 12);
  const base = sex === 'F' ? 15 : 20;
  return Math.min(1, 0.6 + 0.02 * Math.max(0, fullYears - base));
}

function generalBenefit(averageSalary: number, contribMonths: number, sex: Sex): number {
  return clampBenefit(averageSalary * generalCoefficient(contribMonths, sex));
}

// ---------------------------------------------------------------------------
// Busca da data de elegibilidade: avança mês a mês (até 100 anos).
// ---------------------------------------------------------------------------

interface ClockState {
  date: Date;
  ageMonths: number;
  contribMonths: number;
  ruralMonths: number;
  teachingMonths: number;
  specialMonths: number;
}

const MAX_STEP_MONTHS = 1200;

function findEligible(
  ref: Date,
  birth: Date,
  initial: Omit<ClockState, 'date' | 'ageMonths'>,
  predicate: (s: ClockState) => boolean,
): { date: string; state: ClockState } | null {
  for (let step = 0; step <= MAX_STEP_MONTHS; step += 1) {
    const date = addMonths(ref, step);
    const state: ClockState = {
      date,
      ageMonths: fullMonthsBetween(birth, date),
      contribMonths: initial.contribMonths + step,
      ruralMonths: initial.ruralMonths + step,
      teachingMonths: initial.teachingMonths + step,
      specialMonths: initial.specialMonths + step,
    };
    if (predicate(state)) return { date: isoDate(date), state };
  }
  return null;
}

function monthsToReachPoints(pointsNow: number, target: number): number {
  // Cada mês soma 1/12 de idade + 1/12 de tempo = 1/6 de ponto.
  if (pointsNow >= target) return 0;
  return Math.ceil((target - pointsNow) * 6);
}

// ---------------------------------------------------------------------------
// Motor principal.
// ---------------------------------------------------------------------------

export function simulateRetirement(
  input: RetirementSimulatorInput,
  referenceDate: Date = new Date(),
): RetirementSimulation {
  const birth = parseIsoDate(input.birthDate);
  if (!birth) throw new Error('Data de nascimento inválida. Use o formato AAAA-MM-DD.');
  const ref = new Date(Date.UTC(referenceDate.getUTCFullYear(), referenceDate.getUTCMonth(), referenceDate.getUTCDate()));
  if (birth.getTime() > ref.getTime()) {
    throw new Error('Data de nascimento não pode ser posterior à data de referência.');
  }

  const sex = input.sex;
  const clamp0 = (v: number | undefined): number => Math.max(0, Math.floor(Number(v) || 0));
  const contrib0 = clamp0(input.contributionYears) * 12 + clamp0(input.contributionMonths);
  const avg = Math.max(0, Number(input.averageSalary) || 0);
  const has2019 =
    input.timeIn2019Years !== undefined || input.timeIn2019Months !== undefined;
  const t2019 = has2019
    ? clamp0(input.timeIn2019Years) * 12 + clamp0(input.timeIn2019Months)
    : null;
  const special0 = clamp0(input.specialYears) * 12 + clamp0(input.specialMonths);
  const rural0 = clamp0(input.ruralYears) * 12 + clamp0(input.ruralMonths);
  const teach0 = clamp0(input.teachingYears) * 12 + clamp0(input.teachingMonths);
  const degree = input.specialDegree;
  const pcd = input.disabilityDegree ?? null;
  const dis = input.disability ?? null;

  const ageNow = fullMonthsBetween(birth, ref);
  const refYear = ref.getUTCFullYear();
  const minTime = MIN_TIME_MONTHS[sex];
  const pointsNow = ageNow / 12 + contrib0 / 12;
  const initial = {
    contribMonths: contrib0,
    ruralMonths: rural0,
    teachingMonths: teach0,
    specialMonths: special0,
  };

  const rules: RuleResult[] = [];
  const push = (r: RuleResult) => rules.push(r);
  const base = (ruleId: string, name: string): Omit<RuleResult, 'status' | 'eligibleDate' | 'missingAgeMonths' | 'missingTimeMonths' | 'estimatedBenefit' | 'reason' | 'nextSteps'> => ({
    ruleId,
    name,
    isEstimate: true,
  });

  const fromFound = (
    b: ReturnType<typeof base>,
    found: { date: string; state: ClockState } | null,
    missingAgeMonths: number,
    missingTimeMonths: number,
    benefitAt: (state: ClockState) => number | null,
    reason: string,
    nextSteps: string[],
  ): RuleResult => {
    if (!found) {
      return {
        ...b,
        status: 'futura',
        eligibleDate: null,
        missingAgeMonths,
        missingTimeMonths,
        estimatedBenefit: null,
        reason: `${reason} Não foi possível estimar uma data dentro de 100 anos com os dados informados.`,
        nextSteps,
      };
    }
    const atingida = found.date === isoDate(ref);
    return {
      ...b,
      status: atingida ? 'atingida' : 'futura',
      eligibleDate: found.date,
      missingAgeMonths: atingida ? 0 : missingAgeMonths,
      missingTimeMonths: atingida ? 0 : missingTimeMonths,
      estimatedBenefit: benefitAt(found.state),
      reason,
      nextSteps,
    };
  };

  // 1. Idade mínima progressiva (transição 2026) — EC 103/2019, art. 16.
  {
    const b = base('idade-progressiva', 'Idade mínima progressiva (transição)');
    const reqAge = progressiveAgeMonths(sex, refYear);
    const found = findEligible(ref, birth, initial, (s) => {
      return s.ageMonths >= progressiveAgeMonths(sex, s.date.getUTCFullYear()) && s.contribMonths >= minTime;
    });
    push(
      fromFound(
        b,
        found,
        Math.max(0, reqAge - ageNow),
        Math.max(0, minTime - contrib0),
        (s) => generalBenefit(avg, s.contribMonths, sex),
        `Em ${ACTIVE_YEAR}, exige ${formatDurationMonths(reqAge)} de idade e ${formatDurationMonths(minTime)} de contribuição. A idade mínima sobe 6 meses por ano, até ${sex === 'F' ? '62' : '65'} anos. Vale para quem já contribuía antes de 13/11/2019.`,
        [
          'Confira no CNIS se todo o seu tempo de contribuição está registrado.',
          'Simule também no Meu INSS (gov.br) para confirmar a data com o seu histórico completo.',
        ],
      ),
    );
  }

  // 2. Pontos (transição 2026) — EC 103/2019, art. 15.
  {
    const b = base('pontos', 'Regra dos pontos (transição)');
    const target = pointsTarget(sex, refYear);
    const found = findEligible(ref, birth, initial, (s) => {
      return s.ageMonths / 12 + s.contribMonths / 12 >= pointsTarget(sex, s.date.getUTCFullYear()) && s.contribMonths >= minTime;
    });
    // REVISÃO W1 — "o que falta" tem de concordar com a data estimada: a
    // régua sobe 1 ponto/ano, então o prazo real é o tempo até a data
    // encontrada, não o gap com a régua congelada (monthsToReachPoints).
    const waitMonths = found
      ? calendarMonthsBetween(ref, parseIsoDate(found.date) as Date)
      : monthsToReachPoints(pointsNow, target);
    push(
      fromFound(
        b,
        found,
        waitMonths,
        Math.max(0, minTime - contrib0),
        (s) => generalBenefit(avg, s.contribMonths, sex),
        `Em ${ACTIVE_YEAR}, exige ${target} pontos (idade + tempo de contribuição) e ${formatDurationMonths(minTime)} de contribuição. Os pontos sobem 1 por ano, até ${sex === 'F' ? '100' : '105'}. Vale para quem já contribuía antes de 13/11/2019.`,
        [
          'As frações contam: meses de idade e de contribuição somam pontos.',
          'Confira no CNIS se todo o seu tempo de contribuição está registrado.',
        ],
      ),
    );
  }

  // 3. Regra permanente — EC 103/2019, art. 19.
  {
    const b = base('permanente', 'Regra permanente (aposentadoria por idade)');
    const reqAge = sex === 'F' ? 62 * 12 : 65 * 12;
    const reqTime = sex === 'F' ? 15 * 12 : t2019 !== null && t2019 > 0 ? 15 * 12 : 20 * 12;
    const found = findEligible(ref, birth, initial, (s) => s.ageMonths >= reqAge && s.contribMonths >= reqTime);
    const note =
      sex === 'M' && t2019 === null
        ? ' Como você não informou o tempo em 13/11/2019, usamos 20 anos de contribuição; se você já contribuía antes da reforma, bastam 15 anos.'
        : '';
    push(
      fromFound(
        b,
        found,
        Math.max(0, reqAge - ageNow),
        Math.max(0, reqTime - contrib0),
        (s) => generalBenefit(avg, s.contribMonths, sex),
        `Exige ${formatDurationMonths(reqAge)} de idade e ${formatDurationMonths(reqTime)} de contribuição.${note} É a regra de quem se filiou após 13/11/2019 e a rede de segurança de quem já contribuía antes.`,
        [
          'Com apenas 15 anos de contribuição, o coeficiente é de 60% da média — cada ano a mais soma 2%.',
          'Confira no CNIS se todo o seu tempo de contribuição está registrado.',
        ],
      ),
    );
  }

  // 4. Pedágio de 50% — EC 103/2019, art. 17.
  {
    const b = base('pedagio-50', 'Pedágio de 50% (transição)');
    if (t2019 === null) {
      push({
        ...b,
        status: 'nao-avaliavel',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Não é possível avaliar o pedágio de 50% sem o tempo de contribuição em 13/11/2019: a regra depende de quanto faltava naquela data. Informe o tempo em 13/11/2019 para avaliar.',
        nextSteps: ['Informe o tempo de contribuição em 13/11/2019 e simule novamente.'],
      });
    } else {
      const missing2019 = minTime - t2019;
      if (missing2019 <= 0) {
        push({
          ...b,
          status: 'nao-se-aplica',
          eligibleDate: null,
          missingAgeMonths: 0,
          missingTimeMonths: 0,
          estimatedBenefit: null,
          reason:
            'Você já tinha o tempo completo de contribuição em 13/11/2019 — é caso de direito adquirido pelas regras anteriores à reforma, não de pedágio.',
          nextSteps: ['Verifique o direito adquirido com o CNIS e, se for o caso, com um especialista.'],
        });
      } else if (missing2019 > 24) {
        push({
          ...b,
          status: 'nao-se-aplica',
          eligibleDate: null,
          missingAgeMonths: 0,
          missingTimeMonths: 0,
          estimatedBenefit: null,
          reason: `Em 13/11/2019 faltavam ${formatDurationMonths(missing2019)} para o tempo mínimo. O pedágio de 50% só vale para quem estava a até 2 anos de se aposentar naquela data.`,
          nextSteps: ['Avalie as outras regras de transição — pontos, idade progressiva e pedágio de 100%.'],
        });
      } else {
        const target = t2019 + Math.ceil(missing2019 * 1.5);
        const found = findEligible(ref, birth, initial, (s) => s.contribMonths >= target);
        push(
          fromFound(
            b,
            found,
            0,
            Math.max(0, target - contrib0),
            () => null,
            `Sem idade mínima: exige ${formatDurationMonths(target)} de contribuição no total (o que faltava em 13/11/2019 mais 50%). O valor sofre o fator previdenciário — por isso não estimamos o valor aqui; só o Meu INSS calcula o fator, que depende da sua idade e da tábua de mortalidade do IBGE.`,
            [
              'Compare com as outras regras: aposentar-se antes pelo pedágio de 50% reduz o valor pelo fator previdenciário.',
              'Simule no Meu INSS para ver o valor estimado com o fator aplicado.',
            ],
          ),
        );
      }
    }
  }

  // 5. Pedágio de 100% — EC 103/2019, art. 20.
  {
    const b = base('pedagio-100', 'Pedágio de 100% (transição)');
    if (t2019 === null) {
      push({
        ...b,
        status: 'nao-avaliavel',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Não é possível avaliar o pedágio de 100% sem o tempo de contribuição em 13/11/2019: a regra depende de quanto faltava naquela data. Informe o tempo em 13/11/2019 para avaliar.',
        nextSteps: ['Informe o tempo de contribuição em 13/11/2019 e simule novamente.'],
      });
    } else {
      const missing2019 = minTime - t2019;
      if (missing2019 <= 0) {
        push({
          ...b,
          status: 'nao-se-aplica',
          eligibleDate: null,
          missingAgeMonths: 0,
          missingTimeMonths: 0,
          estimatedBenefit: null,
          reason:
            'Você já tinha o tempo completo de contribuição em 13/11/2019 — é caso de direito adquirido pelas regras anteriores à reforma, não de pedágio.',
          nextSteps: ['Verifique o direito adquirido com o CNIS e, se for o caso, com um especialista.'],
        });
      } else {
        const target = t2019 + missing2019 * 2;
        const reqAge = sex === 'F' ? 57 * 12 : 60 * 12;
        const found = findEligible(
          ref,
          birth,
          initial,
          (s) => s.contribMonths >= target && s.ageMonths >= reqAge,
        );
        push(
          fromFound(
            b,
            found,
            Math.max(0, reqAge - ageNow),
            Math.max(0, target - contrib0),
            () => clampBenefit(avg),
            `Exige ${formatDurationMonths(reqAge)} de idade e ${formatDurationMonths(target)} de contribuição no total (o dobro do que faltava em 13/11/2019). O benefício é 100% da média, sem fator previdenciário.`,
            [
              'Compare com as outras regras: o pedágio de 100% paga o melhor valor, mas exige mais tempo de espera.',
              'Simule no Meu INSS para confirmar a data com o seu histórico completo.',
            ],
          ),
        );
      }
    }
  }

  // 6a. Aposentadoria especial — regra permanente (EC 103/2019, art. 19, § 1º, I).
  // ADI 6.309 (STF, 03/06/2026): idade mínima de 55/58/60 anos declarada
  // inconstitucional — o requisito passa a ser só o tempo de exposição.
  {
    const b = base('especial-permanente', 'Aposentadoria especial (regra permanente)');
    if (!degree || special0 <= 0) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Você não informou tempo em atividade especial. Esta regra é só para quem trabalhou exposto a agentes nocivos à saúde (comprovado pelo PPP).',
        nextSteps: ['Se trabalhou exposto a agentes nocivos, informe o tempo especial e o grau (15, 20 ou 25 anos).'],
      });
    } else {
      const reqSpecial = degree * 12;
      const found = findEligible(ref, birth, initial, (s) => s.specialMonths >= reqSpecial);
      push(
        fromFound(
          b,
          found,
          0,
          Math.max(0, reqSpecial - special0),
          (s) => generalBenefit(avg, s.contribMonths, sex),
          `Exige ${formatDurationMonths(reqSpecial)} de exposição a agentes nocivos (grau de ${degree} anos), sem idade mínima: o STF declarou inconstitucional a idade mínima de 55/58/60 anos na ADI 6.309 (03/06/2026). ATENÇÃO: há embargos pendentes e o processo ainda não transitou em julgado — o INSS continua exigindo a idade mínima administrativamente; sem ela, hoje o caminho é a Justiça.`,
          [
            'Junte o PPP (Perfil Profissiográfico Previdenciário) de cada empregador.',
            'Se o INSS negar sem a idade mínima, avalie com um especialista a via judicial com base na ADI 6.309.',
          ],
        ),
      );
    }
  }

  // 6b. Aposentadoria especial — transição por pontos (EC 103/2019, art. 21).
  {
    const b = base('especial-transicao', 'Aposentadoria especial (transição por pontos)');
    if (!degree || special0 <= 0) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Você não informou tempo em atividade especial. Esta regra é só para quem trabalhou exposto a agentes nocivos à saúde (comprovado pelo PPP).',
        nextSteps: ['Se trabalhou exposto a agentes nocivos, informe o tempo especial e o grau (15, 20 ou 25 anos).'],
      });
    } else if (t2019 === null) {
      push({
        ...b,
        status: 'nao-avaliavel',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'A transição por pontos da aposentadoria especial só vale para quem já contribuía antes de 13/11/2019. Sem o tempo em 13/11/2019 não é possível confirmar — informe-o para avaliar.',
        nextSteps: ['Informe o tempo de contribuição em 13/11/2019 e simule novamente.'],
      });
    } else if (t2019 <= 0) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'A transição por pontos só vale para quem já contribuía antes de 13/11/2019. Quem se filiou depois usa a regra permanente da aposentadoria especial.',
        nextSteps: ['Veja a regra permanente da aposentadoria especial acima.'],
      });
    } else {
      const reqSpecial = degree * 12;
      const target = degree === 15 ? 66 : degree === 20 ? 76 : 86;
      const found = findEligible(
        ref,
        birth,
        initial,
        (s) => s.specialMonths >= reqSpecial && s.ageMonths / 12 + s.contribMonths / 12 >= target,
      );
      push(
        fromFound(
          b,
          found,
          monthsToReachPoints(pointsNow, target),
          Math.max(0, reqSpecial - special0),
          (s) => generalBenefit(avg, s.contribMonths, sex),
          `Exige ${formatDurationMonths(reqSpecial)} de exposição (grau de ${degree} anos) e ${target} pontos fixos (idade + tempo total de contribuição). Os pontos desta transição NÃO sobem ano a ano.`,
          [
            'Junte o PPP (Perfil Profissiográfico Previdenciário) de cada empregador.',
            'Tempo especial trabalhado após 13/11/2019 não pode ser convertido em tempo comum.',
          ],
        ),
      );
    }
  }

  // 7. Aposentadoria rural — Lei 8.213/1991, art. 48, §§ 1º e 2º.
  {
    const b = base('rural', 'Aposentadoria rural (segurado especial)');
    if (rural0 <= 0) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Você não informou tempo de atividade rural. Esta regra é para o trabalhador do campo (segurado especial) que comprova 15 anos de atividade rural.',
        nextSteps: ['Se trabalhou no campo, informe o tempo de atividade rural.'],
      });
    } else {
      const reqAge = sex === 'F' ? 55 * 12 : 60 * 12;
      const reqRural = 15 * 12;
      const found = findEligible(ref, birth, initial, (s) => s.ageMonths >= reqAge && s.ruralMonths >= reqRural);
      push(
        fromFound(
          b,
          found,
          Math.max(0, reqAge - ageNow),
          Math.max(0, reqRural - rural0),
          () => MINIMUM_WAGE,
          `Exige ${formatDurationMonths(reqAge)} de idade e 15 anos de atividade rural comprovada. O segurado especial não precisa de contribuição mensal — o benefício é de 1 salário mínimo. A reforma não alterou esta regra.`,
          [
            'A comprovação é por autodeclaração + documentos (declaração do sindicato, notas de produtor, cadastro no INCRA).',
            'É preciso estar na atividade rural ao completar a idade ou ao fazer o pedido.',
          ],
        ),
      );
    }
  }

  // 8. Professor (RGPS) — EC 103/2019, arts. 15, 16, 19 e 20, § 8º do art. 201 da CF.
  // Tempo exclusivamente em funções de magistério na educação infantil e nos
  // ensinos fundamental e médio (o ensino superior não tem redução).
  const teacherMin = MIN_TIME_TEACHER_MONTHS[sex];
  if (teach0 <= 0) {
    for (const [id, name, reason] of [
      ['professor-permanente', 'Professor — regra permanente', 'Você não informou tempo de magistério.'],
      ['professor-pontos', 'Professor — regra dos pontos', 'Você não informou tempo de magistério.'],
      ['professor-idade-progressiva', 'Professor — idade mínima progressiva', 'Você não informou tempo de magistério.'],
      ['professor-pedagio-100', 'Professor — pedágio de 100%', 'Você não informou tempo de magistério.'],
      ['professor-pedagio-50', 'Professor — pedágio de 50%', 'Você não informou tempo de magistério.'],
    ] as const) {
      push({
        ...base(id, name),
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason: `${reason} Estas regras são só para quem comprova tempo exclusivamente em funções de magistério na educação infantil e nos ensinos fundamental e médio.`,
        nextSteps: ['Se é professor(a) da educação básica, informe o tempo de magistério.'],
      });
    }
  } else {
    // 8a. Permanente: 57F/60M + 25 anos de magistério (ambos os sexos).
    {
      const b = base('professor-permanente', 'Professor — regra permanente');
      const reqAge = sex === 'F' ? 57 * 12 : 60 * 12;
      const reqTeach = 25 * 12;
      const found = findEligible(ref, birth, initial, (s) => s.ageMonths >= reqAge && s.teachingMonths >= reqTeach);
      push(
        fromFound(
          b,
          found,
          Math.max(0, reqAge - ageNow),
          Math.max(0, reqTeach - teach0),
          (s) => generalBenefit(avg, s.contribMonths, sex),
          `Exige ${formatDurationMonths(reqAge)} de idade e 25 anos de magistério exclusivo na educação básica. Vale para quem se filiou após 13/11/2019 e para quem já contribuía antes.`,
          ['O tempo precisa ser exclusivamente em funções de magistério (docência, direção e coordenação pedagógica na educação básica).'],
        ),
      );
    }
    // 8b. Pontos: 88F/98M em 2026 (+1/ano, até 92/100), com 25F/30M de magistério.
    {
      const b = base('professor-pontos', 'Professor — regra dos pontos');
      const target = teacherPointsTarget(sex, refYear);
      const found = findEligible(ref, birth, initial, (s) => {
        return (
          s.ageMonths / 12 + s.contribMonths / 12 >= teacherPointsTarget(sex, s.date.getUTCFullYear()) &&
          s.teachingMonths >= teacherMin
        );
      });
      // REVISÃO W1 — idem à regra dos pontos: o prazo real é o tempo até a
      // data estimada, pois a régua do professor também sobe 1 ponto/ano.
      const waitMonths = found
        ? calendarMonthsBetween(ref, parseIsoDate(found.date) as Date)
        : monthsToReachPoints(pointsNow, target);
      push(
        fromFound(
          b,
          found,
          waitMonths,
          Math.max(0, teacherMin - teach0),
          (s) => generalBenefit(avg, s.contribMonths, sex),
          `Em ${ACTIVE_YEAR}, exige ${target} pontos (idade + tempo total de contribuição) e ${formatDurationMonths(teacherMin)} de magistério. Os pontos sobem 1 por ano, até ${sex === 'F' ? '92' : '100'}.`,
          ['Os pontos somam a idade com o tempo TOTAL de contribuição; o mínimo de magistério é um requisito à parte.'],
        ),
      );
    }
    // 8c. Idade progressiva: 54a6m F / 59a6m M em 2026 (+6m/ano, até 57/60).
    {
      const b = base('professor-idade-progressiva', 'Professor — idade mínima progressiva');
      const reqAge = teacherProgressiveAgeMonths(sex, refYear);
      const found = findEligible(ref, birth, initial, (s) => {
        return s.ageMonths >= teacherProgressiveAgeMonths(sex, s.date.getUTCFullYear()) && s.teachingMonths >= teacherMin;
      });
      push(
        fromFound(
          b,
          found,
          Math.max(0, reqAge - ageNow),
          Math.max(0, teacherMin - teach0),
          (s) => generalBenefit(avg, s.contribMonths, sex),
          `Em ${ACTIVE_YEAR}, exige ${formatDurationMonths(reqAge)} de idade e ${formatDurationMonths(teacherMin)} de magistério. A idade sobe 6 meses por ano, até ${sex === 'F' ? '57' : '60'} anos.`,
          ['O tempo precisa ser exclusivamente em funções de magistério na educação básica.'],
        ),
      );
    }
    // 8d. Pedágio de 100%: 52F/55M + 100% do que faltava em 13/11/2019.
    {
      const b = base('professor-pedagio-100', 'Professor — pedágio de 100%');
      if (t2019 === null) {
        push({
          ...b,
          status: 'nao-avaliavel',
          eligibleDate: null,
          missingAgeMonths: 0,
          missingTimeMonths: 0,
          estimatedBenefit: null,
          reason:
            'Não é possível avaliar o pedágio de 100% do professor sem o tempo em 13/11/2019. Informe o tempo em 13/11/2019 para avaliar (considera-se que todo ele era magistério; se parte era outro trabalho, o pedágio muda).',
          nextSteps: ['Informe o tempo de contribuição em 13/11/2019 e simule novamente.'],
        });
      } else {
        const missing2019 = teacherMin - t2019;
        if (missing2019 <= 0) {
          push({
            ...b,
            status: 'nao-se-aplica',
            eligibleDate: null,
            missingAgeMonths: 0,
            missingTimeMonths: 0,
            estimatedBenefit: null,
            reason:
              'Você já tinha o tempo mínimo de magistério em 13/11/2019 — é caso de direito adquirido, não de pedágio.',
            nextSteps: ['Verifique o direito adquirido com o CNIS e, se for o caso, com um especialista.'],
          });
        } else {
          const target = t2019 + missing2019 * 2;
          const reqAge = sex === 'F' ? 52 * 12 : 55 * 12;
          const found = findEligible(
            ref,
            birth,
            initial,
            (s) => s.teachingMonths >= target && s.ageMonths >= reqAge,
          );
          push(
            fromFound(
              b,
              found,
              Math.max(0, reqAge - ageNow),
              Math.max(0, target - teach0),
              () => clampBenefit(avg),
              `Exige ${formatDurationMonths(reqAge)} de idade e ${formatDurationMonths(target)} de magistério no total (o dobro do que faltava em 13/11/2019). O benefício é 100% da média, sem fator previdenciário. Considera-se que todo o tempo até 13/11/2019 era magistério.`,
              ['Confirme no CNIS quanto do seu tempo até 13/11/2019 era efetivamente magistério.'],
            ),
          );
        }
      }
    }
    // 8e. Pedágio de 50%: sem idade mínima; só para quem estava a até 2 anos em 13/11/2019.
    {
      const b = base('professor-pedagio-50', 'Professor — pedágio de 50%');
      if (t2019 === null) {
        push({
          ...b,
          status: 'nao-avaliavel',
          eligibleDate: null,
          missingAgeMonths: 0,
          missingTimeMonths: 0,
          estimatedBenefit: null,
          reason:
            'Não é possível avaliar o pedágio de 50% do professor sem o tempo em 13/11/2019. Informe o tempo em 13/11/2019 para avaliar.',
          nextSteps: ['Informe o tempo de contribuição em 13/11/2019 e simule novamente.'],
        });
      } else {
        const missing2019 = teacherMin - t2019;
        if (missing2019 <= 0) {
          push({
            ...b,
            status: 'nao-se-aplica',
            eligibleDate: null,
            missingAgeMonths: 0,
            missingTimeMonths: 0,
            estimatedBenefit: null,
            reason:
              'Você já tinha o tempo mínimo de magistério em 13/11/2019 — é caso de direito adquirido, não de pedágio.',
            nextSteps: ['Verifique o direito adquirido com o CNIS e, se for o caso, com um especialista.'],
          });
        } else if (missing2019 > 24) {
          push({
            ...b,
            status: 'nao-se-aplica',
            eligibleDate: null,
            missingAgeMonths: 0,
            missingTimeMonths: 0,
            estimatedBenefit: null,
            reason: `Em 13/11/2019 faltavam ${formatDurationMonths(missing2019)} para o tempo mínimo de magistério. O pedágio de 50% só vale para quem estava a até 2 anos de se aposentar naquela data.`,
            nextSteps: ['Avalie as outras regras do professor — pontos, idade progressiva e pedágio de 100%.'],
          });
        } else {
          const target = t2019 + Math.ceil(missing2019 * 1.5);
          const found = findEligible(ref, birth, initial, (s) => s.teachingMonths >= target);
          push(
            fromFound(
              b,
              found,
              0,
              Math.max(0, target - teach0),
              () => null,
              `Sem idade mínima: exige ${formatDurationMonths(target)} de magistério no total (o que faltava em 13/11/2019 mais 50%). O valor sofre o fator previdenciário — por isso não estimamos o valor aqui; só o Meu INSS calcula o fator.`,
              ['Compare com as outras regras do professor antes de escolher o pedágio de 50%.'],
            ),
          );
        }
      }
    }
  }

  // 9a. PCD por tempo de contribuição — LC 142/2013, art. 3º, I a III.
  {
    const b = base('pcd-tempo', 'Pessoa com deficiência — por tempo de contribuição');
    if (!pcd) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason: 'Você não informou grau de deficiência. Esta regra é só para a pessoa com deficiência (LC 142/2013).',
        nextSteps: ['Se tem deficiência, informe o grau (leve, moderada ou grave) — o grau é atestado por perícia do INSS.'],
      });
    } else {
      const reqTime =
        pcd === 'grave' ? (sex === 'F' ? 20 * 12 : 25 * 12)
        : pcd === 'moderada' ? (sex === 'F' ? 24 * 12 : 29 * 12)
        : sex === 'F' ? 28 * 12 : 33 * 12;
      const found = findEligible(ref, birth, initial, (s) => s.contribMonths >= reqTime);
      push(
        fromFound(
          b,
          found,
          0,
          Math.max(0, reqTime - contrib0),
          () => clampBenefit(avg),
          `Deficiência ${pcd}: exige ${formatDurationMonths(reqTime)} de contribuição, sem idade mínima. O benefício é 100% da média. Atenção: a LC 142/2013 previa a média dos 80% maiores salários, mas o INSS hoje aplica a média de 100% dos salários desde jul/1994 (tese dos 80% pendente no STF, Tema 1.497) — esta estimativa usa a média informada.`,
          [
            'O grau da deficiência é atestado por perícia médica e avaliação funcional do INSS.',
            'É preciso comprovar a deficiência por pelo menos 2 anos antes do pedido.',
          ],
        ),
      );
    }
  }

  // 9b. PCD por idade — LC 142/2013, art. 3º, IV e art. 8º, II.
  {
    const b = base('pcd-idade', 'Pessoa com deficiência — por idade');
    if (!pcd) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason: 'Você não informou grau de deficiência. Esta regra é só para a pessoa com deficiência (LC 142/2013).',
        nextSteps: ['Se tem deficiência, informe o grau (leve, moderada ou grave) — o grau é atestado por perícia do INSS.'],
      });
    } else {
      const reqAge = sex === 'F' ? 55 * 12 : 60 * 12;
      const reqTime = 15 * 12;
      const found = findEligible(ref, birth, initial, (s) => s.ageMonths >= reqAge && s.contribMonths >= reqTime);
      push(
        fromFound(
          b,
          found,
          Math.max(0, reqAge - ageNow),
          Math.max(0, reqTime - contrib0),
          (s) => {
            const groups = Math.floor(s.contribMonths / 12);
            const pct = Math.min(1, 0.7 + 0.01 * groups);
            return clampBenefit(avg * pct);
          },
          `Qualquer grau: exige ${formatDurationMonths(reqAge)} de idade e 15 anos de contribuição com a deficiência presente no mesmo período. O benefício é 70% da média + 1% por grupo de 12 contribuições, até 100%.`,
          [
            'É preciso comprovar a existência da deficiência durante os 15 anos de contribuição.',
            'O grau da deficiência é atestado por perícia médica e avaliação funcional do INSS.',
          ],
        ),
      );
    }
  }

  // 10. Incapacidade permanente (antiga invalidez) — Lei 8.213/1991, arts. 42 a 47;
  // EC 103/2019, art. 26, § 2º, III e § 3º, II.
  {
    const b = base('incapacidade-permanente', 'Incapacidade permanente (antiga invalidez)');
    if (!dis) {
      push({
        ...b,
        status: 'nao-se-aplica',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason: 'Você não informou incapacidade permanente. Esta regra é só para quem a perícia do INSS considera total e permanentemente incapaz, sem possibilidade de reabilitação.',
        nextSteps: ['Se for o seu caso, marque que tem laudo/perícia e informe a origem da incapacidade.'],
      });
    } else if (!dis.hasMedicalReport) {
      push({
        ...b,
        status: 'nao-avaliavel',
        eligibleDate: null,
        missingAgeMonths: 0,
        missingTimeMonths: 0,
        estimatedBenefit: null,
        reason:
          'Sem laudo ou perícia não é possível avaliar: a incapacidade permanente só existe depois da perícia médica do INSS. O simulador não substitui a perícia.',
        nextSteps: ['Agende a perícia no Meu INSS ou pelo telefone 135.'],
      });
    } else {
      // Lei 8.213/1991, art. 26, II: a carência é dispensada pelo acidente
      // de qualquer natureza, pela doença profissional/do trabalho e pela
      // doença grave listada. Os 100% da média (EC 103/2019, art. 26,
      // § 3º, II) são só para acidente de trabalho e doença
      // profissional/do trabalho — acidente comum NÃO dá 100%.
      const exempt = dis.anyAccident || dis.workAccident || dis.listedSeriousDisease;
      const reqTime = exempt ? 0 : 12;
      const found = findEligible(ref, birth, initial, (s) => s.contribMonths >= reqTime);
      const benefitNote = dis.workAccident
        ? 'Acidente de trabalho, doença profissional ou doença do trabalho: o benefício é 100% da média.'
        : dis.listedSeriousDisease
          ? 'A doença grave listada dispensa a carência, mas o valor é 60% da média + 2% por ano acima de 15 anos (mulher) ou 20 anos (homem) — os 100% valem só para acidente de trabalho e doença profissional/do trabalho (STF, Tema 1300).'
          : dis.anyAccident
            ? 'O acidente de qualquer natureza dispensa a carência, mas os 100% da média valem só para acidente de trabalho e doença profissional/do trabalho — fora do trabalho, o valor é 60% da média + 2% por ano acima de 15 anos (mulher) ou 20 anos (homem).'
            : 'O valor é 60% da média + 2% por ano acima de 15 anos (mulher) ou 20 anos (homem).';
      push(
        fromFound(
          b,
          found,
          0,
          Math.max(0, reqTime - contrib0),
          (s) => (dis.workAccident ? clampBenefit(avg) : generalBenefit(avg, s.contribMonths, sex)),
          `Sem exigência de idade. ${exempt ? 'Carência dispensada (acidente de qualquer natureza ou doença grave listada).' : 'Exige carência de 12 contribuições mensais.'} ${benefitNote} O direito depende da perícia do INSS.`,
          [
            'A concessão depende da perícia médica do INSS — o laudo particular não basta.',
            'Se a incapacidade for temporária, o benefício correspondente é o auxílio por incapacidade temporária (antigo auxílio-doença).',
          ],
        ),
      );
    }
  }

  // 11. RPPS / servidor público — orientação, sem matemática de RGPS.
  {
    const b = base('rpps', 'Servidor público (RPPS) — orientação');
    push({
      ...b,
      status: 'orientacao',
      eligibleDate: null,
      missingAgeMonths: 0,
      missingTimeMonths: 0,
      estimatedBenefit: null,
      reason: `Referência federal (EC 103/2019, art. 10): 62 anos (mulher) ou 65 anos (homem), com 25 anos de contribuição, 10 anos de serviço público e 5 anos no cargo. Cada ente (União, estado ou município) tem regras próprias — confirme no RH do seu órgão. Este simulador NÃO calcula aposentadoria de servidor: as regras do RPPS são diferentes das do INSS (RGPS).${input.isPublicServant ? '' : ' Se você é servidor(a) público(a), marque essa opção no formulário para registrar.'}`,
      nextSteps: [
        'Confirme as regras do seu ente (União, estado ou município) no RH do órgão.',
        'Peça a certidão de tempo de contribuição (CTC) se tiver tempo no INSS para averbar.',
        'Servidor federal com deficiência ou professor tem regras próprias — confirme no RH.',
      ],
    });
  }

  const eligible = rules.filter((r) => (r.status === 'atingida' || r.status === 'futura') && r.eligibleDate);
  eligible.sort((a, b) => {
    const dateCmp = (a.eligibleDate as string).localeCompare(b.eligibleDate as string);
    if (dateCmp !== 0) return dateCmp;
    const av = a.estimatedBenefit ?? -1;
    const bv = b.estimatedBenefit ?? -1;
    return bv - av;
  });
  const bestRule = eligible[0] ?? null;

  return { rules, bestRule, referenceDate: isoDate(ref) };
}
