import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, ResultCard, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Percent } from 'lucide-react';

const PercentageView: React.FC = () => {
  const [percent, setPercent] = useState<number>(15);
  const [baseValue, setBaseValue] = useState<number>(1000);

  const sim = useMemo(() => {
    const part = (baseValue * percent) / 100;
    return {
      part,
      increased: baseValue + part,
      decreased: baseValue - part,
    };
  }, [percent, baseValue]);

  const pageTitle = `Calculadora de Porcentagem ${ACTIVE_YEAR} | Aumento e Desconto Online`;
  const pageDesc = `Calcule porcentagem online em ${ACTIVE_YEAR}: quanto é X% de um valor, aumento percentual e desconto percentual na hora.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/porcentagem" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/porcentagem',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Percent size={14} /> Matemática Financeira
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Calculadora de Porcentagem ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Calcule quanto é X% de qualquer valor, além do resultado com acréscimo ou desconto.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Percentual (%)" value={percent} onChange={(v) => setPercent(Math.max(0, Number(v)))} />
        <InputGroup label="Valor Base (R$)" value={baseValue} onChange={(v) => setBaseValue(Math.max(0, Number(v)))} isCurrency />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <ResultCard label={`${percent}% do Valor`} value={sim.part} isMain />
        <ResultCard label={`Valor com +${percent}%`} value={sim.increased} />
        <ResultCard label={`Valor com -${percent}%`} value={sim.decreased} />
      </div>

      <ShareResultActions
        summaryText={`Porcentagem: ${percent}% de ${baseValue} = ${sim.part.toFixed(2)} | Com +${percent}%: ${sim.increased.toFixed(2)} | Com -${percent}%: ${sim.decreased.toFixed(2)}`}
        shareUrl="https://calculadorasalariobr.com.br/porcentagem"
      />
    </div>
  );
};

export default PercentageView;
