import React, { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { Check, Cookie, Shield, SlidersHorizontal, Trash2, X } from 'lucide-react';
import {
  acceptAllCookies,
  clearAllLocalUserData,
  CookiePreferencesInput,
  OPEN_COOKIE_MODAL_EVENT,
  readCookieConsent,
  readCookieConsentSerialized,
  rejectNonEssentialCookies,
  saveCookieConsent,
  subscribeCookieConsent,
} from '../utils/cookieConsent';

const getClientSerialized = () => readCookieConsentSerialized();
const getServerSerialized = () => 'ssr';

interface CategoryToggleProps {
  id: string;
  title: string;
  description: string;
  checked: boolean;
  locked?: boolean;
  disabled?: boolean;
  badgeText?: string;
  onToggle?: () => void;
}

const CategoryToggleRow: React.FC<CategoryToggleProps> = ({
  id,
  title,
  description,
  checked,
  locked = false,
  disabled = false,
  badgeText,
  onToggle,
}) => (
  <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 flex items-start justify-between gap-4">
    <div className="min-w-0 flex-1">
      <div className="flex flex-wrap items-center gap-2">
        <label htmlFor={id} className="font-bold text-sm text-white cursor-pointer">
          {title}
        </label>
        {badgeText && (
          <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
            {badgeText}
          </span>
        )}
      </div>
      <p className="text-xs text-slate-300 leading-relaxed mt-1">{description}</p>
    </div>

    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={title}
      disabled={locked || disabled}
      onClick={onToggle}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
        locked || disabled ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'
      } ${checked ? 'bg-blue-600' : 'bg-slate-600'}`}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

const CookieConsent: React.FC = () => {
  const serializedConsent = useSyncExternalStore(
    subscribeCookieConsent,
    getClientSerialized,
    getServerSerialized
  );

  const isServer = serializedConsent === 'ssr';
  const hasConsented = serializedConsent !== '';

  const [isModalOpen, setIsModalOpen] = useState(false);
  // Dispensa só nesta sessão: não grava consentimento (nada não-essencial é
  // ativado) e o aviso reaparece na próxima visita. Não é recusa nem aceite.
  const [dismissed, setDismissed] = useState(false);
  const [prefs, setPrefs] = useState<CookiePreferencesInput>({
    analytics: false,
    advertising: false,
    personalization: false,
  });
  const [clearedCount, setClearedCount] = useState<number | null>(null);

  const openModalWithCurrentState = () => {
    const current = readCookieConsent();
    setPrefs({
      analytics: current ? current.analytics : false,
      advertising: current ? current.advertising : false,
      personalization: current ? current.personalization : false,
    });
    setClearedCount(null);
    setIsModalOpen(true);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOpenEvent = () => {
      openModalWithCurrentState();
    };
    window.addEventListener(OPEN_COOKIE_MODAL_EVENT, handleOpenEvent);
    return () => window.removeEventListener(OPEN_COOKIE_MODAL_EVENT, handleOpenEvent);
  }, []);

  // W8 F7-6 (revisão 09/12/2026): focus trap no modal — foco inicial no
  // diálogo, Tab cicla dentro dele e o foco volta ao elemento que o abriu.
  const dialogRef = useRef<HTMLDivElement>(null);
  const previouslyFocusedRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!isModalOpen) return;
    previouslyFocusedRef.current = document.activeElement as HTMLElement | null;
    const dialog = dialogRef.current;
    if (dialog) dialog.focus();
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsModalOpen(false);
        return;
      }
      if (e.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((el) => el.offsetParent !== null);
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previouslyFocusedRef.current?.focus();
    };
  }, [isModalOpen]);

  if (isServer) return null;

  const savedMetadata = readCookieConsent();

  const handleDismiss = () => {
    setDismissed(true);
  };

  const handleAcceptAll = () => {
    acceptAllCookies();
    setIsModalOpen(false);
  };

  const handleRejectNonEssential = () => {
    rejectNonEssentialCookies();
    setIsModalOpen(false);
  };

  const handleSaveCustom = () => {
    saveCookieConsent(prefs);
    setIsModalOpen(false);
  };

  const handleClearLocalData = () => {
    const count = clearAllLocalUserData();
    setClearedCount(count);
  };

  return (
    <>
      {!hasConsented && !dismissed && !isModalOpen && (
        <div
          role="region"
          aria-label="Preferências de cookies e privacidade"
          className="fixed inset-x-0 bottom-0 z-[10000] print:hidden animate-fade-in"
        >
          <div className="mx-auto w-full max-w-4xl px-3 pb-3 sm:px-4 sm:pb-4">
            <div className="relative w-full bg-slate-900 text-white rounded-2xl border border-slate-700/80 shadow-2xl p-4 sm:p-5">
              <button
                type="button"
                onClick={handleDismiss}
                aria-label="Dispensar aviso de cookies"
                title="Dispensar (o aviso reaparece na próxima visita)"
                className="absolute top-2.5 right-2.5 p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={16} />
              </button>
              <div className="flex items-start gap-3 pr-7">
                <div className="bg-slate-800 p-2 rounded-xl text-amber-400 shrink-0 border border-slate-700 mt-0.5">
                  <Cookie size={18} />
                </div>
                <div className="flex-1 min-w-0">
                  <h2 className="font-bold text-sm text-white">Privacidade e Preferências de Cookies (LGPD)</h2>
                  <p className="text-xs text-slate-300 leading-relaxed mt-1">
                    Seus cálculos são processados localmente no seu dispositivo. Usamos cookies essenciais, métricas de
                    desempenho e publicidade (Google AdSense) para manter o portal gratuito. Consulte a{' '}
                    <Link
                      to="/politica-de-cookies"
                      className="text-blue-400 hover:text-blue-300 underline font-semibold"
                    >
                      Política de Cookies
                    </Link>{' '}
                    e a{' '}
                    <Link
                      to="/politica-privacidade"
                      className="text-blue-400 hover:text-blue-300 underline font-semibold"
                    >
                      Política de Privacidade
                    </Link>
                    .
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 mt-3.5">
                    <button
                      type="button"
                      onClick={handleAcceptAll}
                      className="bg-blue-600 hover:bg-blue-500 text-white font-bold py-2 px-3 rounded-xl text-xs transition-all active:scale-95 cursor-pointer"
                    >
                      Aceitar Todos
                    </button>
                    <button
                      type="button"
                      onClick={openModalWithCurrentState}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold py-2 px-3 rounded-xl text-xs border border-slate-600 transition-all active:scale-95 inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <SlidersHorizontal size={13} />
                      Personalizar
                    </button>
                    <button
                      type="button"
                      onClick={handleRejectNonEssential}
                      className="bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold py-2 px-3 rounded-xl text-xs border border-slate-700 transition-all active:scale-95 cursor-pointer"
                    >
                      Recusar Não Essenciais
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {isModalOpen && (
        <div
          className="fixed inset-0 z-[10000] bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 print:hidden"
          onClick={() => setIsModalOpen(false)}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cookie-modal-title"
            tabIndex={-1}
            className="bg-slate-900 text-white w-full max-w-xl max-h-[90dvh] overflow-y-auto rounded-3xl border border-slate-700 shadow-2xl p-5 sm:p-7 focus:outline-none"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-3">
                <div className="bg-blue-600/20 text-blue-400 p-2.5 rounded-2xl border border-blue-500/30">
                  <Shield size={20} />
                </div>
                <div>
                  <h2 id="cookie-modal-title" className="text-base sm:text-lg font-black text-white">
                    Central de Preferências de Cookies e Privacidade
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Controle granular em conformidade com a LGPD (Lei nº 13.709/2018) e Consent Mode v2.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar central de cookies"
                className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {savedMetadata && (
              <div className="mt-4 px-3.5 py-2.5 rounded-xl bg-slate-800/60 border border-slate-700/70 text-[11px] text-slate-300 flex flex-wrap items-center justify-between gap-2">
                <span>
                  Preferência registrada em{' '}
                  <strong className="text-white">
                    {new Date(savedMetadata.updatedAt).toLocaleString('pt-BR')}
                  </strong>
                </span>
                <span className="text-slate-400 font-semibold">Versão {savedMetadata.version}</span>
              </div>
            )}

            <div className="mt-4 space-y-3">
              <CategoryToggleRow
                id="cookie-cat-necessary"
                title="Estritamente Necessários"
                description="Mantêm sua escolha de privacidade, preferências locais de simulação e proteção básica de navegação. Não coletam dados para marketing."
                checked={true}
                locked={true}
                badgeText="Sempre ativo"
              />

              <CategoryToggleRow
                id="cookie-cat-analytics"
                title="Desempenho e Análise (Google Analytics 4 e Vercel Analytics)"
                description="Métricas agregadas de uso e velocidade (Google Analytics 4, gerenciado pelo Google Tag Manager, e Vercel Analytics/Speed Insights): páginas visitadas, Web Vitals e estabilidade, para melhorar as calculadoras. Só são carregados após o seu aceite — sem ele, nenhum script do Google Analytics/GTM é ativado."
                checked={prefs.analytics}
                onToggle={() => setPrefs((prev) => ({ ...prev, analytics: !prev.analytics }))}
              />

              <CategoryToggleRow
                id="cookie-cat-advertising"
                title="Publicidade e Mensuração (Google AdSense)"
                description="Permite a exibição e mensuração de anúncios que financiam o acesso 100% gratuito a todas as ferramentas e atualizações legais."
                checked={prefs.advertising}
                onToggle={() =>
                  setPrefs((prev) => {
                    const nextAd = !prev.advertising;
                    return {
                      ...prev,
                      advertising: nextAd,
                      personalization: nextAd ? prev.personalization : false,
                    };
                  })
                }
              />

              <CategoryToggleRow
                id="cookie-cat-personalization"
                title="Personalização de Anúncios"
                description="Usa sinais de navegação para mostrar anúncios mais relevantes. Quando desativado, o AdSense exibe apenas anúncios não personalizados."
                checked={prefs.advertising && prefs.personalization}
                disabled={!prefs.advertising}
                onToggle={() =>
                  setPrefs((prev) => ({
                    ...prev,
                    personalization: prev.advertising ? !prev.personalization : false,
                  }))
                }
              />
            </div>

            <div className="mt-5 p-4 rounded-2xl bg-slate-800/40 border border-slate-700/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-bold text-white">Direitos do Titular (LGPD Art. 18)</p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Remova instantaneamente histórico de simulações, salário salvo e feriados personalizados do navegador.
                </p>
                {clearedCount !== null && (
                  <p className="text-[11px] text-emerald-400 font-semibold mt-1 inline-flex items-center gap-1">
                    <Check size={12} />
                    {clearedCount > 0
                      ? `${clearedCount} registro(s) local(is) removido(s) com sucesso.`
                      : 'Nenhum dado de simulação estava armazenado neste navegador.'}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={handleClearLocalData}
                className="shrink-0 px-3.5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-300 border border-rose-500/30 text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Trash2 size={13} />
                Apagar Dados Locais
              </button>
            </div>

            <div className="mt-5 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
              <div className="flex items-center gap-3 text-[11px] text-slate-400">
                <Link
                  to="/politica-de-cookies"
                  onClick={() => setIsModalOpen(false)}
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  Política de Cookies
                </Link>
                <span>•</span>
                <Link
                  to="/politica-privacidade"
                  onClick={() => setIsModalOpen(false)}
                  className="text-blue-400 hover:text-blue-300 underline"
                >
                  Privacidade
                </Link>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRejectNonEssential}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-colors cursor-pointer"
                >
                  Recusar Não Essenciais
                </button>
                <button
                  type="button"
                  onClick={handleSaveCustom}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Salvar Preferências
                </button>
                <button
                  type="button"
                  onClick={handleAcceptAll}
                  className="flex-1 sm:flex-none px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Aceitar Todos
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default CookieConsent;
