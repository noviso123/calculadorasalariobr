import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  TrendingDown,
  ArrowRight,
  Calculator,
} from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { buildConsignedWhatsappText } from '../../utils/sharePhase4C';
import {
  CONSIGNED_PORTABILITY_MODALITIES,
  analyzeConsignedPortability,
  type ConsignedModality,
} from '../../services/consignedPortabilityRules';
import { InputGroup } from '../Shared';
import { useSimulationShare } from '../../context/SimulationShareContext';

const ConsignedPortabilityView: React.FC = () => {
  const resultsRef = useRef<HTMLDivElement>(null);

  const [modality, setModality] = useState<ConsignedModality>('clt');
  const [outstandingBalance, setOutstandingBalance] = useState(18000);
  const [currentInstallment, setCurrentInstallment] = useState(690);
  const [remainingMonths, setRemainingMonths] = useState(42);
  const [currentRate, setCurrentRate] = useState(2.65);

  const [newRate, setNewRate] = useState(1.79);
  const [newMonths, setNewMonths] = useState(42);
  const [extraCosts, setExtraCosts] = useState(0);
  const [netSalary, setNetSalary] = useState(3500);

  const analysis = useMemo(
    () =>
      analyzeConsignedPortability({
        modality,
        outstandingBalance,
        currentInstallment,
        remainingMonths,
        currentRate,
        newRate,
        newMonths,
        extraCosts,
        netSalary,
      }),
    [
      modality,
      outstandingBalance,
      currentInstallment,
      remainingMonths,
      currentRate,
      newRate,
      newMonths,
      extraCosts,
      netSalary,
    ]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    if (!analysis) {
      clearSimulation();
      return;
    }
    registerSimulation({
      title: `Portabilidade de Consignado ${ACTIVE_YEAR}`,
      rows: [
        ['Parcela atual', formatCurrency(currentInstallment)],
        ['Nova parcela', formatCurrency(analysis.newInstallment)],
        ['Economia mensal', formatCurrency(analysis.monthlySavings)],
        ['Economia total', formatCurrency(analysis.totalSavings)],
        // B2: IOF/custos separados dos juros — não entram em "juros depois".
        ...(analysis.extraCosts > 0
          ? [['IOF / custos extras (à parte dos juros)', formatCurrency(analysis.extraCosts)] as [string, string]]
          : []),
        ['Margem livre ganha', `${formatCurrency(analysis.freedMargin)}/mês`],
      ],
    });
    return () => clearSimulation();
  }, [analysis, currentInstallment, registerSimulation, clearSimulation]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <Helmet>
        <title>{`Portabilidade de Consignado ${ACTIVE_YEAR} | Compare Juros e Parcela`}</title>
        <meta
          name="description"
          content={`Simule a portabilidade de crédito consignado e e-Consignado CLT em ${ACTIVE_YEAR}. Compare juros, nova parcela, economia total, margem consignável por modalidade e documentos necessários.`}
        />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/portabilidade-consignado" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Portabilidade de Consignado ${ACTIVE_YEAR} | Compare Juros e Parcela`,
          description: `Simule a portabilidade de crédito consignado e e-Consignado CLT em ${ACTIVE_YEAR}. Compare juros, nova parcela, economia total, margem consignável por modalidade e documentos necessários.`,
          url: 'https://calculadorasalariobr.com.br/portabilidade-consignado',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <ArrowLeftRight size={24} />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-black text-slate-900">
                Portabilidade de Consignado &amp; CLT
              </h1>
              <p className="text-sm text-slate-500">
                Compare seu contrato atual com uma nova proposta e veja a economia real em {ACTIVE_YEAR}.
              </p>
            </div>
          </div>
          <span className="px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
            {CONSIGNED_PORTABILITY_MODALITIES[modality].badge}
          </span>
        </div>

        {/* Seletor de Modalidade */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 mb-6">
          {(Object.keys(CONSIGNED_PORTABILITY_MODALITIES) as ConsignedModality[]).map((key) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setModality(key);
                setNewRate(CONSIGNED_PORTABILITY_MODALITIES[key].typicalRate);
              }}
              className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                modality === key
                  ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              <p className="text-xs font-black">{CONSIGNED_PORTABILITY_MODALITIES[key].label}</p>
              <p className={`text-[11px] mt-0.5 ${modality === key ? 'text-indigo-100' : 'text-slate-500'}`}>
                Taxa ref.: ~{CONSIGNED_PORTABILITY_MODALITIES[key].typicalRate.toFixed(2).replace('.', ',')}% a.m.
              </p>
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Contrato Atual */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-4">
              <h2 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-2">
                <FileText size={16} className="text-slate-500" />
                1. Seu Contrato Atual
              </h2>

              <InputGroup
                label="Saldo Devedor para Quitação (R$)"
                value={outstandingBalance}
                onChange={(v) => setOutstandingBalance(Number(v) || 0)}
                placeholder="Ex: 18000"
              />
              <div className="flex flex-wrap gap-2">
                {[5000, 15000, 30000, 50000].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setOutstandingBalance(val)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      outstandingBalance === val
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    R$ {(val / 1000).toFixed(0)} mil
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup
                  label="Parcela Atual (R$)"
                  value={currentInstallment}
                  onChange={(v) => setCurrentInstallment(Number(v) || 0)}
                  placeholder="Ex: 690"
                />
                <InputGroup
                  label="Parcelas Restantes (meses)"
                  value={remainingMonths}
                  onChange={(v) => setRemainingMonths(Number(v) || 0)}
                  placeholder="Ex: 42"
                />
              </div>

              <InputGroup
                label="Taxa Atual (% ao mês) — usada para conferir o saldo devedor"
                value={currentRate}
                onChange={(v) => setCurrentRate(Number(v) || 0)}
                placeholder="Ex: 2.65"
              />
            </div>

            {/* Nova Proposta */}
            <div className="p-5 rounded-2xl bg-indigo-50/50 border border-indigo-200/70 space-y-4">
              <h2 className="text-sm font-black text-indigo-900 uppercase tracking-wider flex items-center gap-2">
                <TrendingDown size={16} className="text-indigo-600" />
                2. Nova Proposta (Portabilidade)
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup
                  label="Nova Taxa (% ao mês)"
                  value={newRate}
                  onChange={(v) => setNewRate(Number(v) || 0)}
                  placeholder="Ex: 1.79"
                />
                <InputGroup
                  label="Novo Prazo (meses)"
                  value={newMonths}
                  onChange={(v) => setNewMonths(Number(v) || 0)}
                  placeholder="Ex: 42"
                />
              </div>

              <div className="flex flex-wrap gap-2">
                {[remainingMonths, 36, 48, 60].map((m, idx) => (
                  <button
                    key={`${m}-${idx}`}
                    type="button"
                    onClick={() => setNewMonths(m)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      newMonths === m
                        ? 'bg-indigo-600 text-white border-indigo-600'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {idx === 0 ? `Manter (${m}x)` : `${m}x`}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputGroup
                  label="IOF / Custos Extras (R$)"
                  value={extraCosts}
                  onChange={(v) => setExtraCosts(Number(v) || 0)}
                  placeholder="0"
                />
                <InputGroup
                  label="Salário Líquido (p/ margem consignável)"
                  value={netSalary}
                  onChange={(v) => setNetSalary(Number(v) || 0)}
                  placeholder="Ex: 3500"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            className="w-full py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-black rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Calculator size={18} />
            Analisar Portabilidade Agora
          </button>
        </form>
      </div>

      {/* Resultados */}
      {analysis && (
        <div ref={resultsRef} className="space-y-6">
          <div
            className={`rounded-3xl border p-6 md:p-8 shadow-sm ${
              analysis.isWorthIt
                ? 'bg-emerald-50/70 border-emerald-200'
                : analysis.isTrapLongerTerm
                ? 'bg-amber-50/80 border-amber-200'
                : 'bg-slate-50 border-slate-200'
            }`}
          >
            <div className="flex items-start gap-3 mb-5">
              {analysis.isWorthIt ? (
                <CheckCircle2 className="text-emerald-600 shrink-0 mt-0.5" size={24} />
              ) : (
                <AlertTriangle className="text-amber-600 shrink-0 mt-0.5" size={24} />
              )}
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {analysis.isWorthIt
                    ? 'Portabilidade Vantajosa! Você reduz a parcela e o total pago.'
                    : analysis.isTrapLongerTerm
                    ? 'Atenção: Parcela menor, mas custo total maior pelo alongamento do prazo.'
                    : 'Proposta sem economia financeira direta nas condições atuais.'}
                </h3>
                <p className="text-sm text-slate-600 mt-1">
                  Comparando {remainingMonths}x de {formatCurrency(currentInstallment)} contra {newMonths}x de{' '}
                  {formatCurrency(analysis.newInstallment)}.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                <p className="text-xs font-bold text-slate-500">Nova Parcela Estimada</p>
                <p className="text-2xl font-black text-indigo-700 mt-1">
                  {formatCurrency(analysis.newInstallment)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Antes: {formatCurrency(currentInstallment)}
                </p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                <p className="text-xs font-bold text-slate-500">Economia Mensal</p>
                <p
                  className={`text-2xl font-black mt-1 ${
                    analysis.monthlySavings >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {analysis.monthlySavings >= 0 ? '+' : ''}
                  {formatCurrency(analysis.monthlySavings)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">Folga no orçamento todo mês</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                <p className="text-xs font-bold text-slate-500">Economia Total no Contrato</p>
                <p
                  className={`text-2xl font-black mt-1 ${
                    analysis.totalSavings >= 0 ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  {analysis.totalSavings >= 0 ? '+' : ''}
                  {formatCurrency(analysis.totalSavings)}
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  Juros antes: {formatCurrency(analysis.currentInterestTotal)} | Depois:{' '}
                  {formatCurrency(analysis.newInterestTotal)}
                  {analysis.extraCosts > 0 && (
                    <> (IOF/custos de {formatCurrency(analysis.extraCosts)} à parte — não são juros)</>
                  )}
                </p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200/80">
                <p className="text-xs font-bold text-slate-500">
                  Renda Comprometida (margem total {CONSIGNED_PORTABILITY_MODALITIES[modality].totalMarginPercent}%)
                </p>
                <p className="text-2xl font-black text-slate-800 mt-1">
                  {analysis.newMarginUsed.toFixed(1)}%
                </p>
                <p className="text-[11px] text-slate-500 mt-1">
                  % da renda com a nova parcela ({CONSIGNED_PORTABILITY_MODALITIES[modality].marginBreakdown}).
                  Margem livre ganha: {formatCurrency(analysis.freedMargin)}/mês
                </p>
              </div>
            </div>

            {analysis.impliedBalanceByRate > 0 && (
              <p className="text-[11px] text-slate-500 leading-relaxed mt-4">
                Conferência pela taxa atual ({currentRate.toLocaleString('pt-BR')}% a.m.): a parcela de{' '}
                {formatCurrency(currentInstallment)} em {remainingMonths} meses corresponde a um saldo devedor de{' '}
                ~{formatCurrency(analysis.impliedBalanceByRate)} (informado: {formatCurrency(outstandingBalance)}).
                {Math.abs(analysis.impliedBalanceByRate - outstandingBalance) / outstandingBalance > 0.1 && (
                  <>
                    {' '}
                    <strong className="text-amber-700">
                      Os valores divergem em mais de 10% — confira o saldo devedor ou a taxa atual informada.
                    </strong>
                  </>
                )}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-200/70">
              <a
                href={`https://wa.me/?text=${encodeURIComponent(
                  buildConsignedWhatsappText({
                    modalityLabel: CONSIGNED_PORTABILITY_MODALITIES[modality].label,
                    currentInstallment,
                    newInstallment: analysis.newInstallment,
                    totalSavings: analysis.totalSavings,
                    pageUrl: 'https://calculadorasalariobr.com.br/portabilidade-consignado',
                  })
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black transition-colors"
              >
                Compartilhar no WhatsApp
              </a>
              <Link
                to="/consignado"
                className="text-xs font-black text-indigo-700 hover:underline inline-flex items-center gap-1"
              >
                Simular Margem Consignável CLT completa <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Guia Completo e Documentação */}
      <article className="bg-white rounded-3xl border border-slate-200/80 shadow-sm p-6 md:p-8 space-y-5 text-sm text-slate-600 leading-relaxed">
        <div className="flex items-center gap-2 text-indigo-700 font-black text-base">
          <ShieldCheck size={20} />
          <h2>Guia Completo: Portabilidade de Consignado e e-Consignado CLT ({ACTIVE_YEAR})</h2>
        </div>

        <p>
          A <strong>portabilidade de crédito consignado</strong> é um direito garantido pelo Banco Central
          (Resolução CMN nº 4.292/2013 e atualizações), permitindo transferir seu empréstimo de um banco com
          juros altos para outra instituição financeira que ofereça taxas menores — sem precisar pagar multa
          contratual pela quitação antecipada.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <h3 className="font-black text-slate-800">Como funciona o Consignado CLT (e-Consignado)?</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>Margem consignável total:</strong> INSS 45% (35% empréstimo + 5% cartão de crédito + 5%
                cartão benefício, Lei 10.820/2003), CLT 40% (35% + 5%) e servidor federal 45% (35% + 5% + 5%, Lei
                14.509/2022). A parcela de empréstimo não pode ultrapassar 35% da remuneração disponível.
              </li>
              <li>
                <strong>Garantia FGTS:</strong> Em contratos CLT, é possível utilizar até 10% do saldo do FGTS e
                até 100% da multa rescisória (40%) como garantia para reduzir ainda mais os juros.
              </li>
              <li>
                <strong>Contratação e Portabilidade Digital:</strong> Pode ser comparada diretamente pela
                Carteira de Trabalho Digital (CTPS Digital) e plataformas autorizadas.
              </li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200/70 space-y-2">
            <h3 className="font-black text-slate-800">Documentos e Passo a Passo para Portar</h3>
            <ul className="list-disc pl-5 space-y-1">
              <li>
                <strong>DED (Demonstrativo de Evolução da Dívida):</strong> Solicite ao banco atual o saldo
                devedor exato para quitação antecipada e o número do contrato.
              </li>
              <li>
                <strong>Documentos Pessoais:</strong> RG/CPF ou CNH, comprovante de residência e último
                contracheque (ou extrato INSS).
              </li>
              <li>
                <strong>Prazo Legal:</strong> O banco original tem até <strong>5 dias úteis</strong> para
                informar o saldo ou apresentar uma contraproposta de retenção.
              </li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          <strong>Atenção ao CET (Custo Efetivo Total):</strong> Sempre compare a taxa de juros mensal e o CET
          entre os bancos. A cobrança de tarifa de abertura de crédito (TAC) ou venda casada de seguros na
          portabilidade é proibida pelo Banco Central.
        </p>
      </article>
    </div>
  );
};

export default ConsignedPortabilityView;
