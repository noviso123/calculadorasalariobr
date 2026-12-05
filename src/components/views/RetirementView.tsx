import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import {
  ACTIVE_YEAR,
  DEDUCTION_PER_DEPENDENT,
  FAMILY_SALARY_THRESHOLD,
  FAMILY_SALARY_VALUE,
  INSS_CEILING,
  INSS_MAX_CONTRIBUTION,
  MEI_DAS_SERVICES,
  MINIMUM_WAGE,
} from '../../config/taxConstants';
import { calculateInssOnly, calculateSalary } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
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

const pageTitle = `Aposentadoria e Salário ${ACTIVE_YEAR} — INSS e Benefício`;
const pageDesc = `Como o INSS descontado do salário se relaciona com a aposentadoria: quanto você contribui por mês em ${ACTIVE_YEAR} e onde conferir o tempo de contribuição.`;

const RetirementView: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(() => getSavedSalary() || 3000);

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
    return {
      safeGross,
      result,
      inssMin: calculateInssOnly(MINIMUM_WAGE),
      inssCeiling: calculateInssOnly(INSS_CEILING),
    };
  }, [grossSalary]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Aposentadoria e Salário ${ACTIVE_YEAR}`,
      gross: sim.safeGross,
      inss: sim.result.inss,
      irrf: sim.result.irpf,
      net: sim.result.finalNetSalary,
      rows: [
        ['Contribuição mensal (INSS)', formatCurrency(sim.result.inss)],
        ['Contribuição em 12 meses', formatCurrency(sim.result.inss * 12)],
        ['FGTS mensal', formatCurrency(sim.result.fgtsMonthly)],
        // A tabela "Referências de contribuição" da tela: antes só a
        // contribuição do salário informado ia para o PDF.
        ['INSS sobre o salário mínimo', formatCurrency(sim.inssMin)],
        ['INSS sobre o teto', formatCurrency(sim.inssCeiling)],
        ['INSS máximo mensal (travado no teto)', formatCurrency(INSS_MAX_CONTRIBUTION)],
      ],
    });
    return () => clearSimulation();
  }, [sim, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/aposentadoria`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={pageTitle} />
        <meta property="og:description" content={pageDesc} />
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
          Aposentadoria e salário: como o INSS do holerite se relaciona com o benefício
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Todo mês, parte do salário vai para o INSS — é essa contribuição que mantém o vínculo com a Previdência
          Social. Nesta página você vê quanto contribui por mês em {ACTIVE_YEAR} e entende, em linhas gerais, como
          salário, contribuição e benefício se relacionam.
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
            items={[MINIMUM_WAGE, 2500, 3000, 5000, INSS_CEILING].map((val) => ({
              label: formatCurrency(val),
              active: grossSalary === val,
              onClick: () => {
                setGrossSalary(val);
                saveSalaryLocally(val);
              },
            }))}
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            A simulação considera o desconto de INSS do empregado CLT sobre o salário informado, sem dependentes e sem
            adicionais. A empresa recolhe ainda a parte patronal, que não aparece no holerite.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Sua Contribuição Mensal (INSS)" value={sim.result.inss} isMain />
            <ResultCard label="Contribuição em 12 Meses" value={sim.result.inss * 12} />
            <ResultCard label="FGTS Mensal (empresa)" value={sim.result.fgtsMonthly} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Sua contribuição ao INSS em {ACTIVE_YEAR}</h2>
            <Row label="Salário bruto mensal" value={sim.safeGross} highlight />
            <Row label="INSS do mês" value={-sim.result.inss} isNegative />
            <Row label="Salário líquido (após INSS e IRRF)" value={sim.result.finalNetSalary} isPositive />
            <Row
              label="Contribuição em 12 meses (sem contar o 13º)"
              value={sim.result.inss * 12}
              informational
            />
            <Row
              label="FGTS depositado pela empresa no mês (8%)"
              value={sim.result.fgtsMonthly}
              informational
            />
          </div>

          <ShareResultActions
            summaryText={`Com salário bruto de ${formatCurrency(sim.safeGross)}, minha contribuição mensal ao INSS em ${ACTIVE_YEAR} é ${formatCurrency(sim.result.inss)} (${formatCurrency(sim.result.inss * 12)} em 12 meses).`}
            shareUrl={canonicalUrl}
          />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Referências de contribuição em {ACTIVE_YEAR}</h2>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Situação</th>
                <th className="px-4 py-3 text-right">Salário de contribuição</th>
                <th className="px-4 py-3 text-right">INSS mensal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr>
                <td className="px-4 py-2.5 font-bold">Salário mínimo</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(MINIMUM_WAGE)}</td>
                <td className="px-4 py-2.5 text-right font-bold">{formatCurrency(sim.inssMin)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">Teto do INSS</td>
                <td className="px-4 py-2.5 text-right">{formatCurrency(INSS_CEILING)}</td>
                <td className="px-4 py-2.5 text-right font-bold">{formatCurrency(sim.inssCeiling)}</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-bold">Acima do teto</td>
                <td className="px-4 py-2.5 text-right">Qualquer valor maior</td>
                <td className="px-4 py-2.5 text-right font-bold">
                  {formatCurrency(INSS_MAX_CONTRIBUTION)} (travado)
                </td>
              </tr>
            </tbody>
          </table>
        </div>
        <p className="text-xs text-slate-500 leading-relaxed">
          O INSS é progressivo (7,5% a 14% por faixa) e trava no teto: quem ganha acima de{' '}
          {formatCurrency(INSS_CEILING)} contribui sempre {formatCurrency(INSS_MAX_CONTRIBUTION)} por mês. O salário
          mínimo de {formatCurrency(MINIMUM_WAGE)} é o piso da contribuição do empregado.
        </p>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">O que o salário tem a ver com a aposentadoria</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>Contribuir é o vínculo.</strong> É a contribuição mensal ao INSS — descontada no holerite do CLT
            ou recolhida por conta própria — que mantém o trabalhador segurado da Previdência Social e conta para os
            benefícios, entre eles a aposentadoria. Sem contribuição no mês, não há registro daquele período.
          </p>
          <p>
            <strong>O valor do benefício está ligado aos salários de contribuição.</strong> De forma geral, quanto
            maiores e mais constantes forem os salários sobre os quais você contribuiu ao longo da vida, maior tende a
            ser o valor do benefício. Contribuir sempre sobre o mínimo, mesmo ganhando mais, reduz o valor futuro.
            Por isso, conferir se a empresa recolhe sobre o salário correto — incluindo horas extras e adicionais
            habituais — faz diferença no longo prazo.
          </p>
          <p>
            <strong>O teto limita os dois lados.</strong> A contribuição mensal trava em{' '}
            {formatCurrency(INSS_MAX_CONTRIBUTION)} (teto de {formatCurrency(INSS_CEILING)}), e o benefício também
            respeita um teto. Ganhar acima do teto não aumenta a contribuição nem o benefício previdenciário.
          </p>
          <p>
            <strong>Quem não é CLT também contribui.</strong> Autônomos podem contribuir com 11% (plano
            simplificado, sobre o salário mínimo) ou 20% (plano normal, até o teto), e o MEI recolhe o DAS mensal —
            em {ACTIVE_YEAR}, {formatCurrency(MEI_DAS_SERVICES)} para prestadores de serviço — que inclui a
            contribuição previdenciária de 5% do salário mínimo.
          </p>
          <p>
            <strong>O FGTS também entra na conta.</strong> Na aposentadoria, o trabalhador pode sacar o saldo do
            FGTS acumulado ao longo do contrato, além da multa nos casos previstos em lei. O depósito mensal de 8% é
            feito pela empresa e não desconta nada do salário.
          </p>
          <p>
            <strong>Idade e tempo de contribuição variam por caso.</strong> As regras de aposentadoria mudaram com a
            reforma da Previdência e incluem regras de transição que dependem do histórico de cada trabalhador. Não há
            uma idade ou um tempo único que valha para todos: confira sua situação exata no Meu INSS (gov.br) ou com
            um especialista antes de tomar qualquer decisão.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/inss-autonomo-mei" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            INSS para autônomo e MEI <ArrowRight size={14} />
          </Link>
          <Link to="/fgts" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Simulador de FGTS <ArrowRight size={14} />
          </Link>
          <Link to="/tabela-inss-irrf" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Tabela INSS {ACTIVE_YEAR} <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Antes de decidir: confira seu extrato</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          O extrato de contribuições (CNIS) mostra mês a mês o que foi recolhido em seu nome. Falhas de recolhimento
          da empresa, períodos sem registro e salários declarados abaixo do real aparecem ali — e corrigir cedo evita
          surpresas na hora de pedir o benefício. Consulte o extrato no Meu INSS (gov.br) ou em uma agência do INSS.
          Esta página é informativa e não simula o valor de nenhum benefício: o cálculo oficial é feito pelo INSS com
          base no seu histórico completo.
        </p>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores de referência: salário mínimo {formatCurrency(MINIMUM_WAGE)}; dedução por dependente no IRRF{' '}
          {formatCurrency(DEDUCTION_PER_DEPENDENT)}; salário-família {formatCurrency(FAMILY_SALARY_VALUE)} por
          filho elegível para remuneração de até {formatCurrency(FAMILY_SALARY_THRESHOLD)}.
        </p>
      </section>
    </div>
  );
};

export default RetirementView;
