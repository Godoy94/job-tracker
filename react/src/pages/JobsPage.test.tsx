import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { JobsPage } from './JobsPage';
import { resetTrackerForTests } from '../store/tracker';

function renderPage() {
  return render(
    <MemoryRouter>
      <JobsPage />
    </MemoryRouter>,
  );
}

describe('lista de vagas', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    resetTrackerForTests();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it('mostra uma vaga de exemplo e filtra pela busca', async () => {
    const user = userEvent.setup();
    renderPage();

    expect(screen.getByRole('article', { name: /Oficina Norte/ })).toBeTruthy();
    expect(screen.getAllByText('Exemplo').length).toBeGreaterThan(0);

    await user.type(screen.getByLabelText('Buscar'), 'vue');

    expect(screen.getByRole('article', { name: /Estúdio Leme/ })).toBeTruthy();
    expect(screen.queryByRole('article', { name: /Oficina Norte/ })).toBeNull();
  });

  it('salva a vaga no trilho local', async () => {
    const user = userEvent.setup();
    renderPage();

    const card = screen.getByRole('article', { name: /Oficina Norte/ });
    await user.click(card.querySelector('button') as HTMLButtonElement);

    expect(card.textContent).toContain('Ver candidatura');
    expect(JSON.parse(localStorage.getItem('trilho.candidaturas.v1') ?? '[]')).toEqual([
      expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' }),
    ]);
  });
});
