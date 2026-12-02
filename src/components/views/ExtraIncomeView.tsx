import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Wallet, ArrowRight, Car, ShoppingBag, CreditCard, Clock } from 'lucide-react';

export default function ExtraIncomeView() {
  const [extraGoal, setExtraGoal] = useState<number>(1500);
  const [weekendsOnly, setWeekendsOnly] = useState<boolean>(false);

  const activeDays = weekendsOnly ? 8 : 22;
  const perDay = extraGoal / activeDays;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Renda Extra (Passo a Passo Prático)
            </h1>
            <p className="text-sm text-slate-500">
              Ideias reais para fazer dinheiro no tempo livre, fins de semana ou após o trabalho CLT.
            </p>
          </div>
        </div>

        <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <h2 className="text-sm font-black uppercase tracking-wider text-emerald-800 mb-3">
            Calculadora de Meta de Renda Extra
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1">Quanto quer fazer por mês (R$)?</label>
              <input
                type="number"
                min="100"
                step="100"
                value={extraGoal}
                onChange={(e) => setExtraGoal(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1">Disponibilidade</label>
              <select
                value={weekendsOnly ? 'weekends' : 'daily'}
                onChange={(e) => setWeekendsOnly(e.target.value === 'weekends')}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 font-semibold text-slate-800 bg-white"
              >
                <option value="daily">Todos os dias úteis (~22 dias/mês)</option>
                <option value="weekends">Apenas fins de semana (~8 dias/mês)</option>
              </select>
            </div>
            <div className="p-3 rounded-xl bg-white border border-emerald-200">
              <div className="text-xs font-bold text-emerald-700">Meta por dia trabalhado:</div>
              <div className="text-xl font-black text-emerald-950">R$ {perDay.toFixed(2)} / dia</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Car className="w-5 h-5 text-blue-600" /> 1. Aplicativos (Uber, 99, iFood)
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ótima opção para retorno imediato nos fins de semana ou horários de pico. Sempre desconte combustível, manutenção e depreciação para saber seu lucro real.
          </p>
          <Link to="/lucro-motorista-app" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Calcular Lucro Líquido de Motorista App <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <ShoppingBag className="w-5 h-5 text-rose-600" /> 2. Venda de Alimentos, Doces &amp; Revenda
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Marmitas fitness, bolos no pote, roupas ou eletrônicos comprados no atacado. O segredo é precificar corretamente incluindo embalagem, taxas de maquininha e lucro.
          </p>
          <Link to="/preco-de-venda" className="inline-flex items-center gap-1.5 text-xs font-black text-rose-600 hover:text-rose-700">
            Calculadora de Preço de Venda <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <CreditCard className="w-5 h-5 text-violet-600" /> 3. Cashback, Milhas &amp; Cartões
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Concentre gastos fixos em cartões com bom cashback ou pontuação, aproveite promoções de transferência bonificada e reduza custos mensais sem trabalhar a mais.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/cashback" className="inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:text-violet-700">
              Simular Cashback <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/melhores-cartoes-credito" className="inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:text-violet-700">
              Melhores Cartões <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-slate-900 font-black text-base">
            <Clock className="w-5 h-5 text-amber-600" /> 4. Horas Extras CLT vs. Bico Externo
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Antes de pegar um bico, compare quanto vale a sua hora extra na CLT (com adicional de 50% ou 100% + reflexo no DSR, férias e 13º).
          </p>
          <Link to="/horas-extras" className="inline-flex items-center gap-1.5 text-xs font-black text-amber-700 hover:text-amber-800">
            Simular Horas Extras CLT <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Dicas de Ouro para Não Perder Dinheiro na Renda Extra</h2>
        <ul className="list-disc pl-5 space-y-2 text-sm text-slate-600">
          <li><strong>Separe o dinheiro pessoal do negócio:</strong> use uma conta separada para saber se a renda extra está realmente dando lucro.</li>
          <li><strong>Inclua todos os custos invisíveis:</strong> combustível, manutenção, embalagem, taxa de maquininha e seu próprio tempo.</li>
          <li><strong>Use o ganho extra com propósito:</strong> quitar dívidas caras (cartão/cheque especial) ou montar sua <Link to="/reserva-emergencia" className="text-blue-600 font-bold hover:underline">Reserva de Emergência</Link>.</li>
        </ul>

        <div className="pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
          <h3 className="text-base font-black text-slate-900">Quanto dá para fazer na prática?</h3>
          <p>
            Trabalhando <strong>2 horas por noite</strong> ou apenas nos <strong>fins de semana (8 dias/mês)</strong>, é realista gerar entre <strong>R$ 800 e R$ 2.500 extras por mês</strong> com entregas/apps, venda de alimentos por encomenda ou serviços digitais locais (edição de vídeo, gestão de redes sociais, planilhas).
          </p>
          <p>
            Sempre compare o ganho líquido por hora com o valor da sua hora na CLT usando a <Link to="/salario-por-hora" className="text-blue-600 font-bold hover:underline">Calculadora de Salário por Hora</Link>.
          </p>
        </div>
      </div>
    </div>
  );
}
