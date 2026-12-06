// Gerador de senhas — lógica pura (Fase 5, M14).
//
// A senha sorteada do pool unido não garantia ao menos um caractere de
// cada classe marcada (com 6 caracteres, a chance de faltar uma classe
// era de ~15–25%). Aqui sorteamos 1 caractere de cada classe habilitada,
// preenchemos o resto com o pool unido e embaralhamos tudo — a garantia
// vale para qualquer comprimento >= nº de classes habilitadas.
//
// `randomValues` é injetado para os testes (a view passa
// `crypto.getRandomValues(new Uint32Array(n))`).

export interface PasswordClasses {
  upper: boolean;
  lower: boolean;
  numbers: boolean;
  symbols: boolean;
  avoidAmbiguous: boolean;
}

const UPPER = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const LOWER = 'abcdefghijklmnopqrstuvwxyz';
const NUMBERS = '0123456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{};:,.?';
const AMBIGUOUS = /[l1IO0]/g;

export function passwordCharsets(options: PasswordClasses): { classes: string[]; pool: string } {
  const classes: string[] = [];
  if (options.upper) classes.push(UPPER);
  if (options.lower) classes.push(LOWER);
  if (options.numbers) classes.push(NUMBERS);
  if (options.symbols) classes.push(SYMBOLS);
  if (classes.length === 0) classes.push(LOWER, NUMBERS);
  const cleaned = options.avoidAmbiguous
    ? classes.map((c) => c.replace(AMBIGUOUS, '')).filter((c) => c.length > 0)
    : classes;
  const pool = cleaned.join('') || LOWER;
  return { classes: cleaned.length > 0 ? cleaned : [LOWER], pool };
}

/** Gera a senha; `randomValues` deve ter ao menos `2 * length` entradas. */
export function generatePassword(length: number, options: PasswordClasses, randomValues: Uint32Array): string {
  const { classes, pool } = passwordCharsets(options);
  const chars: string[] = [];
  // 1 caractere garantido de cada classe habilitada.
  for (const cls of classes) {
    chars.push(cls[randomValues[chars.length] % cls.length]);
  }
  // Preenche o resto com o pool unido.
  for (let i = chars.length; i < length; i++) {
    chars.push(pool[randomValues[i] % pool.length]);
  }
  // Embaralha (Fisher–Yates) para as classes garantidas não ficarem no início.
  for (let i = chars.length - 1; i > 0; i--) {
    const j = randomValues[length + i] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join('');
}
