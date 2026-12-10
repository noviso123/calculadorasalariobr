import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Mail, Clock, ShieldCheck, ListChecks, Send, HelpCircle } from 'lucide-react';
import { ACTIVE_YEAR } from '../../config/taxConstants';
import { CANONICAL_ORIGIN } from '../../utils/siteUrl';
import Schema from '../Schema';

// E-mail de contato já utilizado no site (ver /sobre, Termos e Política de Privacidade).
// Não há formulário com backend: o contato é feito por e-mail (mailto).
const CONTACT_EMAIL = 'jtsatiro@hotmail.com';

// Leva 2 W3 (item 12): FAQ de suporte — só informações sobre o
// atendimento do portal. Nenhum dado pessoal novo (sem nome, telefone,
// endereço ou e-mail além do canal já publicado nesta página).
const CONTACT_FAQS = [
  {
    q: 'O site armazena o que eu digito no formulário de contato?',
    a: 'Não. O formulário apenas monta o e-mail com destinatário, assunto e texto já preenchidos e abre o seu aplicativo de e-mail. Nada do que você digita é enviado ao site nem armazenado por ele.',
  },
  {
    q: 'Em quanto tempo recebo a resposta?',
    a: 'Respondemos em alguns dias úteis, por ordem de chegada, conforme a demanda. Solicitações de direitos previstos na LGPD seguem os prazos da lei, incluindo até 15 dias para a declaração completa nos termos do Art. 19, II, quando aplicável.',
  },
  {
    q: 'Como reporto um erro em um cálculo?',
    a: 'Escolha o assunto "Correção de cálculo" e informe qual calculadora ou página, os valores que você digitou e o resultado exibido. Uma captura de tela ajuda a identificar o problema mais rápido.',
  },
  {
    q: 'Posso sugerir uma nova calculadora?',
    a: 'Sim. Escolha o assunto "Sugestão de nova calculadora" e descreva o que a calculadora deveria calcular e em que situação ela seria usada.',
  },
  {
    q: 'Como exerço meus direitos previstos na LGPD?',
    a: 'Escolha o assunto "Solicitação LGPD — direitos (Art. 18)" e indique qual direito deseja exercer — acesso, correção, eliminação, revogação de consentimento ou outro previsto na Lei nº 13.709/2018. Os detalhes estão na nossa Política de Privacidade.',
  },
  {
    q: 'Posso enviar CPF, holerite ou documentos por e-mail?',
    a: 'Não. Nunca envie CPF, RG, senhas, dados bancários, holerites ou documentos. Nossas calculadoras processam os valores no seu navegador e não pedimos nenhum dado pessoal para responder a uma dúvida.',
  },
] as const;

const CONTACT_SUBJECTS = [
  'Dúvida sobre uma simulação',
  'Correção de cálculo',
  'Sugestão de nova calculadora',
  'Solicitação LGPD — direitos (Art. 18)',
  'Outro assunto',
] as const;

const ContactView: React.FC = () => {
  const [subject, setSubject] = useState<string>(CONTACT_SUBJECTS[0]);
  const [message, setMessage] = useState('');

  // Fase 6 — F4-B3: sem backend, o formulário monta um `mailto:` com
  // assunto e corpo já preenchidos e abre o aplicativo de e-mail do
  // visitante — quem não tem cliente de e-mail configurado ao menos
  // consegue copiar o endereço e o texto pronto.
  const mailtoHref =
    `mailto:${CONTACT_EMAIL}` +
    `?subject=${encodeURIComponent(`${subject} — Calculadora Salário BR`)}` +
    `&body=${encodeURIComponent(message)}`;
  const pageTitle = `Contato | Calculadora Salário BR ${ACTIVE_YEAR}`;
  const pageDesc = `Fale com a equipe do Calculadora Salário BR: correções, sugestões, dúvidas e solicitações LGPD pelo e-mail ${CONTACT_EMAIL}.`;

  return (
    <div className="w-full max-w-4xl mx-auto pb-24 animate-fade-in-up">
      <Helmet>
        <title>{pageTitle}</title>
        <meta name="description" content={pageDesc} />
        <link rel="canonical" href={`${CANONICAL_ORIGIN}/contato`} />
      </Helmet>

      <Schema
        data={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: CONTACT_FAQS.map((faq) => ({
            '@type': 'Question',
            name: faq.q,
            acceptedAnswer: { '@type': 'Answer', text: faq.a },
          })),
        }}
      />

      <header className="mb-10 md:mb-14">
        <h1 className="fluid-h1 font-black text-slate-800 tracking-tight">
          Fale <span className="text-blue-600">Conosco</span>
        </h1>
        <p className="fluid-subtitle text-slate-500 mt-3 max-w-2xl">
          Correção de cálculo, sugestão de nova calculadora, dúvida sobre uma simulação ou solicitação de direitos
          (LGPD): escreva para o nosso canal oficial de contato.
        </p>
      </header>

      <div className="glass-card p-6 sm:p-8 md:p-12 rounded-[2.5rem] border-none shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -mr-10 -mt-10 opacity-50"></div>

        <div className="prose prose-slate prose-lg max-w-none text-slate-600 relative z-10">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-8">
            <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.2em] m-0">
              Última atualização: 02 de dezembro de 2026
            </p>
          </div>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <Mail size={22} className="text-blue-600 shrink-0" />
              Canal oficial de contato
            </h2>
            <p className="leading-relaxed">
              Não enviamos mensagens diretamente pelo site (não há backend): o formulário abaixo monta o e-mail com
              destinatário, assunto e texto já preenchidos — basta clicar em enviar no seu aplicativo de e-mail. Se
              preferir, clique no endereço para abrir o e-mail com o assunto já preenchido. Ao enviar o e-mail, sua
              mensagem é transmitida e armazenada pelo seu provedor de e-mail e pelo provedor do destinatário
              (Microsoft, Hotmail) conforme as políticas desses serviços. Evite incluir qualquer dado pessoal além do
              necessário para a sua solicitação.
            </p>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Contato — Calculadora Salário BR')}`}
              className="inline-flex items-center gap-3 bg-white border border-slate-200 px-6 py-4 rounded-2xl font-black text-blue-600 hover:border-blue-500 hover:shadow-lg transition-all active:scale-95 group not-prose mt-4"
            >
              {CONTACT_EMAIL}
            </a>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <Send size={22} className="text-blue-600 shrink-0" />
              Escreva sua mensagem
            </h2>
            <p className="leading-relaxed">
              Escolha o assunto e escreva a mensagem: o botão abre o seu aplicativo de e-mail com tudo pronto para
              enviar. O site não envia a mensagem por conta própria e não armazena o que você digitar aqui.
            </p>
            <div className="not-prose mt-4 space-y-4">
              <div>
                <label htmlFor="contact-subject" className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-2 ml-1">
                  Assunto
                </label>
                <select
                  id="contact-subject"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-white"
                >
                  {CONTACT_SUBJECTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="contact-message" className="block text-xs font-black text-slate-600 uppercase tracking-wider mb-2 ml-1">
                  Mensagem
                </label>
                <textarea
                  id="contact-message"
                  rows={6}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Descreva sua dúvida, sugestão ou solicitação..."
                  className="w-full p-4 rounded-xl border border-slate-200 text-slate-800 font-medium focus:ring-2 focus:ring-blue-500 outline-none resize-y"
                />
              </div>
              <a
                href={mailtoHref}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-black text-sm shadow-lg transition-all active:scale-95"
              >
                <Send size={16} /> Abrir e-mail com a mensagem pronta
              </a>
              <p className="text-xs text-slate-500 leading-relaxed">
                Se nenhum aplicativo de e-mail abrir, copie o endereço {CONTACT_EMAIL} e cole a sua mensagem
                manualmente — o assunto sugerido é “{subject} — Calculadora Salário BR”.
              </p>
            </div>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <Clock size={22} className="text-blue-600 shrink-0" />
              Prazo de resposta
            </h2>
            <p className="leading-relaxed">
              Respondemos as mensagens em alguns dias úteis, conforme a demanda, por ordem de chegada. Solicitações de
              direitos previstos na LGPD (acesso, correção, eliminação, revogação de consentimento e demais direitos do
              Art. 18 da Lei nº 13.709/2018) são respondidas nos prazos previstos na LGPD, incluindo até 15 dias para a
              declaração completa nos termos do Art. 19, II, quando aplicável, conforme nossa Política de Privacidade.
              Se a sua dúvida for urgente, consulte primeiro os
              nossos <Link to="/termos" className="text-blue-600 font-semibold hover:underline">Termos de Uso</Link>{' '}
              e a página <Link to="/sobre" className="text-blue-600 font-semibold hover:underline">Sobre o Projeto</Link>,
              onde explicamos a metodologia e as fontes oficiais de cada cálculo.
            </p>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <ListChecks size={22} className="text-blue-600 shrink-0" />
              O que incluir na sua mensagem
            </h2>
            <p className="leading-relaxed">
              Para agilizar a resposta, inclua:
            </p>
            <ul>
              <li><strong>Qual calculadora ou página:</strong> o nome da calculadora e o link da página (ex.: /ferias, /tabela-inss-irrf).</li>
              <li><strong>O que aconteceu:</strong> descreva o problema, a dúvida ou a sugestão com o máximo de detalhes.</li>
              <li><strong>Os valores usados:</strong> os números que você digitou e o resultado exibido (quando for uma correção de cálculo).</li>
              <li><strong>Print da tela (opcional):</strong> uma captura ajuda a identificar o problema mais rápido.</li>
              <li><strong>Para solicitações LGPD:</strong> indique qual direito deseja exercer (acesso, correção, eliminação etc.) conforme a nossa <Link to="/politica-privacidade" className="text-blue-600 font-semibold hover:underline">Política de Privacidade</Link>.</li>
            </ul>
          </section>

          <section className="mb-10">
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <ShieldCheck size={22} className="text-blue-600 shrink-0" />
              Não envie dados sensíveis
            </h2>
            <p className="leading-relaxed">
              Nunca envie CPF, RG, senhas, dados bancários, holerites ou documentos por e-mail. Nossas calculadoras
              processam os valores no seu navegador e não pedimos nenhum dado pessoal para responder a uma dúvida.
              Mensagens com esse tipo de informação serão descartadas sem resposta, para a sua própria segurança.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-black text-slate-800 mb-4 tracking-tight flex items-center gap-2">
              <HelpCircle size={22} className="text-blue-600 shrink-0" />
              Perguntas frequentes
            </h2>
            <div className="space-y-5">
              {CONTACT_FAQS.map((faq) => (
                <div key={faq.q}>
                  <h3 className="text-base font-black text-slate-800 leading-snug">{faq.q}</h3>
                  <p className="leading-relaxed mt-1">{faq.a}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
};

export default ContactView;
