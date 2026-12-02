import { cleanup, screen, within } from '@testing-library/vue'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { THEME_KEY } from '@/domain/storage'
import { installBrowser, renderAt } from '@/test/harness'

describe('cabeçalho', () => {
  beforeEach(() => {
    installBrowser()
  })

  it('alterna o tema, lembra da escolha e pluraliza o contador', async () => {
    const user = userEvent.setup()
    await renderAt('/')
    await screen.findByRole('status')

    expect(screen.getByRole('link', { name: 'Vagas' })).toBeTruthy()
    expect(screen.getByRole('link', { name: '0 salvas' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Ativar tema escuro' }))
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(localStorage.getItem(THEME_KEY)).toBe('dark')
    expect(screen.getByRole('button', { name: 'Ativar tema claro' }).getAttribute('aria-pressed')).toBe('true')

    cleanup()
    await renderAt('/')
    expect(document.documentElement.classList.contains('dark')).toBe(true)
    expect(screen.getByRole('button', { name: 'Ativar tema claro' })).toBeTruthy()

    await user.click(screen.getByRole('button', { name: 'Ativar tema claro' }))
    expect(document.documentElement.classList.contains('dark')).toBe(false)
    expect(localStorage.getItem(THEME_KEY)).toBe('light')

    const card = screen.getByRole('article', { name: /Oficina Norte/ })
    await user.click(within(card).getByRole('button', { name: 'Salvar' }))
    expect(screen.getByRole('link', { name: '1 salva' })).toBeTruthy()
  })
})
