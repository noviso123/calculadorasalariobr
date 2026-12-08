import React from 'react';
import { Zap } from 'lucide-react';
import { getDirectAnswer } from '../data/directAnswers';

/**
 * Resposta direta (40–60 palavras) no topo das 14 calculadoras-pilares —
 * Leva 2, item 2 (SEO para IA). Renderiza só quando a rota é um pilar;
 * nas demais rotas retorna null e não ocupa espaço.
 */
const DirectAnswer: React.FC<{ view: string }> = ({ view }) => {
  const answer = getDirectAnswer(view);
  if (!answer) return null;

  return (
    <section
      aria-label="Resposta direta"
      className="mb-6 bg-blue-50/70 border border-blue-200 rounded-2xl p-4 sm:p-5 flex items-start gap-3"
    >
      <span className="bg-blue-600 text-white rounded-xl p-2 shrink-0" aria-hidden="true">
        <Zap size={16} />
      </span>
      <p className="text-sm text-slate-700 leading-relaxed">
        <strong className="text-blue-900">Resposta direta: </strong>
        {answer}
      </p>
    </section>
  );
};

export default DirectAnswer;
