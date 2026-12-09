import React, { useState } from 'react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { Helmet } from 'react-helmet-async';
import Schema from '../Schema';
import { Link } from 'react-router-dom';
import {
  Wallet,
  ArrowRight,
  Car,
  ShoppingBag,
  CreditCard,
  Clock,
  Briefcase,
  BookOpen,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';

export default function ExtraIncomeView() {
  const [extraGoal, setExtraGoal] = useState<number>(1500);
  const [weekendsOnly, setWeekendsOnly] = useState<boolean>(false);

  const activeDays = weekendsOnly ? 8 : 22;
  const perDay = extraGoal / activeDays;

  return (
    <div className="space-y-6">
      <Helmet>
        <title>{`Como Ganhar Renda Extra ${ACTIVE_YEAR}: Ideias e Simulador de Meta`}</title>
        <meta
          name="description"
          content="Simule sua meta mensal de renda extra e descubra ideias práticas para complementar o salário nos fins de semana ou no tempo livre."
        />
        <link rel="canonical" href="https://calculadorasalariobr.vercel.app/como-ganhar-renda-extra" />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'WebApplication',
          name: `Como Ganhar Renda Extra ${ACTIVE_YEAR}: Ideias e Simulador de Meta`,
          description: 'Simule sua meta mensal de renda extra e descubra ideias práticas para complementar o salário nos fins de semana ou no tempo livre.',
          url: 'https://calculadorasalariobr.vercel.app/como-ganhar-renda-extra',
          applicationCategory: 'FinanceApplication',
          operatingSystem: 'All',
        }}
      />
      {/* Cabeçalho + Calculadora de Meta */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-emerald-100 text-emerald-700 rounded-2xl">
            <Wallet className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Como Ganhar Renda Extra: Guia Prático Passo a Passo
            </h1>
            <p className="text-sm text-slate-500">
              Estratégias reais para fazer dinheiro no tempo livre ou fins de semana — incluindo contas completas de Uber, 99, iFood, vendas e hora extra CLT.
            </p>
          </div>
        </div>

        <div className="mt-6 p-5 rounded-2xl bg-emerald-50 border border-emerald-200">
          <h2 className="text-sm font-black uppercase tracking-wider text-emerald-800 mb-3">
            Calculadora de Meta de Renda Extra
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1" htmlFor="extra-income-quanto-quer-fazer-por-mes-r">Quanto quer fazer por mês (R$)?</label>
              <input
                type="number"
                min="100"
                step="100"
                value={extraGoal}
                onChange={(e) => setExtraGoal(Number(e.target.value) || 0)}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 font-bold text-slate-900 bg-white" id="extra-income-quanto-quer-fazer-por-mes-r" />
            </div>
            <div>
              <label className="block text-xs font-bold text-emerald-800 mb-1" htmlFor="extra-income-disponibilidade">Disponibilidade</label>
              <select
                value={weekendsOnly ? 'weekends' : 'daily'}
                onChange={(e) => setWeekendsOnly(e.target.value === 'weekends')}
                className="w-full px-4 py-2.5 rounded-xl border border-emerald-200 font-semibold text-slate-800 bg-white"
               id="extra-income-disponibilidade">
                <option value="daily">Todos os dias úteis (~22 dias/mês)</option>
                <option value="weekends">Apenas fins de semana (~8 dias/mês)</option>
              </select>
            </div>
            <div className="p-3 rounded-xl bg-white border border-emerald-200">
              <div className="text-xs font-bold text-emerald-700">Meta líquida por dia trabalhado:</div>
              <div className="text-xl font-black text-emerald-950">R$ {perDay.toFixed(2)} / dia</div>
            </div>
          </div>
        </div>

        <div className="mt-5 pt-4 border-t border-slate-100">
          <p className="text-xs font-black uppercase tracking-wider text-slate-500 mb-2 flex items-center gap-1.5">
            <BookOpen className="w-3.5 h-3.5 text-emerald-600" /> Índice Completo do Guia
          </p>
          <div className="flex flex-wrap gap-2 text-xs font-bold">
            <a href="#uber-99-ifood" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">1. Uber, 99, inDrive &amp; iFood</a>
            <a href="#vendas-alimentos" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">2. Alimentos, Doces &amp; Revenda</a>
            <a href="#servicos-locais" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">3. Serviços &amp; Freelancer Local</a>
            <a href="#cashback-milhas" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">4. Cashback, Milhas &amp; Descontos</a>
            <a href="#hora-extra-clt" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">5. Hora Extra CLT vs. Bico</a>
            <a href="#plano-4-semanas" className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-emerald-50 text-slate-700 hover:text-emerald-700">6. Plano de 4 Semanas &amp; Erros</a>
          </div>
        </div>
      </div>

      {/* 1. Uber, 99, inDrive e iFood */}
      <article id="uber-99-ifood" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-blue-700 font-black text-xl">
          <Car className="w-6 h-6" /> 1. Trabalhar com Aplicativos (Uber, 99, inDrive e iFood): Guia Completo
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Rodar em aplicativos é uma das formas mais rápidas de colocar dinheiro no bolso no mesmo dia ou semana. Porém, o erro nº 1 é confundir o <strong>valor bruto exibido no app</strong> com o <strong>lucro líquido real</strong>.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-600">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
            <h3 className="text-sm font-black text-slate-900">Requisitos e Preparação</h3>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" /> <strong>CNH com EAR</strong> (&quot;Exerce Atividade Remunerada&quot;) incluída no Detran para Uber, 99 e entregas motorizadas.</p>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" /> <strong>Carro próprio vs. alugado:</strong> se for rodar só nos fins de semana ou poucas horas após a CLT, carro alugado (R$ 650 a R$ 850/semana) raramente compensa; só vale para jornada cheia (50h+/semana).</p>
            <p className="flex items-start gap-1.5"><CheckCircle2 className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" /> <strong>iFood (Bike/Moto):</strong> exige investimento muito menor e tem picos fortes no almoço (11h30–14h) e jantar (18h30–22h30), principalmente sexta a domingo.</p>
          </div>

          <div className="p-4 rounded-2xl bg-blue-50/60 border border-blue-100 space-y-1.5">
            <h3 className="text-sm font-black text-blue-950">Exemplo Real: Fim de Semana na Uber/99 (Carro Próprio)</h3>
            <p>• <strong>Jornada:</strong> Sexta à noite + Sábado + Domingo (20 horas totais, 380 km rodados).</p>
            <p>• <strong>Faturamento Bruto no App:</strong> R$ 850,00 (média R$ 42,50/h ou R$ 2,23/km).</p>
            <p>• <strong>Custos Reais a Descontar:</strong> Combustível (~R$ 190) + Provisão de manutenção/pneus/óleo (R$ 0,25/km = R$ 95) + Alimentação na rua (R$ 45) + Rateio seguro app/MEI (R$ 40).</p>
            <p className="font-bold text-blue-900 pt-1">• Lucro Líquido Real no Bolso: ~R$ 480,00 no fim de semana (~R$ 1.920/mês em 4 fins de semana).</p>
          </div>
        </div>

        <div className="flex flex-wrap gap-4">
          <Link to="/lucro-motorista-app" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Simular Seu Lucro Líquido em Apps (Uber / 99 / Alugado) <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/alcool-ou-gasolina" className="inline-flex items-center gap-1.5 text-xs font-black text-blue-600 hover:text-blue-700">
            Calcular Álcool ou Gasolina no Posto <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>

      {/* 2. Alimentos e Revenda */}
      <article id="vendas-alimentos" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-rose-700 font-black text-xl">
          <ShoppingBag className="w-6 h-6" /> 2. Venda de Alimentos, Marmitas, Doces e Revenda de Giro Rápido
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Alimentos e itens de compra recorrente permitem começar na própria cozinha ou com capital entre <strong>R$ 150 e R$ 500</strong>, vendendo para colegas de trabalho, vizinhos, condomínio ou via iFood/WhatsApp.
        </p>
        <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600">
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong>• Produtos campeões de margem:</strong> marmitas fitness congeladas (kit semanal de 5 ou 10 unidades), bolos no pote, brigadeiros/copos da felicidade, lanches naturais e salgados assados.
          </li>
          <li className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong>• Regra de precificação:</strong> some ingredientes + embalagem + 15% de energia/gás + taxas de maquininha/iFood (até 27% no iFood com entrega) e só então defina a margem líquida desejada (mínimo 25% a 35%).
          </li>
        </ul>
        <Link to="/preco-de-venda" className="inline-flex items-center gap-1.5 text-xs font-black text-rose-600 hover:text-rose-700">
          Usar Calculadora de Preço de Venda e Margem Real <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 3. Serviços Locais e Freelancer */}
      <article id="servicos-locais" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-indigo-700 font-black text-xl">
          <Briefcase className="w-6 h-6" /> 3. Serviços nas Horas Vagas (Sem Estoque e com Baixo Investimento Inicial)
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Se você não quer investir em estoque nem rodar no trânsito, vender habilidades nas noites da semana ou sábados pode gerar margem próxima de 100% sobre a receita, descontados eventuais custos e impostos — sem garantia de clientes ou de renda.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong className="text-slate-900 block mb-1">Serviços Digitais Locais</strong>
            Gerenciar Instagram/WhatsApp, atualizar ficha do Google Maps, editar vídeos curtos ou montar planilhas para comércios próximos (R$ 400–R$ 1.000/mês por cliente).
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong className="text-slate-900 block mb-1">Aulas, Reforço &amp; Consultoria</strong>
            Aulas particulares online ou presenciais de inglês, matemática, Excel, música ou preparação para concursos (R$ 50 a R$ 150/hora).
          </div>
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
            <strong className="text-slate-900 block mb-1">Serviços Presenciais Rápidos</strong>
            Pet sitter / passeador de cães, montagem de móveis, pequenos reparos residenciais (&quot;marido de aluguel&quot;) e limpeza pós-obra aos sábados.
          </div>
        </div>
        <Link to="/salario-por-hora" className="inline-flex items-center gap-1.5 text-xs font-black text-indigo-600 hover:text-indigo-700">
          Calcular o Valor Mínimo da Sua Hora <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 4. Cashback e Milhas */}
      <article id="cashback-milhas" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-violet-700 font-black text-xl">
          <CreditCard className="w-6 h-6" /> 4. Cashback, Milhas e Economia Inteligente
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Não substitui uma fonte ativa de receita, mas otimizar gastos que você já teria (mercado, farmácia, contas, combustível) coloca de <strong>R$ 800 a R$ 3.000 por ano</strong> de volta no bolso sem horas extras de trabalho.
        </p>
        <div className="flex flex-wrap gap-4">
          <Link to="/cashback" className="inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:text-violet-700">
            Simular Cashback <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/melhores-cartoes-credito" className="inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:text-violet-700">
            Comparar Cartões <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          <Link to="/vista-ou-parcelado" className="inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:text-violet-700">
            À Vista ou Parcelado <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </article>

      {/* 5. Hora Extra CLT vs Bico */}
      <article id="hora-extra-clt" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-4">
        <div className="flex items-center gap-2.5 text-amber-700 font-black text-xl">
          <Clock className="w-6 h-6" /> 5. Hora Extra na CLT vs. Bico Externo: Qual Paga Mais?
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">
          Muita gente sai do trabalho CLT para fazer entrega ganhando R$ 20/hora líquidos sendo que a própria empresa oferecia hora extra de 50% ou 100%. Na CLT, uma hora extra de <strong>100% (domingo/feriado)</strong> vale o dobro do salário-hora normal <strong>e ainda gera reflexo</strong> automático no DSR, 13º salário, férias + 1/3 e FGTS (8%).
        </p>
        <Link to="/horas-extras" className="inline-flex items-center gap-1.5 text-xs font-black text-amber-700 hover:text-amber-800">
          Simular Suas Horas Extras CLT com Todos os Reflexos <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </article>

      {/* 6. Plano de 4 Semanas e Erros */}
      <article id="plano-4-semanas" className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 space-y-5">
        <h2 className="text-xl font-black text-slate-900">6. Plano Prático de 4 Semanas + Erros que Fazem Perder Dinheiro</h2>
        <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
          <h3 className="text-sm font-black text-slate-900">Como Começar Ainda Esta Semana</h3>
          <ol className="list-decimal pl-5 space-y-1.5 text-xs sm:text-sm text-slate-600">
            <li><strong>Semana 1:</strong> Escolha apenas 1 opção compatível com seu tempo livre (ex.: 8h/fim de semana em apps, marmitas sob encomenda ou 2 clientes locais de redes sociais).</li>
            <li><strong>Semana 2:</strong> Faça o primeiro teste controlado com foco em registrar todos os custos (combustível, ingredientes, embalagens, taxas).</li>
            <li><strong>Semana 3:</strong> Ajuste horários ou preços cortando o que dá pouco retorno por hora e focando no que pagou mais.</li>
            <li><strong>Semana 4:</strong> Transfira 100% do lucro extra para quitar dívidas caras ou formar sua <Link to="/reserva-emergencia" className="text-blue-600 font-bold hover:underline">Reserva de Emergência</Link>.</li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-900 flex items-start gap-2.5">
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5 text-rose-600" />
          <div className="space-y-1">
            <strong>3 Erros Clássicos que Quebram a Renda Extra:</strong>
            <p>1) Misturar o dinheiro da renda extra com a conta pessoal e achar que teve lucro sem sobrar caixa.</p>
            <p>2) Alugar carro ou comprar equipamento parcelado antes de testar demanda real por 30 dias.</p>
            <p>3) Ignorar depreciação do veículo, manutenção, embalagem e taxas de apps/maquininha.</p>
          </div>
        </div>
      </article>
    </div>
  );
}
