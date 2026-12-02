import React, { useState, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, ShareResultActions } from '../Shared';
import Schema from '../Schema';
import { Calculator } from 'lucide-react';

const RuleOfThreeView: React.FC = () => {
  const [a, setA] = useState<number>(100);
  const [b, setB] = useState<number>(250);
  const [c, setC] = useState<number>(40);

  const x = useMemo(() => (a > 0 ? (b * c) / a : 0), [a, b, c]);

  const pageTitle = `Calculadora de Regra de Três Simples ${ACTIVE_YEAR} | Online`;
  const pageDesc = `Calcule regra de três simples diretamente proporcional (A está para B assim como C está para X) online e grátis.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/regra-de-tres" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/regra-de-tres',
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-50 text-blue-700 text-xs font-black uppercase tracking-wider">
          <Calculator size={14} /> Matemática Prática
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Regra de Três Simples ({ACTIVE_YEAR})
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Se A está para B, então C está para X. Preencha A, B e C para descobrir o valor de X na hora.
        </p>
      </header>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <InputGroup label="Valor A" value={a} onChange={(v) => setA(Number(v))} />
        <InputGroup label="Está para B" value={b} onChange={(v) => setB(Number(v))} />
        <InputGroup label="Assim como C" value={c} onChange={(v) => setC(Number(v))} />
      </div>

      <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white shadow-xl">
        <span className="text-xs font-black uppercase tracking-widest text-blue-100">Resultado (Valor de X)</span>
        <p className="text-3xl sm:text-4xl font-black tabular-nums mt-1">{x.toLocaleString('pt-BR', { maximumFractionDigits: 4 })}</p>
      </div>

      <ShareResultActions
        summaryText={`Regra de Três: ${a} -> ${b} | ${c} -> ${x.toLocaleString('pt-BR', { maximumFractionDigits: 2 })}`}
        shareUrl="https://calculadorasalariobr.com.br/regra-de-tres"
      />
    </div>
  );
};

export default RuleOfThreeView;
