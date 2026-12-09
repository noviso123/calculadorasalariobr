const SALARY_STORAGE_KEY = 'calc_salario_br_saved_gross';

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

