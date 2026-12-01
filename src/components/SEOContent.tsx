import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ViewType } from '../types';
import Schema from './Schema';
import {
  Check,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
  Zap,
  Info,
  ChevronRight,
  AlertTriangle,
  ChevronDown,
  FileText,
  LucideIcon,
} from 'lucide-react';

const InternalLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="text-blue-600 font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
  >
    {label}
    <ChevronRight size={12} strokeWidth={3} />
  </Link>
);

const AccordionItem = ({
  title,
  icon: Icon,
  children,
  defaultOpen = false,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);

  return (
    <div className="border-b border-slate-100 last:border-0">
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between p-5 md:p-6 text-left hover:bg-slate-50 transition-colors group"
      >
        <div className="flex items-center gap-4">
          <div className={`p-2 rounded-lg transition-colors ${isOpen ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500 group-hover:bg-blue-50 group-hover:text-blue-500'}`}>
            <Icon size={20} />
          </div>
          <span className={`font-bold transition-colors ${isOpen ? 'text-blue-700' : 'text-slate-700'}`}>{title}</span>
        </div>
        <ChevronDown size={20} className={`text-slate-400 transition-transform duration-300 ${isOpen ? 'rotate-180 text-blue-500' : ''}`} />
      </button>

      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isOpen ? 'max-h-[1200px] opacity-100' : 'max-h-0 opacity-0'}`}>
        <div className="p-6 pt-0 ml-14 text-slate-600 prose prose-blue prose-sm max-w-none">
          {children}
        </div>
      </div>
    </div>
  );
};

const MethodologyFooter = () => (
  <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500 bg-slate-50 p-4 rounded-lg flex items-start gap-3">
    <ShieldCheck size={16} className="text-slate-400 mt-0.5 shrink-0" />
    <p className="leading-relaxed">
      <strong>Metodologia e Fontes Legais:</strong> Os cálculos utilizam a CLT (Decreto-lei nº 5.452/1943), a Portaria Interministerial MPS/MF nº 13/2026 (INSS, teto de R$ 8.475,55 e salário-família de R$ 67,54), o Decreto nº 12.797/2025 (salário mínimo de R$ 1.621,00) e a Lei nº 15.270/2025 (tabela e redutor do IRRF 2026).
    </p>
  </div>
);

interface Props {
  view: ViewType;
}

const SEOContent: React.FC<Props> = ({ view }) => {
  const getFaqSchema = () => {
    const questions: Record<ViewType, { q: string; a: string }[]> = {
      salary: [
        {
          q: 'Como funciona o cálculo do salário líquido em 2026?',
          a: 'O cálculo aplica a tabela progressiva oficial do INSS 2026 (7,5% a 14% até o teto de R$ 8.475,55, com desconto máximo de R$ 988,09) e o IRRF 2026 conforme a Lei nº 15.270/2025.',
        },
        {
          q: 'Quem tem isenção de IRPF em 2026?',
          a: 'Pela Lei nº 15.270/2025, rendimentos tributáveis mensais de até R$ 5.000,00 têm imposto zerado pelo redutor oficial (até R$ 312,89), e rendimentos entre R$ 5.000,01 e R$ 7.350,00 recebem redução gradual linear.',
        },
      ],
      vacation: [
        {
          q: 'Qual o prazo para pagamento das férias?',
          a: 'O pagamento das férias deve ser feito obrigatoriamente até 2 dias antes do início do descanso.',
        },
        {
          q: 'Posso vender 10 dias de férias?',
          a: 'Sim, o trabalhador tem o direito de converter até 1/3 do seu período de férias em abono pecuniário (máximo de 10 dias), sem desconto de INSS ou IRRF sobre o abono.',
        },
      ],
      thirteenth: [
        {
          q: 'Quando é paga a primeira e a segunda parcela do 13º?',
          a: 'A primeira parcela (50% sem descontos) deve ser paga entre 1º de fevereiro e 30 de novembro, e a segunda parcela (com INSS e IRRF exclusivos na fonte) até 20 de dezembro.',
        },
      ],
      termination: [
        {
          q: 'Quanto tempo a empresa tem para pagar a rescisão?',
          a: 'A empresa tem o prazo legal de 10 dias corridos após o término do contrato para realizar o pagamento integral.',
        },
        {
          q: 'Quais as verbas no Acordo Comum (Art. 484-A)?',
          a: 'No acordo consensual, o trabalhador recebe 50% do aviso prévio (se indenizado) e 20% da multa do FGTS, além de poder sacar 80% do saldo.',
        },
      ],
      consigned: [
        {
          q: 'Qual o limite da margem consignável CLT em 2026?',
          a: 'Pela Lei nº 14.431/2022, a margem consignável é de até 35% da remuneração líquida para empréstimo pessoal consignado e 5% exclusivos para cartão de crédito consignado.',
        },
      ],
      compare: [
        {
          q: 'Qual o limite do MEI e valor do DAS em 2026?',
          a: 'O limite anual do MEI permanece em R$ 81.000,00 (média de R$ 6.750,00/mês) e o DAS de serviços em 2026 é de R$ 86,05 (5% do salário mínimo de R$ 1.621,00 + R$ 5,00 de ISS).',
        },
      ],
      irpf: [
        {
          q: 'Como funciona o redutor de IRRF da Lei nº 15.270/2025?',
          a: 'Primeiro calcula-se o imposto pela tabela progressiva (usando deduções legais ou o desconto simplificado de R$ 607,20). Em seguida, aplica-se o redutor de até R$ 312,89 para rendas até R$ 5.000,00 ou a fórmula 978,62 - (0,133145 × rendimento bruto) entre R$ 5.000,01 e R$ 7.350,00.',
        },
      ],
    };

    return {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: questions[view].map((item) => ({
        '@type': 'Question',
        name: item.q,
        acceptedAnswer: { '@type': 'Answer', text: item.a },
      })),
    };
  };

  const contentMap: Record<ViewType, React.ReactNode> = {
    salary: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <h2 className="sr-only">Dúvidas sobre Salário Líquido 2026</h2>
        <AccordionItem title="Como Funciona o Cálculo do Salário Líquido em 2026?" icon={HelpCircle} defaultOpen={true}>
          <p>
            O <strong>Salário Líquido</strong> é o valor final que o trabalhador recebe após todos os descontos obrigatórios em folha de pagamento. Com as tabelas vigentes de 2026, entender cada rubrica é essencial para o planejamento financeiro.
          </p>
          <p className="mt-4">
            Nosso simulador processa automaticamente as faixas do INSS (Portaria MPS/MF nº 13/2026) e do IRRF (Lei nº 15.270/2025), considerando também o Salário-Família (R$ 67,54 por dependente até R$ 1.980,38). Para uma visão completa, simule também suas <InternalLink to="/ferias" label="Férias" /> e o impacto do <InternalLink to="/decimo-terceiro" label="13º Salário" />.
          </p>
        </AccordionItem>

        <AccordionItem title="Tabela Progressiva do INSS 2026" icon={ShieldCheck}>
          <p>
            A Previdência Social utiliza alíquotas progressivas de 7,5% a 14% aplicadas fatia por fatia até o teto de <strong>R$ 8.475,55</strong> (contribuição máxima de <strong>R$ 988,09</strong>):
          </p>
          <div className="bg-blue-50/50 p-6 rounded-2xl my-4 border border-blue-100">
            <h5 className="font-bold text-blue-800 text-sm mb-4 uppercase tracking-tighter">Faixas Oficiais 2026:</h5>
            <ul className="list-disc pl-4 space-y-2 text-sm leading-relaxed">
              <li><strong>Até R$ 1.621,00:</strong> 7,5%</li>
              <li><strong>De R$ 1.621,01 até R$ 2.902,84:</strong> 9,0%</li>
              <li><strong>De R$ 2.902,85 até R$ 4.354,27:</strong> 12,0%</li>
              <li><strong>De R$ 4.354,28 até R$ 8.475,55:</strong> 14,0%</li>
            </ul>
          </div>
        </AccordionItem>

        <AccordionItem title="Imposto de Renda (IRPF) 2026: Isenção de 5k e Redutor até 7.35k" icon={FileText}>
          <p>
            Com a <strong>Lei nº 15.270/2025</strong>, quem possui rendimento tributável bruto de até <strong>R$ 5.000,00</strong> fica totalmente isento de IRRF na fonte. Entre <strong>R$ 5.000,01 e R$ 7.350,00</strong>, aplica-se o redutor linear decrescente (<code>978,62 - 0,133145 × rendimento</code>).
          </p>
          <div className="grid md:grid-cols-2 gap-4 mt-6">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800 text-xs block mb-2 uppercase tracking-widest">Desconto Simplificado</span>
              <p className="text-xs">Abatimento padrão mensal de <strong>R$ 607,20</strong>, aplicado automaticamente quando supera as deduções legais.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <span className="font-bold text-slate-800 text-xs block mb-2 uppercase tracking-widest">Deduções Legais</span>
              <p className="text-xs">Considera INSS oficial, dependentes (<strong>R$ 189,59/mês</strong> cada), pensão alimentícia e previdência complementar.</p>
            </div>
          </div>
        </AccordionItem>

        <AccordionItem title="Vale Transporte e Descontos Facultativos" icon={Zap}>
          <p>
            O Vale Transporte tem um teto de desconto de 6% sobre o salário base. Contudo, se o custo real gasto pela empresa com o seu transporte for inferior a esses 6%, o desconto deve ser limitado ao custo real.
          </p>
          <div className="mt-4 p-5 bg-indigo-50 border border-indigo-100 rounded-2xl flex gap-4">
            <AlertTriangle className="text-indigo-500 shrink-0 mt-1" size={18} />
            <p className="text-xs text-indigo-900 leading-relaxed font-medium">
              <strong>Importante:</strong> Outros descontos como plano de saúde, seguro de vida e vale alimentação (PAT) dependem de acordos coletivos e contratos individuais de trabalho.
            </p>
          </div>
        </AccordionItem>
      </div>
    ),
    vacation: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="Guia Completo de Férias: Prazos e Direitos" icon={HelpCircle} defaultOpen={true}>
          <p>
            As férias são o período de descanso anual remunerado concedido após cada 12 meses de vigência do contrato de trabalho (período aquisitivo). O pagamento deve ocorrer até <strong>2 dias antes</strong> do início do descanso.
          </p>
        </AccordionItem>

        <AccordionItem title="O Terço Constitucional e Verbas Variáveis" icon={Info}>
          <p>O cálculo básico das férias é: Salário Bruto + 1/3 Constitucional (33,33% do valor do salário).</p>
          <p className="mt-4">
            <strong>Atenção às Médias:</strong> Verbas variáveis como horas extras, adicional noturno e sobreaviso recebidos habitualmente integram a base de cálculo para evitar perda salarial no período de descanso.
          </p>
        </AccordionItem>

        <AccordionItem title="Venda de Férias (Abono Pecuniário)" icon={Zap}>
          <p>
            O trabalhador tem o direito facultativo de converter até 1/3 do seu período de férias em dinheiro (máximo 10 dias), ficando os demais dias (ex: 20 dias) para descanso.
          </p>
          <div className="mt-6 p-6 bg-emerald-50 rounded-2xl border border-emerald-100 shadow-inner">
            <h5 className="text-emerald-900 font-black text-xs uppercase mb-3 tracking-widest leading-none">Vantagem Financeira:</h5>
            <p className="text-emerald-800 text-sm leading-relaxed italic">
              O Abono Pecuniário tem natureza indenizatória: <strong>não há desconto de INSS nem de Imposto de Renda</strong> sobre os dias vendidos e seu respectivo 1/3.
            </p>
          </div>
        </AccordionItem>
      </div>
    ),
    thirteenth: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="Funcionamento da Gratificação Natalina (13º)" icon={HelpCircle} defaultOpen={true}>
          <p>
            Instituído pela Lei 4.090/62, o 13º salário é devido a todo trabalhador CLT que tenha trabalhado pelo menos 15 dias no mês, calculado na proporção de 1/12 por mês trabalhado.
          </p>
        </AccordionItem>

        <AccordionItem title="1ª Parcela (Adiantamento): Sem Impostos" icon={Zap}>
          <p>
            Deve ser paga entre 1º de fevereiro e 30 de novembro e corresponde a 50% da remuneração proporcional. Nesta parcela <strong>não incide nenhum desconto fiscal</strong> (INSS/IRRF).
          </p>
        </AccordionItem>

        <AccordionItem title="2ª Parcela: Ajuste e Tributação Exclusiva 2026" icon={ShieldCheck}>
          <p>Ocorre até 20 de dezembro, aplicando INSS e IRRF 2026 (incluindo o redutor da Lei nº 15.270/2025) de forma exclusiva na fonte:</p>
          <ul className="list-disc pl-4 space-y-3 text-sm mt-4 text-slate-500">
            <li><strong>Tributação Exclusiva:</strong> O imposto do 13º não se soma ao salário mensal do mês.</li>
            <li><strong>Desconto da 1ª Parcela:</strong> Os encargos incidem sobre o total bruto do 13º e o adiantamento já recebido é subtraído na 2ª parcela.</li>
          </ul>
        </AccordionItem>
      </div>
    ),
    termination: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="Entendendo as Modalidades de Rescisão" icon={HelpCircle} defaultOpen={true}>
          <p>As verbas devidas variam conforme o motivo do desligamento:</p>
          <div className="space-y-4 mt-6">
            <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-blue-500">
              <span className="font-bold text-slate-800 block text-sm">Sem Justa Causa</span>
              <p className="text-xs text-slate-500 mt-1">Saldo de salário, aviso prévio (com projeção proporcional até 90 dias), férias + 1/3, 13º proporcional, saque integral do FGTS + multa de 40% e Seguro-Desemprego.</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-indigo-500">
              <span className="font-bold text-slate-800 block text-sm">Acordo Comum (Art. 484-A CLT)</span>
              <p className="text-xs text-slate-500 mt-1">50% do aviso prévio indenizado, multa de 20% sobre o FGTS e saque de até 80% do saldo do FGTS (sem Seguro-Desemprego).</p>
            </div>
            <div className="p-4 bg-slate-50 rounded-xl border-l-4 border-orange-500">
              <span className="font-bold text-slate-800 block text-sm">Pedido de Demissão</span>
              <p className="text-xs text-slate-500 mt-1">Recebe saldo de salário, 13º e férias + 1/3, mas não saca o FGTS nem recebe multa de 40% ou Seguro-Desemprego.</p>
            </div>
          </div>
        </AccordionItem>

        <AccordionItem title="FGTS e Isenções Tributárias na Rescisão" icon={ShieldCheck}>
          <p>
            Pela <strong>Súmula 386 do STJ</strong> e legislação vigente, férias indenizadas (proporcionais e vencidas + 1/3) e aviso prévio indenizado são <strong>isentos de IRRF e INSS</strong>. A tributação incide em separado apenas sobre o saldo de salário e o 13º proporcional.
          </p>
        </AccordionItem>

        <AccordionItem title="Prazos de Pagamento e Quitação" icon={Zap}>
          <p>
            Independentemente do tipo de aviso prévio, a empresa tem o prazo legal de <strong>10 dias corridos</strong> após o término do contrato para efetuar o pagamento (Art. 477 da CLT).
          </p>
        </AccordionItem>
      </div>
    ),
    consigned: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="Margem Consignável: Conceito e Limites" icon={ShieldCheck} defaultOpen={true}>
          <p>
            O empréstimo consignado desconta as parcelas diretamente em folha. Para proteção do trabalhador, a Lei nº 14.431/2022 define a <strong>Margem Consignável</strong> máxima sobre a renda líquida:
          </p>
          <div className="mt-6 p-6 bg-slate-50 rounded-2xl border border-slate-200">
            <h5 className="font-bold text-slate-700 text-xs uppercase mb-3 tracking-widest">Divisão da Margem:</h5>
            <ul className="space-y-2 text-sm">
              <li className="flex justify-between"><span>Empréstimo Consignado:</span> <span className="font-bold">35%</span></li>
              <li className="flex justify-between"><span>Cartão Consignado / Benefício:</span> <span className="font-bold">5%</span></li>
              <li className="flex justify-between border-t border-slate-300 pt-2 mt-2"><span>Total Permitido:</span> <span className="font-bold text-blue-700">40%</span></li>
            </ul>
          </div>
        </AccordionItem>

        <AccordionItem title="Garantia de FGTS na Rescisão" icon={Zap}>
          <p>
            Em contratos com garantia de FGTS vinculados ao consignado, até 10% do saldo do FGTS e até 100% da multa rescisória (40%) podem ser utilizados para abater o saldo devedor caso a margem de 35% das verbas rescisórias não seja suficiente.
          </p>
        </AccordionItem>
      </div>
    ),
    compare: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="Análise Estratégica: CLT ou PJ em 2026?" icon={HelpCircle} defaultOpen={true}>
          <p>
            A decisão entre CLT e PJ compara pacote total de remuneração (salário líquido, 13º, 1/3 de férias, FGTS e benefícios) versus faturamento líquido com provisão para descanso anual.
          </p>
          <div className="grid md:grid-cols-2 gap-6 mt-8">
            <div className="bg-blue-50/50 p-6 rounded-2xl border border-blue-100 ring-1 ring-blue-200">
              <h5 className="text-blue-700 font-black text-xs uppercase mb-4 tracking-widest pl-2">Vantagens CLT</h5>
              <ul className="text-xs space-y-3">
                <li className="flex gap-3"><Check size={14} className="text-blue-500 mt-0.5" /> Segurança previdenciária e auxílio-doença</li>
                <li className="flex gap-3"><Check size={14} className="text-blue-500 mt-0.5" /> Férias remuneradas + 1/3 e 13º garantido</li>
                <li className="flex gap-3"><Check size={14} className="text-blue-500 mt-0.5" /> FGTS (8% ao mês) + Multa 40%</li>
                <li className="flex gap-3"><Check size={14} className="text-blue-500 mt-0.5" /> Seguro-Desemprego</li>
              </ul>
            </div>
            <div className="bg-indigo-50/50 p-6 rounded-2xl border border-indigo-100 ring-1 ring-indigo-200">
              <h5 className="text-indigo-700 font-black text-xs uppercase mb-4 tracking-widest pl-2">Vantagens PJ</h5>
              <ul className="text-xs space-y-3">
                <li className="flex gap-3"><Check size={14} className="text-indigo-500 mt-0.5" /> MEI (DAS R$ 86,05/mês até R$ 81 mil/ano) ou Simples Nacional progressivo</li>
                <li className="flex gap-3"><Check size={14} className="text-indigo-500 mt-0.5" /> Maior liquidez mensal imediata</li>
                <li className="flex gap-3"><Check size={14} className="text-indigo-500 mt-0.5" /> Flexibilidade de contratos</li>
              </ul>
            </div>
          </div>
        </AccordionItem>

        <AccordionItem title="O Coeficiente de Conversão (Regra de Ouro)" icon={Lightbulb}>
          <p>
            Para compensar férias não remuneradas, 13º, FGTS e benefícios perdidos, o valor da Nota Fiscal PJ costuma precisar ser de <strong>1,4x a 1,6x</strong> o salário bruto CLT.
          </p>
        </AccordionItem>
      </div>
    ),
    irpf: (
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        <AccordionItem title="O que Mudou no IRPF em 2026 (Lei nº 15.270/2025)?" icon={HelpCircle} defaultOpen={true}>
          <p>
            Em 2026, o cálculo passa por duas etapas: apura-se o imposto preliminar pela tabela progressiva (com faixa isenta até <strong>R$ 2.428,80</strong> e desconto simplificado de <strong>R$ 607,20</strong>) e aplica-se o <strong>redutor oficial</strong>: isenção total até <strong>R$ 5.000,00</strong> e redução linear gradual até <strong>R$ 7.350,00</strong>.
          </p>
        </AccordionItem>

        <AccordionItem title="Como Funciona a Alíquota Efetiva?" icon={Info}>
          <p>
            Mesmo na faixa máxima (alíquota <strong>nominal</strong> de 27,5%), você não paga 27,5% sobre todo o salário.
          </p>
          <p className="mt-3">
            A <strong>Alíquota Efetiva</strong> representa o percentual real retido após a progressividade das faixas, a parcela a deduzir (até R$ 908,73) e o redutor da Lei nº 15.270/2025.
          </p>
        </AccordionItem>
      </div>
    ),
  };

  return (
    <div className="mt-12 max-w-4xl mx-auto animate-fade-in px-4">
      <div className="flex items-center gap-4 mb-10 pl-2">
        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-500/20 ring-4 ring-blue-50">
          <FileText className="text-white" size={26} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Central de Conhecimento 2026</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">Dúvidas Frequentes & Base Legal</p>
        </div>
      </div>

      <Schema data={getFaqSchema()} />

      {contentMap[view]}

      <div className="pb-10">
        <MethodologyFooter />
      </div>
    </div>
  );
};

export default SEOContent;
