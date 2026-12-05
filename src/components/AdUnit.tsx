import React, { useEffect, useRef, useSyncExternalStore } from 'react';
import { ADSENSE_SLOTS_VERSION } from '../config/adSlots';
import { readCookieConsent, subscribeCookieConsent } from '../utils/cookieConsent';

// Mesmo padrão de ConsentAwareTelemetry (entry-client.tsx): o AdSense só
// é exibido/carregado quando o consentimento de publicidade
// (cookie_consent_2026_v4, categoria "advertising") foi concedido.
function isAdvertisingAllowed(): boolean {
  return readCookieConsent()?.advertising === true;
}

interface AdUnitProps {
  slotId: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
  label?: string;
  desktopOnly?: boolean;
  minViewportWidth?: number;
  placement?: 'in-content' | 'in-article' | 'sidebar' | 'footer';
}

const AdUnit: React.FC<AdUnitProps> = ({
  slotId,
  format = 'auto',
  className = '',
  label = 'Publicidade',
  desktopOnly = false,
  minViewportWidth,
  placement = 'in-content',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);
  const resolvedMinWidth = minViewportWidth ?? (desktopOnly ? 1024 : 0);
  const isPlaceholder = slotId.includes('slot');

  const canRender = useSyncExternalStore(
    (onStoreChange) => {
      if (resolvedMinWidth <= 0 || typeof window === 'undefined') return () => {};
      const mq = window.matchMedia(`(min-width: ${resolvedMinWidth}px)`);
      mq.addEventListener('change', onStoreChange);
      return () => mq.removeEventListener('change', onStoreChange);
    },
    () => {
      if (resolvedMinWidth <= 0) return true;
      if (typeof window === 'undefined') return false;
      return window.matchMedia(`(min-width: ${resolvedMinWidth}px)`).matches;
    },
    () => resolvedMinWidth <= 0
  );

  const advertisingAllowed = useSyncExternalStore(
    subscribeCookieConsent,
    isAdvertisingAllowed,
    () => false
  );

  useEffect(() => {
    if (isPlaceholder || !canRender || !advertisingAllowed || pushedRef.current) return;

    const tryPushAd = () => {
      const container = containerRef.current;
      if (!container || container.offsetWidth < 200) return false;
      const ins = container.querySelector('ins.adsbygoogle');
      if (!ins || ins.getAttribute('data-adsbygoogle-status')) {
        pushedRef.current = true;
        return true;
      }

      try {
        // Fila global oficial do AdSense: funciona mesmo antes de adsbygoogle.js terminar o download
        (window.adsbygoogle = window.adsbygoogle || []).push({});
        pushedRef.current = true;
        return true;
      } catch {
        return false;
      }
    };

    const rafId = requestAnimationFrame(() => {
      tryPushAd();
    });

    const timeoutId = window.setTimeout(() => {
      if (!pushedRef.current) {
        tryPushAd();
      }
    }, 450);

    let observer: ResizeObserver | undefined;
    if (typeof ResizeObserver !== 'undefined' && containerRef.current) {
      observer = new ResizeObserver(() => {
        if (!pushedRef.current && tryPushAd()) {
          observer?.disconnect();
        }
      });
      observer.observe(containerRef.current);
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      observer?.disconnect();
    };
  }, [slotId, isPlaceholder, canRender, advertisingAllowed]);

  // Sem consentimento de publicidade (recusado ou ausente): espaço vazio,
  // sem <ins> e sem push() — nenhuma requisição ao Google Ads.
  if (!canRender || !advertisingAllowed) return null;

  if (isPlaceholder) {
    return (
      <div data-nosnippet="" className={`w-full min-w-0 flex flex-col items-center my-6 ${className}`}>
        <span className="text-[10px] text-slate-300 uppercase font-black tracking-[0.2em] mb-2">{label} Placeholder</span>
        <div className="w-full h-28 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center text-slate-400 text-xs text-center p-6 italic">
          Configure o ID do AdSense para ativar monetização <br /> (Slot: {slotId})
        </div>
      </div>
    );
  }

  const minHeight = format === 'rectangle' ? '250px' : '90px';
  const isSidebar = placement === 'sidebar';

  return (
    <div
      data-nosnippet=""
      data-ad-placement={placement}
      className={`ad-slot-wrapper print:hidden w-full min-w-0 flex flex-col items-center ${isSidebar ? 'my-2' : 'my-6 sm:my-8'} ${className}`}
    >
      <span className={`text-[10px] uppercase font-black tracking-[0.2em] mb-1.5 ${isSidebar ? 'text-blue-200/70' : 'text-slate-400'}`}>
        {label}
      </span>
      <div
        ref={containerRef}
        className={`w-full min-w-0 flex items-center justify-center rounded-2xl overflow-hidden border ${
          isSidebar ? 'bg-white/10 border-white/15' : 'bg-white/70 border-slate-200/70'
        }`}
        style={{ minHeight }}
      >
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight }}
          data-ad-client="ca-pub-9013233807727287"
          data-ad-slot={slotId}
          data-slots-version={ADSENSE_SLOTS_VERSION}
          data-ad-format={format}
          data-full-width-responsive="true"
        />
      </div>
    </div>
  );
};

declare global {
  interface Window {
    adsbygoogle: object[];
  }
}

export default AdUnit;
