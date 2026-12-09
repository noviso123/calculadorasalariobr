// Leva 4 — W1: simulador de aposentadoria — todas as regras, completo.
// Rota (ligada pelo coordenador): /simulador-aposentadoria.
// O texto de compartilhamento é montado inline aqui (não edita share*).
import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, CalendarClock, Landmark } from 'lucide-react';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { formatDateBr, formatDurationMonths, simulateRetirement } from '../../services/retirementSimulator';
import type { RuleResult, RuleStatus } from '../../services/retirementSimulator';
import { InputGroup, ResultCard, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const pageTitle = `Simulador de Aposentadoria ${ACTIVE_YEAR}: todas as regras do INSS`;
const pageDesc = `Simule quando você pode se aposentar pelo INSS: idade, pontos, pedágios, especial, rural, professor, PCD e incapacidade, com valor estimado.`;

const STATUS_LABEL: Record<RuleStatus, string> = {
  atingida: 'Você já pode pedir',
  futura: 'Data estimada',
  'nao-se-aplica': 'Não se aplica a você',
  'nao-avaliavel': 'Não foi possível avaliar',
  orientacao: 'Orientação',
};

const STATUS_STYLE: Record<RuleStatus, string> = {
  atingida: 'bg-emerald-100 text-emerald-800',
  futura: 'bg-blue-100 text-blue-800',
  'nao-se-aplica': 'bg-slate-100 text-slate-600',
  'nao-avaliavel': 'bg-amber-100 text-amber-800',
  orientacao: 'bg-violet-100 text-violet-800',
};

const SOURCES: { label: string; url: string }[] = [
  {
    label: 'Regras de transição mudam os requisitos para aposentadoria em 2026 (INSS — gov.br)',
    url: 'https://www.gov.br/inss/pt-br/noticias/noticias/regras-de-transicao-mudam-os-requisitos-para-aposentadoria-em-2026',
  },
  {
    label: 'Emenda Constitucional nº 103/2019 — Reforma da Previdência (Planalto)',
    url: 'https://www.planalto.gov.br/ccivil_03/constituicao/emendas/emc/emc103.htm',
  },
  {
    label: 'Lei Complementar nº 142/2013 — aposentadoria da pessoa com deficiência (Planalto)',
    url: 'https://www.planalto.gov.br/ccivil_03/leis/lcp/lcp142.htm',
  },
  {
    label: 'Meu INSS — simular e pedir aposentadoria',
    url: 'https://meu.inss.gov.br/',
  },
  {
    label: 'Tabela de Contribuição Mensal INSS (gov.br)',
    url: 'https://www.gov.br/inss/pt-br/direitos-e-deveres/inscricao-e-contribuicao/tabela-de-contribuicao-mensal',
  },
];

const selectClass =
  'w-full px-4 py-3.5 rounded-2xl sm:rounded-3xl glass-input outline-none text-slate-800 font-black text-base sm:text-lg bg-white';
const fieldLabelClass = 'block text-xs font-black text-slate-600 uppercase tracking-[0.08em] mb-2 ml-1 leading-snug';
const checkLabelClass = 'flex items-start gap-2.5 text-sm font-bold text-slate-700 cursor-pointer leading-snug';

const RetirementSimulatorView: React.FC = () => {
  const [birthDate, setBirthDate] = useState('');
  const [sex, setSex] = useState<'F' | 'M'>('F');
  const [contribYears, setContribYears] = useState(30);
  const [contribMonths, setContribMonths] = useState(0);
  const [averageSalary, setAverageSalary] = useState(4000);

  const [hasTime2019, setHasTime2019] = useState(false);
  const [time2019Years, setTime2019Years] = useState(0);
  const [time2019Months, setTime2019Months] = useState(0);

  const [hasSpecial, setHasSpecial] = useState(false);
  const [specialYears, setSpecialYears] = useState(0);
  const [specialMonths, setSpecialMonths] = useState(0);
  const [specialDegree, setSpecialDegree] = useState<15 | 20 | 25>(25);

  const [hasRural, setHasRural] = useState(false);
  const [ruralYears, setRuralYears] = useState(0);
  const [ruralMonths, setRuralMonths] = useState(0);

  const [hasTeaching, setHasTeaching] = useState(false);
  const [teachingYears, setTeachingYears] = useState(0);
  const [teachingMonths, setTeachingMonths] = useState(0);

  const [disabilityDegree, setDisabilityDegree] = useState<'' | 'leve' | 'moderada' | 'grave'>('');
  const [hasDisability, setHasDisability] = useState(false);
  const [hasMedicalReport, setHasMedicalReport] = useState(false);
  const [anyAccident, setAnyAccident] = useState(false);
  const [workAccident, setWorkAccident] = useState(false);
  const [listedSeriousDisease, setListedSeriousDisease] = useState(false);
  const [isPublicServant, setIsPublicServant] = useState(false);

  const sim = useMemo(() => {
    if (!birthDate) return null;
    try {
      return simulateRetirement(
        {
          birthDate,
          sex,
          contributionYears: contribYears,
          contributionMonths: contribMonths,
          averageSalary,
          ...(hasTime2019 ? { timeIn2019Years: time2019Years, timeIn2019Months: time2019Months } : {}),
          ...(hasSpecial ? { specialYears, specialMonths, specialDegree } : {}),
          ...(hasRural ? { ruralYears, ruralMonths } : {}),
          ...(hasTeaching ? { teachingYears, teachingMonths } : {}),
          ...(disabilityDegree ? { disabilityDegree } : {}),
          ...(hasDisability
            ? { disability: { hasMedicalReport, anyAccident, workAccident, listedSeriousDisease } }
            : {}),
          isPublicServant,
        },
        new Date(),
      );
    } catch {
      return null;
    }
  }, [
    birthDate,
    sex,
    contribYears,
    contribMonths,
    averageSalary,
    hasTime2019,
    time2019Years,
    time2019Months,
    hasSpecial,
    specialYears,
    specialMonths,
    specialDegree,
    hasRural,
    ruralYears,
    ruralMonths,
    hasTeaching,
    teachingYears,
    teachingMonths,
    disabilityDegree,
    hasDisability,
    hasMedicalReport,
    anyAccident,
    workAccident,
    listedSeriousDisease,
    isPublicServant,
  ]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!sim?.bestRule) return;
    registerSimulation({
      title: `Simulador de Aposentadoria ${ACTIVE_YEAR}`,
      rows: [
        ['Melhor regra (estimativa)', sim.bestRule.name],
        [
          'Data estimada',
          sim.bestRule.eligibleDate ? formatDateBr(sim.bestRule.eligibleDate) : 'não estimada',
        ],
        [
          'Valor estimado do benefício',
          sim.bestRule.estimatedBenefit !== null
            ? `${formatCurrency(sim.bestRule.estimatedBenefit)}/mês (estimativa)`
            : 'não estimado',
        ],
        ['Salário médio informado', formatCurrency(averageSalary)],
        ['Tempo de contribuição informado', formatDurationMonths(contribYears * 12 + contribMonths)],
      ],
    });
    return () => clearSimulation();
  }, [sim, averageSalary, contribYears, contribMonths, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/simulador-aposentadoria`;

  const shareText = useMemo(() => {
    if (!sim?.bestRule) return '';
    const lines = [
      `Simulador de Aposentadoria ${ACTIVE_YEAR} — Calculadora Salário BR`,
      `Melhor regra (estimativa): ${sim.bestRule.name}`,
      sim.bestRule.eligibleDate
        ? `Data estimada: ${formatDateBr(sim.bestRule.eligibleDate)}`
        : 'Data estimada: não estimada',
      sim.bestRule.estimatedBenefit !== null
        ? `Valor estimado: ${formatCurrency(sim.bestRule.estimatedBenefit)}/mês (estimativa)`
        : 'Valor estimado: não estimado para esta regra',
      'Valores estimados — confirme no Meu INSS (gov.br).',
    ];
    return lines.join('\n');
  }, [sim]);

  const renderRule = (r: RuleResult) => (
    <article key={r.ruleId} className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 sm:p-6 space-y-3">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-black text-slate-900">{r.name}</h3>
        <span className={`px-2.5 py-1 rounded-full text-[11px] font-black uppercase tracking-wide ${STATUS_STYLE[r.status]}`}>
          {STATUS_LABEL[r.status]}
        </span>
      </div>
      {r.eligibleDate && (
        <p className="text-sm text-slate-700">
          <strong>Data estimada:</strong> {formatDateBr(r.eligibleDate)}
          {r.status === 'atingida' ? ' — você já cumpre os requisitos.' : ' — se continuar contribuindo.'}
        </p>
      )}
      {r.status === 'futura' && (r.missingAgeMonths > 0 || r.missingTimeMonths > 0) && (
        <p className="text-sm text-slate-700">
          <strong>O que falta:</strong>{' '}
          {[
            r.missingAgeMonths > 0 ? `${formatDurationMonths(r.missingAgeMonths)} de idade` : null,
            r.missingTimeMonths > 0 ? `${formatDurationMonths(r.missingTimeMonths)} de tempo` : null,
          ]
            .filter(Boolean)
            .join(' e ')}
          .
        </p>
      )}
      {r.estimatedBenefit !== null ? (
        <p className="text-sm text-slate-700">
          <strong>Valor estimado:</strong>{' '}
          <span className="font-black text-slate-900">{formatCurrency(r.estimatedBenefit)}/mês</span>{' '}
          <span className="text-xs font-black uppercase tracking-wide text-amber-700 bg-amber-50 border border-amber-200 rounded px-1.5 py-0.5">
            Estimativa
          </span>
        </p>
      ) : (
        (r.status === 'atingida' || r.status === 'futura') && (
          <p className="text-sm text-slate-700">
            <strong>Valor estimado:</strong> não estimado para esta regra (veja o motivo abaixo).
          </p>
        )
      )}
      <p className="text-sm text-slate-700 leading-relaxed">{r.reason}</p>
      {r.nextSteps.length > 0 && (
        <div>
          <p className="text-xs font-black uppercase tracking-wide text-slate-500 mb-1.5">O que fazer</p>
          <ul className="list-disc pl-5 space-y-1 text-sm text-slate-700 leading-relaxed">
            {r.nextSteps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );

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
          Simulador de aposentadoria: todas as regras do INSS em {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Descubra quando você pode se aposentar e por qual regra: idade mínima progressiva, pontos, regra
          permanente, pedágios de 50% e 100%, aposentadoria especial, rural, professor, pessoa com deficiência e
          incapacidade permanente — com a data estimada e o valor estimado do benefício em cada uma.
        </p>
        <p className="text-xs text-slate-500">Atualizado em 08/12/2026.</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <label className="space-y-1.5 block">
            <span className={fieldLabelClass}>Data de Nascimento</span>
            <input
              type="date"
              value={birthDate}
              onChange={(e) => setBirthDate(e.target.value)}
              className="w-full px-4 py-3 rounded-2xl border border-slate-200 font-bold text-slate-800"
            />
          </label>

          <label className="space-y-1.5 block">
            <span className={fieldLabelClass}>Sexo</span>
            <select
              value={sex}
              onChange={(e) => setSex(e.target.value as 'F' | 'M')}
              className={selectClass}
            >
              <option value="F">Feminino</option>
              <option value="M">Masculino</option>
            </select>
          </label>

          <div className="grid grid-cols-2 gap-3">
            <InputGroup
              label="Tempo de contribuição (anos)"
              value={contribYears}
              onChange={(v) => setContribYears(Math.max(0, Math.floor(Number(v) || 0)))}
            />
            <InputGroup
              label="Tempo de contribuição (meses)"
              value={contribMonths}
              onChange={(v) => setContribMonths(Math.max(0, Math.min(11, Math.floor(Number(v) || 0))))}
            />
          </div>

          <InputGroup
            label="Salário médio de contribuição (R$)"
            value={averageSalary}
            onChange={(v) => setAverageSalary(Math.max(0, Number(v) || 0))}
            isCurrency
          />
          <p className="text-xs text-slate-500 leading-relaxed">
            Use a média dos seus salários de contribuição desde julho de 1994. Sem ela, o valor estimado fica
            errado — o valor oficial usa o seu CNIS completo e só sai no Meu INSS.
          </p>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={hasTime2019}
                onChange={(e) => setHasTime2019(e.target.checked)}
                className="mt-0.5"
              />
              <span>Sei meu tempo de contribuição em 13/11/2019 (para avaliar os pedágios)</span>
            </label>
            {hasTime2019 && (
              <div className="grid grid-cols-2 gap-3">
                <InputGroup
                  label="Tempo em 13/11/2019 (anos)"
                  value={time2019Years}
                  onChange={(v) => setTime2019Years(Math.max(0, Math.floor(Number(v) || 0)))}
                />
                <InputGroup
                  label="Tempo em 13/11/2019 (meses)"
                  value={time2019Months}
                  onChange={(v) => setTime2019Months(Math.max(0, Math.min(11, Math.floor(Number(v) || 0))))}
                />
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={hasSpecial}
                onChange={(e) => setHasSpecial(e.target.checked)}
                className="mt-0.5"
              />
              <span>Trabalhei em atividade especial (exposição a agentes nocivos)</span>
            </label>
            {hasSpecial && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <InputGroup
                    label="Tempo especial (anos)"
                    value={specialYears}
                    onChange={(v) => setSpecialYears(Math.max(0, Math.floor(Number(v) || 0)))}
                  />
                  <InputGroup
                    label="Tempo especial (meses)"
                    value={specialMonths}
                    onChange={(v) => setSpecialMonths(Math.max(0, Math.min(11, Math.floor(Number(v) || 0))))}
                  />
                </div>
                <label className="space-y-1.5 block">
                  <span className={fieldLabelClass}>Grau da atividade especial</span>
                  <select
                    value={specialDegree}
                    onChange={(e) => setSpecialDegree(Number(e.target.value) as 15 | 20 | 25)}
                    className={selectClass}
                  >
                    <option value={15}>15 anos (risco maior)</option>
                    <option value={20}>20 anos (risco médio)</option>
                    <option value={25}>25 anos (risco menor)</option>
                  </select>
                </label>
              </>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={hasRural}
                onChange={(e) => setHasRural(e.target.checked)}
                className="mt-0.5"
              />
              <span>Trabalhei em atividade rural (segurado especial)</span>
            </label>
            {hasRural && (
              <div className="grid grid-cols-2 gap-3">
                <InputGroup
                  label="Tempo rural (anos)"
                  value={ruralYears}
                  onChange={(v) => setRuralYears(Math.max(0, Math.floor(Number(v) || 0)))}
                />
                <InputGroup
                  label="Tempo rural (meses)"
                  value={ruralMonths}
                  onChange={(v) => setRuralMonths(Math.max(0, Math.min(11, Math.floor(Number(v) || 0))))}
                />
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={hasTeaching}
                onChange={(e) => setHasTeaching(e.target.checked)}
                className="mt-0.5"
              />
              <span>Sou professor(a) da educação básica (infantil, fundamental ou médio)</span>
            </label>
            {hasTeaching && (
              <div className="grid grid-cols-2 gap-3">
                <InputGroup
                  label="Tempo de magistério (anos)"
                  value={teachingYears}
                  onChange={(v) => setTeachingYears(Math.max(0, Math.floor(Number(v) || 0)))}
                />
                <InputGroup
                  label="Tempo de magistério (meses)"
                  value={teachingMonths}
                  onChange={(v) => setTeachingMonths(Math.max(0, Math.min(11, Math.floor(Number(v) || 0))))}
                />
              </div>
            )}
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className="space-y-1.5 block">
              <span className={fieldLabelClass}>Pessoa com deficiência (LC 142/2013)</span>
              <select
                value={disabilityDegree}
                onChange={(e) => setDisabilityDegree(e.target.value as '' | 'leve' | 'moderada' | 'grave')}
                className={selectClass}
              >
                <option value="">Não se aplica</option>
                <option value="leve">Deficiência leve</option>
                <option value="moderada">Deficiência moderada</option>
                <option value="grave">Deficiência grave</option>
              </select>
            </label>
            <p className="text-xs text-slate-500 leading-relaxed">
              O grau da deficiência é atestado por perícia médica e avaliação funcional do INSS.
            </p>
          </div>

          <div className="space-y-3 border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={hasDisability}
                onChange={(e) => setHasDisability(e.target.checked)}
                className="mt-0.5"
              />
              <span>Avaliar incapacidade permanente (antiga invalidez)</span>
            </label>
            {hasDisability && (
              <div className="space-y-2.5 pl-1">
                <label className={checkLabelClass}>
                  <input
                    type="checkbox"
                    checked={hasMedicalReport}
                    onChange={(e) => setHasMedicalReport(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Tenho laudo ou perícia reconhecendo a incapacidade permanente</span>
                </label>
                <label className={checkLabelClass}>
                  <input
                    type="checkbox"
                    checked={anyAccident}
                    onChange={(e) => setAnyAccident(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Acidente de qualquer natureza (inclusive fora do trabalho — dispensa a carência)</span>
                </label>
                <label className={checkLabelClass}>
                  <input
                    type="checkbox"
                    checked={workAccident}
                    onChange={(e) => setWorkAccident(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Acidente de trabalho, doença profissional ou doença do trabalho (benefício de 100% da média)</span>
                </label>
                <label className={checkLabelClass}>
                  <input
                    type="checkbox"
                    checked={listedSeriousDisease}
                    onChange={(e) => setListedSeriousDisease(e.target.checked)}
                    className="mt-0.5"
                  />
                  <span>Doença grave da lista legal (art. 151 da Lei 8.213/1991)</span>
                </label>
              </div>
            )}
          </div>

          <div className="border-t border-slate-200 pt-4">
            <label className={checkLabelClass}>
              <input
                type="checkbox"
                checked={isPublicServant}
                onChange={(e) => setIsPublicServant(e.target.checked)}
                className="mt-0.5"
              />
              <span>Sou servidor(a) público(a) (RPPS — ver orientação no resultado)</span>
            </label>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          {!sim && (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
              <h2 className="text-lg font-black text-slate-900">Informe sua data de nascimento para simular</h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                Com a data de nascimento, o sexo, o tempo de contribuição e o salário médio, o simulador testa
                todas as regras do INSS e mostra em qual delas você se aposenta primeiro — e com qual valor
                estimado. Os campos opcionais (tempo em 13/11/2019, atividade especial, rural, magistério,
                deficiência e incapacidade) liberam as regras correspondentes.
              </p>
            </div>
          )}

          {sim && (
            <>
              <div className="bg-amber-50 border border-amber-200 rounded-3xl p-5 sm:p-6 space-y-2">
                <h2 className="text-base font-black text-amber-900">Todos os valores são estimativas</h2>
                <p className="text-sm text-amber-900 leading-relaxed">
                  O valor do benefício depende do seu histórico completo de contribuições (CNIS). O valor oficial
                  só sai da simulação do Meu INSS (gov.br). Use este simulador para planejar — não como decisão
                  final. Piso: {formatCurrency(MINIMUM_WAGE)}; teto do INSS: {formatCurrency(INSS_CEILING)}.
                </p>
              </div>

              {sim.bestRule && (
                <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-blue-700">
                    <CalendarClock size={14} /> Melhor regra para você
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {sim.bestRule.estimatedBenefit !== null ? (
                      <ResultCard
                        label="Melhor regra — valor estimado"
                        value={sim.bestRule.estimatedBenefit}
                        isMain
                      />
                    ) : (
                      <div className="rounded-3xl bg-amber-50 border border-amber-200 p-4 space-y-1">
                        <p className="text-xs font-black uppercase tracking-wide text-amber-700">
                          Valor não estimado
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          Esta regra depende do fator previdenciário — o valor só sai no Meu INSS.
                        </p>
                      </div>
                    )}
                    <div className="rounded-3xl bg-blue-50 border border-blue-100 p-4 space-y-1">
                      <p className="text-xs font-black uppercase tracking-wide text-blue-700">{sim.bestRule.name}</p>
                      <p className="text-sm font-bold text-slate-800">
                        {sim.bestRule.eligibleDate
                          ? `Data estimada: ${formatDateBr(sim.bestRule.eligibleDate)}`
                          : 'Data não estimada'}
                      </p>
                      <p className="text-xs text-slate-600 leading-relaxed">
                        {sim.bestRule.status === 'atingida'
                          ? 'Você já cumpre os requisitos desta regra.'
                          : 'É a regra que você alcança primeiro, se continuar contribuindo.'}
                      </p>
                    </div>
                  </div>
                  <ShareResultActions summaryText={shareText} shareUrl={canonicalUrl} />
                </div>
              )}

              <div className="space-y-4">
                <h2 className="text-xl font-black text-slate-900">Resultado por regra</h2>
                {sim.rules.map(renderRule)}
              </div>
            </>
          )}
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Como funciona o cálculo</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>Regra geral do valor.</strong> O benefício parte de 60% da média de todos os salários de
            contribuição desde julho de 1994, mais 2% por ano de contribuição acima de 15 anos (mulher) ou 20
            anos (homem), até 100%. O resultado fica entre o piso de {formatCurrency(MINIMUM_WAGE)} e o teto de{' '}
            {formatCurrency(INSS_CEILING)} em {ACTIVE_YEAR}.
          </p>
          <p>
            <strong>Exceções no valor.</strong> No pedágio de 100% e na aposentadoria da pessoa com deficiência
            por tempo de contribuição, o benefício é 100% da média. Na incapacidade permanente por acidente de
            trabalho ou doença profissional/do trabalho, também é 100% da média. No pedágio de 50%, aplica-se o
            fator previdenciário — por isso o simulador não estima o valor dessa regra. Na aposentadoria rural
            do segurado especial, o benefício é de 1 salário mínimo.
          </p>
          <p>
            <strong>As datas são estimativas.</strong> O simulador considera que você continua contribuindo sem
            interrupção até a data estimada. As regras de transição (pontos e idade progressiva) ficam mais
            exigentes a cada 1º de janeiro — o simulador já aplica essa progressão nas datas futuras.
          </p>
          <p>
            <strong>Aposentadoria especial e a decisão do STF.</strong> Em 03/06/2026, o STF declarou
            inconstitucional a idade mínima de 55/58/60 anos da aposentadoria especial (ADI 6.309). O simulador
            calcula a regra permanente sem idade mínima e avisa: há embargos pendentes e o INSS ainda exige a
            idade administrativamente — sem ela, hoje o caminho é a Justiça.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário <ArrowRight size={14} />
          </Link>
          <Link to="/guia/aposentadoria-2026" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia: aposentadoria 2026 <ArrowRight size={14} />
          </Link>
          <Link to="/guia/tipos-aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia: tipos de aposentadoria <ArrowRight size={14} />
          </Link>
          <Link to="/pensao-por-morte" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Pensão por morte <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Fontes oficiais</h2>
        <ul className="list-disc pl-5 space-y-1.5 text-sm text-slate-700 leading-relaxed">
          {SOURCES.map((s) => (
            <li key={s.url}>
              <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
        <p className="text-xs text-slate-500 leading-relaxed">
          Regras verificadas em 08/12/2026. Este simulador é informativo e não substitui a simulação do Meu INSS
          nem a análise do requerimento pelo INSS. Antes de pedir o benefício, confira o seu extrato de
          contribuições (CNIS) no Meu INSS.
        </p>
      </section>
    </div>
  );
};

export default RetirementSimulatorView;
