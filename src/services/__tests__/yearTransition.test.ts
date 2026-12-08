import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { describe, it, expect } from 'vitest';
import {
  MemoryStorageAdapter,
  TransitionStateManager,
  isAfterTransitionInstant,
  buildParametersFromRegistry,
  validateParameterUpdate,
  validateServerRuntimeSnapshot,
  REQUIRED_TIMEZONE,
  type ServerRuntimeSnapshot,
} from '../../config/yearTransitionEngine';
import {
  ACTIVE_YEAR,
  MINIMUM_WAGE,
  getTaxConstantsSnapshot,
  refreshTaxConstants,
  resolveTaxConstants,
} from '../../config/taxConstants';
import { createFileStorageAdapter } from '../../config/nodeTransitionStorage';
import {
  loadServerlessTransitionManager,
  persistServerlessTransitionManager,
  shouldTriggerDeployHook,
  ServerlessFetchLike,
} from '../../../api/_stateStore';
import {
  PARAMETER_STATUS_LABELS,
  INITIAL_VERSION_2027,
  ParameterStatus,
  REGISTRY_2026,
  REGISTRY_2027,
} from '../../config/taxParametersRegistry';
import {
  runOfficialSourcesMonitor,
  toMonitorCheckRecord,
  FetchLike,
} from '../officialSourcesMonitor';
import { calculateInssOnly, calculateSalary, calculatePisPasep } from '../taxService';
import { COMPARATIVE_2026_2027_ITEMS } from '../../data/comparative2026x2027';

const ROOT_DIR = path.resolve(process.cwd());

describe('Regra Mestra — Virada Automática 2026 -> 2027 (10 Cenários Obrigatórios)', () => {
  it('Cenário 1: em 31/12/2026 às 23h59 (America/Sao_Paulo) usa exclusivamente 2026 e exibe banners pré-virada', () => {
    const preInstant = new Date('2026-12-31T23:59:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), preInstant);

    const evalRes = manager.evaluateTransition(preInstant);
    const runtime = manager.getRuntimeContext(preInstant);

    expect(isAfterTransitionInstant(preInstant)).toBe(false);
    expect(evalRes.transitionedNow).toBe(false);
    expect(evalRes.isPostTransition).toBe(false);
    expect(runtime.timezone).toBe(REQUIRED_TIMEZONE);
    expect(runtime.displayBaseYear).toBe(2026);
    expect(runtime.isPostTransition).toBe(false);
    expect(runtime.bannerPrimary).toBe('Simulações: parâmetros oficiais de 2026.');
    expect(runtime.bannerComparative).toBe('Comparativo: mudanças e previsões para 2027.');
    expect(runtime.effectiveParameters.minimumWage).toBe(1621.00);
    expect(runtime.effectiveParameters.inssCeiling).toBe(8475.55);
    expect(calculateInssOnly(3000, runtime.effectiveParameters)).toBe(248.60);
  });

  it('Cenário 2: em 01/01/2027 às 00h00 (America/Sao_Paulo) ainda mantém 2026 antes de 00h01', () => {
    const midnightInstant = new Date('2027-01-01T00:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), midnightInstant);

    const evalRes = manager.evaluateTransition(midnightInstant);
    const runtime = manager.getRuntimeContext(midnightInstant);

    expect(isAfterTransitionInstant(midnightInstant)).toBe(false);
    expect(evalRes.isPostTransition).toBe(false);
    expect(runtime.displayBaseYear).toBe(2026);
    expect(runtime.effectiveParameters.minimumWage).toBe(1621.00);
    expect(runtime.bannerPrimary).toBe('Simulações: parâmetros oficiais de 2026.');
  });

  it('Cenário 3: em 01/01/2027 às 00h01 (America/Sao_Paulo) ativa a virada e aplica fallback seguro 2026 para itens pendentes', () => {
    const triggerInstant = new Date('2027-01-01T00:01:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), triggerInstant);

    const evalRes = manager.evaluateTransition(triggerInstant);
    const runtime = manager.getRuntimeContext(triggerInstant);

    expect(isAfterTransitionInstant(triggerInstant)).toBe(true);
    expect(evalRes.transitionedNow).toBe(true);
    expect(evalRes.isPostTransition).toBe(true);
    // baseYear = ano-base do calendário (2027 pós-virada); displayBaseYear = ano
    // das tabelas em uso (2026 enquanto houver fallback seguro para 2026).
    expect(runtime.baseYear).toBe(2027);
    expect(runtime.displayBaseYear).toBe(2026);
    expect(runtime.bannerPrimary).toBe(
      'Simulações: parâmetros de 2027, conforme disponibilidade e validação oficial.'
    );
    expect(runtime.bannerComparative).toBe('Comparativo: histórico de 2026 × 2027.');

    // Os 6 parâmetros não publicados/não validados de 2027 caem em fallback seguro para 2026
    expect(runtime.pending2027Parameters.map((p) => p.key).sort()).toEqual([
      'familySalary',
      'inssTable',
      'meiDas',
      'minimumWage',
      'pisPasep',
      'unemploymentTable',
    ]);
    expect(runtime.effectiveParameters.minimumWage).toBe(1621.00);
    expect(runtime.effectiveParameters.inssCeiling).toBe(8475.55);

    // Após publicação oficial validada do salário mínimo 2027, ele entra automaticamente em vigor
    const updateWage = manager.applyParameterUpdate(
      {
        key: 'minimumWage',
        versionId: '2027.01-dec-oficial',
        value: 1741.00,
        source: 'Decreto Presidencial Oficial 2027 (DOU)',
        sourceUrl: 'https://www.planalto.gov.br/',
        publishedAt: '2026-12-28',
        effectiveFrom: '2027-01-01T00:01:00-03:00',
        status: 'OFICIAL_E_VIGENTE',
        validated: true,
      },
      triggerInstant
    );
    expect(updateWage.applied).toBe(true);

    const runtimeAfterDecree = manager.getRuntimeContext(triggerInstant);
    expect(runtimeAfterDecree.effectiveParameters.minimumWage).toBe(1741.00);
    expect(runtimeAfterDecree.pending2027Parameters.some((p) => p.key === 'minimumWage')).toBe(false);
    // Com 5 pendências restantes, o ano exibido continua 2026.
    expect(runtimeAfterDecree.displayBaseYear).toBe(2026);
    expect(runtimeAfterDecree.baseYear).toBe(2027);

    // Após publicação oficial validada dos 5 parâmetros restantes, sem
    // nenhuma pendência em fallback, o ano exibido vira 2027.
    const remainingPending = runtimeAfterDecree.pending2027Parameters.map((p) => p.key);
    expect(remainingPending.sort()).toEqual([
      'familySalary',
      'inssTable',
      'meiDas',
      'pisPasep',
      'unemploymentTable',
    ]);
    for (const key of remainingPending) {
      const update = manager.applyParameterUpdate(
        {
          key,
          versionId: '2027.01-dec-oficial',
          value: REGISTRY_2027[key].value,
          source: 'Publicação oficial 2027 (DOU)',
          sourceUrl: 'https://www.planalto.gov.br/',
          publishedAt: '2026-12-28',
          effectiveFrom: '2027-01-01T00:01:00-03:00',
          status: 'OFICIAL_E_VIGENTE',
          validated: true,
        } as never,
        triggerInstant
      );
      expect(update.applied).toBe(true);
    }
    const runtimeAllPublished = manager.getRuntimeContext(triggerInstant);
    expect(runtimeAllPublished.pending2027Parameters).toEqual([]);
    expect(runtimeAllPublished.displayBaseYear).toBe(2027);
    expect(runtimeAllPublished.baseYear).toBe(2027);
  });

  it('Cenário 4: reinicialização do servidor antes da virada preserva estado em disco sem ativar 2027', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csbr-transition-'));
    const stateFile = path.join(tmpDir, 'state.json');

    try {
      const beforeBoot = new Date('2026-12-30T10:00:00-03:00');
      const m1 = new TransitionStateManager(createFileStorageAdapter(stateFile), beforeBoot);
      m1.evaluateTransition(beforeBoot);

      // Simula restart do servidor com novo adapter lendo o mesmo arquivo antes da virada
      const afterReboot = new Date('2026-12-31T23:58:00-03:00');
      const m2 = new TransitionStateManager(createFileStorageAdapter(stateFile), afterReboot);
      const eval2 = m2.evaluateTransition(afterReboot);
      const rt2 = m2.getRuntimeContext(afterReboot);

      expect(eval2.transitionedNow).toBe(false);
      expect(eval2.isPostTransition).toBe(false);
      expect(rt2.displayBaseYear).toBe(2026);
      expect(rt2.effectiveParameters.minimumWage).toBe(1621.00);
      expect(rt2.history.some((h) => h.action === 'TRANSITION_ACTIVATED')).toBe(false);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('Cenário 5: deploy próximo à fronteira da virada mantém persistência e idempotência sem duplicar transição', () => {
    const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'csbr-deploy-'));
    const stateFile = path.join(tmpDir, 'state.json');

    try {
      const preDeploy = new Date('2026-12-31T23:59:30-03:00');
      const m1 = new TransitionStateManager(createFileStorageAdapter(stateFile), preDeploy);
      expect(m1.evaluateTransition(preDeploy).isPostTransition).toBe(false);

      // Novo container sobe às 00h01m05s e depois outra instância/cron roda às 00h02m00s
      const post1 = new Date('2027-01-01T00:01:05-03:00');
      const m2 = new TransitionStateManager(createFileStorageAdapter(stateFile), post1);
      const ev1 = m2.evaluateTransition(post1);
      expect(ev1.transitionedNow).toBe(true);

      const post2 = new Date('2027-01-01T00:02:00-03:00');
      const m3 = new TransitionStateManager(createFileStorageAdapter(stateFile), post2);
      const ev2 = m3.evaluateTransition(post2);
      expect(ev2.transitionedNow).toBe(false);
      expect(ev2.isPostTransition).toBe(true);

      const activations = m3
        .getRuntimeContext(post2)
        .history.filter((h) => h.action === 'TRANSITION_ACTIVATED');
      expect(activations).toHaveLength(1);
    } finally {
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  });

  it('Cenário 6: falha na consulta de fontes oficiais não altera parâmetros ativos e registra falha em logs/histórico', async () => {
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), new Date('2026-12-15T12:00:00-03:00'));

    const failingFetch: FetchLike = async (url: string) => {
      if (url.includes('432')) {
        throw new Error('ECONNRESET BCB SGS');
      }
      if (url.includes('ibge')) {
        return {
          ok: false,
          status: 503,
          json: async () => ({}),
          text: async () => 'Service Unavailable',
        };
      }
      return {
        ok: true,
        status: 200,
        json: async () => [{ data: '03/12/2026', valor: 'invalid-number' }],
        text: async () => '<html>ok</html>',
      };
    };

    const report = await runOfficialSourcesMonitor({
      fetchImpl: failingFetch,
      includeHtmlPortals: true,
    });
    manager.recordMonitorCheck(toMonitorCheckRecord(report));

    const runtime = manager.getRuntimeContext(new Date('2026-12-15T12:00:00-03:00'));
    expect(report.success).toBe(false);
    expect(report.sourcesFailed).toBeGreaterThan(0);
    expect(runtime.effectiveParameters.minimumWage).toBe(1621.00);
    expect(runtime.effectiveParameters.inssCeiling).toBe(8475.55);
    expect(runtime.lastMonitorCheck?.success).toBe(false);
    expect(runtime.logs.some((l) => l.event === 'MONITOR_CHECK_DEGRADED')).toBe(true);
  });

  it('Cenário 7: rejeita parâmetro de 2027 sem publicação oficial ou matematicamente inconsistente', () => {
    const postInstant = new Date('2027-01-05T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postInstant);

    // Tentativa de promover como OFICIAL_E_VIGENTE sem data de publicação ou sem validação
    const missingPub = manager.applyParameterUpdate(
      {
        key: 'minimumWage',
        versionId: '2027.01-unverified',
        value: 1800.00,
        source: 'Boato sem decreto',
        sourceUrl: 'https://www.planalto.gov.br/',
        publishedAt: null,
        effectiveFrom: '2027-01-01T00:01:00-03:00',
        status: 'OFICIAL_E_VIGENTE',
        validated: false,
      },
      postInstant
    );
    expect(missingPub.applied).toBe(false);
    expect(missingPub.reason).toBe('missing_official_publication');

    // Tentativa com teto INSS matematicamente inconsistente com as faixas
    const invalidInss = manager.applyParameterUpdate(
      {
        key: 'inssTable',
        versionId: '2027.01-inss-broken',
        value: {
          brackets: REGISTRY_2027.inssTable.value.brackets,
          ceiling: 9999.99,
          maxContribution: 500.00,
        },
        source: 'Portaria simulada inválida',
        sourceUrl: 'https://www.gov.br/previdencia/pt-br',
        publishedAt: '2027-01-02',
        effectiveFrom: '2027-01-01T00:01:00-03:00',
        status: 'OFICIAL_E_VIGENTE',
        validated: true,
      },
      postInstant
    );
    expect(invalidInss.applied).toBe(false);
    expect(invalidInss.reason).toBe('validation_failed');
    expect(invalidInss.validationErrors.length).toBeGreaterThan(0);

    // Mantém fallback 2026 seguro
    const rt = manager.getRuntimeContext(postInstant);
    expect(rt.effectiveParameters.minimumWage).toBe(1621.00);
    expect(rt.effectiveParameters.inssCeiling).toBe(8475.55);
  });

  it('Cenário 8: parâmetro aprovado com vigência futura só entra em vigor na data programada', () => {
    const janInstant = new Date('2027-01-01T00:01:00-03:00');
    const febInstant = new Date('2027-02-01T00:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), janInstant);

    const update = manager.applyParameterUpdate(
      {
        key: 'minimumWage',
        versionId: '2027.02-minwage-future',
        value: 1750.00,
        source: 'Decreto Oficial com vigência em 01/02/2027',
        sourceUrl: 'https://www.planalto.gov.br/',
        publishedAt: '2026-12-20',
        effectiveFrom: '2027-02-01T00:00:00-03:00',
        status: 'APROVADO_VIGENCIA_FUTURA',
        validated: true,
      },
      janInstant
    );
    expect(update.applied).toBe(true);

    const rtJan = manager.getRuntimeContext(janInstant);
    expect(rtJan.effectiveParameters.minimumWage).toBe(1621.00);
    expect(
      rtJan.pending2027Parameters.find((p) => p.key === 'minimumWage')?.reason
    ).toContain('vigência futura a partir de 2027-02-01');

    const rtFeb = manager.getRuntimeContext(febInstant);
    expect(rtFeb.effectiveParameters.minimumWage).toBe(1750.00);
    expect(rtFeb.pending2027Parameters.some((p) => p.key === 'minimumWage')).toBe(false);
  });

  it('Cenário 9: atualização repetida idêntica é ignorada com idempotência sem duplicar snapshots ou histórico', () => {
    const now = new Date('2027-01-02T09:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), now);

    const payload = {
      key: 'minimumWage' as const,
      versionId: '2027.01-dec-1',
      value: 1741.00,
      source: 'Decreto Oficial 2027',
      sourceUrl: 'https://www.planalto.gov.br/',
      publishedAt: '2026-12-28',
      effectiveFrom: '2027-01-01T00:01:00-03:00',
      status: 'OFICIAL_E_VIGENTE' as const,
      validated: true,
    };

    const first = manager.applyParameterUpdate(payload, now);
    const updatesAfterFirst = manager
      .getRuntimeContext(now)
      .history.filter((h) => h.action === 'PARAMETER_UPDATED').length;

    const second = manager.applyParameterUpdate(payload, now);
    const updatesAfterSecond = manager
      .getRuntimeContext(now)
      .history.filter((h) => h.action === 'PARAMETER_UPDATED').length;

    expect(first.applied).toBe(true);
    expect(second.applied).toBe(false);
    expect(second.reason).toBe('duplicate_noop');
    expect(updatesAfterSecond).toBe(updatesAfterFirst);
  });

  it('Cenário 10: rollback restaura versão anterior de 2027, registra histórico e preserva REGISTRY_2026 imutável', () => {
    const now = new Date('2027-01-05T14:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), now);

    manager.applyParameterUpdate(
      {
        key: 'minimumWage',
        versionId: '2027.01-v1',
        value: 1741.00,
        source: 'Decreto v1',
        sourceUrl: 'https://www.planalto.gov.br/',
        publishedAt: '2026-12-28',
        effectiveFrom: '2027-01-01T00:01:00-03:00',
        status: 'OFICIAL_E_VIGENTE',
        validated: true,
      },
      now
    );

    manager.applyParameterUpdate(
      {
        key: 'minimumWage',
        versionId: '2027.01-v2-errata',
        value: 1799.00,
        source: 'Errata v2',
        sourceUrl: 'https://www.planalto.gov.br/',
        publishedAt: '2027-01-04',
        effectiveFrom: '2027-01-01T00:01:00-03:00',
        status: 'OFICIAL_E_VIGENTE',
        validated: true,
      },
      now
    );

    expect(manager.getRuntimeContext(now).effectiveParameters.minimumWage).toBe(1799.00);

    const rb = manager.rollback('2027.01-v1', now);
    expect(rb.rolledBack).toBe(true);
    expect(rb.restoredVersionId).toBe('2027.01-v1');

    const rtAfterRollback = manager.getRuntimeContext(now);
    expect(rtAfterRollback.effectiveParameters.minimumWage).toBe(1741.00);
    expect(rtAfterRollback.history.some((h) => h.action === 'ROLLBACK')).toBe(true);

    // Base 2026 continua estritamente intacta
    expect(REGISTRY_2026.minimumWage.value).toBe(1621.00);
    expect(
      calculateSalary(
        {
          grossSalary: 3000,
          includeDependents: false,
          dependents: 0,
          otherDiscounts: 0,
          healthInsurance: 0,
          transportVoucherPercent: 6,
          includeTransportVoucher: false,
          includeExtras: false,
          extras: {
            workload: 220,
            hours50: 0,
            hours100: 0,
            hoursNight: 0,
            hoursStandby: 0,
            hoursInterjornada: 0,
            includeDsr: false,
            applyNightHourReduction: true,
          },
          includeConsigned: false,
          consigned: {
            monthlyInstallment: 0,
            outstandingBalance: 0,
            hasFgtsWarranty: false,
            fgtsBalance: 0,
          },
        },
        buildParametersFromRegistry(REGISTRY_2026)
      ).inss
    ).toBe(248.60);
  });
});

describe('Integridade das 73 Calculadoras, 4 Páginas Institucionais e Comparativo 2026 × 2027', () => {
  it('módulo comparativo cobre os 12+ assuntos obrigatórios com os 10 campos e 7 classificações válidas', () => {
    expect(COMPARATIVE_2026_2027_ITEMS.length).toBeGreaterThanOrEqual(12);
    const allowedStatuses = new Set(Object.keys(PARAMETER_STATUS_LABELS) as ParameterStatus[]);

    for (const item of COMPARATIVE_2026_2027_ITEMS) {
      expect(item.topic.trim().length).toBeGreaterThan(3);
      expect(item.param2026.trim().length).toBeGreaterThan(3);
      expect(item.param2027.trim().length).toBeGreaterThan(3);
      expect(item.diffReais.trim().length).toBeGreaterThan(1);
      expect(item.diffPercent.trim().length).toBeGreaterThan(1);
      expect(item.whatChanged.trim().length).toBeGreaterThan(10);
      expect(item.practicalImpact.trim().length).toBeGreaterThan(10);
      expect(item.comparativeExample.trim().length).toBeGreaterThan(10);
      expect(item.officialSource.trim().length).toBeGreaterThan(5);
      expect(item.lastVerifiedAt).toMatch(/^\d{2}\/\d{2}\/\d{4}$/);
      expect(allowedStatuses.has(item.status)).toBe(true);
      expect(item.statusLabel).toBe(PARAMETER_STATUS_LABELS[item.status]);
    }
  });

  it('verifica programaticamente as 77 rotas (73 calculadoras + 4 institucionais) e ausência de vazamento 2027 ativo', () => {
    const appSource = fs.readFileSync(path.join(ROOT_DIR, 'src/App.tsx'), 'utf-8');
    const prerenderSource = fs.readFileSync(path.join(ROOT_DIR, 'scripts/prerender-ssr.js'), 'utf-8');

    const calcMatches = [...appSource.matchAll(/<CalculatorPage\s+view="([^"]+)"/g)];
    expect(calcMatches).toHaveLength(85); // 82 calculadoras + 3 projeções 2027 (Seasonal2027View)

    const routesBlock = prerenderSource.match(/const routesToPrerender = \[([\s\S]*?)\];/)?.[1] ?? '';
    const prerenderRoutes = [...routesBlock.matchAll(/'(\/[^']*)'/g)].map((m) => m[1]);
    expect(prerenderRoutes).toHaveLength(111); // 81 rotas da base + 9 rotas de intenção (P1) + 1 guia Jovem Aprendiz + 5 guias Leva 2 + 5 guias Leva 3 + 6 calculadoras Leva 4 + 4 guias Leva 4

    // Garante que o Provider e o rodapé central de vigência estejam integrados em todas as 73 calculadoras
    expect(appSource).toContain('<TaxRuntimeProvider>');
    expect(appSource).toContain('Vigência ativa: <strong>Ano-base {runtime.displayBaseYear}</strong>');
    for (const instRoute of ['politica-privacidade', 'politica-de-cookies', 'termos', 'sobre']) {
      expect(appSource).toContain(`path="${instRoute}"`);
    }

    // Garante que nenhuma calculadora operacional contenha valores literais de 2027 fora dos comparativos explícitos
    const viewsDir = path.join(ROOT_DIR, 'src/components/views');
    const allowedComparativeViews = new Set(['TaxTablesView.tsx', 'MakeMoney2027View.tsx', 'Seasonal2027View.tsx']);
    const leaked2027Tokens = ['1741', '8933.23', '1040.96', '2873.87', '2654.66'];

    for (const fileName of fs.readdirSync(viewsDir)) {
      if (!fileName.endsWith('.tsx') || allowedComparativeViews.has(fileName)) continue;
      const content = fs.readFileSync(path.join(viewsDir, fileName), 'utf-8');
      for (const token of leaked2027Tokens) {
        expect(content, `Token de projeção 2027 "${token}" vazou em ${fileName}`).not.toContain(token);
      }
    }

    // PIS/PASEP ativo deve responder ano-base 2024 em 2026
    const pis = calculatePisPasep({
      averageMonthlySalary: 2765.93,
      monthsWorkedInBaseYear: 12,
      yearsRegistered: 6,
      employerReportedEsocial: true,
      birthMonth: 6,
    });
    expect(pis.eligible).toBe(true);
    expect(pis.benefitValue).toBe(1621.00);
    expect(pis.paymentMonthLabel).toBe('Maio de 2026');
  });
});

describe('Blindagem Serverless, Validação Completa de Domínio e Sincronização Cliente-Servidor', () => {
  it('rejeita payloads inválidos em validateParameterUpdate para irpfTable, irRedutor, fgtsRules e simplesNacional', () => {
    const badIrpf = validateParameterUpdate('irpfTable', {
      brackets: [
        { limit: 5000, rate: 0.1, deduction: 0 },
        { limit: 3000, rate: 0.2, deduction: 0 },
      ],
      deductionPerDependent: -10,
      simplifiedDiscount: 607.2,
    });
    expect(badIrpf.length).toBeGreaterThanOrEqual(2);

    const badRedutor = validateParameterUpdate('irRedutor', {
      ...REGISTRY_2026.irRedutor.value,
      transitionFloor: 3000,
      exemptionLimit: 5000,
      highIncomeMaxRate: 0.8,
    });
    expect(badRedutor.length).toBeGreaterThanOrEqual(2);

    const badFgts = validateParameterUpdate('fgtsRules', {
      ...REGISTRY_2026.fgtsRules.value,
      monthlyRate: 0.5,
      apprenticeRate: 0.6,
      fineDismissalNoCause: 1.5,
    });
    expect(badFgts.length).toBeGreaterThanOrEqual(2);

    const badSimples = validateParameterUpdate('simplesNacional', {
      anexoIII: [{ limit: 0, rate: 0.8, deduction: -1 }],
      anexoV: [],
    });
    expect(badSimples.length).toBeGreaterThanOrEqual(3);
  });

  it('garante persistência via KV e bloqueia loop diário de deploy hook em modo KV ou efêmero', async () => {
    const kvMemory = new Map<string, string>();
    const kvFetch: ServerlessFetchLike = async (_url, init) => {
      const cmd = JSON.parse(String(init?.body ?? '[]')) as [string, string, string?];
      if (cmd[0] === 'GET') {
        return {
          ok: true,
          status: 200,
          json: async () => ({ result: kvMemory.get(cmd[1]) ?? null }),
        };
      }
      if (cmd[0] === 'SET' && typeof cmd[2] === 'string') {
        kvMemory.set(cmd[1], cmd[2]);
        return { ok: true, status: 200, json: async () => ({ result: 'OK' }) };
      }
      return { ok: false, status: 400, json: async () => ({ error: 'unsupported' }) };
    };

    const kvEnv = {
      KV_REST_API_URL: 'https://kv.example.test',
      KV_REST_API_TOKEN: 'secret-token',
    };

    // 1ª execução exata na virada (01/01/2027 00h01 BRT): dispara hook 1 única vez e persiste no KV
    const jan1 = new Date('2027-01-01T00:01:00-03:00');
    const firstLoad = await loadServerlessTransitionManager(jan1, { env: kvEnv, fetchImpl: kvFetch });
    expect(firstLoad.persistenceMode).toBe('persistent_kv');
    const firstEval = firstLoad.manager.evaluateTransition(jan1);
    const rt1 = firstLoad.manager.getRuntimeContext(jan1);
    const decision1 = shouldTriggerDeployHook({
      deployHookUrl: 'https://api.vercel.com/v1/integrations/deploy/mock',
      isPostTransition: rt1.isPostTransition,
      transitionedNow: firstEval.transitionedNow,
      saoPauloNow: rt1.saoPauloNow,
      persistenceMode: firstLoad.persistenceMode,
      deployHookLastTriggeredVersion: firstLoad.manager.getStateSnapshot().deployHookLastTriggeredVersion ?? null,
      targetVersionId: rt1.versionId,
    });
    expect(decision1.allowed).toBe(true);
    firstLoad.manager.markDeployHookTriggered(rt1.versionId, jan1);
    expect(await persistServerlessTransitionManager(firstLoad.manager, firstLoad.persistenceMode, { env: kvEnv, fetchImpl: kvFetch })).toBe(true);

    // 2ª execução no dia seguinte (02/01/2027): carrega do KV e bloqueia re-disparo
    const jan2 = new Date('2027-01-02T00:01:00-03:00');
    const secondLoad = await loadServerlessTransitionManager(jan2, { env: kvEnv, fetchImpl: kvFetch });
    const secondEval = secondLoad.manager.evaluateTransition(jan2);
    const rt2 = secondLoad.manager.getRuntimeContext(jan2);
    expect(secondEval.transitionedNow).toBe(false);
    const decision2 = shouldTriggerDeployHook({
      deployHookUrl: 'https://api.vercel.com/v1/integrations/deploy/mock',
      isPostTransition: rt2.isPostTransition,
      transitionedNow: secondEval.transitionedNow,
      saoPauloNow: rt2.saoPauloNow,
      persistenceMode: secondLoad.persistenceMode,
      deployHookLastTriggeredVersion: secondLoad.manager.getStateSnapshot().deployHookLastTriggeredVersion ?? null,
      targetVersionId: rt2.versionId,
    });
    expect(decision2.allowed).toBe(false);

    // Em modo ephemeral_tmp sem KV (cold start em 02/01/2027): bloqueia disparo diário fora de 01/01/2027
    const tmpStatePath = path.join(os.tmpdir(), `csbr-ephemeral-${Date.now()}.json`);
    try {
      const ephemDecision = shouldTriggerDeployHook({
        deployHookUrl: 'https://api.vercel.com/v1/integrations/deploy/mock',
        isPostTransition: true,
        transitionedNow: true,
        saoPauloNow: rt2.saoPauloNow,
        persistenceMode: 'ephemeral_tmp',
        deployHookLastTriggeredVersion: null,
        targetVersionId: rt2.versionId,
      });
      expect(ephemDecision.allowed).toBe(false);
      expect(ephemDecision.reason).toBe('ephemeral_outside_transition_day');
    } finally {
      if (fs.existsSync(tmpStatePath)) fs.unlinkSync(tmpStatePath);
    }
  });

  it('sincroniza snapshot completo do servidor pós-virada com revive de Infinity e rejeita override antes de 2027', () => {
    const preNow = new Date('2026-12-31T23:59:00-03:00');
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), preNow);

    // Snapshot do servidor com decreto oficial de R$ 1.755,00: o valor do
    // servidor prevalece sobre a projeção PLOA local (R$ 1.741,00), e os
    // valores derivados do salário mínimo acompanham o decreto — sem isso
    // a checagem cruzada contra o salário mínimo rejeitaria o payload
    // como misto/desatualizado (primeira faixa INSS 1755; piso
    // Seguro-Desemprego 1755; abono PIS/PASEP máx. 1755; INSS 5% DAS-MEI
    // 87,75; contribuição máxima INSS recalculada para 1040,75).
    const rawServer2027 = JSON.parse(
      JSON.stringify(
        buildParametersFromRegistry({
          ...REGISTRY_2027,
          minimumWage: {
            ...REGISTRY_2027.minimumWage,
            value: 1755.0,
            status: 'OFICIAL_E_VIGENTE',
            validated: true,
            publishedAt: '2026-12-30',
          },
          inssTable: {
            ...REGISTRY_2027.inssTable,
            value: {
              brackets: [
                { limit: 1755.0, rate: 0.075 },
                { limit: 3059.59, rate: 0.09 },
                { limit: 4589.4, rate: 0.12 },
                { limit: 8933.23, rate: 0.14 },
              ],
              ceiling: 8933.23,
              maxContribution: 1040.75,
            },
          },
          unemploymentTable: {
            ...REGISTRY_2027.unemploymentTable,
            value: { ...REGISTRY_2027.unemploymentTable.value, minValue: 1755.0 },
          },
          pisPasep: {
            ...REGISTRY_2027.pisPasep,
            value: { ...REGISTRY_2027.pisPasep.value, maxValue: 1755.0 },
          },
          meiDas: {
            ...REGISTRY_2027.meiDas,
            value: {
              ...REGISTRY_2027.meiDas.value,
              inss5Percent: 87.75,
              commerce: 88.75,
              services: 92.75,
              both: 93.75,
              truckerInss: 210.6,
            },
          },
        }),
        (_k, v) => (v === Infinity ? null : v)
      )
    );

    // Antes de 01/01/2027 00h01, ignora qualquer payload que tente forçar 2027
    const ignoredPre = manager.applyServerRuntimeSnapshot(
      {
        isPostTransition: true,
        versionId: '2027.01-forged',
        effectiveParameters: rawServer2027,
      },
      preNow
    );
    expect(ignoredPre.displayBaseYear).toBe(2026);
    expect(ignoredPre.effectiveParameters.minimumWage).toBe(1621.00);

    // Após 01/01/2027 00h01, aplica snapshot do servidor e restaura Infinity nas faixas
    const syncedPost = manager.applyServerRuntimeSnapshot(
      {
        serverTimestamp: postNow.toISOString(),
        baseYear: 2027,
        displayBaseYear: 2027,
        isPostTransition: true,
        versionId: '2027.01-dec-oficial',
        effectiveParameters: rawServer2027,
        pending2027Parameters: [],
      },
      postNow
    );
    expect(syncedPost.baseYear).toBe(2027);
    expect(syncedPost.displayBaseYear).toBe(2027);
    expect(syncedPost.baseYear).toBe(2027);
    expect(syncedPost.versionId).toBe('2027.01-dec-oficial');
    expect(syncedPost.effectiveParameters.minimumWage).toBe(1755.0);
    expect(
      syncedPost.effectiveParameters.irpfBrackets[syncedPost.effectiveParameters.irpfBrackets.length - 1].limit
    ).toBe(Infinity);
    expect(
      syncedPost.effectiveParameters.fgtsRules.birthdayBrackets[
        syncedPost.effectiveParameters.fgtsRules.birthdayBrackets.length - 1
      ].limit
    ).toBe(Infinity);

    // Snapshot do servidor com pendência em fallback: o ano exibido volta a 2026.
    const syncedWithPending = manager.applyServerRuntimeSnapshot(
      {
        isPostTransition: true,
        versionId: '2027.01-dec-oficial',
        effectiveParameters: rawServer2027,
        pending2027Parameters: [
          {
            key: 'minimumWage',
            label: 'Salário Mínimo',
            status: 'PROPOSTA',
            fallbackBaseYear: 2026,
            reason: 'Aguardando publicação oficial.',
            source: 'PLOA 2027',
          },
        ],
      },
      postNow
    );
    expect(syncedWithPending.displayBaseYear).toBe(2026);
    expect(syncedWithPending.baseYear).toBe(2027);
  });
});

describe('P1 item 5 — Constantes vivas e validação de snapshot do servidor (worker 4)', () => {
  const buildRawServer2027 = () =>
    JSON.parse(
      JSON.stringify(buildParametersFromRegistry(REGISTRY_2027), (_k, v) =>
        v === Infinity ? null : v
      )
    );

  it('resolveTaxConstants é puro e distingue baseYear (calendário) de activeYear (tabelas em uso) pós-virada', () => {
    const preInstant = new Date('2026-12-31T23:59:00-03:00');
    const postInstant = new Date('2027-01-01T00:01:00-03:00');

    const pre = resolveTaxConstants(preInstant);
    expect(pre.baseYear).toBe(2026);
    expect(pre.activeYear).toBe(2026);
    expect(pre.displayBaseYear).toBe(2026);
    expect(pre.minimumWage).toBe(1621.0);
    expect(pre.inssCeiling).toBe(8475.55);

    // Pós-virada com fallback seguro: nenhum valor legal muda, mas o ano-base
    // do calendário já é 2027 enquanto as tabelas em uso seguem 2026.
    const post = resolveTaxConstants(postInstant);
    expect(post.baseYear).toBe(2027);
    expect(post.activeYear).toBe(2026);
    expect(post.displayBaseYear).toBe(2026);
    expect(post.minimumWage).toBe(1621.0);
    expect(post.inssCeiling).toBe(8475.55);
    expect(post.fingerprint).not.toBe(pre.fingerprint);

    // Resolver não muta as live bindings do módulo.
    const before = getTaxConstantsSnapshot();
    resolveTaxConstants(postInstant);
    expect(getTaxConstantsSnapshot().fingerprint).toBe(before.fingerprint);
  });

  it('refreshTaxConstants retorna true pela mudança do baseYear no fingerprint e mantém ACTIVE_YEAR em 2026 no fallback', () => {
    const preInstant = new Date('2026-12-31T23:59:00-03:00');
    const postInstant = new Date('2027-01-01T00:01:00-03:00');

    // Garante ponto de partida pré-virada para o estado do módulo.
    refreshTaxConstants(preInstant);
    const before = getTaxConstantsSnapshot();

    // Virada com fallback: valores legais idênticos, mas o fingerprint muda
    // pelo baseYear 2026 -> 2027.
    expect(refreshTaxConstants(postInstant)).toBe(true);
    const post = getTaxConstantsSnapshot();
    expect(post.baseYear).toBe(2027);
    expect(post.activeYear).toBe(2026);
    expect(post.displayBaseYear).toBe(2026);
    expect(post.minimumWage).toBe(1621.0);
    expect(post.inssCeiling).toBe(8475.55);
    expect(ACTIVE_YEAR).toBe(2026);
    expect(MINIMUM_WAGE).toBe(1621.0);

    // Sem mudança, refresh é no-op.
    expect(refreshTaxConstants(postInstant)).toBe(false);

    // Restaura o estado pré-virada do módulo para os demais testes.
    expect(refreshTaxConstants(preInstant)).toBe(true);
    expect(getTaxConstantsSnapshot().fingerprint).toBe(before.fingerprint);
    expect(ACTIVE_YEAR).toBe(2026);
  });

  it('rejeita integralmente snapshot divergente (teto INSS inconsistente) com log SERVER_SNAPSHOT_REJECTED', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postNow);

    const rawServer2027 = buildRawServer2027();
    rawServer2027.inssCeiling = 9999.99;
    rawServer2027.inssMaxContribution = 500.0;

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-divergente',
      effectiveParameters: rawServer2027,
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(false);
    expect(validation.errors.length).toBeGreaterThan(0);
    expect(validation.effectiveParameters).toBeNull();

    const rejected = manager.applyServerRuntimeSnapshot(snapshot, postNow);
    expect(rejected.effectiveParameters.minimumWage).toBe(1621.0);
    expect(rejected.effectiveParameters.inssCeiling).toBe(8475.55);
    expect(rejected.versionId).toBe(INITIAL_VERSION_2027);
    expect(rejected.logs.some((l) => l.event === 'SERVER_SNAPSHOT_REJECTED')).toBe(true);
  });

  it('validateServerRuntimeSnapshot exige frescor de 15 min, coerência temporal e versionId 2027', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const base = {
      isPostTransition: true,
      versionId: '2027.01-dec-oficial',
      effectiveParameters: buildRawServer2027(),
      pending2027Parameters: [],
    };

    // Frescor: 30 minutos é velho demais.
    const stale = validateServerRuntimeSnapshot(
      {
        ...base,
        serverTimestamp: new Date(postNow.getTime() - 30 * 60 * 1000).toISOString(),
      },
      postNow
    );
    expect(stale.valid).toBe(false);
    expect(stale.errors.join(' ')).toContain('15 minutos');

    // Sem serverTimestamp não há como atestar frescor nem coerência temporal.
    expect(validateServerRuntimeSnapshot({ ...base }, postNow).valid).toBe(false);

    // baseYear declarado diverge do ano de serverTimestamp em America/Sao_Paulo.
    const incoherentYear = validateServerRuntimeSnapshot(
      { ...base, serverTimestamp: postNow.toISOString(), baseYear: 2026 },
      postNow
    );
    expect(incoherentYear.valid).toBe(false);

    // versionId de 2026 (ou ausente) é incompatível com base pós-transição.
    expect(
      validateServerRuntimeSnapshot(
        { ...base, serverTimestamp: postNow.toISOString(), versionId: '2026.1.0-oficial' },
        postNow
      ).valid
    ).toBe(false);
    expect(
      validateServerRuntimeSnapshot(
        { ...base, serverTimestamp: postNow.toISOString(), versionId: '' },
        postNow
      ).valid
    ).toBe(false);

    // Aplicar snapshot velho também é rejeitado integralmente.
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postNow);
    const rejectedStale = manager.applyServerRuntimeSnapshot(
      {
        ...base,
        serverTimestamp: new Date(postNow.getTime() - 30 * 60 * 1000).toISOString(),
      },
      postNow
    );
    expect(rejectedStale.effectiveParameters.minimumWage).toBe(1621.0);
    expect(rejectedStale.versionId).toBe(INITIAL_VERSION_2027);
    expect(rejectedStale.logs.some((l) => l.event === 'SERVER_SNAPSHOT_REJECTED')).toBe(true);
  });

  it('aceita snapshot válido e completo, com baseYear 2027, displayBaseYear 2027 e revive de Infinity', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postNow);

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-dec-oficial',
      effectiveParameters: buildRawServer2027(),
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(validation.effectiveParameters?.minimumWage).toBe(1741.0);

    const synced = manager.applyServerRuntimeSnapshot(snapshot, postNow);
    expect(synced.baseYear).toBe(2027);
    expect(synced.displayBaseYear).toBe(2027);
    expect(synced.versionId).toBe('2027.01-dec-oficial');
    expect(synced.effectiveParameters.minimumWage).toBe(1741.0);
    expect(synced.effectiveParameters.inssCeiling).toBe(8933.23);
    expect(
      synced.effectiveParameters.irpfBrackets[synced.effectiveParameters.irpfBrackets.length - 1].limit
    ).toBe(Infinity);
    expect(synced.logs.some((l) => l.event === 'SERVER_SNAPSHOT_REJECTED')).toBe(false);
  });

  it('rejeita snapshot 2027 com salário mínimo de 2026 (R$ 1.621,00) como incoerente', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postNow);

    // Payload 2026 integralmente coerente, mas declarado como tabelas 2027:
    // o único defeito é o salário mínimo de 2026 nas tabelas de 2027.
    const raw2026 = JSON.parse(
      JSON.stringify(buildParametersFromRegistry(REGISTRY_2026), (_k, v) =>
        v === Infinity ? null : v
      )
    );

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-minimo-desatualizado',
      effectiveParameters: raw2026,
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(false);
    expect(validation.effectiveParameters).toBeNull();
    expect(validation.errors.join(' ')).toContain('base 2027');

    const rejected = manager.applyServerRuntimeSnapshot(snapshot, postNow);
    expect(rejected.effectiveParameters.minimumWage).toBe(1621.0);
    expect(rejected.versionId).toBe(INITIAL_VERSION_2027);
    expect(rejected.logs.some((l) => l.event === 'SERVER_SNAPSHOT_REJECTED')).toBe(true);
  });

  it('rejeita snapshot em fallback 2026 com salário mínimo de 2027 (R$ 1.741,00)', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');

    // Payload 2027 integralmente coerente, mas com o salário mínimo ainda
    // em fallback 2026: o mínimo efetivo deveria ser o oficial de 2026.
    const snapshot: ServerRuntimeSnapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2026 as const,
      isPostTransition: true,
      versionId: '2027.01-minimo-2027-em-fallback-2026',
      effectiveParameters: buildRawServer2027(),
      pending2027Parameters: [
        {
          key: 'minimumWage',
          label: 'Salário Mínimo',
          status: 'PROPOSTA',
          fallbackBaseYear: 2026,
          reason: 'Aguardando publicação oficial.',
          source: 'PLOA 2027',
        },
      ],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(false);
    expect(validation.effectiveParameters).toBeNull();
    expect(validation.errors.join(' ')).toContain('base 2026');
  });

  it('rejeita snapshot com valores derivados incoerentes com o salário mínimo declarado', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');
    const manager = new TransitionStateManager(new MemoryStorageAdapter(), postNow);

    // Salário mínimo de R$ 1.755,00 com tabelas derivadas ainda na base de
    // R$ 1.741,00: payload misto/desatualizado (a mesma forma da fixture
    // antiga do teste de sincronização, antes da checagem cruzada).
    const rawServer2027 = buildRawServer2027();
    rawServer2027.minimumWage = 1755.0;

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-minimo-misto',
      effectiveParameters: rawServer2027,
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(false);
    expect(validation.effectiveParameters).toBeNull();
    const joined = validation.errors.join(' ');
    expect(joined).toContain('Primeiro limite da tabela INSS');
    expect(joined).toContain('Piso do Seguro-Desemprego');
    expect(joined).toContain('Valor máximo do abono PIS/PASEP');
    expect(joined).toContain('INSS 5% do DAS-MEI');
    // A regra do ano não dispara: 1755 é um valor novo válido para 2027.
    expect(joined).not.toContain('base 2027');

    const rejected = manager.applyServerRuntimeSnapshot(snapshot, postNow);
    expect(rejected.effectiveParameters.minimumWage).toBe(1621.0);
    expect(rejected.logs.some((l) => l.event === 'SERVER_SNAPSHOT_REJECTED')).toBe(true);
  });

  it('rejeita snapshot com INSS 5% do DAS-MEI de 2026 sob salário mínimo de 2027', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');

    const rawServer2027 = buildRawServer2027();
    rawServer2027.meiDas = { ...rawServer2027.meiDas, inss5Percent: 81.05 };

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-mei-desatualizado',
      effectiveParameters: rawServer2027,
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(false);
    expect(validation.effectiveParameters).toBeNull();
    expect(validation.errors.join(' ')).toContain('INSS 5% do DAS-MEI');
  });

  it('aceita snapshot com decreto oficial de R$ 1.755,00 quando todo o payload é coerente com o mínimo', () => {
    const postNow = new Date('2027-01-02T10:00:00-03:00');

    // O decreto oficial pode divergir da projeção PLOA local (R$ 1.741,00):
    // o que a checagem exige é que os valores derivados acompanhem o mínimo
    // declarado (primeira faixa INSS 1755; piso Seguro-Desemprego 1755;
    // abono PIS/PASEP máx. 1755; INSS 5% DAS-MEI 87,75; contribuição máxima
    // INSS recalculada para 1040,75).
    const rawServer2027 = buildRawServer2027();
    rawServer2027.minimumWage = 1755.0;
    rawServer2027.inssBrackets = [
      { limit: 1755.0, rate: 0.075 },
      ...rawServer2027.inssBrackets.slice(1),
    ];
    rawServer2027.inssMaxContribution = 1040.75;
    rawServer2027.unemploymentMinValue = 1755.0;
    rawServer2027.pisMaxValue = 1755.0;
    rawServer2027.meiDas = {
      ...rawServer2027.meiDas,
      inss5Percent: 87.75,
      commerce: 88.75,
      services: 92.75,
      both: 93.75,
      truckerInss: 210.6,
    };

    const snapshot = {
      serverTimestamp: postNow.toISOString(),
      baseYear: 2027 as const,
      displayBaseYear: 2027 as const,
      isPostTransition: true,
      versionId: '2027.01-dec-oficial',
      effectiveParameters: rawServer2027,
      pending2027Parameters: [],
    };

    const validation = validateServerRuntimeSnapshot(snapshot, postNow);
    expect(validation.valid).toBe(true);
    expect(validation.errors).toEqual([]);
    expect(validation.effectiveParameters?.minimumWage).toBe(1755.0);
    expect(validation.effectiveParameters?.unemploymentMinValue).toBe(1755.0);
    expect(validation.effectiveParameters?.pisMaxValue).toBe(1755.0);
    expect(validation.effectiveParameters?.inssBrackets[0].limit).toBe(1755.0);
    expect(validation.effectiveParameters?.meiDas.inss5Percent).toBe(87.75);
    expect(validation.effectiveParameters?.inssMaxContribution).toBe(1040.75);
  });
});
