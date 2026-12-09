import React from 'react';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  Cpu,
  Globe2,
  Shield,
  Video,
  BookOpen,
  CheckCircle2,
} from 'lucide-react';

export default function MakeMoney2027View() {
  return (
    <div className="space-y-6">
      <Helmet>
        <title>Como Ganhar Dinheiro em 2027: Tendências, IA e Renda Digital</title>
        <meta
          name="description"
          content="Descubra as principais tendências para ganhar dinheiro em 2027 com inteligência artificial, serviços digitais e planejamento financeiro."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/como-ganhar-dinheiro-2027" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: 'Como Ganhar Dinheiro em 2027: Tendências, IA e Renda Digital',
          description: 'Descubra as principais tendências para ganhar dinheiro em 2027 com inteligência artificial, serviços digitais e planejamento financeiro.',
          url: 'https://calculadorasalariobr.vercel.app/como-ganhar-dinheiro-2027',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-indigo-100 text-indigo-700 rounded-2xl">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Dinheiro em 2027: Guia Completo de Estratégias &amp; Tendências
            </h1>
            <p className="text-sm text-slate-500">
              O mapa atualizado de 2027: Inteligência Artificial aplicada, contratos em dólar/euro, canais digitais, renda passiva e novas regras do IRRF.
            </p>
          </div>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed mt-3">
          Planejamento prospectivo de renda para 2027: <strong>produtividade com Inteligência Artificial</strong> e <strong>receita descorrelacionada da moeda local</strong> (ganhos em dólar/euro ou ativos financeiros). As simulações tributárias do portal utilizam a base oficial vigente ({ACTIVE_YEAR}) com comparativo separado para 2027.
        </p>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-indigo-600" /> Índice Completo do Guia 2027
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="#ia-servicos" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700">1. Serviços com IA</a>
            <a href="#exterior-2027" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700">2. Home Office em Dólar/Euro</a>
            <a href="#criadores-2027" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700">3. Economia dos Criadores</a>
            <a href="#renda-passiva" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700">4. Renda Passiva &amp; Juros Compostos</a>
            <a href="#tributos-2027" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700">5. Impostos 2027 (Lei 15.270)</a>
          </div>
        </div>
      </div>

      {/* 1. IA Aplicada */}
      <article id="ia-servicos" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-700 font-black text-xl">
          <Cpu className="w-6 h-6" /> 1. Serviços Práticos com Inteligência Artificial (B2B para Pequenas Empresas)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Em 2027, pequenas e médias empresas brasileiras (clínicas, escritórios de advocacia, imobiliárias, restaurantes, lojas) querem usar IA mas não têm tempo de configurar ferramentas. Quem entrega a solução pronta cobra por implantação — os valores variam muito conforme o escopo, de algumas centenas a alguns milhares de reais — + manutenção mensal recorrente.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h2 className="text-sm font-black text-slate-900">5 Serviços com Alta Demanda Imediata</h2>
            <p><strong>• Atendente IA no WhatsApp:</strong> triagem automática de leads, agendamento de horários e respostas sobre preços 24h por dia.</p>
            <p><strong>• Produção de Vídeos Curtos (Reels/TikTok/Shorts):</strong> corte dinâmico, legendagem automática e roteiro para negócios locais.</p>
            <p><strong>• Sites, Landing Pages &amp; Google Meu Negócio:</strong> páginas rápidas voltadas para captar clientes no bairro via busca local.</p>
            <p><strong>• Dashboards &amp; Planilhas Inteligentes:</strong> automação de relatórios de estoque, fluxo de caixa e vendas.</p>
            <p><strong>• SEO e Conteúdo Técnico:</strong> criação e atualização de artigos, descrições de e-commerce e anúncios.</p>
          </div>
          <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-1.5">
            <h2 className="text-sm font-black text-indigo-950">Como Conseguir os Primeiros Clientes</h2>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" /> Monte 2 demonstrações reais (ex.: um protótipo de atendimento para clínica odontológica e outro para loja).</p>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" /> Liste 30 empresas da sua cidade no Google Maps que respondem lento ou não têm site moderno.</p>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-indigo-600 shrink-0 mt-0.5" /> Envie um vídeo curto de 60 segundos mostrando exatamente o problema e a solução funcionando.</p>
          </div>
        </div>
        <Link to="/salario-por-hora" className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 hover:text-indigo-700">
          Calcular Quanto Cobrar pela Sua Hora Técnica <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 2. Home Office Internacional */}
      <article id="exterior-2027" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-700 font-black text-xl">
          <Globe2 className="w-6 h-6" /> 2. Home Office Internacional (Ganhar em Dólar ou Euro morando no Brasil)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Com fusos horários compatíveis com os Estados Unidos, empresas americanas e europeias contratam brasileiros como prestadores PJ internacionais (<em>contractors</em>) pagando entre <strong>US$ 2.000 e US$ 7.000/mês</strong> — mantendo seu custo de vida em reais.
        </p>
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-950 space-y-1.5">
          <p><strong>Passo a passo para entrar nesse mercado em 2027:</strong></p>
          <p>1) Perfil completo no LinkedIn em inglês com resultados mensuráveis; 2) Portfólio enxuto (GitHub, Behance, Drive ou site próprio); 3) Inglês funcional para reuniões diárias; 4) Conta PJ no Simples Nacional (com isenção de PIS, COFINS e ISS na exportação de serviços) + conta global com spread abaixo de 1%.</p>
        </div>
        <Link to="/salario-exterior-home-office" className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 hover:text-emerald-800">
          Simular Líquido de Contrato em Dólar / Euro vs. CLT <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 3. Criadores 2027 */}
      <article id="criadores-2027" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-rose-700 font-black text-xl">
          <Video className="w-6 h-6" /> 3. Economia dos Criadores e Canais Temáticos em 2027
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Canais genéricos sofrem com concorrência alta, mas <strong>canais nichados que resolvem problemas específicos</strong> (finanças, carreira, legislação, ferramentas digitais, saúde, imóveis) mantêm RPM alto e atraem patrocinadores dispostos a pagar bem mesmo para canais entre 10 mil e 50 mil inscritos.
        </p>
        <p className="text-xs text-slate-600 leading-relaxed">
          Combine vídeos longos no YouTube (busca orgânica + maior RPM + W-8BEN preenchido) com cortes curtos no TikTok/Kwai/Reels para acelerar o crescimento de seguidores.
        </p>
        <Link to="/ganhos-youtube-tiktok" className="inline-flex items-center gap-1.5 text-xs font-black text-rose-700 hover:text-rose-800">
          Simular Ganhos de YouTube, TikTok e Kwai em 2027 <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 4. Renda Passiva */}
      <article id="renda-passiva" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-amber-700 font-black text-xl">
          <TrendingUp className="w-6 h-6" /> 4. Renda Passiva e Juros Compostos: Fazendo o Dinheiro Trabalhar
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Ganhar mais só vira liberdade financeira quando você converte parte da renda ativa em patrimônio gerador de juros e dividendos. Veja a ordem segura em 4 degraus:
        </p>
        <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
          <li><strong>Degrau 1 — Reserva de Emergência:</strong> 6 meses do custo fixo em Tesouro Selic ou CDB 100%+ do CDI com liquidez diária.</li>
          <li><strong>Degrau 2 — Renda Fixa Isenta / Longo Prazo:</strong> compare CDBs tributados com LCI/LCA isentas de Imposto de Renda e títulos IPCA+.</li>
          <li><strong>Degrau 3 — Aportes Automáticos Mensais:</strong> investir todo mês na mesma data aproveita o efeito exponencial dos juros compostos.</li>
          <li><strong>Degrau 4 — Geração de Renda Mensal:</strong> com cerca de R$ 115.000 a R$ 135.000 bem alocados a ~0,8% líquido/mês, já é possível gerar <strong>R$ 1.000/mês de renda passiva</strong> real.</li>
        </ol>
        <div className="flex flex-wrap gap-4">
          <Link to="/juros-compostos" className="inline-flex items-center gap-1 text-xs font-black text-amber-700 hover:text-amber-800">
            Simulador de Juros Compostos <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/simulador-cdb-lci" className="inline-flex items-center gap-1 text-xs font-black text-amber-700 hover:text-amber-800">
            Comparar CDB vs LCI/LCA <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/reserva-emergencia" className="inline-flex items-center gap-1 text-xs font-black text-amber-700 hover:text-amber-800">
            Calcular Reserva Ideal <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>

      {/* 5. Planejamento Tributário 2027 */}
      <article id="tributos-2027" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-5">
        <div className="flex items-center gap-2.5 text-blue-700 font-black text-xl">
          <Shield className="w-6 h-6" /> 5. Planejamento Tributário 2027 (Lei nº 15.270 e Comparativo de Regimes)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Com a isenção do IRRF até <strong>R$ 5.000,00/mês</strong> e o redutor gradual até R$ 7.350,00 vigentes desde 2026 (Lei nº 15.270/2025) e mantidos no horizonte de 2027, profissionais nessa faixa passaram a economizar centenas de reais por mês na CLT e no Carnê-Leão. Já acima de R$ 7.500/mês, o CNPJ (Simples Nacional com Fator R de 28%) continua oferecendo grande vantagem líquida.
        </p>

        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <h2 className="text-base font-black text-slate-900">Roteiro Trimestral de Evolução em 2027</h2>
          <ul className="space-y-1.5 text-xs sm:text-sm text-slate-600">
            <li><strong>1º Trimestre:</strong> cortar gastos vazamentos no orçamento (50-30-20), zerar juros rotativos e escolher 1 habilidade digital lucrativa.</li>
            <li><strong>2º Trimestre:</strong> faturar os primeiros R$ 1.500 a R$ 3.000 extras por mês com serviços IA, freelancing ou canal digital.</li>
            <li><strong>3º Trimestre:</strong> formalizar MEI ou Simples Nacional conforme o faturamento e direcionar 30% para reserva e renda fixa.</li>
            <li><strong>4º Trimestre:</strong> mirar contratos recorrentes em moeda forte e revisar metas tributárias de fim de ano.</li>
          </ul>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/tabela-inss-irrf#comparativo-2026-2027" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Ver Tabelas {ACTIVE_YEAR} e Comparativo 2027 <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/comparar" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Comparar CLT vs PJ {ACTIVE_YEAR} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>
    </div>
  );
}
