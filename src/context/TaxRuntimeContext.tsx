import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  ActiveTaxRuntimeContext,
  ServerRuntimeSnapshot,
  defaultTransitionManager,
} from '../config/yearTransitionEngine';
import { refreshTaxConstants } from '../config/taxConstants';

const TaxRuntimeContext = createContext<ActiveTaxRuntimeContext>(
  defaultTransitionManager.getRuntimeContext()
);

export const TaxRuntimeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [runtime, setRuntime] = useState<ActiveTaxRuntimeContext>(() =>
    defaultTransitionManager.getRuntimeContext(new Date())
  );

  useEffect(() => {
    // Reavalia no fuso America/Sao_Paulo se a página ficar aberta próximo à virada do ano
    // e re-resolve as constantes vivas (taxConstants) para acompanhar a virada.
    const syncLocalClock = () => {
      const now = new Date();
      setRuntime(defaultTransitionManager.getRuntimeContext(now));
      refreshTaxConstants(now);
    };
    const timer = window.setInterval(syncLocalClock, 60_000);

    // Sincroniza estado persistido e parâmetros efetivos do servidor (/api/parameters-state)
    let cancelled = false;
    if (typeof window !== 'undefined' && typeof window.fetch === 'function') {
      fetch('/api/parameters-state', { cache: 'no-store' })
        .then((res) => (res.ok ? res.json() : null))
        .then((serverData: ServerRuntimeSnapshot | null) => {
          if (cancelled || !serverData || typeof serverData !== 'object') return;
          const serverNow =
            typeof serverData.serverTimestamp === 'string'
              ? new Date(serverData.serverTimestamp)
              : new Date();
          const syncedRuntime = defaultTransitionManager.applyServerRuntimeSnapshot(
            serverData,
            Number.isNaN(serverNow.getTime()) ? new Date() : serverNow
          );
          setRuntime(syncedRuntime);
          refreshTaxConstants(serverNow);
        })
        .catch(() => {
          // Modo estático/offline: mantém runtime isomórfico calculado localmente
        });
    }

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, []);

  return <TaxRuntimeContext.Provider value={runtime}>{children}</TaxRuntimeContext.Provider>;
};

export function useTaxRuntime(): ActiveTaxRuntimeContext {
  return useContext(TaxRuntimeContext);
}
