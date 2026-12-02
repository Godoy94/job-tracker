import type { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import type { RemotiveJob } from './domain/jobs';

export function view(harness: RouterTestingHarness): HTMLElement {
  const root = harness.routeNativeElement;
  if (!root) throw new Error('rota sem elemento');
  return root;
}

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
}

export function textOf(root: ParentNode): string {
  return root instanceof Element || root instanceof Document ? (root.textContent ?? '') : '';
}

export function clickButton(root: ParentNode, name: string): void {
  const button = [...root.querySelectorAll('button')].find((item) => item.textContent?.trim() === name);
  if (!(button instanceof HTMLButtonElement)) throw new Error(`Botão não encontrado: ${name}`);
  button.click();
}

export function setField(root: ParentNode, id: string, value: string): void {
  const field = root.querySelector(`#${id}`);
  if (
    !(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)
  ) {
    throw new Error(`Campo não encontrado: ${id}`);
  }
  field.value = value;
  field.dispatchEvent(new Event('input', { bubbles: true }));
  field.dispatchEvent(new Event('change', { bubbles: true }));
}

export function articleNamed(root: ParentNode, company: string): HTMLElement {
  const article = [...root.querySelectorAll('article')].find((item) => item.getAttribute('aria-label')?.includes(company));
  if (!(article instanceof HTMLElement)) throw new Error(`Card não encontrado: ${company}`);
  return article;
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
