import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase } from 'lucide-react';
import { ACTIVE_YEAR, MINIMUM_WAGE } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { getSavedSalary, saveSalaryLocally } from '../../utils/localSalary';
import { InputGroup, PresetChips, ResultCard, Row, ShareResultActions } from '../Shared';
import { buildNoticePeriodSummaryText } from '../../utils/sharePhase1Misc';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const pageTitle = `Aviso Prévio ${ACTIVE_YEAR} — Quantos Dias e Quanto Vale`;
const pageDesc = `Calcule o aviso prévio ${ACTIVE_YEAR}: 30 dias mais 3 por ano de serviço, até 90 dias (Lei nº 12.506/2011). Veja o valor e a diferença entre trabalhado e indenizado.`;

const NoticePeriodView: React.FC = () => {
  const [grossSalary, setGrossSalary] = useState<number>(() => getSavedSalary() || 3000);
  const [fullYears, setFullYears] = useState<number>(2);
  const [noticeType, setNoticeType] = useState<'indenizado' | 'trabalhado'>('indenizado');
  // Fase 3 — B10: a proporcionalidade (30 + 3 dias por ano, até 90) da
  // Lei nº 12.506/2011 vale só na dispensa pelo empregador; no pedido
  // de demissão o aviso é de 30 dias (art. 487 CLT).
  const [reason, setReason] = useState<'dismissal' | 'resignation'>('dismissal');

  const sim = useMemo(() => {
    const safeGross = Math.max(0, Number.isFinite(grossSalary) ? grossSalary : 0);
    const safeYears = Math.max(0, Math.floor(Number.isFinite(fullYears) ? fullYears : 0));
    const days = reason === 'resignation' ? 30 : Math.min(90, 30 + 3 * safeYears);
    const value = safeGross > 0 ? (safeGross / 30) * days : 0;
    return { safeGross, safeYears, days, value };
  }, [grossSalary, fullYears, reason]);

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Aviso Prévio ${ACTIVE_YEAR}`,
      gross: sim.safeGross,
      // H2: o "líquido" aqui é o valor do aviso (não um salário
      // líquido), e o bruto é o salário mensal. Os rótulos dizem isso;
      // a dedup por rótulo+valor descarta as rows "Salário bruto
      // mensal" e "Valor do aviso", que repetem os canônicos.
      grossLabel: 'Salário Bruto Mensal',
      net: sim.value,
      netLabel: 'Valor do Aviso',
      rows: [
        ['Dias de aviso', `${sim.days} dias (${sim.safeYears} anos de casa)${reason === 'resignation' ? ' — pedido de demissão' : ' — dispensa sem justa causa'}`],
        ['Valor do aviso', formatCurrency(sim.value)],
        ['Tipo', noticeType],
        // "Valor por dia" (ResultCard) e o detalhamento da tela: antes só
        // o valor total do aviso ia para o PDF.
        ['Valor por dia', formatCurrency(sim.safeGross > 0 ? sim.safeGross / 30 : 0)],
        ['Salário bruto mensal', formatCurrency(sim.safeGross)],
      ],
    });
    return () => clearSimulation();
  }, [sim, noticeType, reason, registerSimulation, clearSimulation]);

  const canonicalUrl = `${CANONICAL_ORIGIN}/aviso-previo`;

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
          <Briefcase size={14} /> Rescisão CLT {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Aviso prévio: quantos dias você tem direito e quanto ele vale
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl leading-relaxed">
          Na dispensa sem justa causa, o aviso prévio é de 30 dias mais 3 dias por ano completo de serviço, até o
          limite de 90 dias (Lei nº 12.506/2011). No pedido de demissão, o aviso é de 30 dias, sem a
          proporcionalidade por tempo de casa (art. 487 da CLT). Informe o salário, o tempo de casa e o motivo
          para calcular.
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
            items={[MINIMUM_WAGE, 2500, 3000, 5000, 8000].map((val) => ({
              label: formatCurrency(val),
              active: grossSalary === val,
              onClick: () => {
                setGrossSalary(val);
                saveSalaryLocally(val);
              },
            }))}
          />
          <InputGroup
            label="Anos Completos de Serviço"
            value={fullYears}
            onChange={(v) => setFullYears(Math.max(0, Math.floor(Number(v) || 0)))}
          />
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Motivo do desligamento
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setReason('dismissal')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  reason === 'dismissal'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Dispensa sem justa causa
              </button>
              <button
                type="button"
                onClick={() => setReason('resignation')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  reason === 'resignation'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Pedido de demissão
              </button>
            </div>
            {reason === 'resignation' && (
              <p className="text-[11px] text-slate-500 leading-relaxed">
                No pedido de demissão o aviso é de 30 dias fixos (art. 487 da CLT) — o tempo de casa não
                aumenta os dias.
              </p>
            )}
          </div>
          <div className="space-y-2">
            <span className="block text-xs font-black uppercase tracking-wider text-slate-500">
              Tipo de aviso prévio
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setNoticeType('indenizado')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  noticeType === 'indenizado'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Indenizado
              </button>
              <button
                type="button"
                onClick={() => setNoticeType('trabalhado')}
                className={`px-3 py-2.5 rounded-xl text-xs font-black transition-colors cursor-pointer ${
                  noticeType === 'trabalhado'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                Trabalhado
              </button>
            </div>
          </div>
        </section>

        <section className="w-full lg:w-7/12 space-y-6 min-w-0">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-5 sm:p-6 rounded-[1.75rem] border bg-gradient-to-br from-blue-700 to-indigo-700 text-white border-transparent shadow-xl shadow-blue-500/20 flex flex-col justify-between animate-scale-in min-w-0 overflow-hidden">
              <span className="text-[10px] font-black uppercase tracking-[0.16em] mb-2.5 text-blue-100">
                Dias de Aviso Prévio
              </span>
              <span className="text-lg sm:text-xl xl:text-2xl font-black break-words tracking-tight leading-tight tabular-nums text-white drop-shadow-md">
                {sim.days} dias
              </span>
            </div>
            <ResultCard label="Valor do Aviso" value={sim.value} />
            <ResultCard label="Valor por Dia" value={sim.safeGross > 0 ? sim.safeGross / 30 : 0} />
          </div>

          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-1">
            <h2 className="text-base font-black text-slate-900 pb-3">Detalhamento do aviso prévio</h2>
            <Row label="Salário bruto mensal" value={sim.safeGross} highlight />
            <div className="flex justify-between items-center py-2 gap-3">
              <span className="text-slate-700 font-bold break-words text-xs sm:text-sm min-w-0">
                Anos completos de serviço
              </span>
              <span className="font-black whitespace-nowrap tabular-nums text-xs sm:text-sm text-slate-800">
                {sim.safeYears} {sim.safeYears === 1 ? 'ano' : 'anos'}
              </span>
            </div>
            <div className="flex justify-between items-center py-2 gap-3">
              <span className="text-slate-700 font-bold break-words text-xs sm:text-sm min-w-0">
                {reason === 'resignation'
                  ? 'Dias de aviso (pedido de demissão: 30 dias fixos)'
                  : 'Dias de aviso (30 + 3 por ano, máx. 90)'}
              </span>
              <span className="font-black whitespace-nowrap tabular-nums text-xs sm:text-sm text-slate-800">
                {sim.days} dias
              </span>
            </div>
            <Row label="Valor do aviso prévio" value={sim.value} isPositive highlight />
            <div className="flex justify-between items-center py-2 gap-3 text-slate-600 text-xs">
              <span>
                {noticeType === 'indenizado'
                  ? 'INSS e IRRF sobre o aviso indenizado'
                  : 'Pagamento do aviso trabalhado'}
              </span>
              <span className="font-black whitespace-nowrap">
                {noticeType === 'indenizado' ? 'Isento (não incide)' : 'Salário normal do mês'}
              </span>
            </div>
          </div>

          <ShareResultActions
            summaryText={buildNoticePeriodSummaryText(
              sim.days,
              sim.safeYears,
              sim.safeGross,
              sim.value,
              noticeType,
              reason,
            )}
            shareUrl={canonicalUrl}
          />
        </section>
      </div>

      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Trabalhado ou indenizado: qual a diferença?</h2>
        <div className="space-y-3 text-sm sm:text-base text-slate-700 leading-relaxed">
          <p>
            <strong>Aviso trabalhado:</strong> o empregado continua trabalhando durante o aviso e recebe o salário
            normal do período, com os descontos habituais de INSS e IRRF. Nesse caso, pode haver redução da jornada —
            a regra prevê 2 horas a menos por dia ou 7 dias corridos a menos no fim do aviso — para procurar outro
            emprego.
          </p>
          <p>
            <strong>Aviso indenizado:</strong> a empresa dispensa o cumprimento e paga o valor correspondente no
            termo de rescisão, sem o empregado precisar trabalhar os dias. O aviso indenizado não sofre desconto de
            INSS nem de IRRF. É a modalidade mais comum na dispensa sem justa causa.
          </p>
          <p>
            <strong>Projeção do fim do contrato:</strong> o aviso indenizado projeta a data de saída para frente —
            e essa projeção conta para os avos de férias proporcionais e de 13º proporcional da rescisão. É por isso
            que o número de dias do aviso muda o valor total da rescisão, e não só a linha do aviso.
          </p>
          <p>
            <strong>No acordo consensual (art. 484-A da CLT):</strong> o aviso indenizado é pago pela metade (50%),
            a multa do FGTS é de 20% (em vez de 40%) e o saque do FGTS é de até 80% do saldo, sem direito ao
            seguro-desemprego.
          </p>
          <p>
            <strong>Prazo de pagamento:</strong> as verbas rescisórias, incluindo o aviso, devem ser pagas em até 10
            dias corridos após o término do contrato (art. 477, §6º, da CLT).
          </p>
        </div>
        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/rescisao" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Calculadora completa de rescisão <ArrowRight size={14} />
          </Link>
          <Link to="/seguro-desemprego" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Seguro-desemprego após a dispensa <ArrowRight size={14} />
          </Link>
          <Link to="/guia/rescisao-clt" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Guia: rescisão CLT <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="bg-slate-50 rounded-3xl border border-slate-200 p-6 space-y-3">
        <h2 className="text-base font-black text-slate-800">Exemplo rápido</h2>
        <p className="text-sm text-slate-700 leading-relaxed">
          Salário de R$ 3.000,00 com 2 anos completos de serviço: aviso de 30 + 3 × 2 = 36 dias, no valor de
          R$ 3.000,00 ÷ 30 × 36 = R$ 3.600,00. Com 20 anos de casa, o aviso chega ao teto de 90 dias
          (30 + 3 × 20 = 90) — mas só na dispensa sem justa causa. No pedido de demissão, com qualquer
          tempo de casa, o aviso é de 30 dias (R$ 3.000,00 no mesmo salário). Confira a estimativa no
          simulador acima e o acerto completo na calculadora de rescisão.
        </p>
      </section>
    </div>
  );
};

export default NoticePeriodView;
