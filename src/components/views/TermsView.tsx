import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';

const TermsView: React.FC = () => {
  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{`Termos de Uso e Isenções Legais - Calculadora Salário ${ACTIVE_YEAR}`}</title>
        <meta
          name="description"
          content={`Termos de Uso e limitações de responsabilidade do Calculadora Salário BR ${ACTIVE_YEAR} para todos os simuladores e guias do portal.`}
        />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/termos`} />
      </Helmet>

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Termos de <span className="text-blue-600">Uso e Isenções</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Condições gerais de acesso, proteção jurídica, transparência metodológica e limitações de responsabilidade aplicáveis a todas as calculadoras, conversores e guias do portal.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl">
        <div className="prose prose-slate prose-lg max-w-none text-slate-600">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] m-0">
              Última atualização: 02 de dezembro de 2026 • Vigência {ACTIVE_YEAR}
            </p>
            <span className="text-[10px] bg-slate-100 text-slate-700 border border-slate-200 px-3 py-1 rounded-full font-black uppercase tracking-wider">
              Portal Informativo Independente
            </span>
          </div>

          <div className="bg-amber-50/70 p-6 sm:p-8 rounded-[2rem] border border-amber-200/80 not-prose mb-10">
            <h2 className="font-black text-amber-950 text-lg mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
              Aviso Fundamental de Natureza Educativa e Isenção Integral
            </h2>
            <p className="text-amber-900 font-medium leading-relaxed text-sm sm:text-base">
              Todas as ferramentas, simuladores, guias editoriais, tabelas comparativas, calculadoras, conversores e relatórios do <strong>Calculadora Salário BR</strong> têm caráter <strong>exclusivamente educativo, simulatório e informativo preliminar</strong>. Os valores e conteúdos apresentados <strong>não constituem</strong> parecer jurídico, consultoria contábil (CRC), assessoria tributária, recomendação de investimento ou valores mobiliários (CVM), oferta ou intermediação de crédito (BACEN), cotação cambial vinculante, aconselhamento profissional de carreira nem diagnóstico médico ou prescrição nutricional (CRM/CRN), e <strong>jamais substituem</strong> a validação formal por advogado, contador habilitado, Departamento Pessoal/RH, gerente bancário ou profissional de saúde.
            </p>
          </div>

          <h2 className="font-black text-slate-800 mb-4 uppercase tracking-widest text-sm">
            1. Aceitação, Licença de Uso e Condutas Expressamente Proibidas
          </h2>
          <p>
            Ao acessar, navegar ou utilizar qualquer rota do domínio <code>calculadorasalariobr.com.br</code>, o usuário declara ter capacidade civil plena (ou estar devidamente assistido/representado na forma da lei) e ter lido, compreendido e aceito integralmente estes Termos de Uso, em conjunto com a{' '}
            <Link to="/politica-privacidade" className="text-blue-600 font-bold hover:underline">
              Política de Privacidade (LGPD)
            </Link>{' '}
            e a{' '}
            <Link to="/politica-de-cookies" className="text-blue-600 font-bold hover:underline">
              Política de Cookies
            </Link>
            . Caso discorde de qualquer cláusula, deve interromper o uso imediatamente.
          </p>
          <p className="mt-3">
            Concede-se ao usuário licença gratuita, revogável, não exclusiva e intransferível exclusivamente para consultas pessoais, acadêmicas e conferências internas. São <strong>expressamente vedados</strong>: (i) extração automatizada em massa (<em>scraping</em>, <em>crawling</em> abusivo ou sobrecarga de infraestrutura); (ii) reprodução comercial não autorizada do código-fonte, layout ou textos editoriais; (iii) uso de simulações em PDF ou capturas de tela como prova documental oficial, laudo pericial ou comprovante de renda perante terceiros, empregadores, bancos ou órgãos públicos; e (iv) qualquer tentativa de exploração técnica ou engenharia reversa ilícita.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            2. Ausência Total de Vínculo Governamental, Sindical, Bancário ou Comercial
          </h2>
          <p>
            O Calculadora Salário BR é uma iniciativa editorial privada e independente. <strong>Não possuímos qualquer vínculo jurídico, societário, administrativo, representação ou endosso</strong> de:
          </p>
          <ul>
            <li>
              <strong>Órgãos Públicos e Autarquias:</strong> Receita Federal do Brasil (RFB), Ministério do Trabalho e Emprego (MTE), Instituto Nacional do Seguro Social (INSS), Caixa Econômica Federal, Banco Central do Brasil (BACEN), IBGE, ANEEL, Detran/SEFAZ estaduais e IRS (Internal Revenue Service — EUA);
            </li>
            <li>
              <strong>Concessionárias e Instituições Financeiras:</strong> Sabesp, Copasa, Sanepar ou demais empresas de água/energia, bancos comerciais, cooperativas de crédito e fintechs;
            </li>
            <li>
              <strong>Plataformas Digitais e Aplicativos Mencionados nos Guias:</strong> Google/YouTube/AdSense, TikTok, Kwai, Twitch, Uber, 99, inDrive, iFood, Mercado Livre, Shopee, Amazon, Wise ou Payoneer. Todas as marcas citadas pertencem aos respectivos titulares e são referidas estritamente em caráter informativo.
            </li>
            <li>
              <strong>Empregador e Certificadora do Autor:</strong> Senior Sistemas e Service Core. As marcas Senior Sistemas e Service Core pertencem aos respectivos titulares; a menção ao vínculo empregatício e às certificações do autor tem caráter exclusivamente informativo e não implica endosso, patrocínio ou validação deste portal por essas empresas.
            </li>
          </ul>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            3. Abrangência e Limitações Específicas por Categoria ({ACTIVE_YEAR})
          </h2>
          <p>
            Embora nossos algoritmos sejam continuamente auditados frente à legislação e parâmetros públicos, o usuário reconhece que cada área possui variáveis externas, exceções individuais e alterações normativas que fogem ao controle do portal:
          </p>
          <ul>
            <li>
              <strong>Simuladores Trabalhistas, Tributários e Previdenciários:</strong> Salário Líquido, Férias, 13º, Rescisão (TRCT), Horas Extras, Ponto, Valor/Hora, Salário Anual, Reajuste, Noturno/Insalubridade/Periculosidade, Pensão Alimentícia, FGTS, Seguro-Desemprego, PIS/PASEP (EC nº 135/2024), INSS Autônomo/MEI, Calendário Trabalhista, CLT vs PJ, IRPF ({ACTIVE_YEAR} — Lei nº 15.270/2025), Tabelas INSS/IRRF, Custo de Funcionário e Escala 6x1. Até 31/12/2026 às 23h59 (America/Sao_Paulo), todas as simulações utilizam exclusivamente a base oficial vigente de 2026; projeções e propostas para 2027 são exibidas apenas em comparativos informativos separados. Os valores reais individuais dependem de Convenções ou Acordos Coletivos de Trabalho (CCT/ACT), médias variáveis e decisões judiciais específicas.
            </li>
            <li>
              <strong>Financiamentos, Crédito, Cartões e Investimentos:</strong> Tabela Price/SAC, Financiamento Imobiliário, Minha Casa Minha Vida (MCMV), Financiamento de Veículo, Margem e Portabilidade Consignado, Conversor de Taxas, Juros Compostos/Simples, CDB vs LCI/LCA, Poupança, Reserva de Emergência, Orçamento 50-30-20, Correção IPCA/IGP-M e À Vista ou Parcelado. O portal <strong>não é instituição financeira, correspondente bancário nem consultor CVM</strong>. Condições finais dependem de análise de crédito, CET (Custo Efetivo Total), IOF, seguros obrigatórios (MIP/DFI) e tarifas de cada banco. Simulações de rendimento não representam garantia de rentabilidade futura.
            </li>
            <li>
              <strong>Renda Digital, Salário no Exterior, Criadores e Renda Extra:</strong> Salário Home Office em Moeda Estrangeira (USD, EUR, GBP, CAD), Ganhos YouTube/TikTok/Kwai/Twitch, e guias editoriais (<em>Como Ganhar Dinheiro na Internet</em>, <em>em 2027</em> e <em>Renda Extra</em>). Os exemplos de RPM, faturamento, custos em aplicativos (Uber, 99, iFood), margens em marketplaces e impostos (Simples Nacional, Fator R, MEI, Carnê-Leão e retenção americana W-8BEN) são <strong>estimativas hipotéticas e educacionais</strong>. <strong>Não garantimos aprovação em programas de parceiros (YPP/AdSense/TikTok), volume de visualizações, contratação remota, lucro ou qualquer resultado financeiro.</strong> Regras de plataformas e alíquotas mudam sem aviso prévio.
            </li>
            <li>
              <strong>Casa, Energia, Água, Veículos e Mobilidade:</strong> Consumo de Energia (kWh), Consumo e Conta de Água (m³), Ar-Condicionado (BTU), Simulador IPVA, Álcool ou Gasolina e Lucro Motorista de App. Tarifas de distribuição elétrica, faixas e valores de água/esgoto (Sabesp, Copasa, Sanepar e concessionárias locais), bandeiras ANEEL, tributos estaduais/municipais (ICMS, COSIP, IPVA) e custos de manutenção veicular variam por estado, município e perfil de uso; confirme sempre com sua fatura real e a SEFAZ do seu estado.
            </li>
            <li>
              <strong>Datas, Feriados, Conversores e Gerador de Senhas:</strong> Feriados Nacionais/Estaduais/Municipais, Dias Entre Datas, Dia da Semana, Idade, Conversor de Moedas (cotações referenciais estáticas salvo entrada personalizada do usuário — <strong>não são taxas de câmbio em tempo real</strong> nem oferta de compra/venda de moeda ou criptoativos), Conversor de Medidas, Conversor de Texto, Calculadora Normal/Científica e Gerador de Senhas Seguras. Feriados municipais e pontos facultativos dependem de decretos locais vigentes. As senhas são geradas exclusivamente na memória do navegador via <code>Web Crypto API</code> sem transmissão ou backup: o usuário é o único responsável por copiá-las e armazená-las com segurança.
            </li>
            <li>
              <strong>Saúde &amp; Bem-Estar (IMC, Água Diária e Calorias/Macronutrientes):</strong> utilizam equações referenciais amplamente difundidas (OMS adultos, critério Lipschitz/OPAS para idosos 60+, Mifflin-St Jeor para TMB e referências de mL/kg). <strong>Não constituem diagnóstico médico, prescrição clínica, plano alimentar ou orientação terapêutica.</strong> Gestantes, lactantes, crianças e adolescentes (&lt;18 anos), idosos frágeis, atletas de alto rendimento e portadores de doenças renais, cardíacas, endócrinas ou metabólicas devem obrigatoriamente buscar avaliação presencial de médico ou nutricionista antes de alterar dieta ou ingestão hídrica.
            </li>
          </ul>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            4. Relatórios em PDF, Exportações (.ics), Guias e Compartilhamentos
          </h2>
          <p>
            Os PDFs, arquivos de calendário (<code>.ics</code>) e resumos copiados/compartilhados são gerados integralmente no navegador do usuário com base nos valores que ele mesmo inseriu. O Calculadora Salário BR não audita, certifica nem autentica os dados preenchidos. Tais arquivos <strong>não têm validade fiscal, trabalhista, bancária, contábil ou jurídica</strong> e não substituem contracheques, TRCTs, notas fiscais ou contratos oficiais.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            5. Publicidade Programática e Links Externos (Google AdSense)
          </h2>
          <p>
            A gratuidade do portal é viabilizada por publicidade programática exibida por redes parceiras (como o Google AdSense). Os anúncios são veiculados de forma automatizada e são de responsabilidade exclusiva dos respectivos anunciantes. O Calculadora Salário BR não endossa, audita nem se responsabiliza por ofertas comerciais, produtos financeiros, serviços ou sites acessados por links ou banners de terceiros.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            6. Limitação Integral de Responsabilidade, Indenização e Disponibilidade (&ldquo;As Is&rdquo;)
          </h2>
          <p>
            O portal é disponibilizado gratuitamente &ldquo;no estado em que se encontra&rdquo; (<em>as is</em>) e conforme disponibilidade técnica, podendo passar por manutenções, atualizações de fórmulas ou indisponibilidades temporárias sem prévio aviso. Na máxima extensão permitida pelo ordenamento jurídico brasileiro, os desenvolvedores e mantenedores do Calculadora Salário BR <strong>não respondem</strong> por perdas financeiras, diferenças em folhas de pagamento/rescisões, autuações ou multas fiscais, decisões de investimento/empréstimo, oscilações cambiais, bloqueios em plataformas de terceiros, perda de senhas, danos à saúde por interpretação indevida ou quaisquer danos diretos, indiretos, incidentais ou lucros cessantes decorrentes do uso das ferramentas sem conferência profissional habilitada.
          </p>
          <p className="mt-3">
            O usuário compromete-se a utilizar as informações de modo diligente e a manter os mantenedores indenes de reclamações de terceiros originadas de uso fraudulento, comercialização indevida ou violação destes Termos.
          </p>
          <p className="mt-3">
            Todos os valores exibidos pelos simuladores, tabelas e guias são estimativas calculadas a partir dos dados digitados pelo próprio usuário e da base oficial vigente indicada em cada página, sem garantia de exatidão, completude ou atualização em tempo real. O resultado de uma simulação pode divergir do valor real apurado em folha de pagamento, rescisão, declaração fiscal ou análise de crédito, e essa divergência não gera direito a indenização ou compensação de qualquer natureza.
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            7. Propriedade Intelectual (Lei nº 9.610/1998) e Canal de Retificação
          </h2>
          <p>
            Todo o código-fonte, estrutura visual, marca, textos editoriais, guias, tabelas e arranjo de dados são protegidos pela Lei de Direitos Autorais (Lei nº 9.610/1998) e pela legislação de propriedade intelectual aplicável. Caso qualquer usuário ou instituição identifique eventual desatualização normativa, erro material ou solicitação de esclarecimento/retificação, disponibilizamos canal direto e prioritário antes de qualquer medida contenciosa pelo e-mail:{' '}
            <a href="mailto:jtsatiro@hotmail.com" className="text-blue-600 font-bold hover:underline">
              jtsatiro@hotmail.com
            </a>
            .
          </p>

          <h2 className="font-black text-slate-800 mb-4 mt-10 uppercase tracking-widest text-sm">
            8. Independência das Cláusulas, Vigência e Legislação Aplicável
          </h2>
          <p>
            Estes Termos podem ser atualizados a qualquer momento. As alterações serão publicadas nesta página, com a respectiva data de revisão no cabeçalho, e passarão a vigorar 15 (quinze) dias após a publicação, salvo quando exigidas por lei ou por determinação de autoridade competente, hipótese em que vigorarão imediatamente. O uso continuado do portal após o término desse prazo implica aceitação das alterações; caso discorde, o usuário deverá interromper o uso imediatamente. Se qualquer disposição for considerada inválida ou inexequível por autoridade competente, as demais cláusulas permanecerão em pleno vigor e efeito (independência das cláusulas). Aplica-se integralmente a legislação da República Federativa do Brasil — em especial o Código Civil (Lei nº 10.406/2002), o Marco Civil da Internet (Lei nº 12.965/2014), a LGPD (Lei nº 13.709/2018) e, no que couber, o Código de Defesa do Consumidor — elegendo-se o foro da comarca de Vitória/ES, domicílio do responsável pelo portal, com renúncia expressa a qualquer outro, por mais privilegiado que seja, ressalvado ao usuário consumidor o direito de demandar no foro de seu próprio domicílio, na forma da lei brasileira. O responsável pelo portal Calculadora Salário BR (<code>calculadorasalariobr.com.br</code>) é Jhonatan Satiro, criador e mantenedor do portal, contatável pelo e-mail jtsatiro@hotmail.com.
          </p>
        </div>
      </div>
    </div>
  );
};

export default TermsView;
