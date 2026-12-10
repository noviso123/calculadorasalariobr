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

    // Lazy loading por viewability: o push() só acontece quando o bloco
    // está perto da viewport (200px de margem), para não gastar
    // impressões nem prejudicar o Active View com anúncios abaixo da dobra
    // que o visitante nunca vê. Sem IntersectionObserver, mantém o
    // comportamento anterior (push imediato com retry por ResizeObserver).
    let resizeObserver: ResizeObserver | undefined;
    let intersectionObserver: IntersectionObserver | undefined;
    let rafId = 0;
    let timeoutId = 0;

    const attachResizeRetry = () => {
      if (typeof ResizeObserver === 'undefined' || !containerRef.current) return;
      resizeObserver = new ResizeObserver(() => {
        if (!pushedRef.current && tryPushAd()) {
          resizeObserver?.disconnect();
        }
      });
      resizeObserver.observe(containerRef.current);
    };

    const pushWhenVisible = () => {
      if (tryPushAd()) return;
      // Container ainda estreito demais (< 200px): tenta de novo quando o
      // layout estabilizar (ex.: sidebar abrindo, fonte carregando).
      attachResizeRetry();
    };

    if (typeof IntersectionObserver !== 'undefined' && containerRef.current) {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            intersectionObserver?.disconnect();
            pushWhenVisible();
          }
        },
        { rootMargin: '200px 0px' }
      );
      intersectionObserver.observe(containerRef.current);
    } else {
      rafId = requestAnimationFrame(() => {
        pushWhenVisible();
      });

      timeoutId = window.setTimeout(() => {
        if (!pushedRef.current) {
          pushWhenVisible();
        }
      }, 450);

      attachResizeRetry();
    }

    return () => {
      cancelAnimationFrame(rafId);
      window.clearTimeout(timeoutId);
      intersectionObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, [slotId, isPlaceholder, canRender, advertisingAllowed]);

  // Sem consentimento de publicidade (recusado ou ausente): espaço vazio,
  // sem <ins> e sem push() — nenhuma requisição ao Google Ads.
  if (!canRender || !advertisingAllowed) return null;

  if (isPlaceholder) {
    return (
      <div data-nosnippet="" className={`w-full min-w-0 flex flex-col items-center my-6 ${className}`}>
        <span className="text-[10px] text-slate-300 uppercase font-black tracking-[0.2em] mb-2">{label} Placeholder</span>
        <div className="w-full h-28 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center text-slate-500 text-xs text-center p-6 italic">
          Configure o ID do AdSense para ativar monetização <br /> (Slot: {slotId})
        </div>
      </div>
    );
  }

  // Reserva de espaço contra CLS: o criativo responsivo "auto" serve
  // 970×250/300×250 no desktop — reservar só 90px fazia o slot crescer ao
  // preencher e empurrar o conteúdo abaixo (CLS 1,034 no /ferias desktop).
  // No mobile o criativo típico é 320×100, por isso a reserva menor abaixo
  // de lg. "rectangle" (sidebar, 300×250) e "horizontal" (728×90) já tinham
  // a reserva certa e não mudam.
  const minHeightClass =
    format === 'rectangle'
      ? 'min-h-[250px]'
      : format === 'auto'
        ? 'min-h-[90px] lg:min-h-[250px]'
        : 'min-h-[90px]';
  const isSidebar = placement === 'sidebar';

  return (
    <div
      data-nosnippet=""
      data-ad-placement={placement}
      className={`ad-slot-wrapper print:hidden w-full min-w-0 flex flex-col items-center ${isSidebar ? 'my-2 bg-white/5 p-3 rounded-2xl border border-white/10 backdrop-blur-md' : 'my-6 sm:my-8'} ${className}`}
    >
      <span className={`text-[10px] uppercase font-black tracking-[0.2em] mb-1.5 ${isSidebar ? 'text-blue-200/70' : 'text-slate-500'}`}>
        {label}
      </span>
      <div
        ref={containerRef}
        className={`w-full min-w-0 flex items-center justify-center rounded-2xl overflow-hidden border ${minHeightClass} ${
          isSidebar ? 'bg-white/10 border-white/15' : 'bg-white/70 border-slate-200/70'
        }`}
      >
        <ins
          className={`adsbygoogle ${minHeightClass}`}
          style={{ display: 'block', width: '100%' }}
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
