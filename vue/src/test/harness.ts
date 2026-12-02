import { cleanup, render, type RenderResult } from '@testing-library/vue'
import { afterEach, vi } from 'vitest'
import { createPinia } from 'pinia'
import { createMemoryHistory, createRouter, type Router } from 'vue-router'
import App from '@/App.vue'
import type { RemotiveJob } from '@/domain/jobs'
import ApplicationsPage from '@/pages/ApplicationsPage.vue'
import JobDetailPage from '@/pages/JobDetailPage.vue'
import JobsPage from '@/pages/JobsPage.vue'

afterEach(() => {
  cleanup()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.body.style.overflow = ''
})

export function installBrowser(fetchImpl?: ReturnType<typeof vi.fn>): void {
  localStorage.clear()
  document.documentElement.classList.remove('dark')
  document.body.style.overflow = ''
  vi.stubGlobal(
    'matchMedia',
    vi.fn().mockImplementation((query: string) => ({
      matches: false,
      media: query,
      onchange: null,
      addListener: () => undefined,
      removeListener: () => undefined,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      dispatchEvent: () => false,
    })),
  )
  vi.stubGlobal('fetch', fetchImpl ?? vi.fn().mockRejectedValue(new Error('offline')))
}

export async function renderAt(path: string): Promise<RenderResult & { router: Router }> {
  const router = createRouter({
    history: createMemoryHistory(),
    routes: [
      { path: '/', component: JobsPage },
      { path: '/vagas/:id', component: JobDetailPage },
      { path: '/candidaturas', component: ApplicationsPage },
    ],
  })
  await router.push(path)
  await router.isReady()
  const result = render(App, {
    global: { plugins: [createPinia(), router] },
  })
  return { ...result, router }
}

export function remotiveJob(overrides: Partial<RemotiveJob> = {}): RemotiveJob {
  return {
    id: 42,
    url: 'https://remotive.com/remote-jobs/software-dev/react-42',
    title: 'Senior React Engineer',
    company_name: 'Northwind',
    category: 'Software Development',
    tags: ['react', 'typescript'],
    publication_date: '2026-12-01T10:00:00',
    candidate_required_location: 'Worldwide',
    salary: '',
    description: '<p>Build UI.</p><script>alert(1)</script><a href="javascript:alert(1)">x</a>',
    ...overrides,
  }
}

export function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
  }
}

export function holdFetch(): (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void {
  let resolveFetch: (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void = () => undefined
  const promise = new Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>((resolve) => {
    resolveFetch = resolve
  })
  installBrowser(vi.fn().mockReturnValue(promise))
  return resolveFetch
}
