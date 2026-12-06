// Conversões de caixa de texto (Fase 5, F3-B7).
//
// Extraídas de `TextCaseConverterView` sem mudar o comportamento,
// exceto: o título agora capitaliza também após hífen, e a frase
// capitaliza após reticências (`...` ou `…`), além de `.`, `!` e `?`.

export function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/^\s*[a-zà-ú]/, (match) => match.toUpperCase())
    .replace(/([.!?…]|\.\.\.)(\s+)([a-zà-ú])/g, (_match, term: string, spaces: string, letter: string) =>
      `${term}${spaces}${letter.toUpperCase()}`,
    );
}

export function toTitleCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^|[\s-])([a-zà-ú])/g, (match) => match.toUpperCase());
}

export function toAlternatingCase(text: string): string {
  let upper = true;
  return text
    .split('')
    .map((ch) => {
      if (/[a-zA-Zà-úÀ-Ú]/.test(ch)) {
        const res = upper ? ch.toUpperCase() : ch.toLowerCase();
        upper = !upper;
        return res;
      }
      return ch;
    })
    .join('');
}

export function removeAccents(text: string): string {
  return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

export function toSlug(text: string): string {
  return removeAccents(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}
