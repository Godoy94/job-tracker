import { cleanup, render } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Header } from '../components/Header';
import type { RemotiveJob } from '../domain/jobs';
import { ApplicationsPage } from '../pages/ApplicationsPage';
import { JobDetailPage } from '../pages/JobDetailPage';
import { JobsPage } from '../pages/JobsPage';
import { resetTrackerForTests } from '../store/tracker';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.body.style.overflow = '';
});

export function installBrowser(fetchImpl?: ReturnType<typeof vi.fn>): void {
  localStorage.clear();
  document.documentElement.classList.remove('dark');
  document.body.style.overflow = '';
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
  );
  vi.stubGlobal('fetch', fetchImpl ?? vi.fn().mockRejectedValue(new Error('offline')));
  resetTrackerForTests();
}

export function renderAt(path: string, withHeader = false) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      {withHeader ? <Header /> : null}
      <Routes>
        <Route path="/" element={<JobsPage />} />
        <Route path="/vagas/:id" element={<JobDetailPage />} />
        <Route path="/candidaturas" element={<ApplicationsPage />} />
      </Routes>
    </MemoryRouter>,
  );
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
  };
}

export function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: async () => body,
  };
}

export function holdFetch(): (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void {
  let resolveFetch: (value: { ok: boolean; status: number; json: () => Promise<unknown> }) => void = () => undefined;
  const promise = new Promise<{ ok: boolean; status: number; json: () => Promise<unknown> }>((resolve) => {
    resolveFetch = resolve;
  });
  installBrowser(vi.fn().mockReturnValue(promise));
  return resolveFetch;
}
