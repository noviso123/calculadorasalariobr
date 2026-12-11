import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { CDI_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { clampNumber, MAX_INSTALLMENTS } from '../../utils/inputLimits';
import { InputGroup, PresetChips, ResultCard, ShareResultActions } from '../Shared';
import { buildCashVsInstallmentsSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { ShoppingBag } from 'lucide-react';

const CashVsInstallmentsView: React.FC = () => {
  const [cashPrice, setCashPrice] = useState<number>(1800);
  const [installmentsCount, setInstallmentsCount] = useState<number>(10);
  const [installmentPrice, setInstallmentPrice] = useState<number>(200);
  const [cdiMonthlyPct, setCdiMonthlyPct] = useState<number>(CDI_REFERENCE.monthlyPct);

  const sim = useMemo(() => {
    // Fase 1 (H2): nº de parcelas travado em 360 — o `for` do valor
    // presente sem teto congelava a aba ao colar ~400 dígitos
    // (`Infinity`) no campo. `Math.floor` preserva o comportamento
    // atual para valores fracionados (k <= 10,5 roda 10 vezes).
    const safeCount = Number.isFinite(installmentsCount)
      ? Math.min(MAX_INSTALLMENTS, Math.max(1, Math.floor(installmentsCount)))
      : 1;
    const totalInstallments = safeCount * installmentPrice;
    const extraPaid = totalInstallments - cashPrice;
    const monthlyRate = cdiMonthlyPct / 100;
    // Valor presente das parcelas descontadas pelo rendimento do CDI
    let presentValue = 0;
    for (let k = 1; k <= safeCount; k++) {
      presentValue += installmentPrice / Math.pow(1 + monthlyRate, k);
    }
    const isCashBetter = cashPrice <= presentValue;
    return {
      totalInstallments,
      extraPaid,
      presentValue,
      isCashBetter,
      bestLabel: isCashBetter ? 'Comprar à Vista' : 'Parcelar (e render o dinheiro)',
    };
  }, [cashPrice, installmentsCount, installmentPrice, cdiMonthlyPct]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `À Vista ou Parcelado ${ACTIVE_YEAR}`,
      rows: [
        ['À vista', formatCurrency(cashPrice)],
        ['Parcelado', `${installmentsCount}x de ${formatCurrency(installmentPrice)} (${formatCurrency(sim.totalInstallments)})`],
        ['Melhor opção', sim.bestLabel],
      ],
    });
    return () => clearSimulation();
  }, [sim, cashPrice, installmentsCount, installmentPrice, registerSimulation, clearSimulation]);

  const pageTitle = `À Vista ou Parcelado ${ACTIVE_YEAR} | Qual Compensa?`;
  const pageDesc = `Descubra se compensa mais pagar à vista com desconto ou parcelar deixando o dinheiro rendendo no CDI em ${ACTIVE_YEAR}.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/vista-ou-parcelado" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/vista-ou-parcelado',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <ShoppingBag size={14} /> Compras {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          À Vista ou Parcelado? ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare o desconto à vista com o rendimento do seu dinheiro no CDI/CDB caso escolha parcelar.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Preço à Vista (R$)" value={cashPrice} onChange={(v) => setCashPrice(Math.max(0, Number(v)))} isCurrency />
        <InputGroup label="Nº de Parcelas" value={installmentsCount} onChange={(v) => setInstallmentsCount(clampNumber(v, 1, MAX_INSTALLMENTS, 10))} />
        <InputGroup label="Valor de Cada Parcela (R$)" value={installmentPrice} onChange={(v) => setInstallmentPrice(Math.max(0, Number(v)))} isCurrency />
        <div className="space-y-2">
          <InputGroup label="Rendimento Mensal (%)" value={cdiMonthlyPct} onChange={(v) => setCdiMonthlyPct(clampNumber(v, 0, 100, CDI_REFERENCE.monthlyPct))} warning={cdiMonthlyPct > 5 ? 'Rendimento acima de 5% a.m. está fora do usual — confira o valor digitado.' : undefined} />
          <PresetChips
            items={[0.5, 1.0, CDI_REFERENCE.monthlyPct].map((r) => ({
              label: `${r}% a.m.`,
              active: cdiMonthlyPct === r,
              onClick: () => setCdiMonthlyPct(r),
            }))}
          />
          <p className="text-[11px] text-slate-500 leading-relaxed">
            CDI mensal ~{CDI_REFERENCE.monthlyPct.toLocaleString('pt-BR')}% a.m. — {referenceLabel(CDI_REFERENCE.source, CDI_REFERENCE.reference)}.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResultCard label="Total Parcelado" value={sim.totalInstallments} />
        <ResultCard label="Valor Presente (Com CDI)" value={sim.presentValue} />
        <div className="p-5 sm:p-6 rounded-[1.75rem] border bg-gradient-to-br from-blue-700 to-indigo-700 text-white shadow-xl flex flex-col justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 text-blue-100">Melhor Opção</span>
          <span className="text-lg sm:text-xl font-black">{sim.bestLabel}</span>
        </div>
      </div>

      <ShareResultActions
        summaryText={buildCashVsInstallmentsSummaryText({
          cashPrice,
          installmentsCount,
          installmentPrice,
          totalInstallments: sim.totalInstallments,
          bestLabel: sim.bestLabel,
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/vista-ou-parcelado"
      />
    </div>
  );
};

export default CashVsInstallmentsView;
