import React, { useEffect, useRef, useState } from 'react';

interface AdUnitProps {
  slotId: string;
  format?: 'auto' | 'fluid' | 'rectangle' | 'horizontal';
  className?: string;
  label?: string;
  desktopOnly?: boolean;
}

const AdUnit: React.FC<AdUnitProps> = ({
  slotId,
  format = 'auto',
  className = '',
  label = 'Publicidade',
  desktopOnly = false,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const pushedRef = useRef(false);
  const [canRender, setCanRender] = useState(!desktopOnly);
  const isPlaceholder = slotId.includes('slot');

  useEffect(() => {
    if (!desktopOnly || typeof window === 'undefined') return;
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setCanRender(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, [desktopOnly]);

  useEffect(() => {
    if (isPlaceholder || !canRender || pushedRef.current) return;

    const pushAd = () => {
      const container = containerRef.current;
      if (!container || container.offsetWidth <= 0) return false;
      const ins = container.querySelector('ins.adsbygoogle');
      if (!ins || ins.getAttribute('data-adsbygoogle-status')) return true;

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
      if (!pushAd()) {
        setTimeout(() => {
          pushAd();
        }, 400);
      }
    });

    return () => cancelAnimationFrame(rafId);
  }, [slotId, isPlaceholder, canRender]);

  if (!canRender) return null;

  if (isPlaceholder) {
    return (
      <div className={`w-full flex flex-col items-center my-6 ${className}`}>
        <span className="text-[10px] text-slate-300 uppercase font-black tracking-[0.2em] mb-2">{label} Placeholder</span>
        <div className="w-full h-28 bg-slate-50 border-2 border-dashed border-slate-200 rounded-[2rem] flex items-center justify-center text-slate-400 text-xs text-center p-6 italic">
          Configure o ID do AdSense para ativar monetização <br /> (Slot: {slotId})
        </div>
      </div>
    );
  }

  const minHeight = format === 'rectangle' ? '250px' : '100px';

  return (
    <div className={`ad-slot-wrapper w-full flex flex-col items-center my-6 ${className}`}>
      <span className="text-[10px] text-slate-400 uppercase font-black tracking-[0.2em] mb-2">{label}</span>
      <div
        ref={containerRef}
        className="w-full bg-white/60 flex items-center justify-center rounded-2xl overflow-hidden border border-slate-200/60"
        style={{ minHeight }}
      >
        <ins
          className="adsbygoogle"
          style={{ display: 'block', width: '100%', minHeight }}
          data-ad-client="ca-pub-9013233807727287"
          data-ad-slot={slotId}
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
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

export default AdUnit;
