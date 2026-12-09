import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator } from 'lucide-react';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency, formatPercent } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildReverseSalarySummaryText } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const EMPTY_EXTRAS = {
  workload: 220,
  hours50: 0,
  hours100: 0,
  hoursNight: 0,
  hoursStandby: 0,
  hoursInterjornada: 0,
  includeDsr: false,
  applyNightHourReduction: true,
};

const EMPTY_CONSIGNED = {
  monthlyInstallment: 0,
  outstandingBalance: 0,
  hasFgtsWarranty: false,
  fgtsBalance: 0,
};

const baseInput = (grossSalary: number) => ({
  grossSalary,
  includeDependents: false,
  dependents: 0,
  otherDiscounts: 0,
  healthInsurance: 0,
  transportVoucherPercent: 6,
  includeTransportVoucher: false,
  includeExtras: false,
  extras: EMPTY_EXTRAS,
  includeConsigned: false,
  consigned: EMPTY_CONSIGNED,
});

/**
 * Encontra o salário bruto cujo líquido (INSS + IRRF, sem dependentes e sem
 * descontos opcionais) mais se aproxima do líquido desejado. O líquido é uma
 * função não-decrescente do bruto, então a busca binária converge.
 */
const findGrossForNet = (targetNet: number) => {
  if (!Number.isFinite(targetNet) || targetNet <= 0) {
    return { gross: 0, result: calculateSalary(baseInput(0)) };
  }
  let lo = targetNet;
  let hi = Math.max(targetNet * 2, targetNet + 1000);
  while (calculateSalary(baseInput(hi)).finalNetSalary < targetNet && hi < 1_000_000) {
    hi *= 2;
  }
  for (let i = 0; i < 80; i++) {
    const mid = (lo + hi) / 2;
    const net = calculateSalary(baseInput(mid)).finalNetSalary;
    if (Math.abs(net - targetNet) <= 0.005) {
      lo = mid;
      break;
    }
    if (net < targetNet) lo = mid;
    else hi = mid;
  }
  const gross = Math.round(lo * 100) / 100;
  return { gross, result: calculateSalary(baseInput(gross)) };
};

const pageTitle = `Salário Bruto Reverso ${ACTIVE_YEAR} — Quanto Preciso Ganhar`;
const pageDesc = `Descubra qual salário bruto você precisa negociar para receber o líquido desejado em ${ACTIVE_YEAR}. Cálculo reverso com INSS e IRRF oficiais (Lei nº 15.270/2025).`;

const ReverseSalaryView: React.FC = () => {
  const [desiredNet, setDesiredNet] = useState<number>(() => getSavedSalary() || 3000);

  const sim = useMemo(() => findGrossForNet(desiredNet), [desiredNet]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Salário Bruto Reverso ${ACTIVE_YEAR}`,
      gross: sim.gross,
      inss: sim.result.inss,
      irrf: sim.result.irpf,
      net: desiredNet,
      rows: [
        ['Líquido desejado', formatCurrency(desiredNet)],
        ['Bruto necessário', formatCurrency(sim.gross)],
        // Detalhamento do bruto encontrado, exibido na tela: o INSS e o
        // IRRF também chegam ao PDF via campos canônicos (item I2); o
        // FGTS só existe aqui.
        ['INSS', formatCurrency(sim.result.inss)],
        ['IRRF', formatCurrency(sim.result.irpf)],
        ['FGTS mensal (empresa)', formatCurrency(sim.result.fgtsMonthly)],
      ],
    });
    return () => clearSimulation();
  }, [sim, desiredNet, registerSimulation, clearSimulation]);
  const canonicalUrl = `${CANONICAL_ORIGIN}/salario-bruto-reverso`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
        <meta name="twitter:title" content={pageTitle} />
        <meta name="twitter:description" content={pageDesc} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: canonicalUrl,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calculator size={14} /> Cálculo Reverso {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Salário bruto reverso: quanto preciso ganhar para receber o líquido que quero?
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Informe o salário líquido desejado e descubra o bruto necessário, já com os descontos de INSS e IRRF de{' '}
          {ACTIVE_YEAR}. Útil para negociar propostas, avaliar uma troca de emprego e planejar o orçamento.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Líquido Desejado (R$)"
            value={desiredNet}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setDesiredNet(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[2000, 3000, 4000, 5000, 7000, 10000].map((val) => ({
              label: formatCurrency(val),
              active: desiredNet === val,
              onClick: () => {
                setDesiredNet(val);
                saveSalaryLocally(val);
              },
            }))}
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            O cálculo considera um trabalhador sem dependentes, sem horas extras, sem adicionais e sem descontos
            opcionais (vale-transporte, plano de saúde, consignado). Com dependentes, o bruto necessário é menor,
            porque a dedução de R$ 189,59 por dependente reduz o IRRF.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Bruto Necessário" value={sim.gross} isMain />
            <ResultCard label="Líquido Resultante" value={sim.result.finalNetSalary} />
            <ResultCard label="FGTS Mensal (empresa)" value={sim.result.fgtsMonthly} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Detalhamento do bruto necessário</h2>
            <Row label="Salário bruto" value={sim.gross} highlight />
            <Row label="INSS" value={-sim.result.inss} isNegative />
            <Row label="IRRF" value={-sim.result.irpf} isNegative />
            <Row label="Salário líquido" value={sim.result.finalNetSalary} isPositive highlight />
            <Row label="FGTS (8%, pago pela empresa)" value={sim.result.fgtsMonthly} informational />
            <div className="flex justify-between items-center py-2 gap-3 text-slate-600 text-xs">
              <span>Carga total (INSS + IRRF)</span>
              <span className="font-black whitespace-nowrap tabular-nums">
                {formatPercent(sim.result.effectiveRate)} do bruto
              </span>
            </div>
          </div>

          <ShareResultActions
            summaryText={buildReverseSalarySummaryText(
              desiredNet,
              sim.gross,
              sim.result.inss,
              sim.result.irpf,
            )}
            shareUrl={canonicalUrl}
          />

          <div className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3 text-sm text-slate-700 leading-relaxed">
            <h2 className="text-base font-black text-slate-900">Como ler este resultado</h2>
            <p>
              O líquido cresce sempre com o bruto, mas não na mesma proporção: o INSS é progressivo (7,5% a 14%, com
              teto de {formatCurrency(INSS_CEILING)}) e o IRRF é zero até R$ 5.000,00 de rendimento, com redução
              gradual até R$ 7.350,00 (Lei nº 15.270/2025). Por isso, para receber R$ 5.000,00 líquidos é preciso um
              bruto maior que R$ 5.000,00 — e a diferença aumenta nos salários mais altos.
            </p>
            <p>
              Se a proposta inclui benefícios (vale-refeição, plano de saúde, PLR), compare o pacote completo, não só
              o bruto. E lembre que o piso da negociação é o salário mínimo de {formatCurrency(MINIMUM_WAGE)} em{' '}
              {ACTIVE_YEAR}.
            </p>
            <div className="flex flex-wrap gap-4 pt-1 text-xs font-black">
              <Link to="/" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                Calcular do bruto para o líquido <ArrowRight size={14} />
              </Link>
              <Link to="/trocar-emprego" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                Comparar propostas de emprego <ArrowRight size={14} />
              </Link>
              <Link to="/guia/salario-liquido-2026" className="text-blue-600 hover:underline inline-flex items-center gap-1">
                Guia: salário líquido 2026 <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};

export default ReverseSalaryView;
