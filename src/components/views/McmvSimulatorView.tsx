import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildMcmvShare } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import { usePrintPdf } from '../../hooks/usePrintPdf';
import Schema from '../Schema';
import { MCMV_SUBSIDY_NOTE, MCMV_INSTALLMENT_INCOME_CAP, MCMV_TOTAL_CHARGES_INCOME_CAP, estimateMcmvSubsidy, getMcmvAnnualRate, getMcmvFaixa, maxFinancedByInstallmentCap } from '../../services/mcmvRules';
import { nominalMonthlyRate, priceInstallment, sacFirstInstallment, sacLastInstallment } from '../../services/financingMath';
import { Home, Download, Printer, AlertTriangle, CheckCircle2 } from 'lucide-react';

type McmvRegion = 'norte_nordeste' | 'sul_sudeste_co';
type CityTier = 'capital_rm' | 'media' | 'pequena';
type PropertyCondition = 'novo' | 'usado';
type AmortizationSystem = 'price' | 'sac';

const McmvSimulatorView: React.FC = () => {
  const [familyIncome, setFamilyIncome] = useState<number>(3500);
  const [propertyValue, setPropertyValue] = useState<number>(220000);
  const [downPayment, setDownPayment] = useState<number>(25000);
  const [months, setMonths] = useState<number>(360);

  // Variáveis oficiais que definem taxa, teto e subsídio (Caixa / Ministério das Cidades)
  const [region, setRegion] = useState<McmvRegion>('sul_sudeste_co');
  const [cityTier, setCityTier] = useState<CityTier>('capital_rm');
  const [isFgtsCotista, setIsFgtsCotista] = useState<boolean>(true);
  const [hasDependentsOrCoBuyer, setHasDependentsOrCoBuyer] = useState<boolean>(true);
  const [propertyCondition, setPropertyCondition] = useState<PropertyCondition>('novo');
  const [amortSystem, setAmortSystem] = useState<AmortizationSystem>('price');

  const sim = useMemo(() => {
    const n = Math.min(420, Math.max(12, Math.round(months)));

    // Faixas, tetos e taxas pela Portaria MCID nº 333/2026
    // (mcmvRules.ts — tabela oficial por sub-faixa de renda/região/cotista).
    const faixa = getMcmvFaixa(familyIncome, cityTier);
    const faixaId = faixa.id;
    const faixaLabel = faixa.label;
    const maxPropertyCap = faixa.maxPropertyCap;
    const annualRate = faixaId === 0 ? 10.99 : getMcmvAnnualRate(familyIncome, region, isFgtsCotista);
    const fgtsDiscount = 0; // a tabela oficial já distingue cotista/não cotista

    // Subsídio ESTIMADO (curva linear — ver mcmvRules.ts): só Faixas 1
    // e 2 (renda até R$ 4.000) e imóvel dentro do teto.
    const exceedsPropertyCap = faixaId > 0 && propertyValue > maxPropertyCap;
    const estimatedSubsidy =
      (faixaId === 1 || faixaId === 2) && !exceedsPropertyCap
        ? estimateMcmvSubsidy({
            familyIncome,
            region,
            cityTier,
            propertyCondition,
            hasDependentsOrCoBuyer,
          })
        : 0;

    // Cota máxima de financiamento (80% imóvel novo; 70% usado em Faixas 1-2, 65% usado em Faixas 3-4)
    const maxLtv = propertyCondition === 'novo' ? 0.8 : faixaId >= 3 ? 0.65 : 0.7;
    const maxFinanceableByLtv = propertyValue * maxLtv;
    const requestedFinanced = Math.max(0, propertyValue - downPayment - estimatedSubsidy);
    const exceedsLtv = requestedFinanced > maxFinanceableByLtv;
    const minDownByLtv = Math.max(0, propertyValue - maxFinanceableByLtv - estimatedSubsidy);

    // M2 (Fase 4): taxa NOMINAL a.a. (convenção Caixa) — a mensal
    // é a anual ÷ 12, não a conversão efetiva (1+aa)^(1/12)−1.
    const i = nominalMonthlyRate(annualRate);

    // Tabela Price
    const priceInstallmentValue = priceInstallment(requestedFinanced, i, n);
    const priceTotal = priceInstallmentValue * n;

    // Tabela SAC
    const sacFirst = sacFirstInstallment(requestedFinanced, i, n);
    const sacLast = sacLastInstallment(requestedFinanced, i, n);
    const sacTotal = ((sacFirst + sacLast) / 2) * n;

    const selectedFirstInstallment = amortSystem === 'price' ? priceInstallmentValue : sacFirst;
    // M5 (Lei 8.692/1993): os ENCARGOS TOTAIS (parcela + seguros) são
    // limitados a 30% da renda; a parcela sozinha é checada contra
    // 25%, deixando margem para os seguros dentro dos 30%.
    const maxAllowedInstallment = familyIncome * MCMV_INSTALLMENT_INCOME_CAP;
    const maxAllowedTotalCharges = familyIncome * MCMV_TOTAL_CHARGES_INCOME_CAP;
    const incomeCommitmentPct = familyIncome > 0 ? (selectedFirstInstallment / familyIncome) * 100 : 0;
    const exceedsIncomeLimit = selectedFirstInstallment > maxAllowedInstallment;

    // Entrada mínima também pelo teto de renda (M5): o bloqueio mais
    // comum é a renda — a entrada precisa cobrir o que a parcela de
    // 25% da renda não financia, além do limite do LTV.
    const maxFinancedByIncome = maxFinancedByInstallmentCap(maxAllowedInstallment, i, n, amortSystem);
    const minDownByIncome = Math.max(0, propertyValue - maxFinancedByIncome - estimatedSubsidy);
    const minRequiredDownPayment = Math.max(minDownByLtv, minDownByIncome);

    return {
      n,
      faixaId,
      faixaLabel,
      annualRate,
      fgtsDiscount,
      maxPropertyCap,
      exceedsPropertyCap,
      estimatedSubsidy,
      cityFactor: cityTier === 'capital_rm' ? 1.0 : cityTier === 'media' ? 0.85 : 0.7,
      socialFactor: hasDependentsOrCoBuyer ? 1.0 : 0.7,
      maxLtv,
      maxFinanceableByLtv,
      financed: requestedFinanced,
      exceedsLtv,
      minRequiredDownPayment,
      monthlyRate: i,
      priceInstallment: priceInstallmentValue,
      priceTotal,
      sacFirst,
      sacLast,
      sacTotal,
      selectedFirstInstallment,
      maxAllowedInstallment,
      maxAllowedTotalCharges,
      incomeCommitmentPct,
      exceedsIncomeLimit,
    };
  }, [
    familyIncome,
    propertyValue,
    downPayment,
    months,
    region,
    cityTier,
    isFgtsCotista,
    hasDependentsOrCoBuyer,
    propertyCondition,
    amortSystem,
  ]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  const simulationTitle = `Minha Casa, Minha Vida ${ACTIVE_YEAR}`;

  // Linhas do PDF — as mesmas do "Baixar PDF" genérico e do "Imprimir / PDF",
  // para os dois nunca divergirem.
  // H12 (Fase 1): entram os alertas de enquadramento (mesmas condições e
  // mensagens da tela) quando o cenário está desenquadrado, para o
  // subsídio zerado / parcela alta não parecerem uma simulação normal.
  // M2 (Fase 1): entram juros totais (Price e SAC) e a economia no SAC.
  const mcmvShare = useMemo(
    () => buildMcmvShare({ ...sim, propertyValue, amortSystem }),
    [sim, propertyValue, amortSystem]
  );
  const simulationRows = mcmvShare.rows;

  // "Imprimir / PDF" abre o MESMO PDF genérico numa nova aba, para imprimir
  // de lá; se o navegador bloquear a aba, baixa o arquivo como fallback.
  // O window.print() antigo imprimia a página inteira (formulário + alertas
  // de enquadramento), um documento sem sentido comparado ao PDF da simulação.
  // Endurecido com o `usePrintPdf` (M11): trava de duplo clique, loading e
  // mensagem visível se o import dinâmico falhar.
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
      `Simulacao Minha Casa Minha Vida ${ACTIVE_YEAR} - Calculadora Salario BR`,
      `Faixa;${sim.faixaLabel};Renda Bruta;${fmt(familyIncome)};Valor Imovel;${fmt(propertyValue)}`,
      `Entrada+FGTS;${fmt(downPayment)};Subsidio Estimado;${fmt(sim.estimatedSubsidy)};Valor Financiado;${fmt(sim.financed)}`,
      `Taxa Anual (%);${fmt(sim.annualRate)};Prazo (Meses);${n};Total Price;${fmt(sim.priceTotal)};Total SAC;${fmt(sim.sacTotal)}`,
      '',
      'Mes;Parcela Price (R$);Amortizacao Price (R$);Juros Price (R$);Saldo Devedor Price (R$);Parcela SAC (R$);Amortizacao SAC (R$);Juros SAC (R$);Saldo Devedor SAC (R$)',
    ];

    for (let m = 1; m <= n; m++) {
      const priceInterest = priceBalance * i;
      const priceAmort = Math.max(0, sim.priceInstallment - priceInterest);
      priceBalance = Math.max(0, priceBalance - priceAmort);

      const sacInterest = sacBalance * i;
      const sacInstallment = sacAmort + sacInterest;
      sacBalance = Math.max(0, sacBalance - sacAmort);

      lines.push(
        `${m};${fmt(sim.priceInstallment)};${fmt(priceAmort)};${fmt(priceInterest)};${fmt(priceBalance)};${fmt(sacInstallment)};${fmt(sacAmort)};${fmt(sacInterest)};${fmt(sacBalance)}`
      );
    }

    const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `simulacao-mcmv-${n}x-${ACTIVE_YEAR}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageTitle = `Minha Casa, Minha Vida ${ACTIVE_YEAR}: Faixas, Subsídio e Juros`;
  const pageDesc = `Simule o Minha Casa, Minha Vida em ${ACTIVE_YEAR}: Faixas 1 a 4, subsídio, cotista FGTS, SAC e Price até 420 meses.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/minha-casa-minha-vida" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/minha-casa-minha-vida',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <Home size={14} /> Habitação {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Simulador Minha Casa, Minha Vida ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Cálculo completo pelas regras vigentes da Caixa (Faixas 1 a 4, Portaria MCID nº 333/2026): subsídio por renda, região, porte da cidade e composição familiar, desconto de cotista FGTS e comparação SAC vs. Price até 420 meses.
        </p>
        <p className="text-amber-800 bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 text-xs leading-relaxed max-w-3xl">
          <strong>{MCMV_SUBSIDY_NOTE}</strong> A curva exata do subsídio (que considera renda, cidade e tamanho do imóvel) não é publicada como fórmula fechada — o valor exibido é uma aproximação linear (R$ 50.000 para renda até R$ 1.750, descendo até R$ 1.900 com renda de R$ 3.700, zero acima de R$ 4.000).
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <InputGroup
            label="Renda Familiar Bruta Mensal (R$)"
            value={familyIncome}
            onChange={(v) => setFamilyIncome(Math.max(0, Number(v)))}
            isCurrency
          />
          <PresetChips
            items={[2500, 4000, 7500, 11000].map((v) => ({
              label: formatCurrency(v),
              active: familyIncome === v,
              onClick: () => setFamilyIncome(v),
            }))}
          />

          <InputGroup
            label="Valor do Imóvel (R$)"
            value={propertyValue}
            onChange={(v) => setPropertyValue(Math.max(0, Number(v)))}
            isCurrency
          />
          <InputGroup
            label="Entrada + Saldo FGTS (R$)"
            value={downPayment}
            onChange={(v) => setDownPayment(Math.max(0, Number(v)))}
            isCurrency
          />

          <InputGroup
            label="Prazo (Meses — até 420)"
            value={months}
            onChange={(v) => setMonths(Math.min(420, Math.max(12, Number(v))))}
          />
          <PresetChips
            items={[
              { m: 240, label: '240x (20a)' },
              { m: 300, label: '300x (25a)' },
              { m: 360, label: '360x (30a)' },
              { m: 420, label: '420x (35a)' },
            ].map((item) => ({
              label: item.label,
              active: months === item.m,
              onClick: () => setMonths(item.m),
            }))}
          />

          <div className="pt-2 border-t border-slate-200/70 space-y-4">
            <div className="space-y-1.5">
              <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500">
                Região do Imóvel (Define Taxa de Juros)
              </span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setRegion('norte_nordeste')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    region === 'norte_nordeste' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Norte / Nordeste
                </button>
                <button
                  type="button"
                  onClick={() => setRegion('sul_sudeste_co')}
                  className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    region === 'sul_sudeste_co' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                  }`}
                >
                  Sul / Sudeste / C-O
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label htmlFor="mcmv-city-tier" className="block text-[11px] font-black uppercase tracking-wider text-slate-500">
                Porte do Município (Fator de Subsídio)
              </label>
              <select
                id="mcmv-city-tier"
                value={cityTier}
                onChange={(e) => setCityTier(e.target.value as CityTier)}
                className="w-full p-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700 outline-none focus:ring-2 focus:ring-blue-600 cursor-pointer"
              >
                <option value="capital_rm">Capital / Região Metropolitana (Fator 100% · Teto até R$ 275 mil)</option>
                <option value="media">Cidade Média — 100 mil a 750 mil hab. (Fator 85%)</option>
                <option value="pequena">Cidade Pequena — até 100 mil hab. (Fator 70%)</option>
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1.5">
                <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500">Tipo de Imóvel</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setPropertyCondition('novo')}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      propertyCondition === 'novo' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Novo
                  </button>
                  <button
                    type="button"
                    onClick={() => setPropertyCondition('usado')}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      propertyCondition === 'usado' ? 'bg-slate-900 text-white border-slate-900' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Usado
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <span className="block text-[11px] font-black uppercase tracking-wider text-slate-500">Sistema</span>
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => setAmortSystem('price')}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      amortSystem === 'price' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    Price
                  </button>
                  <button
                    type="button"
                    onClick={() => setAmortSystem('sac')}
                    className={`py-2 rounded-xl text-xs font-bold border cursor-pointer ${
                      amortSystem === 'sac' ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-700 border-slate-200'
                    }`}
                  >
                    SAC
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isFgtsCotista}
                  onChange={(e) => setIsFgtsCotista(e.target.checked)}
                  className="h-4 w-4 accent-blue-600 rounded"
                />
                <span className="text-xs font-bold text-slate-700">
                  Cotista do FGTS há 3+ anos <span className="text-emerald-700">(-0,50% a.a. nos juros)</span>
                </span>
              </label>

              <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasDependentsOrCoBuyer}
                  onChange={(e) => setHasDependentsOrCoBuyer(e.target.checked)}
                  className="h-4 w-4 accent-blue-600 rounded"
                />
                <span className="text-xs font-bold text-slate-700">
                  Possui dependente(s) ou mais de 1 comprador <span className="text-slate-500">(Fator Social 100%)</span>
                </span>
              </label>
            </div>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Subsídio Estimado" value={sim.estimatedSubsidy} />
            <ResultCard label="Valor Financiado" value={sim.financed} />
            <ResultCard
              label={amortSystem === 'price' ? 'Parcela Fixa (Price)' : '1ª Parcela (SAC)'}
              value={sim.selectedFirstInstallment}
              isMain
            />
          </div>

          {/* Alertas de Elegibilidade Caixa */}
          {(sim.exceedsPropertyCap || sim.exceedsLtv || sim.exceedsIncomeLimit) ? (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-950 space-y-1.5">
              <p className="font-black text-amber-900 flex items-center gap-1.5">
                <AlertTriangle size={15} /> Pontos de Atenção no Enquadramento Caixa
              </p>
              {sim.exceedsPropertyCap && (
                <p>
                  • <strong>Teto do imóvel ultrapassado:</strong> na {sim.faixaLabel}, o teto estimado para este porte de município é <strong>{formatCurrency(sim.maxPropertyCap)}</strong> (subsídio zerado acima do teto).
                </p>
              )}
              {sim.exceedsLtv && (
                <p>
                  • <strong>Cota máxima de financiamento ({Math.round(sim.maxLtv * 100)}%):</strong> para imóvel {propertyCondition}, o banco financia até <strong>{formatCurrency(sim.maxFinanceableByLtv)}</strong>. Entrada mínima sugerida: <strong>{formatCurrency(sim.minRequiredDownPayment)}</strong>.
                </p>
              )}
              {sim.exceedsIncomeLimit && (
                <p>
                  • <strong>Comprometimento de renda ({sim.incomeCommitmentPct.toFixed(1)}%):</strong> a parcela supera o limite de <strong>25% da renda ({formatCurrency(sim.maxAllowedInstallment)})</strong> — os encargos totais (parcela + seguros) são limitados a 30% pela Lei 8.692/1993. Aumente a entrada, estenda o prazo para 420x ou compare Price vs. SAC.
                </p>
              )}
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 font-bold">
              <CheckCircle2 size={16} className="shrink-0 text-emerald-600" />
              Enquadramento compatível: parcela dentro do limite de 25% da renda ({sim.incomeCommitmentPct.toFixed(1)}%) e imóvel dentro do teto da faixa. Encargos totais (parcela + seguros) limitados a 30% da renda (Lei 8.692/1993).
            </div>
          )}

          <div className="flex flex-wrap items-center gap-2.5 print:hidden">
            <ShareResultActions
              summaryText={mcmvShare.summaryText}
              shareUrl="https://calculadorasalariobr.vercel.app/minha-casa-minha-vida"
            />
            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-black shadow-sm transition-colors cursor-pointer"
            >
              <Download size={14} />
              Exportar Simulação Completa (Excel/CSV)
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
            <h2 className="text-base font-black text-slate-800 mb-3">
              {sim.faixaLabel} — Taxa Nominal ~{sim.annualRate.toFixed(2).replace('.', ',')}% a.a. (convenção Caixa: mensal = anual ÷ 12)
            </h2>
            <Row label="Parcela Máxima (25% da renda)" value={sim.maxAllowedInstallment} />
            <Row label="Encargos Totais Máximos (30% da renda — Lei 8.692/1993)" value={sim.maxAllowedTotalCharges} />
            <Row label="Subsídio Estimado (Fator Cidade × Social)" value={sim.estimatedSubsidy} isPositive />
            <Row label="Parcela Fixa (Tabela Price)" value={sim.priceInstallment} highlight={amortSystem === 'price'} />
            <Row label="1ª Parcela (Tabela SAC)" value={sim.sacFirst} highlight={amortSystem === 'sac'} />
            <Row label="Última Parcela (Tabela SAC)" value={sim.sacLast} />
            <Row label="Total Pago (Price)" value={sim.priceTotal} />
            <Row label="Total Pago (SAC)" value={sim.sacTotal} />
            <Row label="Economia Total no SAC vs. Price" value={Math.max(0, sim.priceTotal - sim.sacTotal)} isPositive />
          </div>
        </section>
      </div>
    </div>
  );
};

export default McmvSimulatorView;
