import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildHomeFinancingShare } from '../../utils/sharePhase1Misc';
import { nominalMonthlyRate, priceInstallment, sacFirstInstallment, sacLastInstallment } from '../../services/financingMath';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { usePrintPdf } from '../../hooks/usePrintPdf';
import Schema from '../Schema';
import { Building2, Download, Printer } from 'lucide-react';

const HomeFinancingView: React.FC = () => {
  const [propertyValue, setPropertyValue] = useState<number>(350000);
  const [downPayment, setDownPayment] = useState<number>(70000);
  const [annualRate, setAnnualRate] = useState<number>(10.5);
  const [months, setMonths] = useState<number>(360);

  const sim = useMemo(() => {
    const financed = Math.max(0, propertyValue - downPayment);
    const n = Math.min(420, Math.max(12, Math.round(months)));
    // M2 (Fase 4): taxa NOMINAL a.a. (convenção Caixa/SFH) — a
    // mensal é a anual ÷ 12, não a conversão efetiva
    // (1+aa)^(1/12)−1. Price 280k/360m/10,5% = R$ 2.561,27.
    const i = nominalMonthlyRate(annualRate);
    const sacFirst = sacFirstInstallment(financed, i, n);
    const sacLast = sacLastInstallment(financed, i, n);
    const priceInstallmentValue = priceInstallment(financed, i, n);

    return {
      financed,
      n,
      monthlyRate: i,
      sacFirst,
      sacLast,
      priceInstallment: priceInstallmentValue,
      sacTotal: ((sacFirst + sacLast) / 2) * n,
      priceTotal: priceInstallmentValue * n,
    };
  }, [propertyValue, downPayment, annualRate, months]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  const simulationTitle = `Financiamento Imobiliário ${ACTIVE_YEAR}`;

  // Linhas do PDF — as mesmas do "Baixar PDF" genérico e do "Imprimir / PDF",
  // para os dois nunca divergirem.
  // M2 (Fase 1): entram juros totais (SAC e Price) antes da economia —
  // antes só as parcelas e os totais iam para o PDF/genérico, e o resumo
  // inline não trazia nem juros nem economia.
  const homeFinancingShare = useMemo(
    () => buildHomeFinancingShare(propertyValue, downPayment, sim),
    [propertyValue, downPayment, sim]
  );
  const simulationRows = homeFinancingShare.rows;

  // "Imprimir / PDF" abre o MESMO PDF genérico numa nova aba, para imprimir
  // de lá; se o navegador bloquear a aba, baixa o arquivo como fallback.
  // O window.print() antigo imprimia a página inteira (formulário + resultados),
  // um documento sem sentido comparado ao PDF da simulação. Endurecido com o
  // `usePrintPdf` (M11): trava de duplo clique, loading e mensagem visível
  // se o import dinâmico falhar.
  const { printPdf, isPrinting, printError } = usePrintPdf();
  const handlePrintPdf = useCallback(() => {
    void printPdf(async () => {
      const mod = await import('../../utils/pdfGenerator');
      mod.openPdfInNewTab(
        mod.buildGenericSimulationPdf(simulationTitle, window.location.href, simulationRows),
        () => mod.generateGenericSimulationPdf(simulationTitle, window.location.href, simulationRows)
      );
    });
  }, [printPdf, simulationTitle, simulationRows]);

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: simulationTitle,
      rows: simulationRows,
    });
    return () => clearSimulation();
  }, [simulationTitle, simulationRows, registerSimulation, clearSimulation]);

  const handleExportCsv = () => {
    const n = sim.n;
    const i = sim.monthlyRate;
    const sacAmort = sim.financed / n;
    let sacBalance = sim.financed;
    let priceBalance = sim.financed;

    const fmt = (v: number) => v.toFixed(2).replace('.', ',');
    const lines: string[] = [
      `Simulacao Financiamento Imobiliario ${ACTIVE_YEAR} - Calculadora Salario BR`,
      `Valor do Imovel;${fmt(propertyValue)};Entrada + FGTS;${fmt(downPayment)};Valor Financiado;${fmt(sim.financed)}`,
      `Taxa Anual (%);${fmt(annualRate)};Prazo (Meses);${n};Total SAC;${fmt(sim.sacTotal)};Total Price;${fmt(sim.priceTotal)}`,
      '',
      'Mes;Parcela SAC (R$);Amortizacao SAC (R$);Juros SAC (R$);Saldo Devedor SAC (R$);Parcela Price (R$);Amortizacao Price (R$);Juros Price (R$);Saldo Devedor Price (R$)',
    ];

    for (let m = 1; m <= n; m++) {
      const sacInterest = sacBalance * i;
      const sacInstallment = sacAmort + sacInterest;
      sacBalance = Math.max(0, sacBalance - sacAmort);

      const priceInterest = priceBalance * i;
      const priceAmort = Math.max(0, sim.priceInstallment - priceInterest);
      priceBalance = Math.max(0, priceBalance - priceAmort);

      lines.push(
        `${m};${fmt(sacInstallment)};${fmt(sacAmort)};${fmt(sacInterest)};${fmt(sacBalance)};${fmt(sim.priceInstallment)};${fmt(priceAmort)};${fmt(priceInterest)};${fmt(priceBalance)}`
      );
    }

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `financiamento-imobiliario-${n}x-${ACTIVE_YEAR}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Simulador de Financiamento Imobiliário ${ACTIVE_YEAR} | SAC e Price`;
  const pageDesc = `Simule financiamento de imóvel em ${ACTIVE_YEAR} com entrada + FGTS, prazo de até 35 anos e comparação entre Tabela SAC e Price.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/financiamento-imobiliario" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/financiamento-imobiliario',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Building2 size={14} /> Imóveis {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador de Financiamento Imobiliário ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule entrada, saldo financiado e compare as parcelas na Tabela SAC e Tabela Price.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup label="Valor do Imóvel (R$)" value={propertyValue} onChange={(v) => setPropertyValue(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Entrada + FGTS (R$)" value={downPayment} onChange={(v) => setDownPayment(Math.max(0, Number(v)))} isCurrency />
          <InputGroup label="Taxa de Juros Nominal Anual (% a.a.)" value={annualRate} onChange={(v) => setAnnualRate(Math.max(0, Number(v)))} />
          <p className="text-[11px] text-slate-500 leading-relaxed -mt-2">
            Taxa nominal ao ano (convenção Caixa/SFH): a taxa mensal é a anual ÷ 12 — a mesma usada no simulador da Caixa.
          </p>
          <InputGroup label="Prazo (Meses — até 420)" value={months} onChange={(v) => setMonths(Math.min(420, Math.max(12, Number(v))))} />
          <PresetChips
            items={[
              { m: 180, label: '180x (15 anos)' },
              { m: 240, label: '240x (20 anos)' },
              { m: 360, label: '360x (30 anos)' },
              { m: 420, label: '420x (35 anos)' },
            ].map((item) => ({
              label: item.label,
              active: months === item.m,
              onClick: () => setMonths(item.m),
            }))}
          />
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Valor Financiado" value={sim.financed} />
            <ResultCard label="1ª Parcela (SAC)" value={sim.sacFirst} isMain />
            <ResultCard label="Parcela Fixa (Price)" value={sim.priceInstallment} />
          </div>

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <ShareResultActions
              summaryText={homeFinancingShare.summaryText}
              shareUrl="https://calculadorasalariobr.vercel.app/financiamento-imobiliario"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Download size={14} />
              Exportar Tabela Completa (Excel/CSV)
            </button>
            <button
              type="button"
              onClick={handlePrintPdf}
              disabled={isPrinting}
              aria-live="polite"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-200 text-xs font-black shadow-sm transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-wait"
            >
              <Printer size={14} />
              {isPrinting ? 'Gerando PDF...' : 'Imprimir / PDF'}
            </button>
          </div>
          {printError && (
            <p role="alert" className="text-[11px] font-bold text-red-600 print:hidden">
              {printError}
            </p>
          )}

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <Row label="Última Parcela (SAC)" value={sim.sacLast} />
            <Row label="Total Pago (SAC)" value={sim.sacTotal} />
            <Row label="Total Pago (Price)" value={sim.priceTotal} />
            <Row label="Economia no SAC" value={sim.priceTotal - sim.sacTotal} highlight />
          </div>
        </section>
      </div>
    </div>
  );
};

export default HomeFinancingView;
