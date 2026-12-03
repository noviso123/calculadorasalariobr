import {
  INITIAL_VERSION_2027,
  OFFICIAL_VERSION_2026,
  ParameterKey,
  ParameterRegistry,
  ParameterStatus,
  ParameterValueMap,
  REGISTRY_2026,
  REGISTRY_2027,
  VersionedParameter,
  cloneRegistry,
} from './taxParametersRegistry';

export const REQUIRED_TIMEZONE = 'America/Sao_Paulo';
export const TRANSITION_SCHEDULED_AT = '2027-01-01T00:01:00-03:00';
export const TRANSITION_EPOCH_MS = Date.parse(TRANSITION_SCHEDULED_AT);

export interface SaoPauloDateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  isoLike: string;
}

export interface TransitionHistoryEntry {
  id: string;
  timestamp: string;
  action: 'INITIALIZED' | 'TRANSITION_ACTIVATED' | 'PARAMETER_UPDATED' | 'PARAMETER_REJECTED' | 'ROLLBACK' | 'SOURCE_CHECK';
  baseYear: 2026 | 2027;
  versionId: string;
  parameterKey?: ParameterKey;
  previousValue?: unknown;
  nextValue?: unknown;
  source?: string;
  details: string;
}

export interface TransitionLogEntry {
  timestamp: string;
  level: 'info' | 'warn' | 'error';
  event: string;
  timezone: string;
  message: string;
  meta?: Record<string, unknown>;
}

export interface MonitorCheckRecord {
  checkedAt: string;
  success: boolean;
  sourcesChecked: number;
  sourcesFailed: number;
  detectedIndicators?: Record<string, unknown>;
  errors: string[];
}

export interface PersistedTransitionState {
  schemaVersion: 1;
  versionId: string;
  transitionActivated: boolean;
  transitionActivatedAt: string | null;
  deployHookLastTriggeredVersion?: string | null;
  lastEvaluatedAt: string | null;
  lastMonitorCheck: MonitorCheckRecord | null;
  registry2026: ParameterRegistry; // imutável em produção/runtime
  registry2027: ParameterRegistry;
  rollbackSnapshots: Array<{
    versionId: string;
    savedAt: string;
    reason: string;
    registry2027: ParameterRegistry;
  }>;
  history: TransitionHistoryEntry[];
  logs: TransitionLogEntry[];
}

export interface ServerRuntimeSnapshot {
  serverTimestamp?: string;
  displayBaseYear?: 2026 | 2027;
  isPostTransition?: boolean;
  versionId?: string;
  effectiveParameters?: ActiveTaxParameters;
  pending2027Parameters?: ActiveTaxRuntimeContext['pending2027Parameters'];
  lastMonitorCheck?: MonitorCheckRecord | null;
}

export function reviveActiveTaxParameters(raw: ActiveTaxParameters): ActiveTaxParameters {
  return {
    ...raw,
    inssBrackets: raw.inssBrackets.map((b) => ({ ...b })),
    irpfBrackets: raw.irpfBrackets.map((b) => ({
      ...b,
      limit: b.limit === null || (b.limit as unknown) === '__INFINITY__' ? Infinity : b.limit,
    })),
    pisCalendar: raw.pisCalendar.map((c) => ({ ...c })),
    fgtsRules: {
      ...raw.fgtsRules,
      birthdayBrackets: raw.fgtsRules.birthdayBrackets.map((b) => ({
        ...b,
        limit: b.limit === null || (b.limit as unknown) === '__INFINITY__' ? Infinity : b.limit,
      })),
    },
    meiDas: { ...raw.meiDas },
    simplesAnexoIII: raw.simplesAnexoIII.map((b) => ({ ...b })),
    simplesAnexoV: raw.simplesAnexoV.map((b) => ({ ...b })),
  };
}

export interface TransitionStorageAdapter {
  load(): PersistedTransitionState | null;
  save(state: PersistedTransitionState): void;
}

export class MemoryStorageAdapter implements TransitionStorageAdapter {
  private state: PersistedTransitionState | null = null;
  load(): PersistedTransitionState | null {
    return this.state;
  }
  save(state: PersistedTransitionState): void {
    this.state = state;
  }
}

export interface ActiveTaxParameters {
  minimumWage: number;
  inssBrackets: ParameterValueMap['inssTable']['brackets'];
  inssCeiling: number;
  inssMaxContribution: number;
  familySalaryThreshold: number;
  familySalaryValue: number;
  irpfBrackets: ParameterValueMap['irpfTable']['brackets'];
  deductionPerDependent: number;
  simplifiedDiscountValue: number;
  irExemptionLimit: number;
  irTransitionFloor: number;
  irTransitionCeiling: number;
  irMaxRedutor: number;
  irRedutorConstant: number;
  irRedutorFactor: number;
  irHighIncomeFloorAnnual: number;
  irHighIncomeCeilingAnnual: number;
  irHighIncomeMaxRate: number;
  dividendsWithholdingMonthlyLimit: number;
  dividendsWithholdingRate: number;
  unemploymentMinValue: number;
  unemploymentBracket1Limit: number;
  unemploymentBracket1Rate: number;
  unemploymentBracket2Limit: number;
  unemploymentBracket2Base: number;
  unemploymentBracket2ExcessRate: number;
  unemploymentMaxValue: number;
  pisIncomeLimit: number;
  pisBaseYear: number;
  pisMaxValue: number;
  pisCalendar: ParameterValueMap['pisPasep']['calendar'];
  fgtsRules: ParameterValueMap['fgtsRules'];
  meiDas: ParameterValueMap['meiDas'];
  simplesAnexoIII: ParameterValueMap['simplesNacional']['anexoIII'];
  simplesAnexoV: ParameterValueMap['simplesNacional']['anexoV'];
}

export interface ActiveTaxRuntimeContext {
  displayBaseYear: 2026 | 2027;
  isPostTransition: boolean;
  timezone: string;
  saoPauloNow: SaoPauloDateParts;
  transitionScheduledAt: string;
  versionId: string;
  bannerPrimary: string;
  bannerComparative: string;
  effectiveParameters: ActiveTaxParameters;
  parameterMeta: Record<ParameterKey, VersionedParameter>;
  pending2027Parameters: Array<{
    key: ParameterKey;
    label: string;
    status: ParameterStatus;
    fallbackBaseYear: 2026;
    reason: string;
    source: string;
  }>;
  lastMonitorCheck: MonitorCheckRecord | null;
  history: TransitionHistoryEntry[];
  logs: TransitionLogEntry[];
}

export interface ParameterUpdateInput<K extends ParameterKey = ParameterKey> {
  key: K;
  versionId: string;
  value: ParameterValueMap[K];
  source: string;
  sourceUrl: string;
  publishedAt: string | null;
  effectiveFrom: string;
  effectiveUntil?: string | null;
  status: ParameterStatus;
  validated: boolean;
  pendingNotice?: string | null;
  associatedTests?: string[];
}

export interface ParameterUpdateResult {
  applied: boolean;
  reason: string;
  versionId: string;
  validationErrors: string[];
}

export function getSaoPauloDateParts(date: Date): SaoPauloDateParts {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: REQUIRED_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const getNum = (type: Intl.DateTimeFormatPartTypes): number => {
    const raw = parts.find((p) => p.type === type)?.value ?? '0';
    return Number.parseInt(raw, 10);
  };

  const year = getNum('year');
  const month = getNum('month');
  const day = getNum('day');
  const hour = getNum('hour') % 24;
  const minute = getNum('minute');
  const second = getNum('second');

  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    year,
    month,
    day,
    hour,
    minute,
    second,
    isoLike: `${year}-${pad(month)}-${pad(day)}T${pad(hour)}:${pad(minute)}:${pad(second)}-03:00`,
  };
}

export function isAfterTransitionInstant(now: Date = new Date()): boolean {
  const epochOk = now.getTime() >= TRANSITION_EPOCH_MS;
  const sp = getSaoPauloDateParts(now);
  if (sp.year > 2027) return true;
  if (sp.year < 2027) return false;
  if (sp.month > 1 || sp.day > 1) return true;
  if (sp.hour > 0 || sp.minute >= 1) return epochOk;
  return false;
}

const round2 = (n: number) => Math.round((n + 1e-9) * 100) / 100;

function computeInssExpected(gross: number, brackets: ParameterValueMap['inssTable']['brackets']): number {
  let total = 0;
  let prev = 0;
  for (const b of brackets) {
    if (gross <= prev) break;
    const slice = Math.min(gross, b.limit) - prev;
    if (slice > 0) total += slice * b.rate;
    prev = b.limit;
  }
  return round2(total);
}

export function validateParameterUpdate<K extends ParameterKey>(
  key: K,
  value: ParameterValueMap[K]
): string[] {
  const errors: string[] = [];

  switch (key) {
    case 'minimumWage': {
      const wage = value as number;
      if (!Number.isFinite(wage) || wage <= 0) errors.push('Salário mínimo deve ser maior que zero.');
      if (wage < 1000) errors.push('Salário mínimo fora da faixa histórica válida (>= R$ 1.000).');
      break;
    }
    case 'inssTable': {
      const table = value as ParameterValueMap['inssTable'];
      if (!table?.brackets?.length) {
        errors.push('Tabela INSS deve conter faixas.');
        break;
      }
      let prevLimit = 0;
      for (const b of table.brackets) {
        if (!Number.isFinite(b.limit) || b.limit <= prevLimit) {
          errors.push('Limites das faixas do INSS devem ser estritamente crescentes.');
        }
        if (!Number.isFinite(b.rate) || b.rate <= 0 || b.rate >= 0.5) {
          errors.push('Alíquota INSS inválida.');
        }
        prevLimit = b.limit;
      }
      const lastLimit = table.brackets[table.brackets.length - 1]?.limit ?? 0;
      if (Math.abs(table.ceiling - lastLimit) > 0.02) {
        errors.push('Teto do INSS diverge do limite da última faixa.');
      }
      const expectedMax = computeInssExpected(table.ceiling, table.brackets);
      if (Math.abs(table.maxContribution - expectedMax) > 0.10) {
        errors.push(`Contribuição máxima (${table.maxContribution}) diverge do cálculo progressivo esperado (${expectedMax}).`);
      }
      break;
    }
    case 'familySalary': {
      const fs = value as ParameterValueMap['familySalary'];
      if (!Number.isFinite(fs.threshold) || fs.threshold <= 0) errors.push('Limite do Salário-Família inválido.');
      if (!Number.isFinite(fs.value) || fs.value <= 0) errors.push('Cota do Salário-Família inválida.');
      break;
    }
    case 'unemploymentTable': {
      const u = value as ParameterValueMap['unemploymentTable'];
      if (u.minValue <= 0 || u.maxValue < u.minValue) errors.push('Piso/teto do Seguro-Desemprego inválidos.');
      if (u.bracket2Limit <= u.bracket1Limit) errors.push('Faixas do Seguro-Desemprego devem ser crescentes.');
      break;
    }
    case 'pisPasep': {
      const p = value as ParameterValueMap['pisPasep'];
      if (p.incomeLimit <= 0 || p.maxValue <= 0) errors.push('Parâmetros de PIS/PASEP inválidos.');
      if (!p.calendar?.length) errors.push('Calendário do PIS/PASEP vazio.');
      break;
    }
    case 'meiDas': {
      const m = value as ParameterValueMap['meiDas'];
      if (m.inss5Percent <= 0 || m.services <= m.inss5Percent || m.commerce <= m.inss5Percent) {
        errors.push('Valores de DAS-MEI inconsistentes.');
      }
      if (!Number.isFinite(m.annualLimit) || m.annualLimit <= 0) {
        errors.push('Limite anual de faturamento do MEI inválido.');
      }
      break;
    }
    case 'irpfTable': {
      const table = value as ParameterValueMap['irpfTable'];
      if (!table?.brackets?.length) {
        errors.push('Tabela IRPF deve conter faixas.');
        break;
      }
      let prevLimit = 0;
      for (let i = 0; i < table.brackets.length; i++) {
        const b = table.brackets[i];
        const isLast = i === table.brackets.length - 1;
        if (b.limit !== Infinity && (!Number.isFinite(b.limit) || b.limit <= prevLimit)) {
          errors.push('Limites das faixas do IRPF devem ser estritamente crescentes.');
        }
        if (!isLast && b.limit === Infinity) {
          errors.push('Apenas a última faixa do IRPF pode possuir limite infinito.');
        }
        if (!Number.isFinite(b.rate) || b.rate < 0 || b.rate > 0.5) {
          errors.push('Alíquota IRPF inválida.');
        }
        if (!Number.isFinite(b.deduction) || b.deduction < 0) {
          errors.push('Parcela a deduzir do IRPF inválida.');
        }
        if (Number.isFinite(b.limit)) prevLimit = b.limit;
      }
      if (!Number.isFinite(table.deductionPerDependent) || table.deductionPerDependent < 0) {
        errors.push('Dedução por dependente do IRPF inválida.');
      }
      if (!Number.isFinite(table.simplifiedDiscount) || table.simplifiedDiscount < 0) {
        errors.push('Desconto simplificado mensal do IRPF inválido.');
      }
      break;
    }
    case 'irRedutor': {
      const r = value as ParameterValueMap['irRedutor'];
      if (!Number.isFinite(r.exemptionLimit) || r.exemptionLimit <= 0) {
        errors.push('Limite de isenção do IRRF inválido.');
      }
      if (!Number.isFinite(r.transitionFloor) || r.transitionFloor < r.exemptionLimit) {
        errors.push('Piso da faixa de transição do redutor inconsistente.');
      }
      if (!Number.isFinite(r.transitionCeiling) || r.transitionCeiling < r.transitionFloor) {
        errors.push('Teto da faixa de transição do redutor inconsistente.');
      }
      if (!Number.isFinite(r.maxRedutor) || r.maxRedutor < 0 || !Number.isFinite(r.redutorConstant) || r.redutorConstant < 0 || !Number.isFinite(r.redutorFactor) || r.redutorFactor < 0) {
        errors.push('Parâmetros do redutor linear do IRRF inválidos.');
      }
      if (!Number.isFinite(r.highIncomeFloorAnnual) || !Number.isFinite(r.highIncomeCeilingAnnual) || r.highIncomeCeilingAnnual <= r.highIncomeFloorAnnual) {
        errors.push('Faixa anual do IRPF mínimo de alta renda inconsistente.');
      }
      if (!Number.isFinite(r.highIncomeMaxRate) || r.highIncomeMaxRate <= 0 || r.highIncomeMaxRate > 0.5) {
        errors.push('Alíquota máxima do IRPF de alta renda inválida.');
      }
      if (!Number.isFinite(r.dividendsMonthlyLimit) || r.dividendsMonthlyLimit <= 0 || !Number.isFinite(r.dividendsRate) || r.dividendsRate < 0 || r.dividendsRate > 0.5) {
        errors.push('Parâmetros de retenção sobre dividendos inválidos.');
      }
      break;
    }
    case 'fgtsRules': {
      const fgts = value as ParameterValueMap['fgtsRules'];
      if (!Number.isFinite(fgts.monthlyRate) || fgts.monthlyRate <= 0 || fgts.monthlyRate > 0.2) {
        errors.push('Alíquota padrão de depósito do FGTS inválida.');
      }
      if (!Number.isFinite(fgts.apprenticeRate) || fgts.apprenticeRate <= 0 || fgts.apprenticeRate > fgts.monthlyRate) {
        errors.push('Alíquota FGTS de aprendiz inconsistente.');
      }
      if (!Number.isFinite(fgts.fineDismissalNoCause) || fgts.fineDismissalNoCause <= 0 || fgts.fineDismissalNoCause > 1) {
        errors.push('Multa rescisória integral do FGTS inválida.');
      }
      if (!Number.isFinite(fgts.fineAgreement) || fgts.fineAgreement <= 0 || fgts.fineAgreement > fgts.fineDismissalNoCause) {
        errors.push('Multa rescisória por acordo do FGTS inconsistente.');
      }
      if (!fgts.birthdayBrackets?.length) {
        errors.push('Tabela do Saque-Aniversário do FGTS vazia.');
      } else {
        for (const b of fgts.birthdayBrackets) {
          if (!Number.isFinite(b.rate) || b.rate <= 0 || b.rate > 1 || !Number.isFinite(b.additionalParcel) || b.additionalParcel < 0) {
            errors.push('Faixa do Saque-Aniversário do FGTS inválida.');
          }
        }
      }
      break;
    }
    case 'simplesNacional': {
      const sn = value as ParameterValueMap['simplesNacional'];
      for (const [label, rows] of [
        ['Anexo III', sn?.anexoIII],
        ['Anexo V', sn?.anexoV],
      ] as const) {
        if (!rows?.length) {
          errors.push(`Tabela do Simples Nacional (${label}) vazia.`);
          continue;
        }
        let prev = 0;
        for (const row of rows) {
          if (!Number.isFinite(row.limit) || row.limit <= prev) {
            errors.push(`Limites do Simples Nacional (${label}) devem ser crescentes.`);
          }
          if (!Number.isFinite(row.rate) || row.rate <= 0 || row.rate > 0.5 || !Number.isFinite(row.deduction) || row.deduction < 0) {
            errors.push(`Alíquota ou parcela a deduzir inválida no Simples Nacional (${label}).`);
          }
          prev = row.limit;
        }
      }
      break;
    }
    default:
      errors.push(`Chave de parâmetro desconhecida: ${String(key)}.`);
      break;
  }

  return errors;
}

function stableJson(value: unknown): string {
  return JSON.stringify(value, (_k, v) => (v === Infinity ? '__INFINITY__' : v));
}

function reviveInfinity(registry: ParameterRegistry): ParameterRegistry {
  for (const b of registry.irpfTable.value.brackets) {
    if (b.limit === null || (b.limit as unknown) === '__INFINITY__') b.limit = Infinity;
  }
  for (const b of registry.fgtsRules.value.birthdayBrackets) {
    if (b.limit === null || (b.limit as unknown) === '__INFINITY__') b.limit = Infinity;
  }
  return registry;
}

function createInitialState(now: Date): PersistedTransitionState {
  const iso = now.toISOString();
  return {
    schemaVersion: 1,
    versionId: OFFICIAL_VERSION_2026,
    transitionActivated: false,
    transitionActivatedAt: null,
    deployHookLastTriggeredVersion: null,
    lastEvaluatedAt: iso,
    lastMonitorCheck: null,
    registry2026: cloneRegistry(REGISTRY_2026),
    registry2027: cloneRegistry(REGISTRY_2027),
    rollbackSnapshots: [],
    history: [
      {
        id: 'init-2026',
        timestamp: iso,
        action: 'INITIALIZED',
        baseYear: 2026,
        versionId: OFFICIAL_VERSION_2026,
        details: 'Registro inicial carregado com base oficial 2026 e referências comparativas de 2027.',
      },
    ],
    logs: [
      {
        timestamp: iso,
        level: 'info',
        event: 'STATE_INITIALIZED',
        timezone: REQUIRED_TIMEZONE,
        message: 'Motor de transição inicializado em base oficial 2026.',
      },
    ],
  };
}

export class TransitionStateManager {
  private readonly storage: TransitionStorageAdapter;
  private state: PersistedTransitionState;
  private serverSnapshot: {
    versionId: string;
    effectiveParameters: ActiveTaxParameters;
    pending2027Parameters: ActiveTaxRuntimeContext['pending2027Parameters'];
    lastMonitorCheck: MonitorCheckRecord | null;
  } | null = null;

  constructor(storage: TransitionStorageAdapter = new MemoryStorageAdapter(), now: Date = new Date()) {
    this.storage = storage;
    const loaded = storage.load();
    if (loaded && loaded.schemaVersion === 1) {
      this.state = {
        ...loaded,
        // REGISTRY_2026 permanece imutável para preservar dados históricos oficiais
        registry2026: cloneRegistry(REGISTRY_2026),
        registry2027: reviveInfinity(cloneRegistry(loaded.registry2027)),
      };
    } else {
      this.state = createInitialState(now);
      this.storage.save(this.state);
    }
  }

  public getStateSnapshot(): PersistedTransitionState {
    return this.state;
  }

  public markDeployHookTriggered(versionId: string, now: Date = new Date()): void {
    this.state.deployHookLastTriggeredVersion = versionId;
    this.pushLog({
      timestamp: now.toISOString(),
      level: 'info',
      event: 'DEPLOY_HOOK_TRIGGERED',
      timezone: REQUIRED_TIMEZONE,
      message: `Deploy hook acionado para versão ${versionId}.`,
    });
    this.storage.save(this.state);
  }

  /**
   * Sincroniza runtime do cliente com snapshot retornado por `/api/parameters-state`.
   * Regra de segurança: antes de 01/01/2027 às 00h01 (America/Sao_Paulo), qualquer override é ignorado
   * para garantir uso exclusivo dos parâmetros oficiais de 2026.
   */
  public applyServerRuntimeSnapshot(
    snapshot: ServerRuntimeSnapshot,
    now: Date = new Date()
  ): ActiveTaxRuntimeContext {
    const localPostTransition = isAfterTransitionInstant(now);
    if (!localPostTransition || !snapshot.isPostTransition) {
      this.serverSnapshot = null;
      return this.getRuntimeContext(now);
    }

    this.evaluateTransition(now);
    if (snapshot.lastMonitorCheck) {
      this.state.lastMonitorCheck = snapshot.lastMonitorCheck;
    }

    if (
      snapshot.effectiveParameters &&
      typeof snapshot.effectiveParameters.minimumWage === 'number' &&
      snapshot.effectiveParameters.minimumWage > 0 &&
      Array.isArray(snapshot.effectiveParameters.inssBrackets) &&
      snapshot.effectiveParameters.inssBrackets.length > 0
    ) {
      const revivedParams = reviveActiveTaxParameters(snapshot.effectiveParameters);
      const nextVersion = snapshot.versionId || this.state.versionId;
      this.state.versionId = nextVersion;
      this.serverSnapshot = {
        versionId: nextVersion,
        effectiveParameters: revivedParams,
        pending2027Parameters: Array.isArray(snapshot.pending2027Parameters)
          ? snapshot.pending2027Parameters
          : [],
        lastMonitorCheck: snapshot.lastMonitorCheck ?? this.state.lastMonitorCheck,
      };
    }

    return this.getRuntimeContext(now);
  }

  private pushLog(entry: TransitionLogEntry) {
    this.state.logs = [...this.state.logs.slice(-99), entry];
  }

  private pushHistory(entry: TransitionHistoryEntry) {
    this.state.history = [...this.state.history.slice(-199), entry];
  }

  /**
   * Avalia de forma idempotente se o instante `now` já atingiu 01/01/2027 00h01 (America/Sao_Paulo).
   * Não duplica registros de transição após reinicializações ou re-execuções do cron.
   */
  public evaluateTransition(now: Date = new Date()): {
    transitionedNow: boolean;
    isPostTransition: boolean;
    versionId: string;
  } {
    const postTransition = isAfterTransitionInstant(now);
    const iso = now.toISOString();
    this.state.lastEvaluatedAt = iso;

    if (postTransition && !this.state.transitionActivated) {
      this.state.transitionActivated = true;
      this.state.transitionActivatedAt = iso;
      this.state.versionId = INITIAL_VERSION_2027;
      this.pushHistory({
        id: `transition-${now.getTime()}`,
        timestamp: iso,
        action: 'TRANSITION_ACTIVATED',
        baseYear: 2027,
        versionId: INITIAL_VERSION_2027,
        details:
          'Virada programada para 01/01/2027 às 00h01 (America/Sao_Paulo) ativada automaticamente. Parâmetros sem publicação oficial mantêm a última base validada.',
      });
      this.pushLog({
        timestamp: iso,
        level: 'info',
        event: 'TRANSITION_ACTIVATED',
        timezone: REQUIRED_TIMEZONE,
        message: 'Virada 2026 -> 2027 ativada em America/Sao_Paulo.',
        meta: { spNow: getSaoPauloDateParts(now).isoLike },
      });
      this.storage.save(this.state);
      return { transitionedNow: true, isPostTransition: true, versionId: this.state.versionId };
    }

    this.storage.save(this.state);
    return {
      transitionedNow: false,
      isPostTransition: postTransition,
      versionId: postTransition ? this.state.versionId : OFFICIAL_VERSION_2026,
    };
  }

  private isParamReadyFor2027(param: VersionedParameter, now: Date): boolean {
    if (!param.validated) return false;
    if (param.status !== 'OFICIAL_E_VIGENTE' && param.status !== 'APROVADO_VIGENCIA_FUTURA') {
      return false;
    }
    const effectiveEpoch = Date.parse(param.effectiveFrom);
    if (!Number.isFinite(effectiveEpoch) || now.getTime() < effectiveEpoch) {
      return false;
    }
    if (param.effectiveUntil) {
      const endEpoch = Date.parse(param.effectiveUntil);
      if (Number.isFinite(endEpoch) && now.getTime() > endEpoch) {
        return false;
      }
    }
    return true;
  }

  /**
   * Atualiza um parâmetro da base 2027 com validação matemática, idempotência,
   * snapshot para rollback e registro de histórico/log. Nunca muta REGISTRY_2026.
   */
  public applyParameterUpdate<K extends ParameterKey>(
    input: ParameterUpdateInput<K>,
    now: Date = new Date()
  ): ParameterUpdateResult {
    const iso = now.toISOString();
    const current = this.state.registry2027[input.key];

    if (
      stableJson(current.value) === stableJson(input.value) &&
      current.status === input.status &&
      current.validated === input.validated &&
      current.effectiveFrom === input.effectiveFrom
    ) {
      this.pushLog({
        timestamp: iso,
        level: 'info',
        event: 'PARAMETER_UPDATE_IDEMPOTENT_NOOP',
        timezone: REQUIRED_TIMEZONE,
        message: `Atualização repetida ignorada de forma idempotente para ${input.key}.`,
        meta: { key: input.key, versionId: current.versionId },
      });
      this.storage.save(this.state);
      return {
        applied: false,
        reason: 'duplicate_noop',
        versionId: current.versionId,
        validationErrors: [],
      };
    }

    const validationErrors = validateParameterUpdate(input.key, input.value);
    if (validationErrors.length > 0) {
      this.pushHistory({
        id: `reject-${input.key}-${now.getTime()}`,
        timestamp: iso,
        action: 'PARAMETER_REJECTED',
        baseYear: 2027,
        versionId: input.versionId,
        parameterKey: input.key,
        source: input.source,
        details: `Atualização rejeitada na validação matemática: ${validationErrors.join(' | ')}`,
      });
      this.pushLog({
        timestamp: iso,
        level: 'error',
        event: 'PARAMETER_VALIDATION_FAILED',
        timezone: REQUIRED_TIMEZONE,
        message: `Falha na validação de ${input.key}`,
        meta: { validationErrors },
      });
      this.storage.save(this.state);
      return {
        applied: false,
        reason: 'validation_failed',
        versionId: current.versionId,
        validationErrors,
      };
    }

    if (
      (input.status === 'OFICIAL_E_VIGENTE' || input.status === 'APROVADO_VIGENCIA_FUTURA') &&
      (!input.publishedAt || !input.validated)
    ) {
      const msg = 'Parâmetro oficial exige data de publicação e flag validated=true.';
      this.pushLog({
        timestamp: iso,
        level: 'warn',
        event: 'PARAMETER_MISSING_PUBLICATION',
        timezone: REQUIRED_TIMEZONE,
        message: msg,
        meta: { key: input.key },
      });
      return {
        applied: false,
        reason: 'missing_official_publication',
        versionId: current.versionId,
        validationErrors: [msg],
      };
    }

    this.state.rollbackSnapshots = [
      ...this.state.rollbackSnapshots.slice(-14),
      {
        versionId: this.state.versionId,
        savedAt: iso,
        reason: `Pre-update snapshot before ${input.key} -> ${input.versionId}`,
        registry2027: cloneRegistry(this.state.registry2027),
      },
    ];

    const previousValue = current.value;
    this.state.registry2027[input.key] = {
      key: input.key,
      label: current.label,
      baseYear: 2027,
      versionId: input.versionId,
      value: input.value,
      source: input.source,
      sourceUrl: input.sourceUrl,
      publishedAt: input.publishedAt,
      checkedAt: iso.slice(0, 10),
      effectiveFrom: input.effectiveFrom,
      effectiveUntil: input.effectiveUntil ?? null,
      status: input.status,
      validated: input.validated,
      pendingNotice: input.pendingNotice ?? null,
      associatedTests: input.associatedTests ?? current.associatedTests,
    } as ParameterRegistry[K];

    this.state.versionId = input.versionId;

    this.pushHistory({
      id: `upd-${input.key}-${now.getTime()}`,
      timestamp: iso,
      action: 'PARAMETER_UPDATED',
      baseYear: 2027,
      versionId: input.versionId,
      parameterKey: input.key,
      previousValue,
      nextValue: input.value,
      source: input.source,
      details: `Parâmetro ${input.key} atualizado (${input.status}, vigência ${input.effectiveFrom}).`,
    });
    this.pushLog({
      timestamp: iso,
      level: 'info',
      event: 'PARAMETER_UPDATED',
      timezone: REQUIRED_TIMEZONE,
      message: `Parâmetro ${input.key} atualizado para versão ${input.versionId}.`,
      meta: { key: input.key, status: input.status, effectiveFrom: input.effectiveFrom },
    });

    this.storage.save(this.state);
    return {
      applied: true,
      reason: 'updated',
      versionId: input.versionId,
      validationErrors: [],
    };
  }

  public rollback(targetVersionId?: string, now: Date = new Date()): {
    rolledBack: boolean;
    restoredVersionId: string;
    reason?: string;
  } {
    const snapshots = this.state.rollbackSnapshots;
    if (snapshots.length === 0) {
      return {
        rolledBack: false,
        restoredVersionId: this.state.versionId,
        reason: 'no_snapshot_available',
      };
    }

    let idx = snapshots.length - 1;
    if (targetVersionId) {
      const found = snapshots.findIndex((s) => s.versionId === targetVersionId);
      if (found === -1) {
        return {
          rolledBack: false,
          restoredVersionId: this.state.versionId,
          reason: 'target_version_not_found',
        };
      }
      idx = found;
    }

    const snap = snapshots[idx];
    this.state.registry2027 = cloneRegistry(snap.registry2027);
    this.state.versionId = snap.versionId;
    this.state.rollbackSnapshots = snapshots.slice(0, idx);

    const iso = now.toISOString();
    this.pushHistory({
      id: `rollback-${now.getTime()}`,
      timestamp: iso,
      action: 'ROLLBACK',
      baseYear: this.state.transitionActivated ? 2027 : 2026,
      versionId: snap.versionId,
      details: `Rollback executado para versão ${snap.versionId}.`,
    });
    this.pushLog({
      timestamp: iso,
      level: 'warn',
      event: 'ROLLBACK_EXECUTED',
      timezone: REQUIRED_TIMEZONE,
      message: `Rollback restaurado para versão ${snap.versionId}.`,
    });

    this.storage.save(this.state);
    return { rolledBack: true, restoredVersionId: snap.versionId };
  }

  public recordMonitorCheck(record: MonitorCheckRecord): void {
    this.state.lastMonitorCheck = record;
    this.pushHistory({
      id: `monitor-${Date.now()}`,
      timestamp: record.checkedAt,
      action: 'SOURCE_CHECK',
      baseYear: isAfterTransitionInstant(new Date(record.checkedAt)) ? 2027 : 2026,
      versionId: this.state.versionId,
      details: record.success
        ? `Verificação periódica concluída (${record.sourcesChecked} fontes consultadas).`
        : `Verificação com falha parcial/total (${record.sourcesFailed}/${record.sourcesChecked} falhas): ${record.errors.join('; ')}`,
    });
    this.pushLog({
      timestamp: record.checkedAt,
      level: record.success ? 'info' : 'warn',
      event: record.success ? 'MONITOR_CHECK_OK' : 'MONITOR_CHECK_DEGRADED',
      timezone: REQUIRED_TIMEZONE,
      message: record.success ? 'Fontes consultadas com sucesso' : 'Falha ao consultar fontes oficiais',
      meta: { errors: record.errors, detectedIndicators: record.detectedIndicators },
    });
    this.storage.save(this.state);
  }

  public getRuntimeContext(now: Date = new Date()): ActiveTaxRuntimeContext {
    const spNow = getSaoPauloDateParts(now);
    const postTransition = isAfterTransitionInstant(now);
    const displayBaseYear: 2026 | 2027 = postTransition ? 2027 : 2026;

    const resolved = {} as ParameterRegistry;
    const pending2027Parameters: ActiveTaxRuntimeContext['pending2027Parameters'] = [];
    const keys = Object.keys(this.state.registry2026) as ParameterKey[];

    for (const key of keys) {
      if (!postTransition) {
        resolved[key] = this.state.registry2026[key] as never;
        continue;
      }

      const candidate2027 = this.state.registry2027[key];
      if (this.isParamReadyFor2027(candidate2027, now)) {
        resolved[key] = candidate2027 as never;
      } else {
        // Proteção contra dados incompletos: mantém a última versão válida confirmada (2026)
        resolved[key] = this.state.registry2026[key] as never;
        const effectiveEpoch = Date.parse(candidate2027.effectiveFrom);
        const isFutureDate =
          (candidate2027.status === 'APROVADO_VIGENCIA_FUTURA' || candidate2027.status === 'OFICIAL_E_VIGENTE') &&
          candidate2027.validated &&
          Number.isFinite(effectiveEpoch) &&
          now.getTime() < effectiveEpoch;

        pending2027Parameters.push({
          key,
          label: candidate2027.label,
          status: candidate2027.status,
          fallbackBaseYear: 2026,
          reason: isFutureDate
            ? `Aprovado com vigência futura a partir de ${candidate2027.effectiveFrom.slice(0, 10)}.`
            : candidate2027.pendingNotice ||
              'Atualização oficial de 2027 ainda aguardando publicação e validação; mantida base confirmada de 2026.',
          source: candidate2027.source,
        });
      }
    }

    const effectiveParameters: ActiveTaxParameters = {
      minimumWage: resolved.minimumWage.value,
      inssBrackets: resolved.inssTable.value.brackets,
      inssCeiling: resolved.inssTable.value.ceiling,
      inssMaxContribution: resolved.inssTable.value.maxContribution,
      familySalaryThreshold: resolved.familySalary.value.threshold,
      familySalaryValue: resolved.familySalary.value.value,
      irpfBrackets: resolved.irpfTable.value.brackets,
      deductionPerDependent: resolved.irpfTable.value.deductionPerDependent,
      simplifiedDiscountValue: resolved.irpfTable.value.simplifiedDiscount,
      irExemptionLimit: resolved.irRedutor.value.exemptionLimit,
      irTransitionFloor: resolved.irRedutor.value.transitionFloor,
      irTransitionCeiling: resolved.irRedutor.value.transitionCeiling,
      irMaxRedutor: resolved.irRedutor.value.maxRedutor,
      irRedutorConstant: resolved.irRedutor.value.redutorConstant,
      irRedutorFactor: resolved.irRedutor.value.redutorFactor,
      irHighIncomeFloorAnnual: resolved.irRedutor.value.highIncomeFloorAnnual,
      irHighIncomeCeilingAnnual: resolved.irRedutor.value.highIncomeCeilingAnnual,
      irHighIncomeMaxRate: resolved.irRedutor.value.highIncomeMaxRate,
      dividendsWithholdingMonthlyLimit: resolved.irRedutor.value.dividendsMonthlyLimit,
      dividendsWithholdingRate: resolved.irRedutor.value.dividendsRate,
      unemploymentMinValue: resolved.unemploymentTable.value.minValue,
      unemploymentBracket1Limit: resolved.unemploymentTable.value.bracket1Limit,
      unemploymentBracket1Rate: resolved.unemploymentTable.value.bracket1Rate,
      unemploymentBracket2Limit: resolved.unemploymentTable.value.bracket2Limit,
      unemploymentBracket2Base: resolved.unemploymentTable.value.bracket2Base,
      unemploymentBracket2ExcessRate: resolved.unemploymentTable.value.bracket2ExcessRate,
      unemploymentMaxValue: resolved.unemploymentTable.value.maxValue,
      pisIncomeLimit: resolved.pisPasep.value.incomeLimit,
      pisBaseYear: resolved.pisPasep.value.baseYear,
      pisMaxValue: resolved.pisPasep.value.maxValue,
      pisCalendar: resolved.pisPasep.value.calendar,
      fgtsRules: resolved.fgtsRules.value,
      meiDas: resolved.meiDas.value,
      simplesAnexoIII: resolved.simplesNacional.value.anexoIII,
      simplesAnexoV: resolved.simplesNacional.value.anexoV,
    };

    const useServerSnapshot = postTransition && this.serverSnapshot !== null;
    const syncedSnapshot = useServerSnapshot ? this.serverSnapshot : null;

    return {
      displayBaseYear,
      isPostTransition: postTransition,
      timezone: REQUIRED_TIMEZONE,
      saoPauloNow: spNow,
      transitionScheduledAt: TRANSITION_SCHEDULED_AT,
      versionId: postTransition
        ? syncedSnapshot?.versionId ?? this.state.versionId
        : OFFICIAL_VERSION_2026,
      bannerPrimary: postTransition
        ? 'Simulações: parâmetros de 2027, conforme disponibilidade e validação oficial.'
        : 'Simulações: parâmetros oficiais de 2026.',
      bannerComparative: postTransition
        ? 'Comparativo: histórico de 2026 × 2027.'
        : 'Comparativo: mudanças e previsões para 2027.',
      effectiveParameters: syncedSnapshot?.effectiveParameters ?? effectiveParameters,
      parameterMeta: resolved,
      pending2027Parameters: syncedSnapshot?.pending2027Parameters ?? pending2027Parameters,
      lastMonitorCheck: syncedSnapshot?.lastMonitorCheck ?? this.state.lastMonitorCheck,
      history: [...this.state.history],
      logs: [...this.state.logs],
    };
  }
}

export const defaultTransitionManager = new TransitionStateManager();

export function getActiveTaxRuntime(now: Date = new Date()): ActiveTaxRuntimeContext {
  return defaultTransitionManager.getRuntimeContext(now);
}

export function getActiveTaxParameters(now: Date = new Date()): ActiveTaxParameters {
  return defaultTransitionManager.getRuntimeContext(now).effectiveParameters;
}

/**
 * Converte um ParameterRegistry completo (como REGISTRY_2027 de referência comparativa)
 * em ActiveTaxParameters para simulações comparativas ou testes isolados sem afetar o estado ativo.
 */
export function buildParametersFromRegistry(registry: ParameterRegistry): ActiveTaxParameters {
  return {
    minimumWage: registry.minimumWage.value,
    inssBrackets: registry.inssTable.value.brackets,
    inssCeiling: registry.inssTable.value.ceiling,
    inssMaxContribution: registry.inssTable.value.maxContribution,
    familySalaryThreshold: registry.familySalary.value.threshold,
    familySalaryValue: registry.familySalary.value.value,
    irpfBrackets: registry.irpfTable.value.brackets,
    deductionPerDependent: registry.irpfTable.value.deductionPerDependent,
    simplifiedDiscountValue: registry.irpfTable.value.simplifiedDiscount,
    irExemptionLimit: registry.irRedutor.value.exemptionLimit,
    irTransitionFloor: registry.irRedutor.value.transitionFloor,
    irTransitionCeiling: registry.irRedutor.value.transitionCeiling,
    irMaxRedutor: registry.irRedutor.value.maxRedutor,
    irRedutorConstant: registry.irRedutor.value.redutorConstant,
    irRedutorFactor: registry.irRedutor.value.redutorFactor,
    irHighIncomeFloorAnnual: registry.irRedutor.value.highIncomeFloorAnnual,
    irHighIncomeCeilingAnnual: registry.irRedutor.value.highIncomeCeilingAnnual,
    irHighIncomeMaxRate: registry.irRedutor.value.highIncomeMaxRate,
    dividendsWithholdingMonthlyLimit: registry.irRedutor.value.dividendsMonthlyLimit,
    dividendsWithholdingRate: registry.irRedutor.value.dividendsRate,
    unemploymentMinValue: registry.unemploymentTable.value.minValue,
    unemploymentBracket1Limit: registry.unemploymentTable.value.bracket1Limit,
    unemploymentBracket1Rate: registry.unemploymentTable.value.bracket1Rate,
    unemploymentBracket2Limit: registry.unemploymentTable.value.bracket2Limit,
    unemploymentBracket2Base: registry.unemploymentTable.value.bracket2Base,
    unemploymentBracket2ExcessRate: registry.unemploymentTable.value.bracket2ExcessRate,
    unemploymentMaxValue: registry.unemploymentTable.value.maxValue,
    pisIncomeLimit: registry.pisPasep.value.incomeLimit,
    pisBaseYear: registry.pisPasep.value.baseYear,
    pisMaxValue: registry.pisPasep.value.maxValue,
    pisCalendar: registry.pisPasep.value.calendar,
    fgtsRules: registry.fgtsRules.value,
    meiDas: registry.meiDas.value,
    simplesAnexoIII: registry.simplesNacional.value.anexoIII,
    simplesAnexoV: registry.simplesNacional.value.anexoV,
  };
}
