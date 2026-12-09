#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

/**
 * Monitor periódico real de fontes oficiais brasileiras para o Calculadora Salário BR.
 *
 * Consulta:
 *  - APIs JSON estruturadas do Banco Central (SGS 432 Selic, 433 IPCA, 188 INPC, 1619 Salário Mínimo)
 *  - API JSON estruturada do IBGE (Agregado 1737 — IPCA)
 *  - Disponibilidade HTTP dos portais oficiais (Previdência/INSS, Receita Federal, MTE e Caixa/FGTS)
 *
 * Limitações documentadas:
 *  - Portarias interministeriais (MPS/MF), decretos no DOU e resoluções CODEFAT/MTE são publicados em HTML/PDF,
 *    sem API JSON oficial padronizada; este script nunca ativa parâmetros de 2027 sem publicação oficial,
 *    validação matemática e aprovação nos testes.
 *  - Por padrão (--dry-run), não grava nem altera nenhum arquivo de parâmetros ativos.
 */

const TRANSITION_TIMESTAMP = Date.parse('2027-01-01T00:01:00-03:00');

const TECHNICAL_LIMITATIONS = [
  'APIs JSON estruturadas oficiais (Banco Central SGS e IBGE Agregados) são consultadas diretamente e retornam séries reais de Selic, IPCA, INPC e Salário Mínimo.',
  'Portarias interministeriais (MPS/MF), decretos no DOU, resoluções do CODEFAT/MTE e tabelas da Receita Federal/Caixa são publicados em HTML/PDF sem API JSON pública oficial padronizada; portanto, este monitor valida disponibilidade HTTP dos portais e sinaliza pendências para revisão/validação matemática antes de qualquer ativação.',
  'Nenhuma mudança oficial entra nas simulações ativas sem publicação confirmada, validação matemática e aprovação nos testes automatizados.',
];

function formatSaoPauloNow(date = new Date()) {
  const formatter = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Sao_Paulo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });
  return `${formatter.format(date).replace(' ', 'T')}-03:00`;
}

async function fetchWithTimeout(url, timeoutMs = 8000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, {
      method: 'GET',
      headers: {
        Accept: 'application/json, text/html;q=0.9',
        'User-Agent': 'CalculadoraSalarioBR-Monitor/1.0 (+https://calculadorasalariobr.vercel.app)',
      },
      signal: controller.signal,
    });
  } finally {
    clearTimeout(timer);
  }
}

async function probeBcbSeries(seriesId, agency) {
  const url = `https://api.bcb.gov.br/dados/serie/bcdata.sgs.${seriesId}/dados/ultimos/1?formato=json`;
  try {
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) {
      return {
        probe: { id: `bcb-${seriesId}`, agency, url, kind: 'structured_json', ok: false, statusCode: res.status, error: `HTTP ${res.status}` },
      };
    }
    const payload = await res.json();
    const last = Array.isArray(payload) ? payload[0] : null;
    const num = last?.valor ? Number(String(last.valor).replace(',', '.')) : NaN;
    if (!last || !Number.isFinite(num)) {
      return {
        probe: { id: `bcb-${seriesId}`, agency, url, kind: 'structured_json', ok: false, statusCode: res.status, error: 'Formato JSON inesperado do SGS/BACEN' },
      };
    }
    return {
      probe: {
        id: `bcb-${seriesId}`,
        agency,
        url,
        kind: 'structured_json',
        ok: true,
        statusCode: res.status,
        rawDate: last.data,
        valueSummary: `${num} (ref. ${last.data})`,
      },
      latest: { date: last.data, value: num },
    };
  } catch (error) {
    return {
      probe: {
        id: `bcb-${seriesId}`,
        agency,
        url,
        kind: 'structured_json',
        ok: false,
        statusCode: null,
        error: error instanceof Error ? error.message : 'Erro de rede no SGS/BACEN',
      },
    };
  }
}

async function probeIbgeIpca() {
  const url = 'https://servicodados.ibge.gov.br/api/v3/agregados/1737/periodos/-1/variaveis/63?localidades=N1[all]';
  try {
    const res = await fetchWithTimeout(url, 8000);
    if (!res.ok) {
      return { id: 'ibge-1737', agency: 'IBGE Agregados — IPCA (1737)', url, kind: 'structured_json', ok: false, statusCode: res.status, error: `HTTP ${res.status}` };
    }
    const data = await res.json();
    const serie = data?.[0]?.resultados?.[0]?.series?.[0]?.serie;
    const entries = serie && typeof serie === 'object' ? Object.entries(serie) : [];
    const last = entries[entries.length - 1];
    return {
      id: 'ibge-1737',
      agency: 'IBGE Agregados — IPCA (1737)',
      url,
      kind: 'structured_json',
      ok: Boolean(last),
      statusCode: res.status,
      rawDate: last?.[0],
      valueSummary: last ? `${last[1]}% (período ${last[0]})` : 'Série vazia',
    };
  } catch (error) {
    return {
      id: 'ibge-1737',
      agency: 'IBGE Agregados — IPCA (1737)',
      url,
      kind: 'structured_json',
      ok: false,
      statusCode: null,
      error: error instanceof Error ? error.message : 'Erro de rede no IBGE',
    };
  }
}

async function probePortal(id, agency, url) {
  try {
    const res = await fetchWithTimeout(url, 8000);
    const ok = res.status >= 200 && res.status < 400;
    return {
      id,
      agency,
      url,
      kind: 'html_portal_reachability',
      ok,
      statusCode: res.status,
      valueSummary: ok ? `Portal acessível (HTTP ${res.status})` : `Resposta HTTP ${res.status}`,
      error: ok ? undefined : `HTTP ${res.status}`,
    };
  } catch (error) {
    return {
      id,
      agency,
      url,
      kind: 'html_portal_reachability',
      ok: false,
      statusCode: null,
      error: error instanceof Error ? error.message : 'Timeout ou bloqueio de rede',
    };
  }
}

async function main() {
  const args = process.argv.slice(2);
  const dryRun = args.includes('--dry-run') || !args.includes('--persist');
  const writeReportArg = args.find((a) => a.startsWith('--write-report'));
  const reportPath = writeReportArg?.includes('=')
    ? writeReportArg.split('=')[1]
    : writeReportArg
      ? path.resolve(process.cwd(), '.cache', 'official-sources-monitor-report.json')
      : null;

  const now = new Date();
  const [selicRes, ipcaRes, inpcRes, minWageRes, ibgeProbe, previdencia, receita, mte, caixa] = await Promise.all([
    probeBcbSeries('432', 'Banco Central — Meta Selic (SGS 432)'),
    probeBcbSeries('433', 'Banco Central / IBGE — IPCA Mensal (SGS 433)'),
    probeBcbSeries('188', 'Banco Central / IBGE — INPC Mensal (SGS 188)'),
    probeBcbSeries('1619', 'Banco Central — Salário Mínimo (SGS 1619)'),
    probeIbgeIpca(),
    probePortal('gov-previdencia', 'Ministério da Previdência Social / INSS', 'https://www.gov.br/previdencia/pt-br'),
    probePortal('gov-receita', 'Receita Federal do Brasil', 'https://www.gov.br/receitafederal/pt-br'),
    probePortal('gov-mte', 'Ministério do Trabalho e Emprego', 'https://www.gov.br/trabalho-e-emprego/pt-br'),
    probePortal('caixa-fgts', 'Caixa Econômica Federal — FGTS', 'https://www.caixa.gov.br/beneficios-trabalhador/fgts/Paginas/default.aspx'),
  ]);

  const probes = [selicRes.probe, ipcaRes.probe, inpcRes.probe, minWageRes.probe, ibgeProbe, previdencia, receita, mte, caixa];
  const structuredFailures = probes.filter((p) => p.kind === 'structured_json' && !p.ok).length;
  const failed = probes.filter((p) => !p.ok);
  const isPostTransition = now.getTime() >= TRANSITION_TIMESTAMP;

  const report = {
    checkedAt: now.toISOString(),
    saoPauloNow: formatSaoPauloNow(now),
    timezone: 'America/Sao_Paulo',
    scheduledTransitionAt: '2027-01-01T00:01:00-03:00',
    isPostTransition,
    activeYearRule: isPostTransition ? '2027 (somente parâmetros validados) com fallback para 2026' : '2026 (base oficial exclusiva)',
    dryRun,
    success: structuredFailures === 0,
    sourcesChecked: probes.length,
    sourcesFailed: failed.length,
    bcbIndicators: {
      selicDaily: selicRes.latest ?? null,
      ipcaMonthly: ipcaRes.latest ?? null,
      inpcMonthly: inpcRes.latest ?? null,
      minimumWageBcb: minWageRes.latest ?? null,
    },
    ibgeIpcaStatus: ibgeProbe.valueSummary ?? ibgeProbe.error ?? null,
    probes,
    limitations: TECHNICAL_LIMITATIONS,
    errors: failed.map((p) => `${p.agency}: ${p.error || 'Falha na consulta'}`),
  };

  if (reportPath && !dryRun) {
    fs.mkdirSync(path.dirname(reportPath), { recursive: true });
    fs.writeFileSync(reportPath, `${JSON.stringify(report, null, 2)}\n`, 'utf8');
  }

  console.log(JSON.stringify(report, null, 2));

  // Em ambientes com restrição de rede (ex.: CI offline), reporta em JSON sem destruir estado existente.
  if (args.includes('--strict') && !report.success) {
    process.exitCode = 1;
  }
}

main().catch((err) => {
  console.error('Erro fatal no monitor de fontes oficiais:', err);
  process.exitCode = 1;
});
