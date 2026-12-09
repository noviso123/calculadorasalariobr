// Leva 4 — W6: checagem de elegibilidade ao BPC/LOAS (/loas-bpc).
// CUIDADO CENTRAL: o BPC NÃO é aposentadoria, NÃO exige contribuição,
// NÃO paga 13º e NÃO gera pensão por morte. Esta página é uma checagem
// de elegibilidade ao benefício assistencial da LOAS (Lei nº 8.742/1993,
// art. 20) — nunca uma simulação de benefício previdenciário.
// Regras aplicadas (verificadas em gov.br/INSS e no Planalto em
// 08/12/2026): idoso com 65 anos ou mais OU pessoa com deficiência com
// impedimento de longo prazo (mínimo 2 anos); renda familiar per capita
// de até 1/4 do salário mínimo (R$ 405,25 em 2026, sobre o mínimo de
// R$ 1.621,00); CadÚnico obrigatório. Valor do benefício: 1 salário
// mínimo. O texto de compartilhamento é montado inline nesta view.
import React, { useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, HeartHandshake, XCircle } from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, ResultCard, Row, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import {
  checkLoasEligibility,
  LOAS_2027_PROJECTION,
  LOAS_BENEFIT_VALUE_2026,
  LOAS_INCOME_LIMIT_2026,
  type LoasEligibilityInput,
  type LoasEligibilityResult,
} from '../../services/loasEligibility';

const pageTitle = `LOAS/BPC ${ACTIVE_YEAR}: checagem de elegibilidade — quem tem direito`;
const pageDesc = `Confira se você pode ter direito ao BPC/LOAS em ${ACTIVE_YEAR}: idoso 65+ ou pessoa com deficiência, renda familiar de até R$ 405,25 por pessoa e CadÚnico em dia.`;

const STATUS_STYLE: Record<LoasEligibilityResult['status'], string> = {
  eligible: 'bg-emerald-50 border-emerald-200 text-emerald-800',
  probably_eligible_pending_assessment: 'bg-amber-50 border-amber-200 text-amber-800',
  not_eligible_income: 'bg-red-50 border-red-200 text-red-800',
  not_eligible_requirement: 'bg-red-50 border-red-200 text-red-800',
};

/** Texto de compartilhamento do resultado (montado inline na view). */
export function buildLoasBpcShareText(input: LoasEligibilityInput, result: LoasEligibilityResult): string {
  const lines = [
    `LOAS/BPC ${ACTIVE_YEAR} — checagem de elegibilidade`,
    `Renda familiar: ${formatCurrency(input.familyIncome)} (${input.familyMembers} ${input.familyMembers === 1 ? 'pessoa' : 'pessoas'})`,
    ...(result.excludedIncome > 0
      ? [`Renda excluída da conta (BPC/benefício de outro membro, até 1 salário mínimo): ${formatCurrency(result.excludedIncome)}`]
      : []),
    `Renda per capita: ${formatCurrency(result.perCapitaIncome)} (limite legal: ${formatCurrency(result.incomeLimit)})`,
    `Resultado: ${result.statusLabel}`,
    result.status === 'eligible' || result.status === 'probably_eligible_pending_assessment'
      ? `Valor do benefício: ${formatCurrency(result.benefitValue)} por mês (1 salário mínimo)`
      : 'Valor do benefício: não aplicável ao resultado',
    'Atenção: o BPC não é aposentadoria, não exige contribuição, não paga 13º e não gera pensão por morte.',
    `Confira os requisitos e como pedir: ${CANONICAL_ORIGIN}/loas-bpc`,
  ];
  return lines.join('\n');
}

const LoasBpcView: React.FC = () => {
  const [familyIncome, setFamilyIncome] = useState<number>(1200);
  const [familyMembers, setFamilyMembers] = useState<number>(4);
  const [age, setAge] = useState<number>(70);
  const [hasLongTermDisability, setHasLongTermDisability] = useState<boolean>(false);
  const [cadUnicoUpToDate, setCadUnicoUpToDate] = useState<boolean>(true);
  const [otherBenefitUpToMinimumWage, setOtherBenefitUpToMinimumWage] = useState<boolean>(false);

  const input: LoasEligibilityInput = useMemo(
    () => ({ familyIncome, familyMembers, age, hasLongTermDisability, cadUnicoUpToDate, otherBenefitUpToMinimumWage }),
    [familyIncome, familyMembers, age, hasLongTermDisability, cadUnicoUpToDate, otherBenefitUpToMinimumWage],
  );
  const result = useMemo(() => checkLoasEligibility(input), [input]);
  const shareText = useMemo(() => buildLoasBpcShareText(input, result), [input, result]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/loas-bpc`;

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
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <HeartHandshake size={14} /> Assistência Social · LOAS {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          LOAS/BPC: você tem direito ao benefício assistencial?
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          O Benefício de Prestação Continuada (BPC), da Lei Orgânica da Assistência Social (LOAS), garante{' '}
          <strong>1 salário mínimo por mês</strong> — {formatCurrency(LOAS_BENEFIT_VALUE_2026)} em {ACTIVE_YEAR} —
          ao idoso com 65 anos ou mais e à pessoa com deficiência de baixa renda. Informe os dados da família e
          confira a elegibilidade antes de pedir no Meu INSS.
        </p>
        <p className="text-slate-700 text-sm sm:text-base max-w-3xl leading-relaxed bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3">
          <strong>Atenção: o BPC não é aposentadoria.</strong> Ele não exige contribuição ao INSS, mas também não
          paga 13º salário, não gera pensão por morte e não pode ser acumulado com outro benefício da Seguridade
          Social. Se você contribuiu para o INSS, a aposentadoria pode ser o caminho — o BPC é para quem não tem
          meios de se manter nem de ser mantido pela família.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Renda familiar total mensal (R$)"
            value={familyIncome}
            onChange={(v) => setFamilyIncome(Math.max(0, Number(v) || 0))}
            isCurrency
          />
          <InputGroup
            label="Número de membros da família (que vivem sob o mesmo teto)"
            value={familyMembers}
            onChange={(v) => setFamilyMembers(Math.max(1, Math.floor(Number(v) || 1)))}
          />
          <InputGroup
            label="Idade do requerente (anos)"
            value={age}
            onChange={(v) => setAge(Math.max(0, Math.floor(Number(v) || 0)))}
          />
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={hasLongTermDisability}
              onChange={(e) => setHasLongTermDisability(e.target.checked)}
              className="h-4 w-4 accent-emerald-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">
              Pessoa com deficiência com impedimento de longo prazo (efeitos por no mínimo 2 anos)
            </span>
          </label>
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={cadUnicoUpToDate}
              onChange={(e) => setCadUnicoUpToDate(e.target.checked)}
              className="h-4 w-4 accent-emerald-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">
              Família inscrita no CadÚnico e com dados atualizados
            </span>
          </label>
          <label className="flex items-center gap-3 p-3.5 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={otherBenefitUpToMinimumWage}
              onChange={(e) => setOtherBenefitUpToMinimumWage(e.target.checked)}
              className="h-4 w-4 accent-emerald-600 rounded"
            />
            <span className="text-xs font-bold text-slate-700">
              Outro idoso (65+) ou pessoa com deficiência da família recebe BPC ou benefício previdenciário de até
              1 salário mínimo — esse valor não entra na renda familiar (LOAS, art. 20, § 14)
            </span>
          </label>
          <p className="text-xs text-slate-500 leading-relaxed">
            A renda familiar é a soma dos rendimentos brutos mensais de todos os membros que vivem sob o mesmo
            teto — salários, aposentadorias, pensões, aluguéis e trabalho informal. Contam o requerente, o
            cônjuge ou companheiro, os pais, os filhos e enteados solteiros e os irmãos solteiros, além dos
            menores tutelados. O BPC ou benefício previdenciário de até 1 salário mínimo recebido por outro
            idoso ou pessoa com deficiência da mesma família não entra nessa conta.
          </p>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className={`rounded-3xl border p-5 sm:p-6 ${STATUS_STYLE[result.status]}`}>
            <p className="text-xs font-black uppercase tracking-wider opacity-70">Resultado da checagem</p>
            <p className="text-lg sm:text-xl font-black mt-1">{result.statusLabel}</p>
            {result.missing.length > 0 && (
              <p className="text-sm mt-2 leading-relaxed">
                Falta: {result.missing.join('; ')}.
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Renda per capita da família" value={result.perCapitaIncome} isMain />
            <ResultCard label="Limite legal (1/4 do salário mínimo)" value={result.incomeLimit} />
            <ResultCard label="Valor do benefício (1 salário mínimo)" value={result.benefitValue} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Sua checagem em {ACTIVE_YEAR}</h2>
            <Row label="Renda familiar total mensal" value={familyIncome} highlight />
            {result.excludedIncome > 0 && (
              <Row
                label="BPC/benefício de outro membro excluído da conta (LOAS, art. 20, § 14)"
                value={-result.excludedIncome}
                informational
              />
            )}
            <Row label="Membros da família" value={familyMembers} informational />
            <Row label="Renda familiar per capita" value={result.perCapitaIncome} highlight />
            <Row label="Limite legal (1/4 do salário mínimo)" value={result.incomeLimit} informational />
            <Row
              label="Valor do BPC se concedido (1 salário mínimo)"
              value={result.benefitValue}
              isPositive
            />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
            <h2 className="text-base font-black text-slate-900">Checklist de requisitos</h2>
            <ul className="space-y-3">
              {result.requirements.map((req) => (
                <li key={req.key} className="flex items-start gap-3">
                  {req.met ? (
                    <CheckCircle2 size={20} className="text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle size={20} className="text-red-500 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-slate-800">{req.label}</p>
                    <p className="text-xs text-slate-500 leading-relaxed">{req.detail}</p>
                  </div>
                </li>
              ))}
            </ul>
            <p className="text-xs text-slate-500 leading-relaxed">
              Esta checagem é informativa e não garante a concessão: a decisão é do INSS, após a análise do
              requerimento e, no caso da pessoa com deficiência, da avaliação médica e da avaliação social. O
              CadÚnico precisa estar atualizado há no máximo 24 meses, e o requerente precisa ter CPF e registro
              biométrico.
            </p>
          </div>

          <ShareResultActions summaryText={shareText} shareUrl={canonicalUrl} />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">O que o BPC é — e o que ele não é</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>O BPC é assistência social, não previdência.</strong> Ele está no art. 203, V, da
            Constituição e no art. 20 da Lei nº 8.742/1993 (LOAS). É pago pelo INSS, mas não é uma aposentadoria:
            não exige um único dia de contribuição, não depende de tempo de serviço e não tem carência. Por isso,
            quem nunca contribuiu pode ter direito — e quem contribuiu deve avaliar primeiro a aposentadoria,
            que costuma ser mais vantajosa.
          </p>
          <p>
            <strong>Não há 13º salário.</strong> O BPC paga 12 parcelas por ano, de 1 salário mínimo cada. Não
            há abono anual, e o valor não cresce com o tempo de recebimento: é sempre 1 salário mínimo, que em{' '}
            {ACTIVE_YEAR} é {formatCurrency(LOAS_BENEFIT_VALUE_2026)}.
          </p>
          <p>
            <strong>Não há pensão por morte.</strong> O pagamento cessa com a morte do beneficiário (LOAS, art.
            21, § 1º) e não deixa pensão para os dependentes. Também não pode ser acumulado com outro benefício
            da Seguridade Social — aposentadoria, pensão ou auxílio-doença —, salvo a assistência médica e a
            pensão especial de natureza indenizatória.
          </p>
          <p>
            <strong>O benefício é revisto a cada 2 anos.</strong> O INSS reavalia se as condições que deram
            origem ao benefício continuam existindo (LOAS, art. 21). Se a renda da família subir acima do limite
            ou a deficiência deixar de ser de longo prazo, o pagamento pode ser suspenso ou cessado. Manter o
            CadÚnico atualizado é condição para a manutenção.
          </p>
          <p>
            <strong>A renda pode ser flexibilizada pela lei — com limites.</strong> A Lei nº 14.176/2021 (LOAS,
            art. 20, § 11-A e art. 20-B) autoriza o regulamento a ampliar o limite de renda per capita para até
            1/2 salário mínimo, conforme o grau da deficiência, a dependência de terceiros para as atividades
            básicas da vida diária e o comprometimento do orçamento familiar com gastos de saúde não cobertos
            pelo SUS. Essa ampliação depende de regulamentação e, na prática administrativa, o INSS aplica o
            limite de 1/4 — por isso esta checagem usa 1/4 e não promete a ampliação. Se a sua renda passar um
            pouco do limite, vale conferir a situação com o CRAS ou com um especialista antes de desistir do
            pedido.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/guia/loas-bpc" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia completo do LOAS/BPC <ArrowRight size={14} />
          </Link>
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário: quanto você contribui <ArrowRight size={14} />
          </Link>
          <Link to="/guia/aposentadoria-2026" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia: Aposentadoria 2026 <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Como pedir: resumo rápido</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Primeiro, inscreva ou atualize a família no CadÚnico no CRAS do município — o cadastro precisa estar
          atualizado há no máximo 24 meses. Depois, faça o pedido gratuito no Meu INSS (aplicativo ou site
          meu.inss.gov.br), pela Central 135 ou em uma agência do INSS, com CPF e documento com biometria. No
          caso da pessoa com deficiência, o INSS agenda a avaliação médica (perícia) e a avaliação social. O
          passo a passo completo, os documentos e o que fazer se o pedido for negado estão no guia.
        </p>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores de referência em {ACTIVE_YEAR}: salário mínimo {formatCurrency(LOAS_BENEFIT_VALUE_2026)};
          limite de renda per capita {formatCurrency(LOAS_INCOME_LIMIT_2026)} (1/4 do mínimo).{' '}
          Projeção para 2027 (não oficial): salário mínimo {formatCurrency(LOAS_2027_PROJECTION.minimumWage)} e limite de{' '}
          {formatCurrency(LOAS_2027_PROJECTION.incomeLimit)}.
        </p>
      </section>
    </div>
  );
};

export default LoasBpcView;
