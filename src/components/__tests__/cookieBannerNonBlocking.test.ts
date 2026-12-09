// Trava a conversão do banner de cookies em barra inferior NÃO-BLOQUEANTE
// (revisão SEO + AdSense 09/12/2026, P0 — GAP-1 do W4 / GAP-01 do W9):
// antes o banner era um modal `fixed inset-0` com backdrop, sem X e sem
// fechar por Escape/backdrop — o visitante não navegava sem escolher
// (cookie wall na prática), contradizendo a Política de Privacidade
// ("a negativa não impede o uso das calculadoras").
// Depois: barra inferior (`fixed inset-x-0 bottom-0`, sem backdrop, sem
// aria-modal) + botão X que dispensa SÓ na sessão (estado local `dismissed`,
// sem gravar consentimento; nada não-essencial é ativado; o aviso reaparece
// na próxima visita). Os 3 botões e o modal de Personalizar são mantidos.
// O repo não tem jsdom/testing-library: as asserções são sobre o fonte,
// no padrão dos demais testes de componente do projeto.
import { describe, it, expect } from 'vitest';
import * as fs from 'node:fs';
import * as path from 'node:path';

const ROOT = path.resolve(__dirname, '../../..');
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

describe('Banner de cookies não-bloqueante (sem cookie wall)', () => {
  const src = read('src/components/CookieConsent.tsx');

  it('o aviso é uma barra inferior, não um modal em tela cheia', () => {
    expect(src).toContain('fixed inset-x-0 bottom-0');
    expect(src).toContain('role="region"');
    // Só o modal de Personalizar continua sendo `fixed inset-0` + aria-modal.
    expect(src.match(/fixed inset-0/g)?.length).toBe(1);
    expect(src.match(/aria-modal="true"/g)?.length).toBe(1);
    // Sem backdrop bloqueante no aviso (o backdrop pertence ao modal).
    expect(src).not.toContain('bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in');
  });

  it('o aviso só aparece sem consentimento, sem dispensa e sem o modal aberto', () => {
    expect(src).toContain('{!hasConsented && !dismissed && !isModalOpen && (');
  });

  it('o X dispensa só na sessão: estado local, sem gravar consentimento', () => {
    expect(src).toContain('const [dismissed, setDismissed] = useState(false)');
    expect(src).toContain('aria-label="Dispensar aviso de cookies"');
    expect(src).toContain('onClick={handleDismiss}');
    expect(src).toMatch(/const handleDismiss = \(\) => \{\s*setDismissed\(true\);\s*\};/);
    // A dispensa não chama nenhuma função de gravação de consentimento.
    expect(src.match(/setDismissed\(true\)/g)?.length).toBe(1);
  });

  it('o util de consentimento não conhece "dispensa" (nada é persistido)', () => {
    const util = read('src/utils/cookieConsent.ts');
    expect(util).not.toContain('dismissed');
  });

  it('os 3 botões e o modal de Personalizar foram mantidos', () => {
    expect(src).toContain('Aceitar Todos');
    expect(src).toContain('Personalizar');
    expect(src).toContain('Recusar Não Essenciais');
    expect(src).toContain('Central de Preferências de Cookies e Privacidade');
    expect(src).toContain('Salvar Preferências');
  });
});
