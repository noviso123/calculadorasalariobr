import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, INSS_CEILING, MINIMUM_WAGE } from '../../config/taxConstants';
import { calculateIrpfOnly } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { buildRemoteSummaryText } from '../../utils/sharePhase4C';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Globe2 } from 'lucide-react';

type CurrencyCode = 'USD' | 'EUR' | 'GBP' | 'CAD';

const CURRENCY_DEFAULTS: Record<CurrencyCode, { label: string; symbol: string; rate: number }> = {
  USD: { label: 'Dólar Americano (USD)', symbol: 'US$', rate: 5.75 },
  EUR: { label: 'Euro (EUR)', symbol: '€', rate: 6.15 },
  GBP: { label: 'Libra Esterlina (GBP)', symbol: '£', rate: 7.3 },
  CAD: { label: 'Dólar Canadense (CAD)', symbol: 'C$', rate: 4.15 },
};

const RemoteForeignSalaryView: React.FC = () => {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [foreignAmount, setForeignAmount] = useState<number>(4000);
  const [exchangeRate, setExchangeRate] = useState<number>(CURRENCY_DEFAULTS.USD.rate);
  const [platformFeePct, setPlatformFeePct] = useState<number>(1.0);
  const [accountingFee, setAccountingFee] = useState<number>(250);
  const [exportTaxExemption, setExportTaxExemption] = useState<boolean>(true);
  const [useFatorR, setUseFatorR] = useState<boolean>(true);

  const handleCurrencyChange = (next: CurrencyCode) => {
    setCurrency(next);
    setExchangeRate(CURRENCY_DEFAULTS[next].rate);
  };

  const sim = useMemo(() => {
    const grossBrl = foreignAmount * exchangeRate;
    const feeBrl = grossBrl * (platformFeePct / 100);
    const netReceivedBrl = Math.max(0, grossBrl - feeBrl);

    // 1. PJ Simples Nacional (Anexo III com Fator R vs Anexo V)
    // Exportação de serviços tem isenção de PIS, COFINS e ISS (~40% a ~50% de redução na alíquota do Simples)
    const baseRate = useFatorR ? 0.06 : 0.155;
    const effectiveDasRate = exportTaxExemption ? baseRate * 0.52 : baseRate;
    const dasTax = netReceivedBrl * effectiveDasRate;

    // Pró-labore mínimo de 28% para garantir Fator R (limitado ao teto INSS)
    const proLabore = useFatorR ? Math.min(INSS_CEILING, Math.max(MINIMUM_WAGE, netReceivedBrl * 0.28)) : MINIMUM_WAGE;
    const inssPj = proLabore * 0.11;
    const irpfPj = calculateIrpfOnly(proLabore - inssPj, proLabore);

    const totalCostPj = dasTax + inssPj + irpfPj + accountingFee;
    const netPj = Math.max(0, netReceivedBrl - totalCostPj);

    // 2. Pessoa Física (Carnê-Leão + INSS Autônomo 20% limitado ao teto)
    const inssPf = Math.min(INSS_CEILING, netReceivedBrl) * 0.2;
    const irpfPf = calculateIrpfOnly(netReceivedBrl - inssPf, netReceivedBrl);
    const totalCostPf = inssPf + irpfPf;
    const netPf = Math.max(0, netReceivedBrl - totalCostPf);

    const monthlySavings = netPj - netPf;
    const annualBrl = netPj * 12;
    // M19: o limite do MEI incide sobre a RECEITA BRUTA (antes da taxa da
    // plataforma), não sobre o líquido — antes usava o líquido e podia
    // mostrar como elegível quem já estourou o teto.
    const meiEligible = grossBrl * 12 <= 81000;

    return {
      grossBrl,
      feeBrl,
      netReceivedBrl,
      effectiveDasRatePct: effectiveDasRate * 100,
      dasTax,
      inssPj,
      irpfPj,
      totalCostPj,
      netPj,
      inssPf,
      irpfPf,
      totalCostPf,
      netPf,
      monthlySavings,
      annualBrl,
      meiEligible,
    };
  }, [foreignAmount, exchangeRate, platformFeePct, accountingFee, exportTaxExemption, useFatorR]);

  const curMeta = CURRENCY_DEFAULTS[currency];

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Salário no Exterior ${ACTIVE_YEAR}`,
      rows: [
        ['Salário no exterior', `${curMeta.symbol} ${foreignAmount.toLocaleString('pt-BR')}`],
        ['Recebido pós-câmbio', formatCurrency(sim.netReceivedBrl)],
        ['Líquido PJ', `${formatCurrency(sim.netPj)}/mês`],
        ['Líquido PF', `${formatCurrency(sim.netPf)}/mês`],
        ['Líquido PJ anual', formatCurrency(sim.annualBrl)],
      ],
    });
    return () => clearSimulation();
  }, [sim, curMeta, foreignAmount, registerSimulation, clearSimulation]);
  const pageTitle = `Salário no Exterior ${ACTIVE_YEAR} | Dólar, Euro e Impostos`;
  const pageDesc = `Simule salário em dólar, euro ou libra trabalhando home office para o exterior em ${ACTIVE_YEAR}. Compare PJ Simples Nacional (isenção exportação) vs Carnê-Leão PF.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/salario-exterior-home-office`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/salario-exterior-home-office`,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <Globe2 size={14} /> Trabalho Remoto Internacional {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Salário Home Office em Dólar / Exterior ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Converta ganhos em moeda estrangeira, desconte taxa de remessa e compare a tributação no Brasil: PJ (com isenção de exportação de serviços) vs Pessoa Física (Carnê-Leão).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <PresetChips
            title="Moeda do Contrato"
            accent="indigo"
            items={(Object.keys(CURRENCY_DEFAULTS) as CurrencyCode[]).map((code) => ({
              label: `${code} (${CURRENCY_DEFAULTS[code].symbol})`,
              active: currency === code,
              onClick: () => handleCurrencyChange(code),
            }))}
          />

          <InputGroup
            label={`Salário Mensal (${curMeta.symbol})`}
            value={foreignAmount}
            onChange={(v) => setForeignAmount(Math.max(0, Number(v)))}
            isCurrency={false}
          />
          <InputGroup
            label={`Cotação ${currency} → Real (R$)`}
            value={exchangeRate}
            onChange={(v) => setExchangeRate(Math.max(0.1, Number(v)))}
            isCurrency
          />
          <InputGroup
            label="Taxa da Plataforma / Spread Cambial (%)"
            value={platformFeePct}
            onChange={(v) => setPlatformFeePct(Math.max(0, Math.min(15, Number(v))))}
            isCurrency={false}
          />
          <InputGroup
            label="Contabilidade Mensal PJ (R$)"
            value={accountingFee}
            onChange={(v) => setAccountingFee(Math.max(0, Number(v)))}
            isCurrency
          />

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={exportTaxExemption}
                onChange={(e) => setExportTaxExemption(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">
                Aplicar isenção de PIS/COFINS/ISS (Exportação de Serviços)
              </span>
            </label>
            <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useFatorR}
                onChange={(e) => setUseFatorR(e.target.checked)}
                className="h-4 w-4 accent-indigo-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">
                Otimizar pelo Fator R (Anexo III — pró-labore 28%)
              </span>
            </label>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Líquido no PJ (Mês)" value={sim.netPj} isMain />
            <ResultCard label="Líquido no PF (Carnê-Leão)" value={sim.netPf} />
            <ResultCard label="Economia PJ vs PF (Mês)" value={sim.monthlySavings} isConsigned />
          </div>

          <ShareResultActions
            summaryText={buildRemoteSummaryText({
              currencySymbol: curMeta.symbol,
              foreignAmount,
              netReceivedBrl: sim.netReceivedBrl,
              netPj: sim.netPj,
              annualBrl: sim.annualBrl,
              netPf: sim.netPf,
              meiEligible: sim.meiEligible,
            })}
            shareUrl={getShareUrl('/salario-exterior-home-office')}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">
              Detalhamento PJ Simples Nacional (DAS {sim.effectiveDasRatePct.toFixed(2)}%)
            </h2>
            <Row label="Bruto Convertido em Reais" value={sim.grossBrl} />
            <Row label={`Taxa de Câmbio / Plataforma (${platformFeePct}%)`} value={-sim.feeBrl} isNegative />
            <Row label="DAS (Exportação de Serviços)" value={-sim.dasTax} isNegative />
            <Row label="INSS sobre Pró-Labore (11%)" value={-sim.inssPj} isNegative />
            <Row label="IRRF sobre Pró-Labore" value={-sim.irpfPj} isNegative />
            <Row label="Contabilidade Mensal" value={-accountingFee} isNegative />
            <Row label="Líquido Final no Bolso (PJ)" value={sim.netPj} highlight isPositive />
            <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
              Simplificação: a isenção de PIS/COFINS/ISS na exportação de serviços é modelada como uma redução
              de ~48% na alíquota do Simples (fator 0,52 sobre a alíquota-base) — estimativa, sem fonte oficial
              única; o valor exato depende da composição do DAS e da atividade. A elegibilidade ao MEI usa a
              receita bruta anual (limite R$ 81.000/ano).
            </p>
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Comparação: Pessoa Física (Carnê-Leão)</h2>
            <Row label="INSS Autônomo (20% até o teto)" value={-sim.inssPf} isNegative />
            <Row label="IRPF Carnê-Leão Mensal" value={-sim.irpfPf} isNegative />
            <Row label="Líquido na Pessoa Física" value={sim.netPf} highlight />
            <p className="text-xs text-slate-600 pt-2">
              {sim.meiEligible
                ? 'Nota: seu faturamento anual está dentro do teto do MEI (R$ 81.000/ano), porém verifique se sua atividade (ex.: TI/desenvolvimento) é permitida no MEI.'
                : 'Nota: seu faturamento anual ultrapassa R$ 81.000/ano — não pode ser MEI; o regime mais vantajoso costuma ser ME (Simples Nacional).'}
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};

export default RemoteForeignSalaryView;
