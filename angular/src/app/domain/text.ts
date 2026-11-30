export function normalize(value: string): string {
  return value
    .toLocaleLowerCase('pt-BR')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '');
}

export function monogram(company: string): string {
  const trimmed = company.trim();
  if (!trimmed) return '?';
  return trimmed.charAt(0).toLocaleUpperCase('pt-BR');
}

export function savedLabel(count: number): string {
  return count === 1 ? '1 salva' : `${count} salvas`;
}
