import { useEffect, useState } from 'react';

export type ViewportCategory = 'mobile' | 'tablet' | 'desktop' | 'ultrawide';

export interface ViewportState {
  width: number;
  category: ViewportCategory;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isUltrawide: boolean;
}

const getCategory = (width: number): ViewportCategory => {
  if (width < 640) return 'mobile';
  if (width < 1024) return 'tablet';
  if (width < 1536) return 'desktop';
  return 'ultrawide';
};

const createState = (width: number): ViewportState => {
  const category = getCategory(width);
  return {
    width,
    category,
    isMobile: category === 'mobile',
    isTablet: category === 'tablet',
    isDesktop: width >= 1024,
    isUltrawide: category === 'ultrawide',
  };
};

// Default SSR-friendly desktop width so initial server markup avoids mobile-only shifts
const DEFAULT_WIDTH = 1280;

export const useViewport = (): ViewportState => {
  const [state, setState] = useState<ViewportState>(() =>
    createState(typeof window !== 'undefined' ? window.innerWidth : DEFAULT_WIDTH)
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    let rafId = 0;

    const handleResize = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        const nextWidth = window.innerWidth;
        setState((prev) => (prev.width === nextWidth ? prev : createState(nextWidth)));
      });
    };

    handleResize();
    window.addEventListener('resize', handleResize, { passive: true });
    window.addEventListener('orientationchange', handleResize, { passive: true });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', handleResize);
    };
  }, []);

  return state;
};
