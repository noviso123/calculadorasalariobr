import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

/**
 * Dados da simulação que a view ativa expõe para o compartilhamento
 * unificado (barra genérica do CalculatorPage em App.tsx).
 *
 * - `gross` / `inss` / `irrf` / `net`: valores canônicos da simulação
 *   (bruto, INSS, IRRF e líquido) quando o conceito se aplica à view.
 *   O botão de WhatsApp da barra genérica inclui esses valores.
 * - `rows`: linhas rotuladas e já formatadas, usadas pelo PDF genérico
 *   e pelo WhatsApp quando a view não tem um gerador de PDF próprio.
 * - `downloadPdf`: gerador de PDF específico da view. Quando definido,
 *   o botão único "Baixar PDF" da barra genérica executa esse gerador
 *   em vez do PDF genérico — não há mais dois botões de PDF na página.
 *   O gerador informa se a entrega foi iniciada (`true`/`false` via
 *   `safeSavePdf`); `false` faz o hook mostrar o erro ao usuário.
 */
export interface SimulationShareData {
  title: string;
  gross?: number;
  inss?: number;
  irrf?: number;
  net?: number;
  /**
   * Rótulos dos canônicos no WhatsApp genérico (Fase 2 — H2). Nem todo
   * `gross`/`net` é "bruto"/"líquido" mensal: o salário anual registra
   * valores anuais, as horas extras só as extras, o aviso prévio o
   * valor do aviso, o seguro-desemprego a média salarial e o total do
   * benefício, a escala 6x1 o salário médio. Quando omitidos, o
   * WhatsApp usa "Bruto"/"Líquido". O PDF genérico ignora estes campos
   * e mantém "Salário Bruto"/"Salário Líquido".
   */
  grossLabel?: string;
  netLabel?: string;
  rows: [string, string][];
  downloadPdf?: () => void | Promise<void | boolean>;
}

/**
 * Resumo in-view da página ativa (Fase 3 — H3): o `summaryText` e o
 * `shareUrl` resolvido que o `ShareResultActions` recebe como props.
 * A barra genérica lê este campo e, quando ele existe, envia a MESMA
 * mensagem do resumo in-view — um único texto por página, em vez de
 * dois WhatsApps com conteúdos diferentes.
 *
 * O resumo vive separado da `simulation` de propósito: os 69
 * `registerSimulation` das views não precisam mudar, e o ciclo de vida
 * é do próprio `ShareResultActions` (registra ao montar/mudar o resumo
 * e limpa ao desmontar). `clearSimulation` não toca o resumo — a view
 * pode re-registrar a simulação (ex.: a cada tecla digitada) sem apagar
 * o resumo que o botão in-view ainda exibe.
 */
export interface SimulationSummary {
  text: string;
  shareUrl: string;
}

interface SimulationShareContextValue {
  simulation: SimulationShareData | null;
  summary: SimulationSummary | null;
  registerSimulation: (data: SimulationShareData) => void;
  clearSimulation: () => void;
  registerSummary: (text: string, shareUrl: string) => void;
  clearSummary: () => void;
}

const SimulationShareContext = createContext<SimulationShareContextValue>({
  simulation: null,
  summary: null,
  registerSimulation: () => {},
  clearSimulation: () => {},
  registerSummary: () => {},
  clearSummary: () => {},
});

export const SimulationShareProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [simulation, setSimulation] = useState<SimulationShareData | null>(null);
  const [summary, setSummary] = useState<SimulationSummary | null>(null);

  const registerSimulation = useCallback((data: SimulationShareData) => {
    setSimulation(data);
  }, []);

  const clearSimulation = useCallback(() => {
    setSimulation(null);
  }, []);

  const registerSummary = useCallback((text: string, shareUrl: string) => {
    setSummary({ text, shareUrl });
  }, []);

  const clearSummary = useCallback(() => {
    setSummary(null);
  }, []);

  const value = useMemo(
    () => ({ simulation, summary, registerSimulation, clearSimulation, registerSummary, clearSummary }),
    [simulation, summary, registerSimulation, clearSimulation, registerSummary, clearSummary]
  );

  return <SimulationShareContext.Provider value={value}>{children}</SimulationShareContext.Provider>;
};

export function useSimulationShare(): SimulationShareContextValue {
  return useContext(SimulationShareContext);
}
