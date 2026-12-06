import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR, INSS_CEILING, MEI_DAS_SERVICES, MINIMUM_WAGE } from '../../config/taxConstants';
import { getActiveTaxParameters } from '../../config/yearTransitionEngine';
import { calculateIrpfOnly, calculateSimplesMonthlyDas } from '../../services/taxService';
import { formatCurrency } from '../../utils/formatters';
import { CANONICAL_ORIGIN, getShareUrl } from '../../utils/siteUrl';
import { buildCreatorSummaryText, creatorRegimeLabel } from '../../utils/sharePhase4C';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { Video } from 'lucide-react';

type PlatformType = 'youtube' | 'tiktok' | 'kwai' | 'twitch';

const PLATFORM_META: Record<PlatformType, { label: string; defaultRpmUsd: number; defaultViews: number }> = {
  youtube: { label: 'YouTube (AdSense)', defaultRpmUsd: 1.85, defaultViews: 500000 },
  tiktok: { label: 'TikTok (Creativity / Lives)', defaultRpmUsd: 0.45, defaultViews: 1500000 },
  kwai: { label: 'Kwai (Creator / Bônus)', defaultRpmUsd: 0.3, defaultViews: 1200000 },
  twitch: { label: 'Twitch / Kick (Ads + Subs)', defaultRpmUsd: 2.1, defaultViews: 120000 },
};

const CreatorIncomeView: React.FC = () => {
  const [platform, setPlatform] = useState<PlatformType>('youtube');
  const [monthlyViews, setMonthlyViews] = useState<number>(500000);
  const [rpmUsd, setRpmUsd] = useState<number>(1.85);
  const [sponsorshipsBrl, setSponsorshipsBrl] = useState<number>(2500);
  const [exchangeRate, setExchangeRate] = useState<number>(5.75);
  const [hasW8Ben, setHasW8Ben] = useState<boolean>(true);
  const [usAudiencePct, setUsAudiencePct] = useState<number>(10);

  const handlePlatformChange = (next: PlatformType) => {
    setPlatform(next);
    setRpmUsd(PLATFORM_META[next].defaultRpmUsd);
    setMonthlyViews(PLATFORM_META[next].defaultViews);
  };

  const sim = useMemo(() => {
    const grossPlatformUsd = (monthlyViews / 1000) * rpmUsd;
    // Com W-8BEN: retenção nos EUA incide apenas sobre audiência dos EUA (30% sobre a fatia EUA).
    // Sem W-8BEN: retenção padrão de 24% sobre a receita global da plataforma.
    const usWithholdingRate = hasW8Ben ? (usAudiencePct / 100) * 0.3 : 0.24;
    const usWithholdingUsd = grossPlatformUsd * usWithholdingRate;
    const netPlatformUsd = Math.max(0, grossPlatformUsd - usWithholdingUsd);

    const platformBrl = netPlatformUsd * exchangeRate;
    const totalGrossBrl = platformBrl + sponsorshipsBrl;
    const annualBrl = totalGrossBrl * 12;

    // 1. Simples Nacional Anexo III — alíquota EFETIVA progressiva
    // sobre o faturamento anual (LC 123/2006). M4 (Fase 4): o DAS
    // fixo de 6% subestimava o imposto acima de R$ 180 mil/ano
    // (R$ 40.000/mês → DAS real R$ 3.930, não R$ 2.400).
    const simplesDas = calculateSimplesMonthlyDas(totalGrossBrl);
    const dasSimples = simplesDas.das;
    const dasEffectiveRatePct = simplesDas.effectiveRatePct;
    const proLabore = Math.min(INSS_CEILING, Math.max(MINIMUM_WAGE, totalGrossBrl * 0.28));
    const inssPj = proLabore * 0.11;
    const irpfPj = calculateIrpfOnly(proLabore - inssPj, proLabore);
    const netPj = Math.max(0, totalGrossBrl - dasSimples - inssPj - irpfPj);

    // 2. Pessoa Física (Carnê-Leão + INSS 20%)
    const inssPf = Math.min(INSS_CEILING, totalGrossBrl) * 0.2;
    const irpfPf = calculateIrpfOnly(totalGrossBrl - inssPf, totalGrossBrl);
    const netPf = Math.max(0, totalGrossBrl - inssPf - irpfPf);

    // 3. MEI (DAS fixo conforme base vigente se faturamento <= limite anual)
    const activeMei = getActiveTaxParameters().meiDas;
    const meiEligible = annualBrl <= activeMei.annualLimit;
    const meiDas = activeMei.services || MEI_DAS_SERVICES;
    const netMei = meiEligible ? Math.max(0, totalGrossBrl - meiDas) : netPj;

    return {
      grossPlatformUsd,
      usWithholdingUsd,
      netPlatformUsd,
      platformBrl,
      totalGrossBrl,
      dasSimples,
      dasEffectiveRatePct,
      inssPj,
      irpfPj,
      netPj,
      inssPf,
      irpfPf,
      netPf,
      meiEligible,
      meiDas,
      netMei,
      annualNetBest: (meiEligible ? netMei : netPj) * 12,
    };
  }, [monthlyViews, rpmUsd, sponsorshipsBrl, exchangeRate, hasW8Ben, usAudiencePct]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Ganhos de Criador ${ACTIVE_YEAR}`,
      rows: [
        ['Plataforma', PLATFORM_META[platform].label],
        ['Views mensais', monthlyViews.toLocaleString('pt-BR')],
        ['Bruto total', `${formatCurrency(sim.totalGrossBrl)}/mês`],
        [`Líquido (${creatorRegimeLabel(sim.meiEligible)})`, `${formatCurrency(sim.meiEligible ? sim.netMei : sim.netPj)}/mês`],
        ['Líquido anual', formatCurrency(sim.annualNetBest)],
      ],
    });
    return () => clearSimulation();
  }, [sim, platform, monthlyViews, registerSimulation, clearSimulation]);

  const pageTitle = `Calculadora de Ganhos YouTube, TikTok, Kwai e Impostos ${ACTIVE_YEAR}`;
  const pageDesc = `Simule quanto ganha no YouTube, TikTok, Kwai e Twitch em ${ACTIVE_YEAR} por visualizações (RPM), retenção W-8BEN nos EUA e impostos no Brasil (MEI, Simples e Carnê-Leão).`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/ganhos-youtube-tiktok`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: `${CANONICAL_ORIGIN}/ganhos-youtube-tiktok`,
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-50 text-rose-700 text-xs font-black uppercase tracking-wider">
          <Video size={14} /> Economia dos Criadores {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Ganhos YouTube, TikTok, Kwai e Impostos ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule sua receita em dólar por visualizações (RPM) + publis, veja o impacto do formulário W-8BEN e compare impostos entre MEI, Simples Nacional e Pessoa Física.
        </p>
      </header>

      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <section className="w-full lg:w-5/12 glass-card p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-lg space-y-5">
          <PresetChips
            title="Plataforma Principal"
            accent="orange"
            items={(Object.keys(PLATFORM_META) as PlatformType[]).map((key) => ({
              label: PLATFORM_META[key].label,
              active: platform === key,
              onClick: () => handlePlatformChange(key),
            }))}
          />

          <InputGroup
            label="Visualizações Mensais Monetizadas"
            value={monthlyViews}
            onChange={(v) => setMonthlyViews(Math.max(0, Number(v)))}
            isCurrency={false}
          />
          <InputGroup
            label="RPM Médio da Plataforma (US$ a cada 1.000 views)"
            value={rpmUsd}
            onChange={(v) => setRpmUsd(Math.max(0, Number(v)))}
            isCurrency={false}
          />
          <InputGroup
            label="Publis, Patrocínios e Afiliados no Mês (R$)"
            value={sponsorshipsBrl}
            onChange={(v) => setSponsorshipsBrl(Math.max(0, Number(v)))}
            isCurrency
          />
          <InputGroup
            label="Cotação do Dólar (R$)"
            value={exchangeRate}
            onChange={(v) => setExchangeRate(Math.max(0.1, Number(v)))}
            isCurrency
          />

          <div className="space-y-2.5 pt-2">
            <label className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={hasW8Ben}
                onChange={(e) => setHasW8Ben(e.target.checked)}
                className="h-4 w-4 accent-rose-600 rounded"
              />
              <span className="text-xs font-bold text-slate-700">
                Formulário W-8BEN enviado (evita retenção de 24% global)
              </span>
            </label>
            {hasW8Ben && (
              <InputGroup
                label="Audiência dos EUA (% das views)"
                value={usAudiencePct}
                onChange={(v) => setUsAudiencePct(Math.max(0, Math.min(100, Number(v))))}
                isCurrency={false}
                isSmall
              />
            )}
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0" aria-live="polite">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <ResultCard label="Bruto Total (Mês)" value={sim.totalGrossBrl} />
            <ResultCard label={sim.meiEligible ? 'Líquido no MEI (Mês)' : 'Líquido Simples PJ (Mês)'} value={sim.meiEligible ? sim.netMei : sim.netPj} isMain />
            <ResultCard label="Líquido no PF (Carnê-Leão)" value={sim.netPf} />
          </div>

          <ShareResultActions
            summaryText={buildCreatorSummaryText({
              platformLabel: PLATFORM_META[platform].label,
              monthlyViews,
              totalGrossBrl: sim.totalGrossBrl,
              meiEligible: sim.meiEligible,
              netMei: sim.netMei,
              netPj: sim.netPj,
              annualNetBest: sim.annualNetBest,
            })}
            shareUrl={getShareUrl('/ganhos-youtube-tiktok')}
          />

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Receita da Plataforma & Retenção EUA</h2>
            <Row label={`Receita Bruta Plataforma (US$ ${sim.grossPlatformUsd.toFixed(2)})`} value={sim.grossPlatformUsd * exchangeRate} />
            <Row
              label={hasW8Ben ? `Retenção EUA (30% sobre ${usAudiencePct}% EUA)` : 'Retenção EUA sem W-8BEN (24% global)'}
              value={-(sim.usWithholdingUsd * exchangeRate)}
              isNegative
            />
            <Row label="Publis & Patrocínios (Brasil)" value={sponsorshipsBrl} isPositive />
            <Row label="Total Bruto no Brasil" value={sim.totalGrossBrl} highlight />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-2 shadow-sm">
            <h2 className="text-base font-black text-slate-800 mb-3">Comparação Tributária no Brasil</h2>
            {sim.meiEligible && <Row label="MEI (DAS fixo estimado)" value={-sim.meiDas} isNegative />}
            <Row label={`Simples Nacional Anexo III (DAS ${sim.dasEffectiveRatePct.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}% efetivo + INSS/IRRF)`} value={-(sim.dasSimples + sim.inssPj + sim.irpfPj)} isNegative />
            <Row label="Pessoa Física Carnê-Leão (INSS 20% + IRPF)" value={-(sim.inssPf + sim.irpfPf)} isNegative />
            <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
              DAS pela alíquota efetiva do Anexo III (LC 123/2006) sobre o faturamento anual — 6% até R$ 180 mil/ano,
              subindo por faixa acima disso. Se o Fator R (folha de pagamento ÷ faturamento) for menor que 28%, o
              enquadramento cai no Anexo V (a partir de 15,5%). Simplificação: o pró-labore é fixo em 28% do
              faturamento (mínimo para manter o Fator R, limitado ao teto do INSS) — o valor real pode ser maior
              ou menor conforme a folha da empresa.
            </p>
            <Row
              label={sim.meiEligible ? 'Melhor Cenário: Líquido MEI' : 'Melhor Cenário: Líquido Simples PJ'}
              value={sim.meiEligible ? sim.netMei : sim.netPj}
              highlight
              isPositive
            />
          </div>
        </section>
      </div>
    </div>
  );
};

export default CreatorIncomeView;
