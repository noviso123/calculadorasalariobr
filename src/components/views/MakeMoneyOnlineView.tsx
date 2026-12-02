import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Globe, CheckCircle2, ArrowRight, DollarSign, ShieldCheck } from 'lucide-react';

export default function MakeMoneyOnlineView() {
  const [monthlyGoal, setMonthlyGoal] = useState<number>(3000);
  const [hoursPerDay, setHoursPerDay] = useState<number>(3);

  const dailyGoal = monthlyGoal / 22;
  const hourlyNeeded = hoursPerDay > 0 ? dailyGoal / hoursPerDay : 0;

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Dinheiro na Internet (Guia Completo)
            </h1>
            <p className="text-sm text-slate-500">
              Passo a passo atualizado com modelos reais, ferramentas, tributação e calculadoras integradas.
            </p>
          </div>
        </div>

        {/* Simulador rápido de meta */}
        <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" /> Planejador Rápido de Meta Online
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Meta Mensal (R$)</label>
              <input
                type="number"
                min="100"
                step="100"
                value={monthlyGoal}
                onChange={(e) => setMonthlyGoal(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1">Horas dedicadas / dia (22 dias)</label>
              <input
                type="number"
                min="1"
                max="16"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value) || 1)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 bg-white"
              />
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-950">
              <div className="text-xs font-bold">Você precisa gerar:</div>
              <div className="text-lg font-black">
                R$ {dailyGoal.toFixed(2)}/dia (R$ {hourlyNeeded.toFixed(2)}/hora)
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 5 Caminhos Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-lg font-black text-slate-900">1. Trabalho Remoto &amp; Freelancer em Dólar</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Prestar serviços de programação, design, edição de vídeo, suporte ou assistência virtual para empresas de fora paga de <strong>US$ 10 a US$ 50/hora</strong>.
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Plataformas: Upwork, Fiverr, Workana, LinkedIn Jobs.</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Recebimento: Wise, Payoneer, Nomad ou conta PJ global.</li>
          </ul>
          <Link to="/salario-exterior-home-office" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700 pt-1">
            Simular Salário em Dólar/Euro e Impostos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-lg font-black text-slate-900">2. YouTube, TikTok, Kwai &amp; Monetização</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Canais temáticos (finanças, curiosidades, tecnologia, tutoriais) monetizam com AdSense, bônus de visualizações e publis de marcas.
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Preencha o formulário <strong>W-8BEN</strong> para evitar retenção de 24% global nos EUA.</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Combine vídeos longos (RPM maior) com Shorts/Reels para alcance.</li>
          </ul>
          <Link to="/ganhos-youtube-tiktok" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700 pt-1">
            Simular Ganhos YouTube, TikTok &amp; Kwai <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-lg font-black text-slate-900">3. E-commerce, Marketplace &amp; Afiliados</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Venda produtos físicos no Mercado Livre, Shopee e Amazon, ou indique produtos digitais/físicos como afiliado ganhando comissão por venda.
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Calcule taxas do marketplace, frete e impostos antes de precificar.</li>
            <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" /> Margem líquida saudável costuma ficar entre 15% e 30%.</li>
          </ul>
          <Link to="/preco-de-venda" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700 pt-1">
            Calcular Preço de Venda e Margem <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <h2 className="text-lg font-black text-slate-900">4. Impostos: MEI, Simples Nacional ou Carnê-Leão</h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ao faturar na internet, regularize seus ganhos para evitar multas da Receita Federal. Até R$ 81.000/ano, muitas atividades digitais cabem no MEI.
          </p>
          <ul className="text-xs text-slate-600 space-y-1.5">
            <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4 text-blue-600 shrink-0" /> Compare se vale mais a pena atuar como Pessoa Física ou abrir CNPJ.</li>
          </ul>
          <Link to="/comparar" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700 pt-1">
            Comparar CLT vs PJ / Impostos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* Passo a Passo e FAQ para SEO */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-6">
        <div>
          <h2 className="text-xl font-black text-slate-900 mb-3">Passo a Passo para Começar do Zero</h2>
          <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600">
            <li><strong>Escolha 1 modelo principal</strong> (serviço freelancer, criação de conteúdo ou vendas) para evitar dispersão nos primeiros 60 dias.</li>
            <li><strong>Valide sua oferta rapidamente</strong> usando plataformas já existentes (Upwork, Workana, Mercado Livre, YouTube) antes de gastar com site próprio.</li>
            <li><strong>Calcule sua margem e impostos</strong> desde o início para não trabalhar no prejuízo.</li>
            <li><strong>Reinvista parte do lucro</strong> em ferramentas, anúncios ou reserva de emergência.</li>
          </ol>
        </div>

        <div className="pt-4 border-t border-slate-100">
          <h2 className="text-xl font-black text-slate-900 mb-3">Perguntas Frequentes (FAQ)</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <div>
              <strong className="text-slate-900">Preciso abrir CNPJ/MEI logo no começo?</strong>
              <p>Não necessariamente no primeiro real, mas ao ter recorrência mensal vale abrir MEI (até R$ 81 mil/ano) ou Simples Nacional para pagar menos imposto que no Carnê-Leão PF (que chega a 27,5%).</p>
            </div>
            <div>
              <strong className="text-slate-900">Quanto tempo leva para ganhar dinheiro na internet?</strong>
              <p>Serviços freelancers podem gerar retorno em 1 a 4 semanas; canais de conteúdo (YouTube/TikTok) e blogs costumam levar de 3 a 6 meses para monetizar de forma consistente.</p>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-100 space-y-3">
          <h2 className="text-xl font-black text-slate-900">Comparativo de Modelos Digitais (Investimento, Prazo e Escala)</h2>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs sm:text-sm border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2 pr-4 font-bold">Modelo</th>
                  <th className="py-2 pr-4 font-bold">Investimento Inicial</th>
                  <th className="py-2 pr-4 font-bold">Primeiros Ganhos</th>
                  <th className="py-2 font-bold">Potencial Mensal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                <tr><td className="py-2.5 pr-4 font-bold">Freelancer (BR ou Exterior)</td><td className="py-2.5 pr-4">R$ 0 (tempo + habilidade)</td><td className="py-2.5 pr-4">1 a 4 semanas</td><td className="py-2.5">R$ 2.000 a R$ 25.000+</td></tr>
                <tr><td className="py-2.5 pr-4 font-bold">YouTube / TikTok / Kwai</td><td className="py-2.5 pr-4">R$ 0 a R$ 500</td><td className="py-2.5 pr-4">2 a 6 meses</td><td className="py-2.5">R$ 500 a R$ 20.000+</td></tr>
                <tr><td className="py-2.5 pr-4 font-bold">Afiliados &amp; Conteúdo SEO</td><td className="py-2.5 pr-4">R$ 50 a R$ 300</td><td className="py-2.5 pr-4">3 a 6 meses</td><td className="py-2.5">R$ 1.000 a R$ 15.000+</td></tr>
                <tr><td className="py-2.5 pr-4 font-bold">E-commerce / Marketplaces</td><td className="py-2.5 pr-4">R$ 500 a R$ 3.000</td><td className="py-2.5 pr-4">1 a 2 meses</td><td className="py-2.5">R$ 1.500 a R$ 30.000+</td></tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-slate-500">
            <strong>Erros comuns a evitar:</strong> comprar cursos caros antes de testar o básico gratuito, misturar conta pessoal com conta do trabalho e ignorar impostos (Carnê-Leão/MEI).
          </p>
        </div>
      </div>
    </div>
  );
}
