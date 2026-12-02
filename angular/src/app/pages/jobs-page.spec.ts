import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { APPLICATIONS_KEY, REMOTIVE_URL } from '../domain/storage';
import {
  articleNamed,
  clickButton,
  holdFetch,
  installBrowser,
  jsonResponse,
  remotiveJob,
  setField,
  textOf,
  view,
} from '../spec-utils';

describe('lista de vagas', () => {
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
  });

  async function open(url = '/'): Promise<RouterTestingHarness> {
    const harness = await RouterTestingHarness.create();
    await harness.navigateByUrl(url);
    return harness;
  }

  it('mostra o conjunto de exemplo enquanto a Remotive não responde e avisa se ela falhar', async () => {
    const resolveFetch = holdFetch();
    const harness = await open();
    const root = view(harness);

    expect(textOf(root)).toContain('Carregando vagas remotas da Remotive…');
    expect(articleNamed(root, 'Oficina Norte')).toBeTruthy();
    expect(textOf(root)).toContain('Exemplo');

    resolveFetch({ ok: false, status: 503, json: async () => ({}) });
    await vi.waitFor(() => {
      expect(textOf(root)).toMatch(/Não foi possível consultar a Remotive/);
    });
    expect(articleNamed(root, 'Oficina Norte')).toBeTruthy();
  });

  it('avisa quando a consulta rejeita', async () => {
    const harness = await open();
    await vi.waitFor(() => {
      expect(textOf(view(harness))).toMatch(/Não foi possível consultar a Remotive/);
    });
  });

  it('ignora uma resposta que só tem vaga fora de TI', async () => {
    installBrowser(
      vi.fn().mockResolvedValue(
        jsonResponse({
          jobs: [remotiveJob({ category: 'Marketing', title: 'Writer', company_name: 'Nope' })],
        }),
      ),
    );
    const harness = await open();

    await vi.waitFor(() => {
      expect(textOf(view(harness))).toMatch(/Não foi possível consultar a Remotive/);
    });
    expect(textOf(view(harness))).not.toContain('Nope');
    expect(articleNamed(view(harness), 'Oficina Norte')).toBeTruthy();
  });

  it('também avisa quando a Remotive responde sem nenhuma vaga', async () => {
    installBrowser(vi.fn().mockResolvedValue(jsonResponse({ jobs: [] })));
    const harness = await open();

    await vi.waitFor(() => {
      expect(textOf(view(harness))).toMatch(/conjunto de exemplo/);
    });
  });

  it('mistura a resposta da Remotive com o exemplo e consulta a API uma vez', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        jobs: [remotiveJob(), remotiveJob({ id: 7, category: 'Sales', title: 'Account Executive', company_name: 'Nope' })],
      }),
    );
    installBrowser(fetchMock);
    const harness = await open();
    const root = view(harness);

    await vi.waitFor(() => {
      expect(textOf(root)).toContain('Vagas remotas da');
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(REMOTIVE_URL);

    const remote = articleNamed(root, 'Northwind');
    expect(remote.textContent).toContain('Build UI.');
    expect(remote.textContent).not.toContain('Exemplo');
    expect(textOf(root)).not.toContain('Nope');
    expect(articleNamed(root, 'Oficina Norte').textContent).toContain('Exemplo');
  });

  it('filtra pela busca e combina modelo, senioridade e tecnologia', async () => {
    const harness = await open();
    const root = view(harness);
    await vi.waitFor(() => {
      expect(textOf(root)).toMatch(/Não foi possível consultar a Remotive/);
    });

    setField(root, 'busca', 'vue');
    await harness.fixture.whenStable();
    expect(textOf(root)).toContain('Estúdio Leme');
    expect(textOf(root)).toContain('Casa do Commit');
    expect(textOf(root)).not.toContain('Oficina Norte');

    clickButton(root, 'Limpar filtros');
    await harness.fixture.whenStable();
    setField(root, 'modelo', 'hibrido');
    setField(root, 'nivel', 'senior');
    clickButton(root, 'Angular');
    await harness.fixture.whenStable();

    const articles = [...root.querySelectorAll('article')];
    expect(articles).toHaveLength(1);
    expect(articles[0]?.getAttribute('aria-label')).toContain('Margem');

    clickButton(root, 'Limpar filtros');
    await harness.fixture.whenStable();
    expect(articleNamed(root, 'Oficina Norte')).toBeTruthy();
    expect([...root.querySelectorAll('button')].some((button) => button.textContent?.trim() === 'Limpar filtros')).toBe(false);
  });

  it('mostra o vazio quando nenhum filtro encontra vaga', async () => {
    const harness = await open();
    const root = view(harness);
    await vi.waitFor(() => {
      expect(articleNamed(root, 'Oficina Norte')).toBeTruthy();
    });

    setField(root, 'busca', 'cargo que não existe');
    await harness.fixture.whenStable();

    expect(textOf(root)).toContain('Nenhuma vaga encontrada com esses filtros.');
    expect(root.querySelectorAll('article')).toHaveLength(0);
  });

  it('salva a vaga no trilho local', async () => {
    const harness = await open();
    const root = view(harness);
    await vi.waitFor(() => {
      expect(articleNamed(root, 'Oficina Norte')).toBeTruthy();
    });

    const card = articleNamed(root, 'Oficina Norte');
    clickButton(card, 'Salvar');
    await harness.fixture.whenStable();

    expect(card.textContent).toContain('Ver candidatura');
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' }),
    ]);
  });
});
