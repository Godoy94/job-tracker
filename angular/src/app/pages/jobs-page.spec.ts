import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { vi } from 'vitest';
import { JobsPage } from './jobs-page';

describe('JobsPage', () => {
  beforeEach(async () => {
    localStorage.clear();
    document.documentElement.classList.remove('dark');
    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('offline')));
    await TestBed.configureTestingModule({
      imports: [JobsPage],
      providers: [provideRouter([])],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
  });

  it('filtra vagas de exemplo pela busca', async () => {
    const fixture = TestBed.createComponent(JobsPage);
    await fixture.whenStable();

    const input = fixture.nativeElement.querySelector('#busca') as HTMLInputElement;
    input.value = 'vue';
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();

    const text = fixture.nativeElement.textContent ?? '';
    expect(text).toContain('Estúdio Leme');
    expect(text).not.toContain('Oficina Norte');
  });

  it('salva a vaga no trilho local', async () => {
    const fixture = TestBed.createComponent(JobsPage);
    await fixture.whenStable();

    const card = [...fixture.nativeElement.querySelectorAll('article')].find((article: HTMLElement) =>
      article.textContent?.includes('Oficina Norte'),
    ) as HTMLElement;
    card.querySelector('button')?.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await fixture.whenStable();

    expect(card.textContent).toContain('Ver candidatura');
    const stored = JSON.parse(localStorage.getItem('trilho.candidaturas.v1') ?? '[]') as Array<{ jobId: string; status: string }>;
    expect(stored).toEqual([expect.objectContaining({ jobId: 'ex-angular-senior', status: 'salva' })]);
  });
});
