import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { formatCurrency } from '../../utils/formatters';
import { InputGroup, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Fuel } from 'lucide-react';

const FuelCompareView: React.FC = () => {
  const [alcoholPrice, setAlcoholPrice] = useState<number>(4.19);
  const [gasolinePrice, setGasolinePrice] = useState<number>(6.19);

  const sim = useMemo(() => {
    const ratio = gasolinePrice > 0 ? alcoholPrice / gasolinePrice : 0;
    const best = ratio <= 0.7 ? 'Álcool (Etanol)' : 'Gasolina';
    return {
      ratioPct: ratio * 100,
      best,
      isAlcoholBetter: ratio <= 0.7,
    };
  }, [alcoholPrice, gasolinePrice]);

  const pageTitle = `Calculadora Álcool ou Gasolina ${ACTIVE_YEAR} | Qual Compensa Mais?`;
  const pageDesc = `Descubra na hora se compensa mais abastecer com Álcool (Etanol) ou Gasolina em ${ACTIVE_YEAR} usando a regra dos 70%.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/alcool-ou-gasolina" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/alcool-ou-gasolina',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-black uppercase tracking-wider">
          <Fuel size={14} /> Combustível {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Álcool ou Gasolina: Qual Compensa? ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Compare o preço por litro no posto usando a regra padrão de rendimento de 70%.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Preço do Álcool / Etanol (R$/L)" value={alcoholPrice} onChange={(v) => setAlcoholPrice(Math.max(0, Number(v)))} isCurrency />
        <InputGroup label="Preço da Gasolina (R$/L)" value={gasolinePrice} onChange={(v) => setGasolinePrice(Math.max(0, Number(v)))} isCurrency />
      </div>

      <div className={`p-6 sm:p-8 rounded-3xl border shadow-lg ${sim.isAlcoholBetter ? 'bg-emerald-50 border-emerald-200' : 'bg-blue-50 border-blue-200'}`}>
        <span className="text-xs font-black uppercase tracking-widest text-slate-500">Melhor opção agora</span>
        <p className="text-2xl sm:text-4xl font-black text-slate-900 mt-1">{sim.best}</p>
        <p className="text-sm text-slate-700 mt-2">
          O álcool custa <strong>{sim.ratioPct.toFixed(1)}%</strong> do valor da gasolina (até 70% compensa álcool; acima de 70% compensa gasolina).
        </p>
      </div>

      <ShareResultActions
        summaryText={`Álcool (${formatCurrency(alcoholPrice)}) vs Gasolina (${formatCurrency(gasolinePrice)}): Relação ${sim.ratioPct.toFixed(1)}% -> Compensa mais ${sim.best}`}
        shareUrl="https://calculadorasalariobr.com.br/alcool-ou-gasolina"
      />
    </div>
  );
};

export default FuelCompareView;
