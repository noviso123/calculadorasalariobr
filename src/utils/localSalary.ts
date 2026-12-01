const SALARY_STORAGE_KEY = 'calc_salario_br_saved_gross';
const HISTORY_STORAGE_KEY = 'calc_salario_br_history_v1';

export interface CalculationHistoryItem {
  route: string;
  label: string;
  grossSalary: number;
  timestamp: number;
}

export function getSavedSalary(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const queryVal = Number(new URLSearchParams(window.location.search).get('salario'));
    if (queryVal > 0 && Number.isFinite(queryVal)) {
      window.localStorage.setItem(SALARY_STORAGE_KEY, String(queryVal));
      return queryVal;
    }
    const stored = Number(window.localStorage.getItem(SALARY_STORAGE_KEY));
    return stored > 0 && Number.isFinite(stored) ? stored : 0;
  } catch {
    return 0;
  }
}

export function saveSalaryLocally(gross: number): void {
  if (typeof window === 'undefined' || !Number.isFinite(gross) || gross <= 0) return;
  try {
    window.localStorage.setItem(SALARY_STORAGE_KEY, String(gross));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function getCalculationHistory(): CalculationHistoryItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as CalculationHistoryItem[];
    return Array.isArray(parsed) ? parsed.slice(0, 5) : [];
  } catch {
    return [];
  }
}

export function saveCalculationHistory(item: Omit<CalculationHistoryItem, 'timestamp'>): void {
  if (typeof window === 'undefined' || !Number.isFinite(item.grossSalary) || item.grossSalary <= 0) return;
  try {
    const current = getCalculationHistory().filter((h) => h.route !== item.route || h.grossSalary !== item.grossSalary);
    const updated: CalculationHistoryItem[] = [{ ...item, timestamp: Date.now() }, ...current].slice(0, 5);
    window.localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(updated));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}
