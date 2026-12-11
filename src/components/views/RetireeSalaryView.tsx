import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import {
  ACTIVE_YEAR,
  DEDUCTION_PER_DEPENDENT,
  INSS_CEILING,
  MINIMUM_WAGE,
} from '../../config/taxConstants';
import {
  SENIOR_EXEMPTION_ANNUAL,
  SENIOR_EXEMPTION_MONTHLY,
  calculateRetireeIncome,
} from '../../services/retireeIncome';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

export const UPDATED_AT = '08/12/2026';

export const pageTitle = `Salário de Aposentado: IRRF e Líquido ${ACTIVE_YEAR}`;
export const pageDesc = `Simule o IRRF sobre aposentadoria ou pensão em ${ACTIVE_YEAR}: isenção extra de R$ 1.903,98 para 65 anos ou mais, dependentes e líquido mensal.`;

/** Texto de compartilhamento (montado inline na view). */
export const buildRetireeSalarySummaryText = (
  grossBenefit: number,
  irpf: number,
  netMonthly: number,
  is65OrOlder: boolean
): string =>
  `Salário de aposentado ${ACTIVE_YEAR}: benefício de ${formatCurrency(grossBenefit)}, IRRF de ${formatCurrency(
    irpf
  )} e líquido de ${formatCurrency(netMonthly)}${is65OrOlder ? ' (com a isenção de 65 anos ou mais)' : ''}. Simule em calculadorasalariobr.vercel.app/salario-aposentado`;

const RetireeSalaryView: React.FC = () => {
  const [grossBenefit, setGrossBenefit] = useState<number>(4000);
  const [is65OrOlder, setIs65OrOlder] = useState<boolean>(true);
  const [dependents, setDependents] = useState<number>(0);

  const sim = useMemo(
    () => calculateRetireeIncome({ grossBenefit, is65OrOlder, dependents }),
    [grossBenefit, is65OrOlder, dependents]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  useEffect(() => {
    registerSimulation({
      title: `Salário de Aposentado ${ACTIVE_YEAR}`,
      gross: sim.grossBenefit,
      irrf: sim.irpf,
      net: sim.netMonthly,
      rows: [
        ['Benefício bruto mensal', formatCurrency(sim.grossBenefit)],
        ['Parcela isenta (65 anos ou mais)', formatCurrency(sim.exemptAmount65)],
        ['Rendimento tributável mensal', formatCurrency(sim.taxableGross)],
        ['Dedução por dependentes', formatCurrency(sim.dependentsDeduction)],
        ['Base de cálculo do IRRF', formatCurrency(sim.calculationBase)],
        ['IRRF mensal', formatCurrency(sim.irpf)],
        ['Benefício líquido mensal', formatCurrency(sim.netMonthly)],
        ['IRRF sem a isenção 65+', formatCurrency(sim.irpfWithoutExemption)],
        ['Economia mensal com a isenção 65+', formatCurrency(sim.exemptionSavings)],
      ],
    });
    return () => clearSimulation();
  }, [sim, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/salario-aposentado`;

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
          <Landmark size={14} /> Previdência {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Salário de aposentado: quanto fica líquido após o IRRF
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Aposentadoria e pensão pagam IRRF pela tabela progressiva, mas com duas proteções em {ACTIVE_YEAR}: quem
          tem 65 anos ou mais tem uma parcela isenta extra de {formatCurrency(SENIOR_EXEMPTION_MONTHLY)} por mês, e
          rendimentos tributáveis de até R$ 5.000,00 por mês ficam com o imposto zerado. Simule o seu benefício e
          veja o líquido.
        </p>
        <p className="text-xs text-slate-600">Atualizado em {UPDATED_AT} · Cálculo sobre as tabelas de {ACTIVE_YEAR}.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Benefício Bruto Mensal (R$)"
            value={grossBenefit}
            onChange={(v) => setGrossBenefit(Math.max(0, Number(v)))}
            isCurrency
          />
          <PresetChips
            items={[MINIMUM_WAGE, 2500, 4000, 6000, INSS_CEILING].map((val) => ({
              label: formatCurrency(val),
              active: grossBenefit === val,
              onClick: () => setGrossBenefit(val),
            }))}
          />
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={is65OrOlder}
              onChange={(e) => setIs65OrOlder(e.target.checked)}
              className="h-4 w-4 accent-blue-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">
              Tenho 65 anos ou mais (isenção adicional de {formatCurrency(SENIOR_EXEMPTION_MONTHLY)}/mês)
            </span>
          </label>
          <InputGroup
            label="Dependentes para IRRF"
            value={dependents}
            onChange={(v) => setDependents(Math.max(0, Math.floor(Number(v) || 0)))}
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            A isenção dos 65 anos vale a partir do mês em que você completa a idade e só alcança rendimentos de
            aposentadoria, reserva remunerada, reforma e pensão — não vale para salário, aluguel ou previdência
            privada. Cada dependente deduz {formatCurrency(DEDUCTION_PER_DEPENDENT)} por mês da base do IRRF.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Benefício Líquido Mensal" value={sim.netMonthly} isMain />
            <ResultCard label="IRRF Mensal" value={sim.irpf} />
            <ResultCard label="Economia com a Isenção 65+" value={sim.exemptionSavings} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Como o IRRF do seu benefício é calculado</h2>
            <Row label="Benefício bruto mensal" value={sim.grossBenefit} highlight />
            <Row
              label="Parcela isenta (65 anos ou mais)"
              value={-sim.exemptAmount65}
              isPositive
              informational
            />
            <Row label="Rendimento tributável mensal" value={sim.taxableGross} />
            <Row
              label={`Dedução por dependentes (${dependents} × ${formatCurrency(DEDUCTION_PER_DEPENDENT)})`}
              value={-sim.dependentsDeduction}
              isPositive
              informational
            />
            <Row
              label={
                sim.usedSimplified
                  ? 'Base de cálculo (desconto simplificado de R$ 607,20, mais vantajoso)'
                  : 'Base de cálculo do IRRF'
              }
              value={sim.calculationBase}
            />
            <Row label="Imposto pela tabela progressiva" value={sim.preliminaryTax} informational />
            <Row
              label="Redutor (Lei nº 15.270/2025)"
              value={-sim.redutor}
              isPositive
              informational
            />
            <Row label="IRRF mensal devido" value={-sim.irpf} isNegative />
            <Row label="Benefício líquido mensal" value={sim.netMonthly} isPositive />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Comparativo: com e sem a isenção dos 65 anos</h2>
            <Row label="IRRF com a isenção 65+" value={-sim.irpf} isNegative />
            <Row label="IRRF sem a isenção 65+" value={-sim.irpfWithoutExemption} isNegative />
            <Row label="Líquido com a isenção 65+" value={sim.netMonthly} isPositive />
            <Row label="Líquido sem a isenção 65+" value={sim.netWithoutExemption} isPositive />
            <Row
              label="Economia mensal com a isenção 65+"
              value={sim.exemptionSavings}
              isPositive
              highlight
            />
            <p className="text-xs text-slate-500 leading-relaxed pt-2">
              A parcela isenta é única: quem recebe mais de um benefício (por exemplo, aposentadoria do INSS e de
              regime próprio) soma os rendimentos e respeita o mesmo limite mensal de{' '}
              {formatCurrency(SENIOR_EXEMPTION_MONTHLY)} ({formatCurrency(SENIOR_EXEMPTION_ANNUAL)} no ano, com o
              13º). A isenção não zera o imposto sozinha — ela reduz a parte tributável, e o restante segue as regras
              gerais.
            </p>
          </div>

          <ShareResultActions
            summaryText={buildRetireeSalarySummaryText(sim.grossBenefit, sim.irpf, sim.netMonthly, is65OrOlder)}
            shareUrl={canonicalUrl}
          />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Por que não há desconto de INSS sobre o benefício</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>O aposentado não contribui sobre o benefício que recebe.</strong> A contribuição ao INSS foi feita
            durante a vida laboral, sobre o salário. Depois de concedida a aposentadoria ou a pensão, o valor pago
            mensalmente não sofre novo desconto previdenciário — o único desconto é o IRRF, retido na fonte pelo INSS
            como fonte pagadora.
          </p>
          <p>
            <strong>A exceção é quem volta a trabalhar.</strong> O aposentado que retorna ao trabalho como empregado
            volta a contribuir ao INSS sobre o novo salário (e esse salário tem IRRF próprio), mas a contribuição não
            incide sobre o benefício em si e, em regra, não aumenta o valor da aposentadoria já concedida.
          </p>
          <p>
            <strong>Em 2026, o imposto mensal é zero até R$ 5.000,00 de rendimentos tributáveis.</strong> A Lei nº
            15.270/2025 zerou o imposto de quem tem até R$ 5.000,00 por mês de renda tributável, com redução gradual
            até R$ 7.350,00. Como a parcela isenta dos 65 anos reduz o rendimento tributável antes desse cálculo, um
            aposentado com 65 anos ou mais que recebe só do INSS fica sem desconto de IRRF até{' '}
            {formatCurrency(5000 + SENIOR_EXEMPTION_MONTHLY)} por mês.
          </p>
          <p>
            <strong>Doenças graves têm isenção total.</strong> Aposentadoria ou pensão de quem tem doença grave da
            lista legal (Lei nº 7.713/1988, art. 6º, XIV) é isenta de IRRF, com laudo oficial — regra diferente da
            parcela dos 65 anos, que é apenas uma faixa extra de isenção. Esta calculadora não cobre esse caso: o
            líquido aqui considera só a regra geral e a isenção por idade.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário: como o INSS se relaciona com o benefício <ArrowRight size={14} />
          </Link>
          <Link to="/irpf-simulador" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Simulador de IRPF <ArrowRight size={14} />
          </Link>
          <Link to="/tabela-inss-irrf" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Tabela INSS e IRRF {ACTIVE_YEAR} <ArrowRight size={14} />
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
            Receita Federal — Tributação de {ACTIVE_YEAR} (tabela mensal, parcela isenta de 65 anos de{' '}
            {formatCurrency(SENIOR_EXEMPTION_MONTHLY)}, dedução por dependente e redutor):{' '}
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
            Lei nº 7.713/1988, art. 6º, XV — parcela isenta para aposentados e pensionistas com 65 anos ou mais;
            Lei nº 15.270/2025 — isenção até R$ 5.000,00 e redutor até R$ 7.350,00; Lei nº 15.191/2025 — tabela
            progressiva de {ACTIVE_YEAR}.
          </li>
        </ul>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores de referência: salário mínimo {formatCurrency(MINIMUM_WAGE)}; teto do INSS{' '}
          {formatCurrency(INSS_CEILING)}; dedução por dependente {formatCurrency(DEDUCTION_PER_DEPENDENT)}. Esta
          página é uma simulação informativa do IRRF mensal e não substitui o informe de rendimentos do INSS nem a
          declaração anual de ajuste.
        </p>
      </section>
    </div>
  );
};

export default RetireeSalaryView;
