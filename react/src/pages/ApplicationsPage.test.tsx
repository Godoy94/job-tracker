import { fireEvent, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { todayDateInput } from '../domain/format';
import { APPLICATIONS_KEY } from '../domain/storage';
import { installBrowser, renderAt } from '../test/harness';
import { resetTrackerForTests } from '../store/tracker';

async function saveAndOpen(user: ReturnType<typeof userEvent.setup>) {
  renderAt('/');
  await screen.findByRole('status');
  const card = screen.getByRole('article', { name: /Oficina Norte/ });
  await user.click(within(card).getByRole('button', { name: 'Salvar' }));
  await user.click(within(card).getByRole('link', { name: 'Ver candidatura' }));
  await screen.findByRole('heading', { name: 'Candidaturas' });
  return screen.getByRole('dialog');
}

describe('quadro de candidaturas', () => {
  beforeEach(() => {
    installBrowser();
  });

  it('começa vazio e aponta de volta para as vagas', async () => {
    renderAt('/candidaturas');

    expect(await screen.findByText('Nenhuma vaga salva ainda.')).toBeTruthy();
    expect(screen.getByText('Explore o quadro e salve a primeira.')).toBeTruthy();
    expect(screen.getByText('0 candidaturas no total.')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Ver vagas' }).getAttribute('href')).toBe('/');
    expect(screen.queryByRole('region', { name: 'Quadro de candidaturas' })).toBeNull();
  });

  it('avança a vaga salva até a oferta e registra o dia em que aplicou', async () => {
    const user = userEvent.setup();
    await saveAndOpen(user);
    await user.click(screen.getByRole('button', { name: 'Cancelar' }));

    await user.click(screen.getByRole('button', { name: 'Avançar' }));
    expect(within(screen.getByRole('region', { name: 'Aplicada' })).getByRole('link', { name: /Front-end Angular/ })).toBeTruthy();
    expect(screen.getByText(/Aplicou em/)).toBeTruthy();
    expect(screen.getByText('1 candidatura no total.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ status: 'aplicada', jobId: 'ex-angular-senior', appliedAt: todayDateInput() }),
    ]);

    await user.click(screen.getByRole('button', { name: 'Avançar' }));
    await user.click(screen.getByRole('button', { name: 'Avançar' }));

    expect(within(screen.getByRole('region', { name: 'Oferta' })).getByRole('link', { name: /Front-end Angular/ })).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Avançar' })).toBeNull();
    expect(within(screen.getByRole('region', { name: 'Salva' })).getByText('Nenhuma')).toBeTruthy();
  });

  it('não grava data inválida nem anotação longa, e salva quando a correção entra', async () => {
    const user = userEvent.setup();
    await saveAndOpen(user);

    fireEvent.change(screen.getByLabelText('Data da candidatura'), { target: { value: '2026-12-02' } });
    fireEvent.change(screen.getByLabelText('Data da entrevista'), { target: { value: '2026-12-01' } });
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(screen.getByText('A data da entrevista não pode ser anterior à data da candidatura.')).toBeTruthy();
    expect(screen.getByRole('dialog')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ status: 'salva', notes: '' }),
    ]);

    fireEvent.change(screen.getByLabelText('Anotações'), { target: { value: 'a'.repeat(2001) } });
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));
    expect(screen.getByText('Anotações podem ter no máximo 2000 caracteres.')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Data da entrevista'), { target: { value: '2026-12-03' } });
    fireEvent.change(screen.getByLabelText('Anotações'), { target: { value: '  Levar portfólio  ' } });
    await user.selectOptions(screen.getByLabelText('Status'), 'entrevista');
    await user.click(screen.getByRole('button', { name: 'Salvar alterações' }));

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.getByText('Levar portfólio')).toBeTruthy();
    expect(within(screen.getByRole('region', { name: 'Entrevista' })).getByText(/Entrevista em/)).toBeTruthy();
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
    const user = userEvent.setup();
    await saveAndOpen(user);

    await user.type(screen.getByLabelText('Anotações'), 'rascunho');
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('dialog')).toBeNull();
    expect(screen.queryByText('rascunho')).toBeNull();

    await user.click(screen.getByRole('button', { name: 'Editar' }));
    await user.click(screen.getByRole('button', { name: 'Remover' }));
    expect(screen.getByRole('dialog')).toBeTruthy();
    await user.click(screen.getByRole('button', { name: 'Confirmar remoção' }));

    expect(await screen.findByText('Nenhuma vaga salva ainda.')).toBeTruthy();
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([]);
  });

  it('mostra a candidatura mesmo quando a vaga saiu da lista', () => {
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
    resetTrackerForTests();
    renderAt('/candidaturas');

    expect(screen.getByText('Vaga indisponível')).toBeTruthy();
    expect(screen.getByRole('link', { name: 'Abrir detalhes' }).getAttribute('href')).toBe('/vagas/sumiu');
    expect(screen.getByText('ligar amanhã')).toBeTruthy();
    expect(screen.getByText(/Aplicou em/)).toBeTruthy();
    expect(screen.queryByRole('button', { name: 'Avançar' })).toBeNull();
    expect(screen.getByText('1 candidatura no total.')).toBeTruthy();
  });
});
