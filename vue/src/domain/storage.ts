import { parseApplications } from './applications';
import type { Application, Theme } from './types';

export const APPLICATIONS_KEY = 'trilho.candidaturas.v1';
export const THEME_KEY = 'trilho.tema';
export const REMOTIVE_URL = 'https://remotive.com/api/remote-jobs';

export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeStorage(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {
    /* quota ou modo privado */
  }
}

export function loadApplications(): Application[] {
  return parseApplications(readStorage(APPLICATIONS_KEY));
}

export function saveApplications(applications: Application[]): void {
  writeStorage(APPLICATIONS_KEY, JSON.stringify(applications));
}

export function loadTheme(): Theme {
  const stored = readStorage(THEME_KEY);
  if (stored === 'dark' || stored === 'light') return stored;
  if (typeof document !== 'undefined' && document.documentElement.classList.contains('dark')) return 'dark';
  if (typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches) return 'dark';
  return 'light';
}

export function applyTheme(theme: Theme): void {
  writeStorage(THEME_KEY, theme);
  if (typeof document === 'undefined') return;
  document.documentElement.classList.toggle('dark', theme === 'dark');
}
