import { screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { APPLICATIONS_KEY, REMOTIVE_URL } from '@/domain/storage'
import { holdFetch, installBrowser, jsonResponse, remotiveJob, renderAt } from '@/test/harness'

describe('lista de vagas', () => {
  beforeEach(() => {
    installBrowser()
  })

  it('mostra o conjunto de exemplo enquanto a Remotive não responde e avisa se ela falhar', async () => {
    const resolveFetch = holdFetch()
    await renderAt('/')

    expect(screen.getByText('Carregando vagas remotas da Remotive…')).toBeTruthy()
    expect(screen.getByRole('article', { name: /Oficina Norte/ })).toBeTruthy()
    expect(screen.getAllByText('Exemplo').length).toBeGreaterThan(0)

    resolveFetch({ ok: false, status: 503, json: async () => ({}) })

    expect((await screen.findByRole('status')).textContent).toMatch(/Não foi possível consultar a Remotive/)
    expect(screen.getByRole('article', { name: /Oficina Norte/ })).toBeTruthy()
  })

  it('avisa quando a consulta rejeita', async () => {
    await renderAt('/')
    expect((await screen.findByRole('status')).textContent).toMatch(/Não foi possível consultar a Remotive/)
  })

  it('ignora uma resposta que só tem vaga fora de TI', async () => {
    installBrowser(
      vi.fn().mockResolvedValue(
        jsonResponse({
          jobs: [remotiveJob({ category: 'Marketing', title: 'Writer', company_name: 'Nope' })],
        }),
      ),
    )
    await renderAt('/')

    expect((await screen.findByRole('status')).textContent).toMatch(/Não foi possível consultar a Remotive/)
    expect(screen.queryByRole('article', { name: /Nope/ })).toBeNull()
    expect(screen.getByRole('article', { name: /Oficina Norte/ })).toBeTruthy()
  })

  it('também avisa quando a Remotive responde sem nenhuma vaga', async () => {
    installBrowser(vi.fn().mockResolvedValue(jsonResponse({ jobs: [] })))
    await renderAt('/')

    expect((await screen.findByRole('status')).textContent).toMatch(/conjunto de exemplo/)
  })

  it('mistura a resposta da Remotive com o exemplo e consulta a API uma vez', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      jsonResponse({
        jobs: [remotiveJob(), remotiveJob({ id: 7, category: 'Sales', title: 'Account Executive', company_name: 'Nope' })],
      }),
    )
    installBrowser(fetchMock)
    await renderAt('/')

    expect(await screen.findByRole('link', { name: 'Remotive' })).toBeTruthy()
    expect(fetchMock).toHaveBeenCalledTimes(1)
    expect(fetchMock).toHaveBeenCalledWith(REMOTIVE_URL)

    const remote = screen.getByRole('article', { name: /Northwind/ })
    expect(remote.textContent).toContain('Build UI.')
    expect(within(remote).queryByText('Exemplo')).toBeNull()
    expect(screen.queryByRole('article', { name: /Nope/ })).toBeNull()
    expect(within(screen.getByRole('article', { name: /Oficina Norte/ })).getByText('Exemplo')).toBeTruthy()
  })

  it('filtra pela busca e combina modelo, senioridade e tecnologia', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await screen.findByRole('status')

    await user.type(screen.getByLabelText('Buscar'), 'vue')
    expect(screen.getByRole('article', { name: /Estúdio Leme/ })).toBeTruthy()
    expect(screen.getByRole('article', { name: /Casa do Commit/ })).toBeTruthy()
    expect(screen.queryByRole('article', { name: /Oficina Norte/ })).toBeNull()

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    await user.selectOptions(screen.getByLabelText('Modelo de trabalho'), 'hibrido')
    await user.selectOptions(screen.getByLabelText('Senioridade'), 'senior')
    await user.click(screen.getByRole('button', { name: 'Angular' }))

    expect(screen.getAllByRole('article')).toHaveLength(1)
    expect(screen.getByRole('article', { name: /Margem/ })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }))
    expect(screen.getByRole('article', { name: /Oficina Norte/ })).toBeTruthy()
    expect(screen.queryByRole('button', { name: 'Limpar filtros' })).toBeNull()
  })

  it('mostra o vazio quando nenhum filtro encontra vaga', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await screen.findByRole('status')

    await user.type(screen.getByLabelText('Buscar'), 'cargo que não existe')

    expect(screen.getByText('Nenhuma vaga encontrada com esses filtros.')).toBeTruthy()
    expect(screen.queryAllByRole('article')).toHaveLength(0)
  })

  it('salva a vaga no trilho local', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await screen.findByRole('status')

    const card = screen.getByRole('article', { name: /Oficina Norte/ })
    await user.click(within(card).getByRole('button', { name: 'Salvar' }))

    expect(within(card).getByRole('link', { name: 'Ver candidatura' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '1 salva' })).toBeTruthy()
    expect(JSON.parse(localStorage.getItem(APPLICATIONS_KEY) ?? '[]')).toEqual([
      expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' }),
    ])
  })
})
