import React from 'react';
import { Link } from 'react-router-dom';
import { ViewType } from '../types';
import Schema from './Schema';
import { ShieldCheck, ChevronRight, FileText, HelpCircle } from 'lucide-react';

const InternalLink = ({ to, label }: { to: string; label: string }) => (
  <Link
    to={to}
    className="text-blue-600 font-bold hover:underline cursor-pointer inline-flex items-center gap-1"
  >
    {label}
    <ChevronRight size={12} strokeWidth={3} />
  </Link>
);

const FaqDetails = ({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) => (
  <details className="group border-t border-slate-100 py-4">
    <summary className="flex items-center justify-between cursor-pointer list-none font-bold text-slate-700 hover:text-blue-700 transition-colors">
      <span className="flex items-center gap-2.5 text-sm md:text-base">
        <HelpCircle size={18} className="text-blue-500 shrink-0" />
        {title}
      </span>
      <span className="text-slate-400 text-xs font-black group-open:rotate-180 transition-transform">▼</span>
    </summary>
    <div className="mt-3 pl-7 text-sm text-slate-600 leading-relaxed space-y-2">{children}</div>
  </details>
);

const MethodologyFooter = () => (
  <div className="mt-8 pt-6 border-t border-slate-200 text-xs text-slate-500 bg-slate-50 p-4 rounded-lg flex items-start gap-3">
    <ShieldCheck size={16} className="text-slate-400 mt-0.5 shrink-0" />
    <p className="leading-relaxed">
      <strong>Metodologia e Fontes Legais:</strong> Os cálculos utilizam a CLT (Decreto-lei nº 5.452/1943), a Portaria Interministerial MPS/MF nº 13/2026 (INSS, teto de R$ 8.475,55 e salário-família de R$ 67,54), o Decreto nº 12.797/2025 (salário mínimo de R$ 1.621,00), a Lei nº 15.270/2025 (tabela e redutor do IRRF 2026) e a tabela oficial 2026 do Seguro-Desemprego (MTE).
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
          q: 'Faltas injustificadas reduzem os dias de férias?',
          a: 'Sim. Conforme o Art. 130 da CLT, até 5 faltas garantem 30 dias; de 6 a 14 faltas reduzem para 24 dias; de 15 a 23 para 18 dias; de 24 a 32 para 12 dias; e acima de 32 faltas perde-se o direito às férias.',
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
      unemployment: [
        {
          q: 'Qual o piso e o teto do Seguro-Desemprego em 2026?',
          a: 'Em 2026, nenhuma parcela pode ser inferior ao salário mínimo de R$ 1.621,00, e o valor máximo (teto) do benefício é de R$ 2.518,65 para médias salariais acima de R$ 3.703,99.',
        },
        {
          q: 'Quantos meses preciso ter trabalhado para pedir Seguro-Desemprego?',
          a: 'São necessários pelo menos 12 meses nos últimos 18 meses na 1ª solicitação, 9 meses nos últimos 12 meses na 2ª solicitação, e 6 meses imediatamente anteriores à dispensa a partir da 3ª solicitação.',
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
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Como Funciona o Cálculo do Salário Líquido em 2026</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            O <strong>Salário Líquido</strong> corresponde à remuneração que efetivamente cai na conta do trabalhador CLT após os descontos oficiais de <strong>INSS</strong> e <strong>IRRF</strong>, além de eventuais benefícios ou pensão alimentícia. Em 2026, vigoram o salário mínimo de <strong>R$ 1.621,00</strong>, o teto previdenciário de <strong>R$ 8.475,55</strong> e a nova isenção do Imposto de Renda até <strong>R$ 5.000,00</strong> (Lei nº 15.270/2025).
          </p>
        </header>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Faixa Salarial INSS 2026</th>
                <th className="px-4 py-3 text-right">Alíquota Progressiva</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr><td className="px-4 py-2.5">Até R$ 1.621,00</td><td className="px-4 py-2.5 text-right font-bold">7,5%</td></tr>
              <tr><td className="px-4 py-2.5">De R$ 1.621,01 até R$ 2.902,84</td><td className="px-4 py-2.5 text-right font-bold">9,0%</td></tr>
              <tr><td className="px-4 py-2.5">De R$ 2.902,85 até R$ 4.354,27</td><td className="px-4 py-2.5 text-right font-bold">12,0%</td></tr>
              <tr><td className="px-4 py-2.5">De R$ 4.354,28 até R$ 8.475,55 (teto R$ 988,09)</td><td className="px-4 py-2.5 text-right font-bold">14,0%</td></tr>
            </tbody>
          </table>
        </div>

        <p className="text-sm text-slate-600 leading-relaxed">
          Para um planejamento financeiro completo, confira também nossas calculadoras de <InternalLink to="/ferias" label="Férias" />, <InternalLink to="/decimo-terceiro" label="13º Salário" />, <InternalLink to="/rescisao" label="Rescisão" /> e <InternalLink to="/seguro-desemprego" label="Seguro-Desemprego" />.
        </p>

        <div>
          <FaqDetails title="Como funciona a isenção de R$ 5.000 e o redutor até R$ 7.350?">
            <p>
              Rendimentos tributáveis até R$ 5.000,00 têm o IRRF zerado por meio de um redutor de até R$ 312,89. Entre R$ 5.000,01 e R$ 7.350,00, aplica-se o redutor linear <code>978,62 - (0,133145 × rendimento bruto)</code> sobre o imposto apurado na tabela progressiva.
            </p>
          </FaqDetails>
          <FaqDetails title="Insalubridade e periculosidade podem ser recebidas juntas?">
            <p>
              Não. O Art. 193 §2º da CLT proíbe a acumulação dos dois adicionais: o trabalhador opta pelo mais vantajoso (10%/20%/40% do salário mínimo na insalubridade ou 30% do salário base na periculosidade).
            </p>
          </FaqDetails>
        </div>
      </article>
    ),
    vacation: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Regras Oficiais das Férias CLT em 2026</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            Após 12 meses de contrato (período aquisitivo), o trabalhador adquire o direito a férias remuneradas acrescidas do <strong>terço constitucional (+33,33%)</strong>. O pagamento deve ocorrer até 2 dias antes do início do descanso, e até 1/3 dos dias pode ser convertido em abono pecuniário (isento de INSS e IRRF).
          </p>
        </header>
        <FaqDetails title="Como funcionam as faltas injustificadas do Art. 130 da CLT?">
          <p>Até 5 faltas garantem 30 dias; de 6 a 14 faltas reduzem para 24 dias; de 15 a 23 para 18 dias; de 24 a 32 para 12 dias; e acima de 32 faltas injustificadas perde-se o direito às férias do período.</p>
        </FaqDetails>
        <FaqDetails title="O abono pecuniário (venda de férias) sofre descontos?">
          <p>Não. Por possuir natureza indenizatória, os dias vendidos e o respectivo 1/3 do abono são isentos de INSS e Imposto de Renda.</p>
        </FaqDetails>
      </article>
    ),
    thirteenth: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Como Calcular a 1ª e a 2ª Parcela do 13º Salário 2026</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            Instituído pela Lei nº 4.090/62, o 13º salário corresponde a 1/12 da remuneração por mês com pelo menos 15 dias trabalhados. A <strong>1ª parcela</strong> (paga até 30 de novembro) equivale a 50% do valor bruto sem nenhum desconto; na <strong>2ª parcela</strong> (até 20 de dezembro) incidem o INSS e o IRRF 2026 de forma exclusiva na fonte, subtraindo-se o adiantamento.
          </p>
        </header>
        <FaqDetails title="Horas extras e adicional noturno entram no cálculo do 13º?">
          <p>Sim. A média anual das verbas variáveis habituais (horas extras, adicional noturno, sobreaviso e DSR) integra a base de cálculo das duas parcelas do 13º.</p>
        </FaqDetails>
      </article>
    ),
    termination: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Guia da Rescisão Trabalhista (TRCT) em 2026</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            As verbas rescisórias dependem da modalidade de desligamento: na <strong>demissão sem justa causa</strong>, há aviso prévio proporcional (30 a 90 dias), saldo de salário, férias + 1/3, 13º proporcional, multa de 40% e saque integral do FGTS, além de eventual <InternalLink to="/seguro-desemprego" label="Seguro-Desemprego" />. No <strong>Acordo Comum (Art. 484-A CLT)</strong>, o aviso indenizado cai para 50%, a multa do FGTS para 20% e o saque para 80%.
          </p>
        </header>
        <FaqDetails title="Quais verbas da rescisão são isentas de INSS e IRRF?">
          <p>Aviso prévio indenizado, férias indenizadas (proporcionais ou vencidas + 1/3, conforme Súmula 386 do STJ) e a multa rescisória do FGTS são isentos de IRRF e INSS.</p>
        </FaqDetails>
        <FaqDetails title="Qual o prazo para a empresa pagar a rescisão?">
          <p>A empresa tem até 10 dias corridos após o término do contrato para quitar todas as verbas (Art. 477 §6º da CLT), sob pena de multa equivalente a um salário nominal.</p>
        </FaqDetails>
      </article>
    ),
    unemployment: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Tabela Oficial do Seguro-Desemprego 2026 (MTE)</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            Atualizada pelo INPC e pelo salário mínimo nacional de <strong>R$ 1.621,00</strong>, a tabela de 2026 define o valor da parcela com base na média dos últimos 3 salários anteriores à dispensa sem justa causa, respeitando o <strong>piso de R$ 1.621,00</strong> e o <strong>teto de R$ 2.518,65</strong>.
          </p>
        </header>

        <div className="overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full text-xs md:text-sm text-left">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[11px]">
              <tr>
                <th className="px-4 py-3">Média dos Últimos 3 Salários</th>
                <th className="px-4 py-3">Regra de Cálculo 2026</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              <tr><td className="px-4 py-2.5">Até R$ 2.222,17</td><td className="px-4 py-2.5">Multiplica-se por 0,8 (piso R$ 1.621,00)</td></tr>
              <tr><td className="px-4 py-2.5">De R$ 2.222,18 até R$ 3.703,99</td><td className="px-4 py-2.5">R$ 1.777,74 + 50% do que exceder R$ 2.222,17</td></tr>
              <tr><td className="px-4 py-2.5">Acima de R$ 3.703,99</td><td className="px-4 py-2.5 font-bold">Valor fixo no teto: R$ 2.518,65</td></tr>
            </tbody>
          </table>
        </div>

        <FaqDetails title="Como é definida a quantidade de parcelas (3, 4 ou 5)?">
          <p>
            Na 1ª solicitação: 4 parcelas (12 a 23 meses) ou 5 parcelas (24+ meses). Na 2ª solicitação: 3 parcelas (9 a 11 meses), 4 (12 a 23) ou 5 (24+). A partir da 3ª solicitação: 3 parcelas (6 a 11 meses), 4 (12 a 23) ou 5 (24+ meses).
          </p>
        </FaqDetails>
      </article>
    ),
    consigned: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Margem Consignável CLT em 2026 (Lei nº 14.431/2022)</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            O crédito consignado permite descontar parcelas diretamente do contracheque com taxas menores. Pela legislação vigente, o trabalhador pode comprometer até <strong>35% da remuneração líquida</strong> em empréstimos pessoais consignados e mais <strong>5% exclusivos</strong> para cartão de crédito consignado, totalizando 40% de margem.
          </p>
        </header>
        <FaqDetails title="O que acontece com o consignado em caso de demissão?">
          <p>Na rescisão contratual, até 35% das verbas rescisórias líquidas e eventuais garantias vinculadas de FGTS (10% do saldo + multa de 40%) podem ser usadas para amortizar o saldo devedor.</p>
        </FaqDetails>
      </article>
    ),
    compare: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">Comparativo CLT vs PJ em 2026: Como Tomar a Melhor Decisão</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            Comparar apenas o salário bruto CLT com a Nota Fiscal PJ é um erro comum. A CLT inclui 13º salário, férias remuneradas + 1/3, depósitos de 8% no FGTS, multa rescisória e benefícios. Já o PJ no <strong>MEI 2026 (DAS R$ 86,05/mês até R$ 81 mil/ano)</strong> ou no <strong>Simples Nacional Anexo III (com Fator R)</strong> oferece maior liquidez imediata, exigindo provisão própria para férias e previdência.
          </p>
        </header>
        <FaqDetails title="Como funciona o Fator R no Simples Nacional (Anexo III vs V)?">
          <p>Empresas de prestação de serviços intelectuais (como TI e consultoria) cujo pró-labore + folha represente ao menos 28% do faturamento tributam pelo Anexo III (alíquota inicial de 6%) em vez do Anexo V (15,5%), gerando grande economia tributária.</p>
        </FaqDetails>
      </article>
    ),
    irpf: (
      <article className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 md:p-10 space-y-6">
        <header>
          <h2 className="text-2xl font-black text-slate-800">IRPF 2026: Tabela Progressiva e Redutor da Lei nº 15.270/2025</h2>
          <p className="text-slate-600 mt-3 leading-relaxed text-sm md:text-base">
            Em 2026, o IRRF combina a tabela progressiva tradicional (faixa isenta até <strong>R$ 2.428,80</strong> e desconto simplificado mensal de <strong>R$ 607,20</strong>) com o redutor oficial da Lei nº 15.270/2025, garantindo <strong>imposto zero até R$ 5.000,00</strong> e redução linear gradual para rendimentos entre <strong>R$ 5.000,01 e R$ 7.350,00</strong>.
          </p>
        </header>
        <FaqDetails title="Qual a diferença entre alíquota nominal e alíquota efetiva?">
          <p>A alíquota nominal (até 27,5%) aplica-se apenas à parcela da base de cálculo que supera R$ 4.664,68. Já a alíquota efetiva representa o percentual real do imposto pago dividido pelo rendimento bruto total.</p>
        </FaqDetails>
      </article>
    ),
  };

  return (
    <div className="mt-12 max-w-4xl mx-auto animate-fade-in px-2 sm:px-4">
      <div className="flex items-center gap-4 mb-6 pl-2">
        <div className="bg-blue-600 p-3 rounded-2xl shadow-xl shadow-blue-500/20 ring-4 ring-blue-50">
          <FileText className="text-white" size={24} />
        </div>
        <div>
          <h3 className="text-2xl font-black text-slate-800 tracking-tight leading-none">Central de Conhecimento 2026</h3>
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mt-2">Guia Prático & Base Legal</p>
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
