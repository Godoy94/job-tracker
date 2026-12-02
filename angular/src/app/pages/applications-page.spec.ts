import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { todayDateInput } from '../domain/format';
import { APPLICATIONS_KEY } from '../domain/storage';
import { articleNamed, clickButton, installBrowser, setField, textOf, view } from '../spec-utils';

describe('quadro de candidaturas', () => {
  beforeEach(async () => {
    installBrowser();
    await TestBed.configureTestingModule({
      providers: [provideRouter(routes)],
    }).compileComponents();
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    document.body.style.overflow = '';
  });

  async function open(url: string): Promise<RouterTestingHarness> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  async function saveAndOpen(): Promise<RouterTestingHarness> {
    const harness = await open('/');
    const root = view(harness);
    await vi.waitFor(() => {
      expect(textOf(root)).toMatch(/Não foi possível consultar a Remotive/);
    });
    const card = articleNamed(root, 'Oficina Norte');
    clickButton(card, 'Salvar');
    await harness.fixture.whenStable();
    const link = [...card.querySelectorAll('a')].find((item) => item.textContent?.trim() === 'Ver candidatura');
    if (!(link instanceof HTMLAnchorElement)) throw new Error('link da candidatura ausente');
    link.click();
    await harness.fixture.whenStable();
    await vi.waitFor(() => {
      expect(document.querySelector('[role="dialog"]')).toBeTruthy();
    });
    return harness;
  }

  it('começa vazio e aponta de volta para as vagas', async () => {
    const harness = await open('/candidaturas');
    const root = view(harness);

    expect(textOf(root)).toContain('Nenhuma vaga salva ainda.');
    expect(textOf(root)).toContain('Explore o quadro e salve a primeira.');
    expect(textOf(root)).toContain('0 candidaturas no total.');
    const back = [...root.querySelectorAll('a')].find((link) => link.textContent?.trim() === 'Ver vagas');
    expect(back?.getAttribute('href')).toBe('/');
    expect(root.querySelector('[aria-label="Quadro de candidaturas"]')).toBeNull();
  });

  it('avança a vaga salva até a oferta e registra o dia em que aplicou', async () => {
    const harness = await saveAndOpen();
    clickButton(document, 'Cancelar');
    await harness.fixture.whenStable();

    clickButton(view(harness), 'Avançar');
    await harness.fixture.whenStable();
    expect(column(harness, 'Aplicada').textContent).toContain('Front-end Angular');
    expect(textOf(view(harness))).toContain('Aplicou em');
    expect(textOf(view(harness))).toContain('1 candidatura no total.');
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ status: 'aplicada', jobId: 'ex-angular-senior', appliedAt: todayDateInput() }),
    ]);

    clickButton(view(harness), 'Avançar');
    await harness.fixture.whenStable();
    clickButton(view(harness), 'Avançar');
    await harness.fixture.whenStable();

    expect(column(harness, 'Oferta').textContent).toContain('Front-end Angular');
    expect([...view(harness).querySelectorAll('button')].some((button) => button.textContent?.trim() === 'Avançar')).toBe(
      false,
    );
    expect(column(harness, 'Salva').textContent).toContain('Nenhuma');
  });

  it('não grava data inválida nem anotação longa, e salva quando a correção entra', async () => {
    const harness = await saveAndOpen();
    const dialog = document.querySelector('[role="dialog"]');
    if (!(dialog instanceof HTMLElement)) throw new Error('editor fechado');

    setField(dialog, 'aplicada-em', '2026-12-02');
    setField(dialog, 'entrevista-em', '2026-12-01');
    clickButton(dialog, 'Salvar alterações');
    await harness.fixture.whenStable();

    expect(textOf(dialog)).toContain('A data da entrevista não pode ser anterior à data da candidatura.');
    expect(document.querySelector('[role="dialog"]')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ status: 'salva', notes: '' }),
    ]);

    setField(dialog, 'notas', 'a'.repeat(2001));
    clickButton(dialog, 'Salvar alterações');
    await harness.fixture.whenStable();
    expect(textOf(dialog)).toContain('Anotações podem ter no máximo 2000 caracteres.');

    setField(dialog, 'entrevista-em', '2026-12-03');
    setField(dialog, 'notas', '  Levar portfólio  ');
    setField(dialog, 'status', 'entrevista');
    clickButton(dialog, 'Salvar alterações');
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(document.querySelector('[role="dialog"]')).toBeNull();
    });
    expect(textOf(view(harness))).toContain('Levar portfólio');
    expect(column(harness, 'Entrevista').textContent).toContain('Entrevista em');
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({
        status: 'entrevista',
        notes: 'Levar portfólio',
        appliedAt: '2026-12-02',
        interviewAt: '2026-12-03',
      }),
    ]);
  });

  it('fecha com Esc sem gravar e remove depois da confirmação', async () => {
    const harness = await saveAndOpen();
    const dialog = document.querySelector('[role="dialog"]');
    if (!(dialog instanceof HTMLElement)) throw new Error('editor fechado');

    setField(dialog, 'notas', 'rascunho');
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(document.querySelector('[role="dialog"]')).toBeNull();
    });
    expect(textOf(view(harness))).not.toContain('rascunho');

    clickButton(view(harness), 'Editar');
    await vi.waitFor(() => {
      expect(document.querySelector('[role="dialog"]')).toBeTruthy();
    });
    clickButton(document, 'Remover');
    await harness.fixture.whenStable();
    clickButton(document, 'Confirmar remoção');
    await harness.fixture.whenStable();

    await vi.waitFor(() => {
      expect(textOf(view(harness))).toContain('Nenhuma vaga salva ainda.');
    });
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([]);
  });

  it('mostra a candidatura mesmo quando a vaga saiu da lista', async () => {
    localStorage.setItem(
      APPLICATIONS_KEY,
      JSON.stringify([
        {
          jobId: 'sumiu',
          status: 'oferta',
          notes: 'ligar amanhã',
          savedAt: '2026-11-01T00:00:00.000Z',
          updatedAt: '2026-11-02T00:00:00.000Z',
          appliedAt: '2026-11-01',
          interviewAt: null,
        },
      ]),
    );
    const harness = await open('/candidaturas');
    const root = view(harness);

    expect(textOf(root)).toContain('Vaga indisponível');
    const details = [...root.querySelectorAll('a')].find((link) => link.textContent?.trim() === 'Abrir detalhes');
    expect(details?.getAttribute('href')).toContain('/vagas/sumiu');
    expect(textOf(root)).toContain('ligar amanhã');
    expect(textOf(root)).toContain('Aplicou em');
    expect([...root.querySelectorAll('button')].some((button) => button.textContent?.trim() === 'Avançar')).toBe(false);
    expect(textOf(root)).toContain('1 candidatura no total.');
  });
});

function column(harness: RouterTestingHarness, name: string): HTMLElement {
  const section = [...view(harness).querySelectorAll('section')].find(
    (item) => item.getAttribute('aria-label') === name,
  );
  if (!(section instanceof HTMLElement)) throw new Error(`Coluna não encontrada: ${name}`);
  return section;
}
