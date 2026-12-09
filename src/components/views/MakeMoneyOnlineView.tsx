import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import {
  Globe,
  CheckCircle2,
  ArrowRight,
  DollarSign,
  ShieldCheck,
  Video,
  Smartphone,
  ShoppingBag,
  BookOpen,
  AlertTriangle,
} from 'lucide-react';

export default function MakeMoneyOnlineView() {
  const [monthlyGoal, setMonthlyGoal] = useState<number>(3000);
  const [hoursPerDay, setHoursPerDay] = useState<number>(3);

  const dailyGoal = monthlyGoal / 22;
  const hourlyNeeded = hoursPerDay > 0 ? dailyGoal / hoursPerDay : 0;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Como Ganhar Dinheiro na Internet ${ACTIVE_YEAR}: Guia e Simulador`}</title>
        <meta
          name="description"
          content="Simule sua meta de ganhos online por hora e veja caminhos reais para trabalhar pela internet com serviços, conteúdo e vendas."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/como-ganhar-dinheiro-na-internet" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Como Ganhar Dinheiro na Internet ${ACTIVE_YEAR}: Guia e Simulador`,
          description: 'Simule sua meta de ganhos online por hora e veja caminhos reais para trabalhar pela internet com serviços, conteúdo e vendas.',
          url: 'https://calculadorasalariobr.vercel.app/como-ganhar-dinheiro-na-internet',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />
      {/* Cabeçalho + Planejador */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-blue-100 text-blue-700 rounded-2xl">
            <Globe className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Dinheiro na Internet: Guia Completo Passo a Passo
            </h1>
            <p className="text-sm text-slate-500">
              Manual detalhado com regras reais de YouTube, TikTok/Kwai, trabalho em dólar, marketplaces, afiliados e impostos no Brasil.
            </p>
          </div>
        </div>

        <div className="mt-6 p-5 rounded-2xl bg-slate-50 border border-slate-200">
          <h2 className="text-sm font-black uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" /> Planejador Rápido de Meta Online
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1" htmlFor="make-money-online-meta-mensal-r">Meta Mensal (R$)</label>
              <input
                type="number"
                min="100"
                step="100"
                value={monthlyGoal}
                onChange={(e) => setMonthlyGoal(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 bg-white" id="make-money-online-meta-mensal-r" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-500 mb-1" htmlFor="make-money-online-horas-dedicadas-dia-22-dias">Horas dedicadas / dia (22 dias)</label>
              <input
                type="number"
                min="1"
                max="16"
                value={hoursPerDay}
                onChange={(e) => setHoursPerDay(Number(e.target.value) || 1)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 font-bold text-slate-900 bg-white" id="make-money-online-horas-dedicadas-dia-22-dias" />
            </div>
            <div className="p-3 rounded-xl bg-emerald-100 text-emerald-950">
              <div className="text-xs font-bold">Você precisa gerar:</div>
              <div className="text-lg font-black">
                R$ {dailyGoal.toFixed(2)}/dia (R$ {hourlyNeeded.toFixed(2)}/hora)
              </div>
            </div>
          </div>
        </div>

        {/* Índice Rápido */}
        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2.5 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-blue-600" /> Índice Completo do Artigo
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="#youtube-regras" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">1. Regras do YouTube &amp; W-8BEN</a>
            <a href="#tiktok-kwai" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">2. TikTok, Kwai &amp; Shorts</a>
            <a href="#trabalho-dolar" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">3. Trabalho Remoto em Dólar</a>
            <a href="#afiliados-adsense" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">4. Afiliados, Sites &amp; AdSense</a>
            <a href="#ecommerce-marketplaces" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">5. E-commerce &amp; Marketplaces</a>
            <a href="#impostos-plano" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700">6. Impostos, Plano 30 Dias &amp; FAQ</a>
          </div>
        </div>
      </div>

      {/* 1. YouTube em Detalhes */}
      <article id="youtube-regras" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-rose-700 font-black text-xl">
          <Video className="w-6 h-6" /> 1. YouTube em Detalhes: Regras de Monetização, RPM e Formulário W-8BEN
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          O YouTube é uma das fontes de renda online mais estáveis porque paga em <strong>dólar via Google AdSense</strong> e constrói biblioteca de vídeos que continuam gerando visualizações por anos (tráfego de busca).
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-sm font-black text-slate-900">Requisitos Oficiais do Programa de Parcerias (YPP)</h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li><strong>Nível 1 (Clube dos Canais, Super Chat e Shopping):</strong> 500 inscritos + 3 vídeos públicos nos últimos 90 dias + (3.000 horas assistidas no último ano OU 3 milhões de views em Shorts em 90 dias).</li>
              <li><strong>Nível 2 (Receita de Anúncios AdSense):</strong> <strong>1.000 inscritos</strong> + (<strong>4.000 horas</strong> públicas válidas nos últimos 12 meses OU <strong>10 milhões</strong> de views em Shorts em 90 dias).</li>
              <li><strong>Compliance:</strong> zero avisos ativos de diretrizes da comunidade e verificação em 2 etapas na conta Google.</li>
            </ul>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
            <h3 className="text-sm font-black text-slate-900">Quanto Paga (RPM Médio no Brasil) e Imposto W-8BEN</h3>
            <ul className="text-xs text-slate-600 space-y-1.5">
              <li><strong>Finanças, Empreendedorismo e Tecnologia:</strong> RPM entre <strong>US$ 2,50 e US$ 8,00+</strong> a cada 1.000 visualizações em vídeos longos (+8 min).</li>
              <li><strong>Entretenimento, Vlogs e Games:</strong> RPM médio de <strong>US$ 0,50 a US$ 1,80</strong> por 1.000 views.</li>
              <li><strong>Shorts:</strong> costuma pagar entre <strong>US$ 0,03 e US$ 0,12</strong> por 1.000 views (ótimo para crescer rápido, menor RPM).</li>
              <li><strong>Formulário W-8BEN (Obrigatório):</strong> preencha no AdSense assim que aprovar. Sem ele, o Google retém <strong>24% de toda a sua receita mundial</strong>; com ele enviado, retém 30% apenas sobre os cliques vindos de espectadores nos EUA.</li>
            </ul>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          <strong>Dica de ouro:</strong> vídeos acima de 8 minutos liberam anúncios intermediários (<em>mid-roll</em>), aumentando o RPM em 40% a 100%. Combine AdSense + links de afiliado na descrição + publis para multiplicar o ganho por view.
        </p>
        <Link to="/ganhos-youtube-tiktok" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
          Simular Ganhos Líquidos do YouTube com W-8BEN e Impostos <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 2. TikTok e Kwai */}
      <article id="tiktok-kwai" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-slate-900 font-black text-xl">
          <Smartphone className="w-6 h-6 text-indigo-600" /> 2. TikTok, Kwai e Vídeos Curtos (Monetização Direta e Indireta)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Diferente de antigamente quando apenas indicações pagavam moedas, hoje o TikTok e o Kwai remuneram criadores por engajamento qualificado, lives e vendas dentro do próprio app.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1.5">
            <h3 className="text-sm font-black text-indigo-950">TikTok — Programa de Recompensas (Creator Rewards)</h3>
            <p>• Exige geralmente <strong>10.000 seguidores</strong>, 100.000 visualizações nos últimos 30 dias e maioridade (18+).</p>
            <p>• <strong>Regra crítica:</strong> somente vídeos originais com <strong>mais de 1 minuto</strong> de duração monetizam no fundo de recompensas (vídeos curtos de 15s servem apenas para atrair seguidores ou vender produtos).</p>
            <p>• Outras fontes: <strong>TikTok Shop</strong> (comissão por produto marcado no vídeo), presentes em Lives e publis pagas.</p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1.5">
            <h3 className="text-sm font-black text-amber-950">Kwai — Monetização, Agência e Cortes</h3>
            <p>• Foco forte em frequência diária (1 a 3 vídeos/dia), retenção até o final e conteúdo popular (notícias, curiosidades, dicas práticas, humor).</p>
            <p>• Possui programas de bônus por visualizações, contratos de metas mensais com agências parceiras e monetização via Lives.</p>
            <p>• <strong>Estratégia multiplataforma:</strong> grave um único vídeo vertical em alta definição e publique no YouTube Shorts, Instagram Reels, TikTok e Kwai para multiplicar o alcance sem retrabalho.</p>
          </div>
        </div>
      </article>

      {/* 3. Trabalho Remoto e Freelancer em Dólar */}
      <article id="trabalho-dolar" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-emerald-700 font-black text-xl">
          <DollarSign className="w-6 h-6" /> 3. Trabalho Remoto &amp; Freelancer em Dólar / Euro
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          É a maneira mais rápida de sair do zero para uma renda alta: você vende sua hora ou projeto para clientes dos EUA, Canadá ou Europa e recebe em moeda forte (cerca de 5x a 6x o valor do real).
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Áreas com mais vagas:</strong> Programação/QA, Edição de Vídeo (Reels/YouTube), Design UI/UX, Suporte Bilíngue, Assistente Virtual, Tráfego Pago e Automação/IA.</span>
          </li>
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Onde conseguir clientes:</strong> Upwork, Fiverr, Workana, Toptal, LinkedIn (filtro <em>Remote / Worldwide</em>) e abordagem direta via e-mail/portfólio.</span>
          </li>
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Recebimento com taxa baixa:</strong> use contas globais (Wise, Payoneer, Nomad, Husky, Remessa Online) com spread de 0,4% a 1,5% — evite câmbio direto de banco tradicional (que cobra 4% a 6%).</span>
          </li>
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <span><strong>Vantagem fiscal na exportação:</strong> emitindo Nota Fiscal de exportação de serviços pelo CNPJ no Simples Nacional, você tem isenção de PIS, COFINS e ISS.</span>
          </li>
        </ul>
        <Link to="/salario-exterior-home-office" className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-700 hover:text-emerald-800">
          Simular Salário Home Office em USD, EUR, GBP ou CAD <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 4. Afiliados e Sites/Blogs */}
      <article id="afiliados-adsense" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-blue-700 font-black text-xl">
          <Globe className="w-6 h-6" /> 4. Marketing de Afiliados, Portais SEO e Google AdSense
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Em vez de criar um produto do zero, você recomenda produtos físicos ou digitais de grandes plataformas usando seu link exclusivo e recebe comissão por cada venda, ou ganha por anúncios em sites/ferramentas úteis.
        </p>
        <div className="text-xs text-slate-600 space-y-2 leading-relaxed">
          <p><strong>• Afiliado de Marketplaces (Amazon Associados, Shopee Afiliados, Mercado Livre):</strong> comissões entre 3% e 15%. Excelente para perfis de achadinhos, reviews no YouTube e grupos de ofertas no WhatsApp/Telegram.</p>
          <p><strong>• Afiliado de Infoprodutos e SaaS (Hotmart, Kiwify, Eduzz, ferramentas):</strong> comissões maiores (30% a 70%), inclusive recorrência mensal em softwares.</p>
          <p><strong>• Portais de Ferramentas e Blogs com AdSense:</strong> sites que resolvem dores reais (calculadoras, conversores, guias financeiros/jurídicos) atraem tráfego orgânico gratuito do Google e monetizam via AdSense + afiliados financeiros.</p>
        </div>
      </article>

      {/* 5. E-commerce */}
      <article id="ecommerce-marketplaces" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-amber-700 font-black text-xl">
          <ShoppingBag className="w-6 h-6" /> 5. E-commerce e Vendas em Marketplaces (Mercado Livre, Shopee, Amazon)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Vender nos marketplaces elimina o custo de criar audiência do zero porque os compradores já estão lá com o cartão na mão. O segredo do sucesso é controlar rigorosamente a <strong>margem líquida</strong>.
        </p>
        <div className="p-4 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950 space-y-1.5">
          <p><strong>Cuidado com a conta errada:</strong> Mercado Livre e Shopee cobram comissão de <strong>14% a 20% + taxa fixa por item</strong> (geralmente R$ 4 a R$ 6,50) sobre o preço final pago pelo cliente.</p>
          <p>Se você compra um item por R$ 50 e aplica só 30% em cima (R$ 65), após comissão (18% = R$ 11,70), taxa fixa (R$ 6) e embalagem/imposto, você <strong>perde dinheiro</strong> em vez de lucrar.</p>
        </div>
        <Link to="/preco-de-venda" className="inline-flex items-center gap-1.5 text-xs font-black text-amber-700 hover:text-amber-800">
          Calcular Preço de Venda Ideal com Taxas de Marketplace <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 6. Impostos, Comparativo e FAQ */}
      <article id="impostos-plano" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center gap-2.5 text-slate-900 font-black text-xl">
          <ShieldCheck className="w-6 h-6 text-blue-600" /> 6. Impostos, Comparativo Completo, Plano de 30 Dias e FAQ
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm border-collapse">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2 pr-4 font-bold">Modelo Online</th>
                <th className="py-2 pr-4 font-bold">Capital Inicial</th>
                <th className="py-2 pr-4 font-bold">Prazo de Retorno</th>
                <th className="py-2 font-bold">Potencial Mensal Realista</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr><td className="py-2.5 pr-4 font-bold">Freelancer / Remoto em Dólar</td><td className="py-2.5 pr-4">R$ 0</td><td className="py-2.5 pr-4">1 a 4 semanas</td><td className="py-2.5">R$ 2.500 a R$ 30.000+</td></tr>
              <tr><td className="py-2.5 pr-4 font-bold">YouTube (Vídeos Longos + Shorts)</td><td className="py-2.5 pr-4">R$ 0 a R$ 500</td><td className="py-2.5 pr-4">3 a 6 meses</td><td className="py-2.5">R$ 500 a R$ 25.000+</td></tr>
              <tr><td className="py-2.5 pr-4 font-bold">TikTok / Kwai / Cortes + Afiliados</td><td className="py-2.5 pr-4">R$ 0</td><td className="py-2.5 pr-4">1 a 3 meses</td><td className="py-2.5">R$ 400 a R$ 10.000+</td></tr>
              <tr><td className="py-2.5 pr-4 font-bold">E-commerce (Shopee / ML)</td><td className="py-2.5 pr-4">R$ 500 a R$ 3.000</td><td className="py-2.5 pr-4">1 a 2 meses</td><td className="py-2.5">R$ 1.500 a R$ 30.000+</td></tr>
            </tbody>
          </table>
        </div>

        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <h3 className="text-base font-black text-slate-900">Plano Prático de 30 Dias para Sair do Zero</h3>
          <ol className="list-decimal pl-5 space-y-1.5 text-sm text-slate-600">
            <li><strong>Semana 1:</strong> Escolha 1 caminho principal (serviço freelancer, canal temático ou vendas) e configure suas contas nas plataformas certas.</li>
            <li><strong>Semana 2:</strong> Publique suas primeiras 5 peças de portfólio ou 5 vídeos / 10 anúncios testando títulos e miniaturas atrativas.</li>
            <li><strong>Semana 3:</strong> Envie 20 propostas personalizadas (se serviço) ou otimize os 2 conteúdos/produtos que mais tiveram cliques e retenção.</li>
            <li><strong>Semana 4:</strong> Faça sua primeira apuração de custos, margens e impostos (PF Carnê-Leão vs. MEI/Simples) e reinvista 30% do lucro em escala.</li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div>
            <strong>Cuidado com promessas falsas na internet:</strong> desconfie de plataformas que pedem depósito para liberar tarefas, jogos de aposta vendidos como renda garantida e cursos que prometem riqueza em 7 dias. Renda digital real vem de resolver um problema, entreter uma audiência ou vender um produto com margem positiva.
          </div>
        </div>

        <div className="pt-2 flex flex-wrap gap-4 text-xs font-black">
          <Link to="/comparar" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Comparar CLT vs PJ / MEI <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/irpf-simulador" className="text-blue-600 hover:underline inline-flex items-center gap-1">
            Simulador IRPF / Carnê-Leão {ACTIVE_YEAR} <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>
    </div>
  );
}
