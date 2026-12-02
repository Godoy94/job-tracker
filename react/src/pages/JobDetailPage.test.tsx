import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { APPLICATIONS_KEY } from '../domain/storage';
import { holdFetch, installBrowser, jsonResponse, remotiveJob, renderAt } from '../test/harness';

describe('detalhe da vaga', () => {
  beforeEach(() => {
    installBrowser();
  });

  it('mostra a vaga de exemplo e salva a partir do detalhe', async () => {
    const user = userEvent.setup();
    renderAt('/vagas/ex-angular-senior');

    expect(screen.getByRole('heading', { name: 'Desenvolvedor(a) Front-end Angular' })).toBeTruthy();
    expect(screen.getByText('Exemplo')).toBeTruthy();
    expect(screen.getByText(/não é uma oportunidade real/)).toBeTruthy();
    expect(screen.getByText('R$ 14.000 a R$ 18.000')).toBeTruthy();
    expect(screen.getByText('Conjunto de exemplo')).toBeTruthy();
    expect(screen.getByText('Vaga de exemplo — não há candidatura externa.')).toBeTruthy();
    expect(screen.queryByRole('link', { name: 'Ver vaga na Remotive' })).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Salvar vaga' }));

    const candidatura = screen.getByRole('link', { name: 'Ver candidatura' });
    expect(candidatura.getAttribute('href')).toBe('/candidaturas?vaga=ex-angular-senior');
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' }),
    ]);
  });

  it('explica quando o endereço não corresponde a nenhuma vaga', async () => {
    renderAt('/vagas/nao-existe');

    expect(await screen.findByRole('heading', { name: 'Vaga não encontrada' })).toBeTruthy();
    expect(screen.getByText(/endereço está incompleto/)).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Voltar às vagas' }).getAttribute('href')).toBe('/');
  });

  it('segura a tela de carregamento até a consulta terminar', async () => {
    const resolveFetch = holdFetch();
    renderAt('/vagas/ainda-nao');

    expect(screen.getByText('Carregando vaga…')).toBeTruthy();

    resolveFetch({ ok: false, status: 503, json: async () => ({}) });

    expect(await screen.findByRole('heading', { name: 'Vaga não encontrada' })).toBeTruthy();
  });

  it('renderiza a vaga da Remotive sem o HTML perigoso', async () => {
    installBrowser(vi.fn().mockResolvedValue(jsonResponse({ jobs: [remotiveJob()] })));
    renderAt('/vagas/remotive-42');

    expect(await screen.findByRole('heading', { name: 'Senior React Engineer' })).toBeTruthy();
    expect(screen.getByText('Não informada')).toBeTruthy();
    expect(screen.getByText('Remotive')).toBeTruthy();
    expect(screen.getByText('Build UI.')).toBeTruthy();
    expect(screen.queryByText('Exemplo')).toBeNull();

    const article = screen.getByRole('article');
    expect(article.innerHTML).not.toContain('<script');
    expect(article.innerHTML).not.toContain('javascript:');

    const link = screen.getByRole('link', { name: 'Ver vaga na Remotive' });
    expect(link.getAttribute('href')).toBe('https://remotive.com/remote-jobs/software-dev/react-42');
    expect(link.getAttribute('target')).toBe('_blank');
  });
});
