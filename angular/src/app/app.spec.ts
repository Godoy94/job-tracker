import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './app';
import { routes } from './app.routes';
import { THEME_KEY } from './domain/storage';
import { installBrowser } from './spec-utils';
import { Tracker } from './tracker';

describe('App', () => {
  beforeEach(async () => {
    installBrowser();
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it('mostra a marca', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    expect(fixture.nativeElement.textContent).toContain('Trilho');
    expect(fixture.nativeElement.textContent).toContain('Gustavo Godoy');
  });

  it('alterna o tema e pluraliza o contador de candidaturas', async () => {
    const fixture = TestBed.createComponent(App);
    await fixture.whenStable();
    const root = fixture.nativeElement as HTMLElement;

    expect(root.textContent).toContain('0 salvas');
    const toDark = root.querySelector('[aria-label="Ativar tema escuro"]');
    if (!(toDark instanceof HTMLButtonElement)) throw new Error('botão de tema ausente');
    toDark.click();
    await fixture.whenStable();

    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(root.querySelector('[aria-label="Ativar tema claro"]')?.getAttribute('aria-pressed')).toBe('true');

    const toLight = root.querySelector('[aria-label="Ativar tema claro"]');
    if (!(toLight instanceof HTMLButtonElement)) throw new Error('botão de tema claro ausente');
    toLight.click();
    await fixture.whenStable();
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_KEY)).toBe('light');

    TestBed.inject(Tracker).save('ex-vue-junior');
    await fixture.whenStable();
    expect(root.textContent).toContain('1 salva');
  });
});
