import React from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, TrendingUp, Cpu, Globe2, Shield } from 'lucide-react';

export default function MakeMoney2027View() {
  return (
    <div className="space-y-6">
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Dinheiro em 2027 (Tendências &amp; Estratégias)
            </h1>
            <p className="text-sm text-slate-500">
              As oportunidades mais promissoras de 2027: IA aplicada, trabalho em dólar, renda passiva e novas regras fiscais.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mt-3">
          Em 2027, quem combina <strong>habilidades digitais + automação com Inteligência Artificial</strong> e aproveita a <strong>isenção de IRRF até R$ 5.000</strong> consegue multiplicar o ganho líquido mensal. Veja os 4 pilares mais fortes para 2027:
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-indigo-700 font-black text-base">
            <Cpu className="w-5 h-5" /> 1. Serviços com Inteligência Artificial
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Empresas buscam profissionais que entregam mais rápido usando IA: automação de atendimento (WhatsApp/CRM), criação de landing pages, edição de vídeos curtos e análise de dados.
          </p>
          <Link to="/salario-por-hora" className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 hover:text-indigo-700">
            Calcular Valor da Sua Hora <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-emerald-700 font-black text-base">
            <Globe2 className="w-5 h-5" /> 2. Home Office Internacional (USD / EUR)
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Ganhar em dólar ou euro morando no Brasil continua sendo uma das maiores alavancas financeiras de 2027, com exportação de serviços isenta de PIS/COFINS/ISS no Simples Nacional.
          </p>
          <Link to="/salario-exterior-home-office" className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-600 hover:text-emerald-700">
            Simular Salário no Exterior 2027 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-amber-700 font-black text-base">
            <TrendingUp className="w-5 h-5" /> 3. Renda Passiva e Juros Compostos
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Transforme parte da renda ativa em patrimônio: CDBs, Tesouro Direto, LCI/LCA isentas de IR e fundos imobiliários trabalhando 24h por dia.
          </p>
          <div className="flex flex-wrap gap-4">
            <Link to="/juros-compostos" className="inline-flex items-center gap-1 text-xs font-black text-amber-700 hover:text-amber-800">
              Simulador de Juros Compostos <ArrowRight className="w-3.5 h-3.5" />
            </Link>
            <Link to="/simulador-cdb-lci" className="inline-flex items-center gap-1 text-xs font-black text-amber-700 hover:text-amber-800">
              Comparar CDB vs LCI/LCA <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-3">
          <div className="flex items-center gap-2 text-blue-700 font-black text-base">
            <Shield className="w-5 h-5" /> 4. Planejamento Tributário 2027
          </div>
          <p className="text-sm text-slate-600 leading-relaxed">
            Com o novo redutor do IRRF (isenção até R$ 5.000/mês) e teto do INSS em R$ 8.933,23, vale recalcular se compensa mais CLT, MEI ou Simples Nacional.
          </p>
          <Link to="/tabela-inss-irrf" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Ver Tabelas Oficiais INSS e IRRF 2027 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <h2 className="text-xl font-black text-slate-900">Plano de Ação em 4 Etapas para 2027</h2>
        <ol className="list-decimal pl-5 space-y-2 text-sm text-slate-600">
          <li><strong>Domine uma ferramenta de IA</strong> aplicada à sua área (atendimento, código, vídeo, planilhas ou vendas).</li>
          <li><strong>Busque receita em moeda forte</strong> (USD/EUR) ou escale audiência digital com conteúdo útil.</li>
          <li><strong>Otimize sua carga tributária</strong> comparando CLT (com isenção até R$ 5.000), MEI e Simples Nacional.</li>
          <li><strong>Direcione 15% a 30% do ganho</strong> para renda fixa/passiva aproveitando os juros compostos.</li>
        </ol>

        <div className="pt-4 border-t border-slate-100 space-y-2 text-sm text-slate-600">
          <h3 className="text-base font-black text-slate-900">Por que 2027 é um ano-chave para quem ganha em Dólar ou Digital?</h3>
          <p>
            Com a tabela de 2027 prevendo <strong>isenção de IRRF até R$ 5.000/mês</strong> na Pessoa Física e o Simples Nacional mantendo <strong>isenção de PIS, COFINS e ISS na exportação de serviços</strong>, quem estrutura corretamente seu recebimento economiza milhares de reais por ano em impostos legais.
          </p>
          <p>
            Além disso, a combinação de <strong>conteúdo em vídeo curto + páginas de ferramentas/calculadoras</strong> permite construir audiência recorrente sem depender exclusivamente de tráfego pago.
          </p>
        </div>
      </div>
    </div>
  );
}
