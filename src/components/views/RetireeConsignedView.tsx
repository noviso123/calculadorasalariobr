import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Landmark } from 'lucide-react';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import {
  BENEFIT_CARD_MARGIN_RATE,
  CARD_REFERENCE_MONTHLY_RATE,
  CREDIT_CARD_MARGIN_RATE,
  LOAN_MARGIN_RATE,
  MAX_TERM_MONTHS,
  REFERENCE_MONTHLY_RATE,
  TOTAL_MARGIN_RATE,
  calculateRetireeConsigned,
  type RetireeConsignedResult,
} from '../../services/retireeConsigned';

export const RETIREE_CONSIGNED_PAGE_TITLE = `Consignado INSS para Aposentado ${ACTIVE_YEAR} — Simule a Margem`;
export const RETIREE_CONSIGNED_PAGE_DESCRIPTION = `Simule o empréstimo consignado do INSS em ${ACTIVE_YEAR}: margem de 45% do benefício, parcela máxima e valor liberado estimado pela tabela Price.`;
export const RETIREE_CONSIGNED_CANONICAL_PATH = '/consignado-aposentado';
export const RETIREE_CONSIGNED_UPDATED_AT = '08/12/2026';

export function buildRetireeConsignedSummaryText(result: RetireeConsignedResult): string {
  const lines = [
    `Consignado INSS ${ACTIVE_YEAR} — simulação informativa`,
    `Benefício líquido: ${formatCurrency(result.netBenefit)}`,
    `Margem empréstimo (35%): ${formatCurrency(result.loanMargin)}`,
    `Margem cartão de crédito (5% — suspenso pelo TCU): ${formatCurrency(result.creditCardMargin)}`,
    `Margem cartão benefício (5% — suspenso pelo TCU): ${formatCurrency(result.benefitCardMargin)}`,
    `Parcela máxima: ${formatCurrency(result.maxInstallment)}`,
    `Valor liberado estimado: ${formatCurrency(result.releasedAmount)} em ${result.termMonths}x de ${formatCurrency(result.installment)}`,
    `Total estimado: ${formatCurrency(result.totalPaid)}`,
    'A taxa final é definida pelo banco. Simulação informativa — confira a margem exata no Meu INSS.',
  ];
  return lines.join('\n');
}

const RetireeConsignedView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);
  const [netBenefit, setNetBenefit] = useState(0);
  const [committedInstallment, setCommittedInstallment] = useState(0);
  const [desiredAmount, setDesiredAmount] = useState(0);
  const [termMonths, setTermMonths] = useState(48);
  const [monthlyRatePercent, setMonthlyRatePercent] = useState(REFERENCE_MONTHLY_RATE * 100);

  const result = useMemo(() => {
    if (netBenefit <= 0) return null;
    return calculateRetireeConsigned({
      netBenefit,
      committedInstallment,
      desiredAmount,
      termMonths,
      monthlyRate: monthlyRatePercent / 100,
    });
  }, [netBenefit, committedInstallment, desiredAmount, termMonths, monthlyRatePercent]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!result) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Consignado INSS ${ACTIVE_YEAR}`,
      gross: result.netBenefit,
      inss: 0,
      irrf: 0,
      net: result.netBenefit,
      rows: [
        ['Margem empréstimo (35%)', formatCurrency(result.loanMargin)],
        ['Margem cartão de crédito (5% — suspenso pelo TCU)', formatCurrency(result.creditCardMargin)],
        ['Margem cartão benefício (5% — suspenso pelo TCU)', formatCurrency(result.benefitCardMargin)],
        ['Margem total (45% — 35% + 10% suspenso pelo TCU)', formatCurrency(result.totalMargin)],
        ...(result.committedInstallment > 0
          ? [['Parcela já comprometida', formatCurrency(result.committedInstallment)] as [string, string]]
          : []),
        ['Margem de empréstimo disponível', formatCurrency(result.availableLoanMargin)],
        ['Parcela máxima', formatCurrency(result.maxInstallment)],
        ['Valor liberado estimado', formatCurrency(result.releasedAmount)],
        [`Parcela em ${result.termMonths}x`, formatCurrency(result.installment)],
        ['Total estimado a pagar', formatCurrency(result.totalPaid)],
      ],
    });
    return () => clearSimulation();
  }, [result, registerSimulation, clearSimulation]);

  const handleCalc = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const canonicalUrl = `${CANONICAL_ORIGIN}${RETIREE_CONSIGNED_CANONICAL_PATH}`;
  const rateIsReference = Math.abs(monthlyRatePercent - REFERENCE_MONTHLY_RATE * 100) < 0.001;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{RETIREE_CONSIGNED_PAGE_TITLE}</title>
        <meta name="description" content={RETIREE_CONSIGNED_PAGE_DESCRIPTION} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={RETIREE_CONSIGNED_PAGE_TITLE} />
        <meta property="og:description" content={RETIREE_CONSIGNED_PAGE_DESCRIPTION} />
        <meta name="twitter:title" content={RETIREE_CONSIGNED_PAGE_TITLE} />
        <meta name="twitter:description" content={RETIREE_CONSIGNED_PAGE_DESCRIPTION} />
        <meta property="og:url" content={canonicalUrl} />
        <link rel="canonical" href={canonicalUrl} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: RETIREE_CONSIGNED_PAGE_TITLE,
          description: RETIREE_CONSIGNED_PAGE_DESCRIPTION,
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
          Consignado para aposentado e pensionista do INSS: margem e simulação
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Aposentados e pensionistas do INSS podem comprometer até 45% do benefício líquido com crédito consignado —
          35% para empréstimo, 5% para cartão de crédito e 5% para cartão benefício. Simule a parcela máxima e o
          valor liberado estimado.
        </p>
        <p className="text-xs text-slate-600">Atualizado em {RETIREE_CONSIGNED_UPDATED_AT}</p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <form onSubmit={handleCalc} className="space-y-5">
            <InputGroup
              label="Benefício Líquido Mensal (R$)"
              value={netBenefit}
              onChange={(v) => setNetBenefit(Math.max(0, Number(v)))}
              required
              isCurrency
            />
            <PresetChips
              items={[MINIMUM_WAGE, 2500, 3000, 5000].map((val) => ({
                label: formatCurrency(val),
                active: netBenefit === val,
                onClick: () => setNetBenefit(val),
              }))}
            />
            <InputGroup
              label="Parcela de Empréstimo Já Comprometida (R$) — opcional"
              value={committedInstallment}
              onChange={(v) => setCommittedInstallment(Math.max(0, Number(v)))}
              isCurrency
            />
            <InputGroup
              label="Valor Desejado (R$)"
              value={desiredAmount}
              onChange={(v) => setDesiredAmount(Math.max(0, Number(v)))}
              isCurrency
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InputGroup
                label="Prazo (meses, máx. 108)"
                value={termMonths}
                onChange={(v) => setTermMonths(Math.max(1, Math.min(MAX_TERM_MONTHS, Math.floor(Number(v) || 1))))}
                isSmall
              />
              <InputGroup
                label="Taxa Mensal (%) — editável"
                value={monthlyRatePercent}
                onChange={(v) => setMonthlyRatePercent(Math.max(0, Math.min(10, Number(v) || 0)))}
                isSmall
              />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Taxa de referência: {(REFERENCE_MONTHLY_RATE * 100).toFixed(2).replace('.', ',')}% ao mês — teto do
              INSS para o empréstimo (Resolução CNPS nº 1.368/2025). Nos cartões o teto é de{' '}
              {(CARD_REFERENCE_MONTHLY_RATE * 100).toFixed(2).replace('.', ',')}% ao mês. A taxa final é definida
              pelo banco: edite o campo para simular a taxa oferecida a você.
            </p>
            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all text-lg"
            >
              Simular Consignado
            </button>
          </form>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          {result ? (
            <div ref={resultsRef} className="space-y-6 animate-fade-in scroll-mt-6">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <ResultCard label="Parcela Máxima (35%)" value={result.maxInstallment} isMain />
                <ResultCard label="Valor Liberado Estimado" value={result.releasedAmount} />
                <ResultCard label="Total Estimado a Pagar" value={result.totalPaid} />
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
                <h2 className="text-base font-black text-slate-900 pb-3">Sua margem consignável em {ACTIVE_YEAR}</h2>
                <Row label="Benefício líquido mensal" value={result.netBenefit} highlight />
                <Row
                  label={`Margem empréstimo (${Math.round(LOAN_MARGIN_RATE * 100)}%)`}
                  value={result.loanMargin}
                />
                <Row
                  label={`Margem cartão de crédito (${Math.round(CREDIT_CARD_MARGIN_RATE * 100)}%)`}
                  value={result.creditCardMargin}
                  informational
                />
                <Row
                  label={`Margem cartão benefício (${Math.round(BENEFIT_CARD_MARGIN_RATE * 100)}%)`}
                  value={result.benefitCardMargin}
                  informational
                />
                <Row
                  label={`Margem total (${Math.round(TOTAL_MARGIN_RATE * 100)}%)`}
                  value={result.totalMargin}
                  isPositive
                />
                {result.committedInstallment > 0 && (
                  <Row label="Parcela já comprometida" value={-result.committedInstallment} isNegative />
                )}
                <Row label="Margem de empréstimo disponível" value={result.availableLoanMargin} isPositive />
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
                <h2 className="text-base font-black text-slate-900 pb-3">
                  Simulação do empréstimo (tabela Price, {result.termMonths} meses)
                </h2>
                <Row label="Valor liberado estimado" value={result.releasedAmount} highlight />
                <Row label={`Parcela mensal (${result.termMonths}x)`} value={result.installment} />
                <div className="flex justify-between items-center py-2 gap-3 min-w-0 text-slate-600 text-xs">
                  <span className="break-words text-xs sm:text-sm min-w-0">Taxa mensal usada na simulação</span>
                  <span className="font-black whitespace-nowrap shrink-0 tabular-nums text-xs sm:text-sm">
                    {(result.monthlyRate * 100).toFixed(2).replace('.', ',')}% a.m.
                  </span>
                </div>
                <Row label="Total estimado a pagar" value={result.totalPaid} />
                <Row label="Juros totais estimados" value={result.totalInterest} informational />
                {result.desiredCapped && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
                    O valor desejado não cabe na sua margem livre: a simulação limitou o valor liberado ao máximo
                    que a parcela de {formatCurrency(result.maxInstallment)} consegue pagar em{' '}
                    {result.termMonths} meses a {(result.monthlyRate * 100).toFixed(2).replace('.', ',')}% ao mês.
                  </p>
                )}
                {result.termCapped && (
                  <p className="text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3 leading-relaxed">
                    O prazo informado passava do máximo de {MAX_TERM_MONTHS} meses permitido para o consignado do
                    INSS — a simulação usou {MAX_TERM_MONTHS} meses.
                  </p>
                )}
                <p className="text-xs text-slate-500 leading-relaxed pt-2">
                  Simulação informativa: o valor final, a taxa e a aprovação dependem do banco e da margem
                  registrada no Meu INSS no momento da contratação. O INSS não oferece empréstimos — ele apenas
                  autoriza o desconto no benefício.
                </p>
              </div>

              <ShareResultActions summaryText={buildRetireeConsignedSummaryText(result)} shareUrl={canonicalUrl} />
            </div>
          ) : (
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8">
              <p className="text-sm text-slate-600 leading-relaxed">
                Informe o valor líquido do seu benefício para ver a margem consignável e simular o empréstimo. A
                margem é calculada sobre o benefício líquido — o valor que cai na conta, depois dos descontos
                obrigatórios.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Como funciona a margem do consignado do INSS</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>A margem é separada por produto.</strong> Do benefício líquido, até 35% pode ir para parcelas
            de empréstimo pessoal consignado, 5% para o cartão de crédito consignado (RMC) e 5% para o cartão
            consignado de benefício (RCC). Os 10% dos cartões não podem ser usados para empréstimo — e a parcela do
            empréstimo não pode invadir a margem dos cartões.
          </p>
          <p>
            <strong>A regra de 40% durou só alguns meses.</strong> A MP nº 1.355/2026 chegou a unificar a margem
            em 40% entre maio e agosto de 2026, mas perdeu a vigência em 31/08/2026 por falta de votação no
            Congresso — e a regra anterior, de 45% separados por produto (Lei nº 10.820/2003), voltou a valer.
            Contratos assinados durante a vigência da MP mantêm as condições originais.
          </p>
          <p>
            <strong>Cartões consignados suspensos.</strong> Mesmo com a margem dos cartões existindo, as novas
            contratações de cartão de crédito consignado (RMC) e de cartão consignado de benefício (RCC) estão
            suspensas por decisão do Tribunal de Contas da União (TCU) — Acórdãos 1.094/2026 e 2.799/2026.
            Na prática, só os 35% do empréstimo estão contratáveis hoje. Antes de contratar qualquer cartão,
            confirme a situação no Meu INSS.
          </p>
          <p>
            <strong>Prazo e juros têm teto.</strong> O prazo máximo do consignado do INSS é de {MAX_TERM_MONTHS}{' '}
            meses (9 anos). O teto de juros é de {(REFERENCE_MONTHLY_RATE * 100).toFixed(2).replace('.', ',')}% ao
            mês no empréstimo e de {(CARD_REFERENCE_MONTHLY_RATE * 100).toFixed(2).replace('.', ',')}% ao mês nos
            cartões (Resolução CNPS nº 1.368/2025) — se um banco cobrar mais, recuse. A taxa final é sempre do banco e
            varia por instituição: compare antes de assinar.
          </p>
          <p>
            <strong>Não é a margem CLT.</strong> O trabalhador com carteira assinada tem outro regime (35%
            empréstimo + 5% cartão, sobre a renda líquida, Lei nº 14.431/2022). Já o BPC/LOAS tem margem própria
            de 35% no total. Confira a margem exata do seu benefício no extrato de consignações do Meu INSS
            (gov.br) antes de contratar.
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/consignado" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Margem consignável CLT <ArrowRight size={14} />
          </Link>
          <Link to="/aposentadoria" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Aposentadoria e salário <ArrowRight size={14} />
          </Link>
          <Link to="/pensao-por-morte" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Pensão por morte <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Fontes oficiais</h2>
        <ul className="text-sm text-slate-700 leading-relaxed list-disc pl-5 space-y-1">
          <li>
            Lei nº 10.820/2003, art. 6º, § 5º — margem consignável de 45% para aposentados e pensionistas do INSS:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.planalto.gov.br/ccivil_03/leis/2003/l10.820.htm"
              target="_blank"
              rel="noopener noreferrer"
            >
              planalto.gov.br/ccivil_03/leis/2003/l10.820.htm
            </a>
          </li>
          <li>
            INSS — Consignação em benefícios do INSS: direitos e medidas de segurança:{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/inss/pt-br/direitos-e-deveres/pagamento-de-beneficios/consignacao-em-beneficios-do-inss-seus-direitos-e-medidas-de-seguranca"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/inss — consignação em benefícios
            </a>
          </li>
          <li>
            INSS — Prazo máximo de 108 meses para o consignado (IN PRES/INSS nº 204, de 04/05/2026):{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/inss/pt-br/direitos-e-deveres/pagamento-de-beneficios/consignacao-em-beneficios-do-inss-seus-direitos-e-medidas-de-seguranca"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/inss — consignação em benefícios
            </a>
          </li>
          <li>
            {rateIsReference
              ? 'Taxa de referência usada na simulação: teto do INSS de 1,85% a.m. (Resolução CNPS nº 1.368/2025).'
              : 'Taxa alterada por você: a referência do teto do INSS é 1,85% a.m. (Resolução CNPS nº 1.368/2025).'}{' '}
            <a
              className="text-blue-600 hover:underline break-all"
              href="https://www.gov.br/inss/pt-br/noticias/resolucao-que-reduz-juros-do-consignado-do-inss-e-publicada-no-diario-oficial"
              target="_blank"
              rel="noopener noreferrer"
            >
              gov.br/inss — teto de juros do consignado
            </a>
          </li>
        </ul>
        <p className="text-xs text-slate-500 leading-relaxed">
          Valores de referência: margem total {Math.round(TOTAL_MARGIN_RATE * 100)}% do benefício líquido; prazo
          máximo {MAX_TERM_MONTHS} meses; salário mínimo {formatCurrency(MINIMUM_WAGE)}. Esta página é informativa
          e não substitui a consulta ao Meu INSS ou ao banco.
        </p>
      </section>
    </div>
  );
};

export default RetireeConsignedView;
