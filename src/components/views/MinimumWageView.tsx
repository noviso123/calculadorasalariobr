import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Coins } from 'lucide-react';
import {
  ACTIVE_YEAR,
  FAMILY_SALARY_THRESHOLD,
  FAMILY_SALARY_VALUE,
  INSS_CEILING,
  MINIMUM_WAGE,
  MINIMUM_WAGE_2026,
  MINIMUM_WAGE_2027,
  PIS_INCOME_LIMIT,
  UNEMPLOYMENT_MIN_VALUE,
} from '../../config/taxConstants';
import { calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { buildMinimumWageShare } from '../../utils/sharePhase1Misc';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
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

const pageTitle = `Salário Mínimo ${ACTIVE_YEAR} — Valor, Líquido e Histórico`;
const pageDesc = `Salário mínimo oficial de ${ACTIVE_YEAR}: valor vigente, quanto sobra líquido após o INSS, histórico validado e tudo o que é calculado sobre o piso nacional.`;

const MinimumWageView: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(() => getSavedSalary() || MINIMUM_WAGE);

  const sim = useMemo(() => {
    const safeGross = Math.max(0, Number.isFinite(grossSalary) ? grossSalary : 0);
    const result = calculateSalary({
      grossSalary: safeGross,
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
    return { safeGross, result };
  }, [grossSalary]);

  const minWageSim = useMemo(
    () =>
      calculateSalary({
        grossSalary: MINIMUM_WAGE,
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
      }),
    []
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // H8 (Fase 1): o texto e o registro refletem o salário DIGITADO (sim),
  // não o mínimo fixo — os ResultCards já usam `sim`; o compartilhado
  // usava só o mínimo (minWageSim), que continua servindo só à seção
  // "Quanto sobra do salário mínimo" na tela.
  const minimumWageShare = useMemo(
    () => buildMinimumWageShare(sim.safeGross, sim.result),
    [sim]
  );

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation(minimumWageShare.simulation);
    return () => clearSimulation();
  }, [minimumWageShare, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/salario-minimo`;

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
          <Coins size={14} /> Piso Nacional {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Salário mínimo {ACTIVE_YEAR}: {formatCurrency(MINIMUM_WAGE)}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          O salário mínimo nacional vigente em {ACTIVE_YEAR} é de {formatCurrency(MINIMUM_WAGE)}. É o piso da remuneração do empregado, da contribuição ao INSS e de vários benefícios.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Salário Bruto Mensal (R$)"
            value={grossSalary}
            onChange={(v) => {
              const next = Math.max(0, Number(v));
              setGrossSalary(next);
              saveSalaryLocally(next);
            }}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2000, 2500, 3000].map((val) => ({
              label: formatCurrency(val),
              active: grossSalary === val,
              onClick: () => {
                setGrossSalary(val);
                saveSalaryLocally(val);
              },
            }))}
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            Simulação sem dependentes, sem horas extras e sem descontos opcionais. Quem ganha o mínimo não paga IRRF
            em {ACTIVE_YEAR} (isenção até R$ 5.000,00) e desconta só o INSS de 7,5%.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Salário Líquido" value={sim.result.finalNetSalary} isMain />
            <ResultCard label="INSS (7,5% a 14%)" value={sim.result.inss} />
            <ResultCard label="FGTS Mensal (empresa)" value={sim.result.fgtsMonthly} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Quanto sobra do salário mínimo</h2>
            <Row label="Salário bruto" value={MINIMUM_WAGE} highlight />
            <Row label="INSS (7,5%)" value={-minWageSim.inss} isNegative />
            <Row label="IRRF" value={-minWageSim.irpf} isNegative />
            <Row label="Salário líquido" value={minWageSim.finalNetSalary} isPositive highlight />
            <Row label="FGTS (8%, pago pela empresa)" value={minWageSim.fgtsMonthly} informational />
            <Row label="Valor de 1 hora de trabalho (÷ 220)" value={MINIMUM_WAGE / 220} informational />
            <Row label="Hora extra de 50%" value={(MINIMUM_WAGE / 220) * 1.5} informational />
          </div>

          <ShareResultActions
            summaryText={minimumWageShare.summaryText}
            shareUrl={canonicalUrl}
          />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Histórico do salário mínimo (valores validados)</h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          Esta página apresenta apenas os valores do piso nacional validados na base oficial do site. Anos anteriores
          não são listados aqui porque não fazem parte da base validada — o histórico completo pode ser conferido no
          Decreto de cada ano no site do Planalto.
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Ano</th>
                <th className="px-4 py-3 text-right">Salário mínimo</th>
                <th className="px-4 py-3">Fonte / Situação</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-2.5 font-bold">2026</td>
                <td className="px-4 py-2.5 text-right font-bold">{formatCurrency(MINIMUM_WAGE_2026)}</td>
                <td className="px-4 py-2.5">OFICIAL — Decreto nº 12.797/2025</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">2027</td>
                <td className="px-4 py-2.5 text-right font-bold text-amber-800">
                  {formatCurrency(MINIMUM_WAGE_2027)}
                </td>
                <td className="px-4 py-2.5">PROPOSTA — PLOA 2027, aguardando Decreto Presidencial</td>
              </tr>
            </tbody>
          </table>
        </div>
        <Link
          to="/salario-minimo-2027"
          className="inline-flex items-center gap-1.5 text-sm font-black text-blue-700 hover:underline"
        >
          Ver o comparativo completo do salário mínimo 2027 (projeção) <ArrowRight size={14} />
        </Link>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">O que é calculado sobre o salário mínimo</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>INSS:</strong> a primeira faixa da tabela progressiva vai até o salário mínimo, com alíquota de
            7,5%. Quem ganha o piso desconta {formatCurrency(minWageSim.inss)} por mês. O teto do INSS em{' '}
            {ACTIVE_YEAR} é de {formatCurrency(INSS_CEILING)}.
          </p>
          <p>
            <strong>Insalubridade:</strong> o adicional é calculado sobre o salário mínimo — 10% (grau mínimo), 20%
            (médio) ou 40% (máximo), ou seja, {formatCurrency(MINIMUM_WAGE * 0.1)},{' '}
            {formatCurrency(MINIMUM_WAGE * 0.2)} ou {formatCurrency(MINIMUM_WAGE * 0.4)} em {ACTIVE_YEAR}.
          </p>
          <p>
            <strong>Salário-família:</strong> {formatCurrency(FAMILY_SALARY_VALUE)} por filho elegível em {ACTIVE_YEAR},
            para remuneração de até {formatCurrency(FAMILY_SALARY_THRESHOLD)}.
          </p>
          <p>
            <strong>Seguro-desemprego:</strong> nenhuma parcela fica abaixo do piso de{' '}
            {formatCurrency(UNEMPLOYMENT_MIN_VALUE)}, igual ao salário mínimo.
          </p>
          <p>
            <strong>PIS/PASEP:</strong> o abono é pago a quem teve remuneração média de até{' '}
            {formatCurrency(PIS_INCOME_LIMIT)} no ano-base, e o valor máximo do benefício é de um salário mínimo.
          </p>
          <p>
            <strong>MEI:</strong> a contribuição previdenciária do DAS-MEI é de 5% do salário mínimo, por isso o
            valor do boleto muda quando o piso é reajustado.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Calculadora de salário líquido <ArrowRight size={14} />
          </Link>
          <Link to="/tabela-inss-irrf" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Tabela INSS {ACTIVE_YEAR} <ArrowRight size={14} />
          </Link>
          <Link to="/adicional-noturno-insalubridade" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Adicional de insalubridade <ArrowRight size={14} />
          </Link>
        </div>
      </section>
    </div>
  );
};

export default MinimumWageView;
