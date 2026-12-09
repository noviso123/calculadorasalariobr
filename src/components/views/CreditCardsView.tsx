import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { InputGroup, ShareResultActions } from '../Shared';
import { bestBuyDayForDueDay } from '../../utils/creditCardRules';
import { buildCreditCardsSummaryText } from '../../utils/sharePhase4C';
import { useSimulationShare } from '../../context/SimulationShareContext';
import Schema from '../Schema';
import { CreditCard } from 'lucide-react';

type CardCategory = 'todos' | 'sem_anuidade' | 'cashback' | 'milhas';

interface CardOption {
  name: string;
  category: Exclude<CardCategory, 'todos'>;
  annualFee: string;
  reward: string;
  minIncome: string;
  highlight: string;
}

const CARD_OPTIONS: CardOption[] = [
  {
    name: 'Cartão Digital Zero Anuidade',
    category: 'sem_anuidade',
    annualFee: 'R$ 0,00 (Grátis)',
    reward: 'Sem anuidade + cartão virtual',
    minIncome: 'Sem comprovação mínima',
    highlight: 'Ideal para quem quer fugir de tarifas e controlar gastos pelo app.',
  },
  {
    name: 'Cartão Cashback 1% a 2%',
    category: 'cashback',
    annualFee: 'R$ 0,00 (com gasto mínimo ou conta)',
    reward: '1% a 2% de volta na fatura',
    minIncome: 'R$ 2.000,00+',
    highlight: 'Retorno direto em dinheiro na fatura ou rendimento automático.',
  },
  {
    name: 'Cartão Milhas & Salas VIP',
    category: 'milhas',
    annualFee: 'Isenção por gasto mensal',
    reward: '2,0 a 2,5 pontos por dólar',
    minIncome: 'R$ 5.000,00+',
    highlight: 'Indicado para quem concentra gastos no cartão e viaja com frequência.',
  },
  {
    name: 'Cartão Consignado CLT / INSS',
    category: 'sem_anuidade',
    annualFee: 'R$ 0,00',
    reward: 'Juros reduzidos no rotativo',
    minIncome: '1 Salário Mínimo',
    highlight: 'Taxa de juros menor para quem busca limite com desconto em folha.',
  },
];

const CreditCardsView: React.FC = () => {
  const [category, setCategory] = useState<CardCategory>('todos');
  const [dueDay, setDueDay] = useState<number>(10);

  const bestBuyDay = useMemo(() => bestBuyDayForDueDay(dueDay), [dueDay]);

  const filtered = useMemo(
    () => (category === 'todos' ? CARD_OPTIONS : CARD_OPTIONS.filter((c) => c.category === category)),
    [category]
  );

  const { registerSimulation, clearSimulation } = useSimulationShare();

  // Expõe a simulação para o PDF e o WhatsApp unificados da barra genérica.
  // O catálogo filtrado entra nas rows: antes só a mini-calculadora de
  // vencimento ia para o PDF e os 4 perfis de cartão sumiam.
  useEffect(() => {
    registerSimulation({
      title: `Cartões de Crédito e Melhor Dia de Compra ${ACTIVE_YEAR}`,
      rows: [
        ['Vencimento', `Dia ${dueDay}`],
        ['Melhor dia de compra', `Dia ${bestBuyDay}`],
        ...filtered.map(
          (card) =>
            [
              `Cartão: ${card.name}`,
              `Anuidade ${card.annualFee} · ${card.reward} · Renda mínima ${card.minIncome}`,
            ] as [string, string],
        ),
      ],
    });
    return () => clearSimulation();
  }, [dueDay, bestBuyDay, filtered, registerSimulation, clearSimulation]);

  const pageTitle = `Melhores Cartões de Crédito ${ACTIVE_YEAR} & Melhor Dia de Compra`;
  const pageDesc = `Compare categorias de cartão de crédito em ${ACTIVE_YEAR} (sem anuidade, cashback, milhas) e calcule o melhor dia de compra pela data de vencimento.`;

  return (
    <div className="space-y-8 animate-fade-in">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/melhores-cartoes-credito" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: pageTitle,
          description: pageDesc,
          url: 'https://calculadorasalariobr.vercel.app/melhores-cartoes-credito',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />

      <header className="space-y-2">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 text-xs font-black uppercase tracking-wider">
          <CreditCard size={14} /> Cartões &amp; Crédito {ACTIVE_YEAR}
        </span>
        <h1 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
          Melhores Cartões de Crédito ({ACTIVE_YEAR}) &amp; Melhor Dia de Compra
        </h1>
        <p className="text-slate-600 text-sm sm:text-base max-w-3xl">
          Filtre o perfil ideal de cartão para sua renda e descubra o melhor dia para comprar e ganhar até 40 dias para pagar.
        </p>
      </header>

      {/* Leva 2 W3 (item 13a): esta página compara CATEGORIAS de cartão
          (perfis genéricos — sem anuidade, cashback, milhas), não ofertas
          de bancos ou bandeiras específicos. Anuidade, cashback e pontos
          variam por emissor e mudam com frequência — confira as condições
          vigentes no site do emissor antes de contratar. */}
      <div className="bg-amber-50 border border-amber-200 rounded-2xl px-5 py-4 text-sm text-amber-900 leading-relaxed">
        <strong>Atenção:</strong> aqui você compara <strong>categorias de cartão</strong> (sem anuidade,
        cashback, milhas), não ofertas de bancos específicos. Os valores exibidos são perfis genéricos para
        comparação — anuidade, percentual de cashback, pontuação por dólar e renda mínima exigida variam
        por emissor e podem mudar a qualquer momento. Confira as condições vigentes no site do banco
        antes de solicitar qualquer cartão.
      </div>

      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="w-full sm:w-64">
          <InputGroup
            label="Dia de Vencimento da Fatura (1 a 31)"
            value={dueDay}
            onChange={(v) => setDueDay(Math.min(31, Math.max(1, Math.round(Number(v)))))}
          />
        </div>
        <div className="p-4 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-950">
          <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 block">Melhor Dia de Compra Estimado</span>
          <span className="text-xl font-black">Dia {bestBuyDay} de cada mês</span>
          <span className="block text-[11px] font-semibold text-indigo-800 mt-1">
            Dia seguinte ao fechamento da fatura (cerca de 8 dias antes do vencimento): a compra entra na próxima fatura.
          </span>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'todos', label: 'Todos os Perfis' },
          { id: 'sem_anuidade', label: 'Sem Anuidade' },
          { id: 'cashback', label: 'Com Cashback' },
          { id: 'milhas', label: 'Milhas & Viagens' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setCategory(tab.id as CardCategory)}
            className={`px-4 py-2 rounded-xl text-xs font-bold border transition-all ${
              category === tab.id ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-slate-700 border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filtered.map((card) => (
          <div key={card.name} className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-2">
            <h2 className="text-lg font-black text-slate-900">{card.name}</h2>
            <p className="text-xs font-bold text-indigo-600">Anuidade: {card.annualFee}</p>
            <p className="text-xs font-semibold text-slate-700">Benefício: {card.reward}</p>
            <p className="text-xs text-slate-500">Renda sugerida: {card.minIncome}</p>
            <p className="text-sm text-slate-600 pt-1">{card.highlight}</p>
          </div>
        ))}
      </div>

      <ShareResultActions
        summaryText={buildCreditCardsSummaryText({
          dueDay,
          bestBuyDay,
          cards: filtered.map((card) => ({ name: card.name, reward: card.reward })),
        })}
        shareUrl="https://calculadorasalariobr.vercel.app/melhores-cartoes-credito"
      />
    </div>
  );
};

export default CreditCardsView;
