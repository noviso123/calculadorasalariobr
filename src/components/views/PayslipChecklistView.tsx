import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import Schema from '../Schema';
import { CheckCircle2 } from 'lucide-react';

const CHECKLIST_ITEMS = [
  {
    id: 'salario-base',
    title: 'Salário Base ou Proporcional aos Dias Trabalhados',
    desc: 'Confira se o valor bruto bate com o contrato ou se houve admissão/falta no mês.',
  },
  {
    id: 'inss',
    title: `Desconto de INSS (${ACTIVE_YEAR})`,
    desc: 'Calculado de forma progressiva por faixas (7,5% a 14%) até o teto previdenciário.',
  },
  {
    id: 'irrf',
    title: `Desconto de IRRF (${ACTIVE_YEAR})`,
    desc: 'Aplicado após dedução do INSS/dependentes e considerando a faixa de isenção/redutor vigente.',
  },
  {
    id: 'vt',
    title: 'Vale-Transporte (máximo 6%)',
    desc: 'O desconto em folha nunca pode ultrapassar 6% do salário base nem o valor total das passagens.',
  },
  {
    id: 'fgts',
    title: 'Depósito de FGTS (8% — informativo)',
    desc: 'Não é descontado do seu salário; a empresa deposita 8% na sua conta vinculada da Caixa.',
  },
  {
    id: 'extras',
    title: 'Horas Extras, DSR e Adicionais',
    desc: 'Verifique se horas extras (50%/100%), adicional noturno e reflexo no DSR foram lançados corretamente.',
  },
];

const PayslipChecklistView: React.FC = () => {
  const [checked, setChecked] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => setChecked((prev) => ({ ...prev, [id]: !prev[id] }));
  const doneCount = Object.values(checked).filter(Boolean).length;

  const pageTitle = `Conferência de Holerite ${ACTIVE_YEAR} | Checklist de Contracheque`;
  const pageDesc = `Checklist prático para conferir seu holerite e contracheque em ${ACTIVE_YEAR}: INSS, IRRF, Vale-Transporte, FGTS e horas extras.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.com.br/conferencia-holerite" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebPage',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.com.br/conferencia-holerite',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-black uppercase tracking-wider">
          <CheckCircle2 size={14} /> Conferência Mensal {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Conferência de Holerite {ACTIVE_YEAR}
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Marque os itens abaixo todo mês ao receber seu contracheque ({doneCount}/{CHECKLIST_ITEMS.length} conferidos).
        </p>
      </header>

      <div className="space-y-3">
        {CHECKLIST_ITEMS.map((item) => {
          const isDone = Boolean(checked[item.id]);
          return (
            <label
              key={item.id}
              className={`flex items-start gap-4 p-5 rounded-3xl border cursor-pointer transition-all ${
                isDone ? 'bg-emerald-50/70 border-emerald-200' : 'bg-white border-slate-200 hover:border-blue-200'
              }`}
            >
              <input
                type="checkbox"
                checked={isDone}
                onChange={() => toggle(item.id)}
                className="mt-1 w-4 h-4 accent-emerald-600 shrink-0"
              />
              <div className="space-y-1 min-w-0">
                <p className={`text-sm sm:text-base font-black ${isDone ? 'text-emerald-900 line-through' : 'text-slate-900'}`}>
                  {item.title}
                </p>
                <p className="text-xs sm:text-sm text-slate-600">{item.desc}</p>
              </div>
            </label>
          );
        })}
      </div>
    </div>
  );
};

export default PayslipChecklistView;
