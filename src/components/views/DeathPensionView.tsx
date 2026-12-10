import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import {
  FAMILY_QUOTA_RATE,
  MAX_QUOTA_RATE,
  PER_DEPENDENT_QUOTA_RATE,
  calculateDeathPension,
  type DeathPensionResult,
} from '../../services/deathPension';

export const DEATH_PENSION_PAGE_TITLE = `Pensão por Morte INSS ${ACTIVE_YEAR}: Valor e Duração Estimados`;
export const DEATH_PENSION_PAGE_DESCRIPTION = `Estime a pensão por morte do INSS em ${ACTIVE_YEAR}: cota familiar de 50% + 10% por dependente, piso do salário mínimo e duração conforme a idade do cônjuge.`;
export const DEATH_PENSION_CANONICAL_PATH = '/pensao-por-morte';
export const DEATH_PENSION_UPDATED_AT = '08/12/2026';

export function buildDeathPensionSummaryText(result: DeathPensionResult): string {
  const lines = [
    `Pensão por morte INSS ${ACTIVE_YEAR} — ESTIMATIVA`,
    `Benefício do segurado falecido: ${formatCurrency(result.baseBenefit)}`,
    `Dependentes: ${result.dependents} (cota de ${Math.round(result.quotaRate * 100)}%)`,
    `Valor mensal estimado: ${formatCurrency(result.monthlyValue)}`,
    `Duração estimada para o cônjuge: ${result.durationLabel}`,
    `Cota por dependente: ${formatCurrency(result.perDependentValue)}`,
    'Estimativa informativa — o valor oficial é calculado pelo INSS. Requeira no Meu INSS (gov.br).',
  ];
  return lines.join('\n');
}

const DURATION_ROWS: Array<{ ages: string; years: string }> = [
  { ages: 'Menos de 22 anos', years: '3 anos' },
  { ages: 'De 22 a 27 anos', years: '6 anos' },
  { ages: 'De 28 a 30 anos', years: '10 anos' },
  { ages: 'De 31 a 41 anos', years: '15 anos' },
  { ages: 'De 42 a 44 anos', years: '20 anos' },
  { ages: '45 anos ou mais', years: 'Vitalícia' },
];

const DeathPensionView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [deceasedBenefit, setDeceasedBenefit] = useState(0);
  const [dependents, setDependents] = useState(1);
  const [spouseAge, setSpouseAge] = useState(0);
  const [meetsMinimumRequirements, setMeetsMinimumRequirements] = useState(true);
  const [deathByAccident, setDeathByAccident] = useState(false);
  const [hasDisabledDependent, setHasDisabledDependent] = useState(false);

  const result = useMemo(() => {
    if (deceasedBenefit <= 0) return null;
    return calculateDeathPension({
      deceasedBenefit,
      dependents,
      spouseAge,
      meetsMinimumRequirements,
      deathByAccident,
      hasDisabledDependent,
    });
  }, [deceasedBenefit, dependents, spouseAge, meetsMinimumRequirements, deathByAccident, hasDisabledDependent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Pensão por Morte INSS ${ACTIVE_YEAR}`,
      gross: result.baseBenefit,
      inss: 0,
      irrf: 0,
      net: result.monthlyValue,
      rows: [
        ['Benefício do segurado falecido', formatCurrency(result.baseBenefit)],
        [`Cota aplicada (${Math.round(result.quotaRate * 100)}%)`, formatCurrency(result.monthlyValue)],
        ['Cota por dependente', formatCurrency(result.perDependentValue)],
        ['Duração estimada (cônjuge)', result.durationLabel],
      ],
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const canonicalUrl = `${CANONICAL_ORIGIN}${DEATH_PENSION_CANONICAL_PATH}`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{DEATH_PENSION_PAGE_TITLE}</title>
        <meta name="description" content={DEATH_PENSION_PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={DEATH_PENSION_PAGE_TITLE} />
        <meta property="og:description" content={DEATH_PENSION_PAGE_DESCRIPTION} />
        <meta name="twitter:title" content={DEATH_PENSION_PAGE_TITLE} />
        <meta name="twitter:description" content={DEATH_PENSION_PAGE_DESCRIPTION} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: DEATH_PENSION_PAGE_TITLE,
          description: DEATH_PENSION_PAGE_DESCRIPTION,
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
          Pensão por morte do INSS: valor e duração estimados
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Quando um segurado do INSS falece, os dependentes têm direito à pensão por morte. O valor é uma cota
          familiar de 50% do benefício do falecido, mais 10% por dependente — e 100% em caso de morte por
          acidente/doença do trabalho ou de dependente inválido ou com deficiência. A duração para o cônjuge
          depende da idade. Todos os valores desta página são estimativas.
        </p>
        <p className="text-xs text-slate-500">Atualizado em {DEATH_PENSION_UPDATED_AT}</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <form onSubmit={handleCalc} className="space-y-5">
            <InputGroup
              label="Benefício do Segurado Falecido (R$)"
              value={deceasedBenefit}
              onChange={(v) => setDeceasedBenefit(Math.max(0, Number(v)))}
              required
              isCurrency
            />
            <PresetChips
              items={[MINIMUM_WAGE, 2500, 3000, 5000, INSS_CEILING].map((val) => ({
                label: formatCurrency(val),
                active: deceasedBenefit === val,
                onClick: () => setDeceasedBenefit(val),
              }))}
            />
            <p className="text-xs text-slate-500 leading-relaxed">
              Use o valor da aposentadoria que o segurado recebia — ou, se ele ainda não era aposentado, o valor da
              aposentadoria por incapacidade permanente a que ele teria direito. O valor nunca passa do teto do
              INSS ({formatCurrency(INSS_CEILING)} em {ACTIVE_YEAR}).
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup
                label="Nº de Dependentes (incluindo o cônjuge)"
                value={dependents}
                onChange={(v) => setDependents(Math.max(1, Math.min(10, Math.floor(Number(v) || 1))))}
                isSmall
              />
              <InputGroup
                label="Idade do Cônjuge/Companheiro(a)"
                value={spouseAge}
                onChange={(v) => setSpouseAge(Math.max(0, Math.min(120, Math.floor(Number(v) || 0))))}
                isSmall
              />
            </div>
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-indigo-100 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={meetsMinimumRequirements}
                onChange={(e) => setMeetsMinimumRequirements(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 rounded mt-0.5"
              />
              <span className="text-xs font-bold text-slate-700 leading-snug">
                O falecido tinha 18 ou mais contribuições ao INSS e o casamento/união estável durava 2 anos ou mais
              </span>
            </label>
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-indigo-100 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={deathByAccident}
                onChange={(e) => setDeathByAccident(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 rounded mt-0.5"
              />
              <span className="text-xs font-bold text-slate-700 leading-snug">
                Morte por acidente de qualquer natureza ou doença profissional/do trabalho (valor de 100%)
              </span>
            </label>
            <label className="flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-indigo-100 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasDisabledDependent}
                onChange={(e) => setHasDisabledDependent(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 rounded mt-0.5"
              />
              <span className="text-xs font-bold text-slate-700 leading-snug">
                Há dependente inválido ou com deficiência intelectual, mental ou grave (valor de 100%)
              </span>
            </label>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all text-lg"
            >
              Estimar Pensão por Morte
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          {result ? (
            <div ref={resultsRef} className="space-y-6 animate-fade-in scroll-mt-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <ResultCard label="Valor Mensal Estimado" value={result.monthlyValue} isMain />
                <ResultCard label="Cota por Dependente" value={result.perDependentValue} />
                <div className="bg-white border-2 border-slate-100 p-5 sm:p-6 rounded-2xl min-w-0 overflow-hidden">
                  <p className="text-slate-500 text-xs font-bold uppercase tracking-wider">
                    Duração Estimada (Cônjuge)
                  </p>
                  <p className="text-xl sm:text-2xl font-bold text-slate-700 mt-2 tabular-nums break-words">
                    {result.durationLabel}
                  </p>
                  <p className="text-xs text-slate-500 mt-2">
                    {result.durationMonths === null
                      ? 'Sem prazo de encerramento'
                      : `${result.durationMonths} meses de pensão`}
                  </p>
                </div>
              </div>
              <p className="-mt-2 text-xs text-slate-500 leading-relaxed">
                Duração estimada para o cônjuge/companheiro(a): <strong>{result.durationLabel}</strong>
                {result.durationMonths !== null && result.durationMonths > 0
                  ? ` (${result.durationMonths} meses)`
                  : ''}
                . A duração de cada filho é até os 21 anos (salvo invalidez ou deficiência).
              </p>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
                <h2 className="text-base font-black text-slate-900 pb-3">Como chega ao valor estimado</h2>
                <Row label="Benefício do segurado falecido (base)" value={result.baseBenefit} highlight />
                <Row
                  label={`Cota familiar (${Math.round(FAMILY_QUOTA_RATE * 100)}%)`}
                  value={result.familyQuota}
                />
                <Row
                  label={
                    deathByAccident
                      ? 'Acidente/doença do trabalho — complemento até 100%'
                      : hasDisabledDependent
                        ? 'Dependente inválido/deficiente — complemento até 100%'
                        : `Cotas por dependente (${result.dependents} × ${Math.round(PER_DEPENDENT_QUOTA_RATE * 100)}%)`
                  }
                  value={result.dependentsQuota}
                  informational
                />
                <Row
                  label={`Cota total aplicada (${Math.round(result.quotaRate * 100)}% — teto ${Math.round(MAX_QUOTA_RATE * 100)}%)`}
                  value={result.monthlyValue}
                  isPositive
                />
                <Row label="Valor por dependente (partes iguais)" value={result.perDependentValue} informational />
                {result.floorApplied && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
                    O cálculo daria menos que o salário mínimo — a pensão nunca é inferior a{' '}
                    {formatCurrency(MINIMUM_WAGE)}, então o piso foi aplicado.
                  </p>
                )}
                {result.baseCappedAtCeiling && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
                    O benefício informado passava do teto do INSS ({formatCurrency(INSS_CEILING)}) — a base foi
                    travada no teto.
                  </p>
                )}
                {result.shortDurationApplied && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
                    Como o falecido tinha menos de 18 contribuições ou o casamento/união durava menos de 2 anos, a
                    pensão do cônjuge dura apenas 4 meses (Lei nº 13.135/2015). Os filhos mantêm a cota até os 21
                    anos.
                  </p>
                )}
                <p className="text-xs text-slate-500 leading-relaxed pt-2">
                  Exceção: se houver dependente inválido ou com deficiência intelectual, mental ou grave, a pensão
                  é de 100% do benefício do falecido (EC nº 103/2019, art. 23, § 2º) — marque a opção acima para
                  aplicar essa exceção à estimativa.
                </p>
                <p className="text-xs text-slate-500 leading-relaxed pt-2">
                  Estimativa informativa: o valor oficial é calculado pelo INSS com o histórico completo do
                  segurado. As cotas dos filhos cessam aos 21 anos (salvo invalidez ou deficiência) e o valor é
                  recalculado sem aquela cota.
                </p>
              </div>

              <ShareResultActions summaryText={buildDeathPensionSummaryText(result)} shareUrl={canonicalUrl} />
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <p className="text-sm text-slate-600 leading-relaxed">
                Informe o valor do benefício do segurado falecido, o número de dependentes e a idade do
                cônjuge/companheiro(a) para estimar o valor mensal e a duração da pensão.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">
          Duração da pensão para o cônjuge/companheiro(a) — tabela vigente
        </h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Para óbitos a partir de 01/01/2021 (Portaria ME nº 424/2020), cumpridos os requisitos de 18 contribuições
          e 2 anos de casamento ou união estável, a duração depende da idade do cônjuge na data do óbito:
        </p>
        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs sm:text-sm text-left">
            <thead className="bg-slate-50 text-slate-600 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Idade na data do óbito</th>
                <th className="px-4 py-3 text-right">Duração da pensão</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {DURATION_ROWS.map((row) => (
                <tr key={row.ages}>
                  <td className="px-4 py-2.5 font-bold">{row.ages}</td>
                  <td className="px-4 py-2.5 text-right font-bold">{row.years}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>Atenção à idade de corte.</strong> A tabela mudou em 2021: hoje a pensão é vitalícia a partir
            dos 45 anos (antes, a partir dos 44) e a faixa de 3 anos vai até os 21 anos (antes, até os 20). Quem
            usa a tabela antiga erra a duração em até 1 ano por faixa.
          </p>
          <p>
            <strong>Regra dos 4 meses.</strong> Se o falecido tinha menos de 18 contribuições mensais ou o
            casamento/união estável tinha menos de 2 anos, a pensão do cônjuge dura só 4 meses — salvo morte por
            acidente de qualquer natureza ou doença profissional/do trabalho, que segue a tabela por idade.
          </p>
          <p>
            <strong>Quem tem direito.</strong> Em 1ª classe: cônjuge, companheiro(a) (inclusive em união
            homoafetiva), ex-cônjuge que recebia pensão alimentícia e filhos menores de 21 anos — ou de qualquer
            idade, se inválidos ou com deficiência intelectual, mental ou grave. O valor é dividido em partes
            iguais entre os dependentes da mesma classe.
          </p>
        </div>
      </section>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">O que fazer: como pedir a pensão por morte</h2>
        <ol className="text-sm sm:text-base text-slate-700 leading-relaxed list-decimal pl-5 space-y-2">
          <li>
            <strong>Peça no Meu INSS</strong> (site gov.br/meuinss ou aplicativo, com CPF e senha gov.br) ou pela
            Central 135. O pedido em até 90 dias após o óbito garante o pagamento desde a data da morte (180 dias
            para filhos menores de 16 anos).
          </li>
          <li>
            <strong>Documentos básicos:</strong> certidão de óbito do segurado; documento de identidade e CPF do
            requerente e dos dependentes; certidão de casamento com averbação do óbito (ou prova da união estável);
            certidão de nascimento dos filhos; e documentos que comprovem a qualidade de segurado do falecido
            (carteira de trabalho, CNIS/extrato de contribuições).
          </li>
          <li>
            <strong>Acompanhe o pedido</strong> no Meu INSS. Se o INSS pedir mais documentos, envie pelo próprio
            aplicativo — não é preciso ir a uma agência, salvo convocação.
          </li>
          <li>
            <strong>Não há carência</strong> para a pensão por morte quando a morte decorre de acidente — e, nos
            demais casos, basta a qualidade de segurado do falecido na data do óbito.
          </li>
        </ol>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário <ArrowRight size={14} />
          </Link>
          <Link to="/consignado-aposentado" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Consignado para aposentado <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Fontes oficiais</h2>
        <ul className="text-sm text-slate-700 leading-relaxed list-disc pl-5 space-y-1">
          <li>
            INSS — Pensão por morte (regras, dependentes e duração):{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/inss/pt-br/direitos-e-deveres/pensoes/pensao-por-morte"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/inss — pensão por morte
            </a>
          </li>
          <li>
            INSS — Prazos para pedir e duração do benefício:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/inss/pt-br/noticias/pensao-por-morte-confira-os-prazos-para-pedir-e-a-duracao-do-beneficio"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/inss — prazos e duração
            </a>
          </li>
          <li>
            Emenda Constitucional nº 103/2019, art. 23 — cota familiar de 50% + 10% por dependente:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc103.htm"
              target="_blank"
              rel="noopener noreferrer"
            >
              planalto.gov.br — EC 103/2019
            </a>
          </li>
          <li>
            Lei nº 13.135/2015 — duração da pensão do cônjuge e regra dos 4 meses:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2015/lei/l13135.htm"
              target="_blank"
              rel="noopener noreferrer"
            >
              planalto.gov.br — Lei 13.135/2015
            </a>
          </li>
          <li>
            Meu INSS — requerimento do benefício:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/meuinss"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/meuinss
            </a>
          </li>
        </ul>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores de referência em {ACTIVE_YEAR}: salário mínimo (piso da pensão) {formatCurrency(MINIMUM_WAGE)};
          teto do INSS {formatCurrency(INSS_CEILING)}. Esta página é informativa e não substitui a análise do INSS
          sobre o caso concreto.
        </p>
      </section>
    </div>
  );
};

export default DeathPensionView;
