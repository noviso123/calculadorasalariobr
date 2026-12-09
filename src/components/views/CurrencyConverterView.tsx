import React, { useEffect, useMemo, useState } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { ArrowLeftRight, Coins, RefreshCw } from 'lucide-react';
import { IOF_REFERENCE, USD_REFERENCE, referenceLabel } from '../../data/referenceRates';
import { useSimulationShare } from '../../context/SimulationShareContext';

interface CurrencyInfo {
  code: string;
  name: string;
  symbol: string;
  rateToBrl: number;
}

const CURRENCIES: CurrencyInfo[] = [
  { code: 'BRL', name: 'Real Brasileiro', symbol: 'R$', rateToBrl: 1 },
  { code: 'USD', name: 'Dólar Americano', symbol: 'US$', rateToBrl: USD_REFERENCE.brlRate },
  { code: 'EUR', name: 'Euro', symbol: '€', rateToBrl: 6.20 },
  { code: 'GBP', name: 'Libra Esterlina', symbol: '£', rateToBrl: 7.30 },
  { code: 'CAD', name: 'Dólar Canadense', symbol: 'C$', rateToBrl: 4.10 },
  { code: 'AUD', name: 'Dólar Australiano', symbol: 'A$', rateToBrl: 3.75 },
  { code: 'CHF', name: 'Franco Suíço', symbol: 'CHF', rateToBrl: 6.50 },
  { code: 'JPY', name: 'Iene Japonês', symbol: '¥', rateToBrl: 0.038 },
  { code: 'CNY', name: 'Yuan Chinês', symbol: '¥', rateToBrl: 0.79 },
  { code: 'ARS', name: 'Peso Argentino', symbol: 'ARS', rateToBrl: 0.0058 },
  { code: 'MXN', name: 'Peso Mexicano', symbol: 'MX$', rateToBrl: 0.28 },
  { code: 'CLP', name: 'Peso Chileno', symbol: 'CLP', rateToBrl: 0.0059 },
  { code: 'UYU', name: 'Peso Uruguaio', symbol: '$U', rateToBrl: 0.135 },
  { code: 'PYG', name: 'Guarani Paraguaio', symbol: '₲', rateToBrl: 0.00074 },
  { code: 'BTC', name: 'Bitcoin', symbol: '₿', rateToBrl: 550000 },
];

export default function CurrencyConverterView() {
  const [amount, setAmount] = useState<number>(100);
  const [fromCode, setFromCode] = useState<string>('USD');
  const [toCode, setToCode] = useState<string>('BRL');
  const [customRate, setCustomRate] = useState<string>('');
  const [iofPercent, setIofPercent] = useState<number>(0);

  const fromCurrency = CURRENCIES.find((c) => c.code === fromCode) || CURRENCIES[1];
  const toCurrency = CURRENCIES.find((c) => c.code === toCode) || CURRENCIES[0];

  const effectiveRate = useMemo(() => {
    const parsed = parseFloat(customRate.replace(',', '.'));
    if (!Number.isNaN(parsed) && parsed > 0) return parsed;
    return fromCurrency.rateToBrl / toCurrency.rateToBrl;
  }, [customRate, fromCurrency, toCurrency]);

  const convertedBase = amount * effectiveRate;
  const iofValue = convertedBase * (iofPercent / 100);
  const convertedWithIof = convertedBase + iofValue;

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  useEffect(() => {
    registerSimulation({
      title: `Conversor de Moedas`,
      rows: [
        ['Conversão', `${fromCurrency.symbol} ${amount.toLocaleString('pt-BR')} → ${toCurrency.symbol} ${convertedWithIof.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`],
        ['Taxa aplicada', `1 ${fromCode} = ${effectiveRate.toLocaleString('pt-BR', { maximumFractionDigits: 4 })} ${toCode}`],
        ['IOF', iofPercent > 0 ? `${iofPercent}% (${toCurrency.symbol} ${iofValue.toLocaleString('pt-BR', { maximumFractionDigits: 2 })})` : '0%'],
      ],
    });
    return () => clearSimulation();
  }, [amount, fromCode, toCode, fromCurrency, toCurrency, effectiveRate, convertedWithIof, iofValue, iofPercent, registerSimulation, clearSimulation]);

  const handleSwap = () => {
    setFromCode(toCode);
    setToCode(fromCode);
    setCustomRate('');
  };

  const quickAmounts = [1, 10, 50, 100, 500, 1000, 5000];

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Conversor de Moedas ${ACTIVE_YEAR}: Dólar, Euro, Libra e Bitcoin`}</title>
        <meta
          name="description"
          content="Converta Dólar, Euro, Libra, Iene, Peso e outras moedas para Real com simulação de IOF e taxa personalizada."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/conversor-moedas" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Conversor de Moedas ${ACTIVE_YEAR}: Dólar, Euro, Libra e Bitcoin`,
          description: 'Converta Dólar, Euro, Libra, Iene, Peso e outras moedas para Real com simulação de IOF e taxa personalizada.',
          url: 'https://calculadorasalariobr.vercel.app/conversor-moedas',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-6">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <Coins className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Conversor de Moedas Completo
            </h1>
            <p className="text-sm text-slate-500">
              Dólar, Euro, Libra, Iene, Peso, Bitcoin e mais — com simulação de IOF e taxa personalizada.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-3">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="currency-converter-valor">
              Valor
            </label>
            <input
              type="number"
              min="0"
              step="any"
              value={amount}
              onChange={(e) => setAmount(Number(e.target.value) || 0)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-bold text-slate-900 focus:ring-2 focus:ring-emerald-500 outline-none" id="currency-converter-valor" />
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="currency-converter-de-moeda-de-origem">
              De (Moeda de Origem)
            </label>
            <select
              value={fromCode}
              onChange={(e) => {
                setFromCode(e.target.value);
                setCustomRate('');
              }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
             id="currency-converter-de-moeda-de-origem">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name} ({c.symbol})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Inverter moedas"
              className="p-3 rounded-xl bg-slate-100 hover:bg-emerald-100 text-slate-700 hover:text-emerald-700 transition-colors"
            >
              <ArrowLeftRight className="w-5 h-5" />
            </button>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="currency-converter-para-moeda-de-destino">
              Para (Moeda de Destino)
            </label>
            <select
              value={toCode}
              onChange={(e) => {
                setToCode(e.target.value);
                setCustomRate('');
              }}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
             id="currency-converter-para-moeda-de-destino">
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.code}>
                  {c.code} — {c.name} ({c.symbol})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="currency-converter-cotacao-personalizada-opcional-padrao">
              Cotação Personalizada (opcional — padrão: {effectiveRate.toFixed(4)})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder={`Ex: ${effectiveRate.toFixed(2)}`}
                value={customRate}
                onChange={(e) => setCustomRate(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none" id="currency-converter-cotacao-personalizada-opcional-padrao" />
              {customRate && (
                <button
                  type="button"
                  onClick={() => setCustomRate('')}
                  className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200 text-xs font-bold flex items-center gap-1"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Resetar
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5" htmlFor="currency-converter-iof-spread-bancario">
              IOF / Spread Bancário
            </label>
            <select
              value={iofPercent}
              onChange={(e) => setIofPercent(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-800 bg-white focus:ring-2 focus:ring-emerald-500 outline-none"
             id="currency-converter-iof-spread-bancario">
              <option value={0}>0% — Cotação Comercial Pura</option>
              <option value={IOF_REFERENCE.standardPct}>
                3,5% — Espécie, Cartão Crédito/Débito, Pré-pago ou Remessa (disponibilidade)
              </option>
              <option value={IOF_REFERENCE.investmentRemittancePct}>
                1,10% — Remessa ao Exterior (natureza investimento)
              </option>
              <option value={IOF_REFERENCE.inboundResourcesPct}>
                0,38% — Entrada de Recursos / Recebimento do Exterior
              </option>
              <option value={IOF_REFERENCE.cardWithSpread2Pct}>
                5,50% — Cartão Internacional + Spread Médio 2% (IOF 3,5%)
              </option>
            </select>
            <p className="text-[11px] text-slate-500 mt-1.5 leading-relaxed">
              IOF de câmbio unificado em 3,5% para praticamente todas as operações de pessoa
              física desde jul/2025 ({IOF_REFERENCE.source}; eficácia restabelecida pelo STF em
              16/07/2025). O cronograma antigo de redução até zero em 2028 foi descontinuado.
            </p>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
              Valor Convertido ({toCurrency.code})
            </p>
            <p className="text-3xl font-black text-emerald-950 mt-1">
              {toCurrency.symbol}{' '}
              {convertedBase.toLocaleString('pt-BR', {
                minimumFractionDigits: toCurrency.code === 'BTC' ? 6 : 2,
                maximumFractionDigits: toCurrency.code === 'BTC' ? 6 : 2,
              })}
            </p>
            <p className="text-xs text-emerald-700 mt-1">
              1 {fromCurrency.code} = {effectiveRate.toLocaleString('pt-BR', { maximumFractionDigits: 6 })} {toCurrency.code}
            </p>
          </div>

          <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Total com IOF / Spread ({iofPercent}%)
            </p>
            <p className="text-3xl font-black text-slate-900 mt-1">
              {toCurrency.symbol}{' '}
              {convertedWithIof.toLocaleString('pt-BR', {
                minimumFractionDigits: toCurrency.code === 'BTC' ? 6 : 2,
                maximumFractionDigits: toCurrency.code === 'BTC' ? 6 : 2,
              })}
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Acréscimo de IOF/taxas: {toCurrency.symbol}{' '}
              {iofValue.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        <div className="mt-4 p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-xs text-amber-900 leading-relaxed">
          <strong>Aviso — câmbio sem atualização automática:</strong> as cotações usadas são
          valores fixos de referência ({referenceLabel(USD_REFERENCE.source, USD_REFERENCE.reference)}),
          sem atualização automática. Os valores são apenas ilustrativos — confira a cotação atual antes de qualquer
          decisão de compra, venda ou remessa.
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h2 className="text-lg font-black text-slate-900 mb-4">
          Tabela Rápida: {fromCurrency.code} para {toCurrency.code}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-3">
          {quickAmounts.map((val) => (
            <div key={val} className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-center">
              <div className="text-xs font-bold text-slate-500">
                {fromCurrency.symbol} {val.toLocaleString('pt-BR')}
              </div>
              <div className="text-sm font-black text-slate-900 mt-1">
                {toCurrency.symbol}{' '}
                {(val * effectiveRate).toLocaleString('pt-BR', {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: toCurrency.code === 'BTC' ? 6 : 2,
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
