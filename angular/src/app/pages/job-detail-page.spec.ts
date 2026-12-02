import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { routes } from '../app.routes';
import { APPLICATIONS_KEY } from '../domain/storage';
import { clickButton, holdFetch, installBrowser, jsonResponse, remotiveJob, textOf, view } from '../spec-utils';

describe('detalhe da vaga', () => {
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

  it('mostra a vaga de exemplo e salva a partir do detalhe', async () => {
    const harness = await open('/vagas/ex-angular-senior');
    const root = view(harness);

    expect(textOf(root)).toContain('Desenvolvedor(a) Front-end Angular');
    expect(textOf(root)).toContain('Exemplo');
    expect(textOf(root)).toContain('não é uma oportunidade real');
    expect(textOf(root)).toContain('R$ 14.000 a R$ 18.000');
    expect(textOf(root)).toContain('Conjunto de exemplo');
    expect(textOf(root)).toContain('Vaga de exemplo — não há candidatura externa.');
    expect(textOf(root)).not.toContain('Ver vaga na Remotive');

    clickButton(root, 'Salvar vaga');
    await harness.fixture.whenStable();

    const candidatura = [...root.querySelectorAll('a')].find((link) => link.textContent?.trim() === 'Ver candidatura');
    expect(candidatura?.getAttribute('href')).toContain('/candidaturas');
    expect(candidatura?.getAttribute('href')).toContain('vaga=ex-angular-senior');
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' }),
    ]);
  });

  it('explica quando o endereço não corresponde a nenhuma vaga', async () => {
    const harness = await open('/vagas/nao-existe');

    await vi.waitFor(() => {
      expect(textOf(view(harness))).toContain('Vaga não encontrada');
    });
    expect(textOf(view(harness))).toContain('endereço está incompleto');
    const back = [...view(harness).querySelectorAll('a')].find((link) => link.textContent?.includes('Voltar às vagas'));
    expect(back?.getAttribute('href')).toBe('/');
  });

  it('segura a tela de carregamento até a consulta terminar', async () => {
    const resolveFetch = holdFetch();
    const harness = await open('/vagas/ainda-nao');

    expect(textOf(view(harness))).toContain('Carregando vaga…');

    resolveFetch({ ok: false, status: 503, json: async () => ({}) });
    await vi.waitFor(() => {
      expect(textOf(view(harness))).toContain('Vaga não encontrada');
    });
  });

  it('renderiza a vaga da Remotive sem o HTML perigoso', async () => {
    installBrowser(vi.fn().mockResolvedValue(jsonResponse({ jobs: [remotiveJob()] })));
    const harness = await open('/vagas/remotive-42');
    const root = view(harness);

    await vi.waitFor(() => {
      expect(textOf(root)).toContain('Senior React Engineer');
    });
    expect(textOf(root)).toContain('Não informada');
    expect(textOf(root)).toContain('Remotive');
    expect(textOf(root)).toContain('Build UI.');
    expect(textOf(root)).not.toContain('Exemplo');

    const article = root.querySelector('article');
    expect(article?.innerHTML ?? '').not.toContain('<script');
    expect(article?.innerHTML ?? '').not.toContain('javascript:');

    const link = [...root.querySelectorAll('a')].find((item) => item.textContent?.trim() === 'Ver vaga na Remotive');
    expect(link?.getAttribute('href')).toBe('https://remotive.com/remote-jobs/software-dev/react-42');
    expect(link?.getAttribute('target')).toBe('_blank');
  });
});
