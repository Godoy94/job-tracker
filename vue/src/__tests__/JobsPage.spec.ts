import { mount, enableAutoUnmount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory, createRouter } from 'vue-router'
import JobsPage from '@/pages/JobsPage.vue'

enableAutoUnmount(afterEach)

function mountPage() {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: JobsPage },
      { path: '/vagas/:id', component: { template: '<div />' } },
      { path: '/candidaturas', component: { template: '<div />' } },
    ],
  })
  return mount(JobsPage, {
    global: { plugins: [createPinia(), router] },
  })
}

describe('lista de vagas', () => {
  beforeEach(() => {
    localStorage.clear()
    document.documentElement.classList.remove('dark')
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')))
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    localStorage.clear()
  })

  it('mostra uma vaga de exemplo e filtra pela busca', async () => {
    const wrapper = mountPage()
    expect(wrapper.text()).toContain('Oficina Norte')
    expect(wrapper.text()).toContain('Exemplo')

    await wrapper.get('#busca').setValue('vue')

    expect(wrapper.text()).toContain('Estúdio Leme')
    expect(wrapper.text()).not.toContain('Oficina Norte')
  })

  it('salva a vaga no trilho local', async () => {
    const wrapper = mountPage()
    const card = wrapper.findAll('article').find((item) => item.text().includes('Oficina Norte'))
    expect(card).toBeTruthy()
    await card!.get('button').trigger('click')

    expect(card!.text()).toContain('Ver candidatura')
    const stored = JSON.parse(localStorage.getItem('trilho.candidaturas.v1') ?? '[]') as Array<{ jobId: string; status: string }>
    expect(stored).toEqual([expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' })])
  })
})
