import { MonitorCheckRecord } from '../config/yearTransitionEngine.js';

export interface SourceProbeResult {
  id: string;
  agency: string;
  url: string;
  kind: 'structured_json' | 'html_portal_reachability';
  ok: boolean;
  statusCode: number | null;
  valueSummary?: string;
  rawDate?: string;
  error?: string;
}

export interface OfficialMonitorReport {
  checkedAt: string;
  success: boolean;
  sourcesChecked: number;
  sourcesFailed: number;
  bcbIndicators: {
    selicDaily?: { date: string; value: number };
    ipcaMonthly?: { date: string; value: number };
    inpcMonthly?: { date: string; value: number };
    minimumWageBcb?: { date: string; value: number };
  };
  ibgeIpcaStatus?: string;
  probes: SourceProbeResult[];
  limitations: string[];
  errors: string[];
}

export type FetchLike = (
  input: string,
  init?: RequestInit
) => Promise<{
  ok: boolean;
  status: number;
  json(): Promise<unknown>;
  text(): Promise<string>;
}>;

const TECHNICAL_LIMITATIONS = [
  'APIs JSON estruturadas oficiais (Banco Central SGS e IBGE Agregados) são consultadas diretamente e retornam séries reais de Selic, IPCA, INPC e Salário Mínimo.',
  'Portarias interministeriais (MPS/MF), decretos no DOU, resoluções do CODEFAT/MTE e tabelas da Receita Federal/Caixa são publicados em HTML/PDF sem API JSON pública oficial padronizada; portanto, este monitor valida disponibilidade HTTP dos portais e sinaliza pendências para revisão/validação matemática antes de qualquer ativação.',
  'Nenhuma mudança oficial entra nas simulações ativas sem publicação confirmada, validação matemática em yearTransitionEngine e aprovação nos testes automatizados.',
];

async function fetchWithTimeout(
  fetchImpl: FetchLike,
  url: string,
  timeoutMs: number
) {
  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    return await fetchImpl(url, {
      method: 'GET',
      headers: { Accept: 'application/json, text/html;q=0.9' },
      signal: controller?.signal,
    });
  } finally {
    if (timer) clearTimeout(timer);
  }
}

async function probeBcbSeries(
  fetchImpl: FetchLike,
  seriesId: string,
  agencyLabel: string,
  timeoutMs: number
): Promise<{ probe: SourceProbeResult; latest?: { date: string; value: number } }> {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${seriesId}/dados/ultimos/1?formato=json`;
  try {
    const res = await fetchWithTimeout(fetchImpl, url, timeoutMs);
    if (!res.ok) {
      return {
        probe: {
          id: `bcb-${seriesId}`,
          agency: agencyLabel,
          url,
          kind: 'structured_json',
          ok: false,
          statusCode: res.status,
          error: `HTTP ${res.status}`,
        },
      };
    }
    const payload = (await res.json()) as Array<{ data?: string; valor?: string }>;
    const last = Array.isArray(payload) ? payload[0] : undefined;
    const numericVal = last?.valor ? Number(String(last.valor).replace(',', '.')) : NaN;
    if (!last || !Number.isFinite(numericVal)) {
      return {
        probe: {
          id: `bcb-${seriesId}`,
          agency: agencyLabel,
          url,
          kind: 'structured_json',
          ok: false,
          statusCode: res.status,
          error: 'Formato JSON inesperado do SGS/BACEN',
        },
      };
    }
    return {
      probe: {
        id: `bcb-${seriesId}`,
        agency: agencyLabel,
        url,
        kind: 'structured_json',
        ok: true,
        statusCode: res.status,
        rawDate: last.data,
        valueSummary: `${last.valor} (ref. ${last.data})`,
      },
      latest: { date: last.data ?? '', value: numericVal },
    };
  } catch (err) {
    return {
      probe: {
        id: `bcb-${seriesId}`,
        agency: agencyLabel,
        url,
        kind: 'structured_json',
        ok: false,
        statusCode: null,
        error: err instanceof Error ? err.message : 'Erro desconhecido ao consultar BCB',
      },
    };
  }
}

async function probeIbgeIpca(
  fetchImpl: FetchLike,
  timeoutMs: number
): Promise<SourceProbeResult> {
  const url = 'https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/last%201/variaveis/63?localidades=N1[all]';
  try {
    const res = await fetchWithTimeout(fetchImpl, url, timeoutMs);
    if (!res.ok) {
      return {
        id: 'ibge-ipca',
        agency: 'IBGE (API Agregados — IPCA)',
        url,
        kind: 'structured_json',
        ok: false,
        statusCode: res.status,
        error: `HTTP ${res.status}`,
      };
    }
    const payload = await res.json();
    const ok = Array.isArray(payload) && payload.length > 0;
    return {
      id: 'ibge-ipca',
      agency: 'IBGE (API Agregados — IPCA)',
      url,
      kind: 'structured_json',
      ok,
      statusCode: res.status,
      valueSummary: ok ? 'Série IPCA IBGE respondendo normalmente' : 'Resposta vazia do IBGE',
      error: ok ? undefined : 'Resposta vazia',
    };
  } catch (err) {
    return {
      id: 'ibge-ipca',
      agency: 'IBGE (API Agregados — IPCA)',
      url,
      kind: 'structured_json',
      ok: false,
      statusCode: null,
      error: err instanceof Error ? err.message : 'Erro desconhecido ao consultar IBGE',
    };
  }
}

async function probePortalReachability(
  fetchImpl: FetchLike,
  id: string,
  agency: string,
  url: string,
  timeoutMs: number
): Promise<SourceProbeResult> {
  try {
    const res = await fetchWithTimeout(fetchImpl, url, timeoutMs);
    return {
      id,
      agency,
      url,
      kind: 'html_portal_reachability',
      ok: res.status >= 200 && res.status < 400,
      statusCode: res.status,
      valueSummary:
        res.status >= 200 && res.status < 400
          ? 'Portal acessível (requer revisão normativa humana para portarias em HTML/PDF)'
          : `HTTP ${res.status}`,
      error: res.status >= 400 ? `HTTP ${res.status}` : undefined,
    };
  } catch (err) {
    return {
      id,
      agency,
      url,
      kind: 'html_portal_reachability',
      ok: false,
      statusCode: null,
      error: err instanceof Error ? err.message : 'Timeout ou bloqueio de rede no portal',
    };
  }
}

export interface RunMonitorOptions {
  fetchImpl?: FetchLike;
  timeoutMs?: number;
  includeHtmlPortals?: boolean;
}

export async function runOfficialSourcesMonitor(
  options: RunMonitorOptions = {}
): Promise<OfficialMonitorReport> {
  const fetchImpl: FetchLike =
    options.fetchImpl ?? (globalThis.fetch as unknown as FetchLike);
  const timeoutMs = options.timeoutMs ?? 8000;
  const includeHtmlPortals = options.includeHtmlPortals ?? true;

  if (!fetchImpl) {
    const checkedAt = new Date().toISOString();
    return {
      checkedAt,
      success: false,
      sourcesChecked: 0,
      sourcesFailed: 1,
      bcbIndicators: {},
      probes: [],
      limitations: TECHNICAL_LIMITATIONS,
      errors: ['Implementação fetch indisponível no ambiente atual.'],
    };
  }

  const [selicRes, ipcaRes, inpcRes, minWageRes, ibgeProbe] = await Promise.all([
    probeBcbSeries(fetchImpl, '432', 'Banco Central — Meta Selic (SGS 432)', timeoutMs),
    probeBcbSeries(fetchImpl, '433', 'Banco Central / IBGE — IPCA Mensal (SGS 433)', timeoutMs),
    probeBcbSeries(fetchImpl, '188', 'Banco Central / IBGE — INPC Mensal (SGS 188)', timeoutMs),
    probeBcbSeries(fetchImpl, '1619', 'Banco Central — Salário Mínimo (SGS 1619)', timeoutMs),
    probeIbgeIpca(fetchImpl, timeoutMs),
  ]);

  const portalProbes = includeHtmlPortals
    ? await Promise.all([
        probePortalReachability(fetchImpl, 'gov-previdencia', 'Ministério da Previdência Social / INSS', 'https://www.gov.br/previdencia/pt-br', timeoutMs),
        probePortalReachability(fetchImpl, 'gov-receita', 'Receita Federal do Brasil', 'https://www.gov.br/receitafederal/pt-br', timeoutMs),
        probePortalReachability(fetchImpl, 'gov-mte', 'Ministério do Trabalho e Emprego', 'https://www.gov.br/trabalho-e-emprego/pt-br', timeoutMs),
        probePortalReachability(fetchImpl, 'caixa-fgts', 'Caixa Econômica Federal — FGTS', 'https://www.caixa.gov.br/beneficios-trabalhador/fgts/Paginas/default.aspx', timeoutMs),
      ])
    : [];

  const probes = [
    selicRes.probe,
    ipcaRes.probe,
    inpcRes.probe,
    minWageRes.probe,
    ibgeProbe,
    ...portalProbes,
  ];

  const failed = probes.filter((p) => !p.ok);
  const errors = failed.map((p) => `${p.agency}: ${p.error || 'Falha na consulta'}`);

  // Sucesso estrutural se pelo menos as APIs JSON principais responderam sem falha total
  const structuredProbes = probes.filter((p) => p.kind === 'structured_json');
  const structuredFailures = structuredProbes.filter((p) => !p.ok).length;

  return {
    checkedAt: new Date().toISOString(),
    success: structuredFailures === 0,
    sourcesChecked: probes.length,
    sourcesFailed: failed.length,
    bcbIndicators: {
      selicDaily: selicRes.latest,
      ipcaMonthly: ipcaRes.latest,
      inpcMonthly: inpcRes.latest,
      minimumWageBcb: minWageRes.latest,
    },
    ibgeIpcaStatus: ibgeProbe.valueSummary || ibgeProbe.error,
    probes,
    limitations: TECHNICAL_LIMITATIONS,
    errors,
  };
}

export function toMonitorCheckRecord(report: OfficialMonitorReport): MonitorCheckRecord {
  return {
    checkedAt: report.checkedAt,
    success: report.success,
    sourcesChecked: report.sourcesChecked,
    sourcesFailed: report.sourcesFailed,
    detectedIndicators: {
      bcbIndicators: report.bcbIndicators,
      ibgeIpcaStatus: report.ibgeIpcaStatus,
    },
    errors: report.errors,
  };
}
