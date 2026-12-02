import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import { THEME_KEY } from '../domain/storage';
import { saveJob } from '../store/tracker';
import { installBrowser } from '../test/harness';
import { Header } from './Header';

describe('cabeçalho', () => {
  beforeEach(() => {
    installBrowser();
  });

  it('alterna o tema e pluraliza o contador de candidaturas', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <Header />
      </MemoryRouter>,
    );

    expect(screen.getByRole('link', { name: 'Vagas' })).toBeTruthy();
    expect(screen.getByRole('link', { name: '0 salvas' })).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Ativar tema escuro' }));
    expect(document.documentElement.classList.contains('dark')).toBe(true);
    expect(localStorage.getItem(THEME_KEY)).toBe('dark');
    expect(screen.getByRole('button', { name: 'Ativar tema claro' }).getAttribute('aria-pressed')).toBe('true');

    await user.click(screen.getByRole('button', { name: 'Ativar tema claro' }));
    expect(document.documentElement.classList.contains('dark')).toBe(false);
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
    expect(screen.getByRole('button', { name: 'Ativar tema escuro' }).getAttribute('aria-pressed')).toBe('false');

    act(() => {
      saveJob('ex-vue-junior');
    });
    expect(screen.getByRole('link', { name: '1 salva' })).toBeTruthy();
  });
});
