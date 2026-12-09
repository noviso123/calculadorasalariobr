import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, PiggyBank } from 'lucide-react';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import {
  PGBL_DEDUCTION_LIMIT_RATE,
  REGRESSIVE_PENSION_TAX_TABLE,
  calculatePrivatePension,
  type PrivatePensionPlan,
} from '../../services/privatePension';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

export const UPDATED_AT = '08/12/2026';

export const pageTitle = `Aposentadoria Privada PGBL e VGBL ${ACTIVE_YEAR}`;
export const pageDesc = `Compare PGBL e VGBL: projeção do saldo com aporte mensal, IR na tabela regressiva definitiva e no regime progressivo, e a economia fiscal do PGBL.`;

/** Texto de compartilhamento (montado inline na view). */
export const buildPrivatePensionSummaryText = (
  planType: PrivatePensionPlan,
  monthlyContribution: number,
  years: number,
  grossBalance: number,
  regressiveNet: number
): string =>
  `Previdência privada ${planType.toUpperCase()} ${ACTIVE_YEAR}: aporte de ${formatCurrency(
    monthlyContribution
  )}/mês por ${years} anos, saldo bruto estimado de ${formatCurrency(
    grossBalance
  )} e líquido de ${formatCurrency(
    regressiveNet
  )} no regime regressivo. Simule em calculadorasalariobr.vercel.app/aposentadoria-privada`;

const REGRESSIVE_LABELS = ['Até 2 anos', 'De 2 a 4 anos', 'De 4 a 6 anos', 'De 6 a 8 anos', 'De 8 a 10 anos', 'Acima de 10 anos'];

const PrivatePensionView: React.FC = () => {
  const [monthlyContribution, setMonthlyContribution] = useState<number>(500);
  const [years, setYears] = useState<number>(20);
  const [annualReturnPct, setAnnualReturnPct] = useState<number>(8);
  const [planType, setPlanType] = useState<PrivatePensionPlan>('pgbl');
  const [annualTaxableIncome, setAnnualTaxableIncome] = useState<number>(60000);

  const sim = useMemo(
    () =>
      calculatePrivatePension({
        monthlyContribution,
        years,
        annualReturnPct,
        planType,
        annualTaxableIncome,
      }),
    [monthlyContribution, years, annualReturnPct, planType, annualTaxableIncome]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  useEffect(() => {
    registerSimulation({
      title: `Aposentadoria Privada ${sim.planType.toUpperCase()} ${ACTIVE_YEAR}`,
      gross: sim.grossBalance,
      net: sim.regressiveNet,
      rows: [
        ['Plano', sim.planType.toUpperCase()],
        ['Aporte mensal', formatCurrency(sim.monthlyContribution)],
        ['Prazo de acumulação', `${sim.years} anos (${sim.months} meses)`],
        ['Rentabilidade projetada', `${sim.annualReturnPct}% a.a.`],
        ['Total aportado', formatCurrency(sim.totalContributed)],
        ['Saldo bruto estimado', formatCurrency(sim.grossBalance)],
        ['Rendimento estimado', formatCurrency(sim.earnings)],
        [`IR regressivo (${Math.round(sim.regressiveRate * 100)}%)`, formatCurrency(sim.regressiveTax)],
        ['Saldo líquido (regressivo)', formatCurrency(sim.regressiveNet)],
        ['IR progressivo compensável (estimado)', formatCurrency(sim.compensatoryTax)],
        ['Saldo líquido (progressivo)', formatCurrency(sim.compensatoryNet)],
        ['Economia fiscal anual do PGBL', formatCurrency(sim.annualTaxSavingEstimate)],
      ],
    });
    return () => clearSimulation();
  }, [sim, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/aposentadoria-privada`;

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
          <PiggyBank size={14} /> Previdência privada {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Aposentadoria privada PGBL ou VGBL: projeção do saldo e do IR no resgate
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Simule a acumulação do plano, compare o IR na tabela regressiva definitiva com o regime progressivo
          compensável e veja a economia fiscal do PGBL. A rentabilidade é uma projeção editável — não é garantia de
          retorno.
        </p>
        <p className="text-xs text-slate-500">Atualizado em {UPDATED_AT} · Cálculo sobre as tabelas de {ACTIVE_YEAR}.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <div className="space-y-2">
            <span className="block text-xs font-black text-slate-600 uppercase tracking-[0.08em] ml-1">
              Tipo do plano
            </span>
            <div className="grid grid-cols-2 gap-2">
              {(['pgbl', 'vgbl'] as const).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setPlanType(type)}
                  className={`py-3 px-4 rounded-2xl font-black text-sm border transition-colors ${
                    planType === type
                      ? 'bg-blue-600 text-white border-blue-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-blue-300'
                  }`}
                >
                  {type.toUpperCase()}
                </button>
              ))}
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {planType === 'pgbl'
                ? 'PGBL: aportes dedutíveis até 12% da renda tributável — o IR no resgate incide sobre o total (aportes + rendimento).'
                : 'VGBL: aportes não são dedutíveis — o IR no resgate incide só sobre o rendimento.'}
            </p>
          </div>
          <InputGroup
            label="Aporte Mensal (R$)"
            value={monthlyContribution}
            onChange={(v) => setMonthlyContribution(Math.max(0, Number(v)))}
            isCurrency
          />
          <PresetChips
            items={[200, 500, 1000, 2000].map((val) => ({
              label: formatCurrency(val),
              active: monthlyContribution === val,
              onClick: () => setMonthlyContribution(val),
            }))}
          />
          <InputGroup
            label="Anos de Acumulação"
            value={years}
            onChange={(v) => setYears(Math.max(0, Math.min(50, Number(v) || 0)))}
          />
          <InputGroup
            label="Rentabilidade Anual Projetada (%)"
            value={annualReturnPct}
            onChange={(v) => setAnnualReturnPct(Math.max(0, Math.min(30, Number(v) || 0)))}
            warning={
              annualReturnPct > 12
                ? 'Rentabilidade acima de 12% a.a. está fora do usual para previdência privada — é só uma projeção, confira o valor digitado.'
                : undefined
            }
          />
          <InputGroup
            label="Renda Tributável Anual (R$)"
            value={annualTaxableIncome}
            onChange={(v) => setAnnualTaxableIncome(Math.max(0, Number(v)))}
            isCurrency
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            A renda tributável anual define o teto de dedução do PGBL (12%): com{' '}
            {formatCurrency(annualTaxableIncome)} por ano, o teto é de {formatCurrency(sim.deductionLimitAnnual)}{' '}
            por ano. A dedução exige contribuição ao INSS (ou a regime próprio) e declaração no modelo completo.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Saldo Bruto Estimado" value={sim.grossBalance} isMain />
            <ResultCard label="Líquido — Regressivo" value={sim.regressiveNet} />
            <ResultCard label="Líquido — Progressivo" value={sim.compensatoryNet} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Acumulação projetada ({sim.planType.toUpperCase()})</h2>
            <Row label="Aporte mensal" value={sim.monthlyContribution} highlight />
            <div className="flex justify-between items-center py-2 gap-3 min-w-0 text-slate-600 text-xs">
              <span className="break-words text-xs sm:text-sm min-w-0">Prazo de acumulação</span>
              <span className="font-black whitespace-nowrap shrink-0 tabular-nums text-xs sm:text-sm">
                {sim.years} anos ({sim.months} meses)
              </span>
            </div>
            <div className="flex justify-between items-center py-2 gap-3 min-w-0 text-slate-600 text-xs">
              <span className="break-words text-xs sm:text-sm min-w-0">Rentabilidade anual (projeção)</span>
              <span className="font-black whitespace-nowrap shrink-0 tabular-nums text-xs sm:text-sm">
                {sim.annualReturnPct}% a.a.
              </span>
            </div>
            <Row label="Total aportado" value={sim.totalContributed} />
            <Row label="Rendimento estimado" value={sim.earnings} isPositive />
            <Row label="Saldo bruto estimado" value={sim.grossBalance} isPositive />
            <p className="text-xs text-slate-500 leading-relaxed pt-2">
              Valores estimados: a rentabilidade é uma projeção, não uma garantia — o saldo real depende do fundo,
              das taxas de administração e carregamento (não incluídas aqui) e da rentabilidade efetiva.
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">IR no resgate: os dois regimes</h2>
            <Row
              label={`Regressivo definitivo — ${Math.round(sim.regressiveRate * 100)}% (${sim.planType === 'pgbl' ? 'sobre o total resgatado' : 'só sobre o rendimento'})`}
              value={-sim.regressiveTax}
              isNegative
            />
            <Row label="Saldo líquido no regressivo" value={sim.regressiveNet} isPositive />
            <Row
              label={`Progressivo compensável — estimado (${(sim.compensatoryEffectiveRate * 100).toFixed(1).replace('.', ',')}% efetivos sobre a base)`}
              value={-sim.compensatoryTax}
              isNegative
            />
            <Row label="Saldo líquido no progressivo" value={sim.compensatoryNet} isPositive />
            <Row
              label={`Regime mais vantajoso nesta simulação: ${sim.regressiveNet >= sim.compensatoryNet ? 'regressivo' : 'progressivo'}`}
              value={Math.max(sim.regressiveNet, sim.compensatoryNet)}
              highlight
              isPositive
            />
            <p className="text-xs text-slate-500 leading-relaxed pt-2">
              No regressivo o imposto é definitivo: não há ajuste na declaração anual. No progressivo, a seguradora
              retém 15% na fonte como antecipação e o acerto sai na declaração anual — a estimativa aqui aplica a
              tabela progressiva anual de {ACTIVE_YEAR} ao resgate de uma só vez, sem o redutor anual e sem
              considerar outras rendas do ano. Desde a Lei nº 14.803/2024, a escolha do regime pode ser feita até o
              primeiro resgate ou o início do benefício.
            </p>
          </div>

          {planType === 'pgbl' ? (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
              <h2 className="text-base font-black text-slate-900 pb-3">Economia fiscal do PGBL</h2>
              <Row
                label={`Teto de dedução anual (${PGBL_DEDUCTION_LIMIT_RATE * 100}% da renda tributável)`}
                value={sim.deductionLimitAnnual}
                informational
              />
              <Row label="Aporte anual dedutível" value={sim.deductibleAnnual} />
              <Row
                label={`Economia fiscal anual estimada (alíquota marginal ${(sim.marginalRate * 100).toFixed(1).replace('.', ',')}%)`}
                value={sim.annualTaxSavingEstimate}
                isPositive
              />
              <Row
                label={`Economia fiscal total estimada em ${sim.years} anos`}
                value={sim.totalTaxSavingEstimate}
                isPositive
                highlight
              />
              <p className="text-xs text-slate-500 leading-relaxed pt-2">
                A dedução vale só para quem contribui ao INSS (ou a regime próprio de previdência) e declara o IR no
                modelo completo. Lembre-se: o imposto economizado na entrada é pago na saída, sobre o valor total
                resgatado — o benefício do PGBL é o diferimento (pagar depois, sobre um montante maior) e a
                possibilidade de resgatar numa alíquota menor que a da dedução.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
              <h2 className="text-base font-black text-slate-900 pb-3">VGBL: sem dedução, IR só sobre o rendimento</h2>
              <p className="text-sm text-slate-700 leading-relaxed">
                Os aportes do VGBL não são dedutíveis na declaração — por isso o IR do resgate incide apenas sobre o
                rendimento ({formatCurrency(sim.earnings)} nesta simulação), e o valor aportado (
                {formatCurrency(sim.totalContributed)}) volta sem imposto. O VGBL costuma valer mais para quem
                declara no modelo simplificado, é isento ou já usou todo o limite de dedução do PGBL.
              </p>
            </div>
          )}

          <ShareResultActions
            summaryText={buildPrivatePensionSummaryText(
              sim.planType,
              sim.monthlyContribution,
              sim.years,
              sim.grossBalance,
              sim.regressiveNet
            )}
            shareUrl={canonicalUrl}
          />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Tabela regressiva definitiva da previdência (Lei nº 11.053/2004)</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Prazo de acumulação</th>
                <th className="px-4 py-3 text-right">Alíquota de IR</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {REGRESSIVE_PENSION_TAX_TABLE.map((band, index) => (
                <tr key={band.maxYears} className={band.rate === sim.regressiveRate ? 'bg-blue-50 font-bold' : ''}>
                  <td className="px-4 py-2.5">
                    {REGRESSIVE_LABELS[index]}
                    {band.rate === sim.regressiveRate ? ' — sua faixa' : ''}
                  </td>
                  <td className="px-4 py-2.5 text-right">{Math.round(band.rate * 100)}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          Quanto mais tempo o dinheiro fica no plano, menor o imposto — acima de 10 anos, a alíquota é de 10%,
          uma das menores do mercado. Na prática, o prazo é contado por aporte (o primeiro aporte a entrar é o
          primeiro a sair); esta simulação usa o prazo total informado como aproximação. Não confunda com a tabela
          regressiva de CDB e renda fixa (22,5% a 15% por meses): a da previdência é outra tabela, criada pela Lei
          nº 11.053/2004.
        </p>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário: como o INSS se relaciona com o benefício <ArrowRight size={14} />
          </Link>
          <Link to="/salario-aposentado" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Salário de aposentado: IRRF e líquido <ArrowRight size={14} />
          </Link>
          <Link to="/irpf-simulador" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Simulador de IRPF <ArrowRight size={14} />
          </Link>
          <Link to="/guia/aposentadoria-2026" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia de aposentadoria {ACTIVE_YEAR} <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Fontes oficiais</h2>
        <ul className="text-sm text-slate-700 leading-relaxed list-disc pl-5 space-y-1">
          <li>
            Lei nº 11.053/2004, art. 1º — tabela regressiva definitiva (35% a 10% conforme o prazo de acumulação):{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.planalto.gov.br/ccivil_03/_ato2004-2006/2004/lei/l11053.htm"
              target="_blank"
              rel="noreferrer"
            >
              planalto.gov.br — Lei nº 11.053/2004
            </a>
          </li>
          <li>
            Receita Federal — Tributação de {ACTIVE_YEAR} (tabela progressiva anual usada na estimativa do regime
            compensável):{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/receitafederal/pt-br/assuntos/meu-imposto-de-renda/tabelas/2026"
              target="_blank"
              rel="noreferrer"
            >
              gov.br/receitafederal — Tabelas 2026
            </a>
          </li>
          <li>
            Lei nº 9.532/1997, art. 11 — dedução das contribuições ao PGBL até 12% da renda tributável; Lei nº
            14.803/2024 — escolha do regime até o primeiro resgate.
          </li>
        </ul>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores estimados: a rentabilidade é uma projeção editável, não garantia de retorno; taxas de
          administração e carregamento não estão incluídas. Salário mínimo de referência:{' '}
          {formatCurrency(MINIMUM_WAGE)}. Esta página é uma simulação informativa e não é recomendação de
          investimento — confira as condições do plano com a seguradora antes de contratar.
        </p>
      </section>
    </div>
  );
};

export default PrivatePensionView;
