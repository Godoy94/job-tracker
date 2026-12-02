import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  advanceApplication,
  applicationErrors,
  applicationsByStatus,
  countByStatus,
  findApplication,
  parseApplications,
  rememberJob,
  removeApplication,
  replaceApplication,
  shareOfMax,
  totalApplications,
} from './applications';
import { EXAMPLE_JOBS } from './example-jobs';
import { formatDate, todayDateInput } from './format';
import {
  EMPTY_QUERY,
  collectTags,
  filterJobs,
  hasActiveFilters,
  inferLevel,
  inferWorkModel,
  isRelevantCategory,
  mapRemotiveJob,
  mapRemotivePayload,
  mergeJobs,
  sortJobs,
  tagsInJobs,
  type RemotiveJob,
} from './jobs';
import { nextStatus } from './labels';
import { sanitizeHtml, toSummary } from './sanitize';
import {
  APPLICATIONS_KEY,
  THEME_KEY,
  applyTheme,
  loadApplications,
  loadTheme,
  readStorage,
  saveApplications,
} from './storage';
import { monogram, normalize, savedLabel } from './text';
import type { Application, Job } from './types';

const now = new Date('2026-11-30T15:00:00.000Z');

function sample(overrides: Partial<RemotiveJob> = {}): RemotiveJob {
  return {
    id: 42,
    url: 'https://remotive.com/remote-jobs/software-dev/react-42',
    title: 'Senior React Engineer',
    company_name: ' Northwind ',
    category: 'Software Development',
    tags: ['react', 'typescript', 'javascript'],
    publication_date: '2026-11-29T10:00:00',
    candidate_required_location: 'Worldwide',
    salary: 'USD 80k',
    description: '<p>Build UI.</p><script>alert(1)</script>',
    ...overrides,
  };
}

function example(id: string): Job {
  const job = EXAMPLE_JOBS.find((item) => item.id === id);
  if (!job) throw new Error(`exemplo ausente: ${id}`);
  return job;
}

function stored(overrides: Partial<Application> = {}): Application {
  return {
    jobId: 'ex-node-pleno',
    status: 'salva',
    notes: '',
    savedAt: now.toISOString(),
    updatedAt: now.toISOString(),
    appliedAt: null,
    interviewAt: null,
    ...overrides,
  };
}

describe('vagas', () => {
  it('marca o conjunto local como exemplo e cobre os filtros pedidos', () => {
    expect(EXAMPLE_JOBS.every((job) => job.source === 'exemplo')).toBe(true);
    expect(EXAMPLE_JOBS.every((job) => job.descriptionHtml.includes('não é uma oportunidade real'))).toBe(true);

    const models = new Set(EXAMPLE_JOBS.map((job) => job.workModel));
    const levels = new Set(EXAMPLE_JOBS.map((job) => job.level));
    const tags = new Set(EXAMPLE_JOBS.flatMap((job) => job.tags));

    expect(models).toEqual(new Set(['remoto', 'hibrido', 'presencial']));
    expect(levels).toEqual(new Set(['junior', 'pleno', 'senior']));
    for (const tag of ['Angular', 'React', 'Vue', 'Suporte']) {
      expect(tags.has(tag)).toBe(true);
    }
  });

  it('filtra por texto, modelo, senioridade e tecnologia ao mesmo tempo', () => {
    const results = filterJobs(EXAMPLE_JOBS, {
      query: 'são paulo',
      workModel: 'hibrido',
      level: 'senior',
      tag: 'Angular',
    });

    expect(results.map((job) => job.id)).toEqual(['ex-front-senior']);
  });

  it('ignora acentos e maiúsculas na busca e devolve vazio quando nada combina', () => {
    const results = filterJobs(EXAMPLE_JOBS, {
      query: 'florianopolis',
      workModel: 'todos',
      level: 'todos',
      tag: 'todas',
    });
    expect(results.map((job) => job.company)).toEqual(['Casa do Commit']);

    expect(filterJobs(EXAMPLE_JOBS, { ...EMPTY_QUERY, query: 'NODE' }).map((job) => job.id)).toContain('ex-node-pleno');
    expect(filterJobs(EXAMPLE_JOBS, { ...EMPTY_QUERY, query: 'cargo inexistente' })).toEqual([]);
    expect(filterJobs(EXAMPLE_JOBS, EMPTY_QUERY)).toHaveLength(EXAMPLE_JOBS.length);
  });

  it('sabe quando algum filtro está ativo, inclusive busca só com espaço', () => {
    expect(hasActiveFilters(EMPTY_QUERY)).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_QUERY, query: '   ' })).toBe(false);
    expect(hasActiveFilters({ ...EMPTY_QUERY, query: 'vue' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_QUERY, workModel: 'remoto' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_QUERY, level: 'junior' })).toBe(true);
    expect(hasActiveFilters({ ...EMPTY_QUERY, tag: 'Vue' })).toBe(true);
  });

  it('infere senioridade e modelo e descarta categoria fora de TI', () => {
    expect(inferLevel('Junior Vue Developer')).toBe('junior');
    expect(inferLevel('Developer JR')).toBe('junior');
    expect(inferLevel('estagiário de TI')).toBe('junior');
    expect(inferLevel('Tech Lead')).toBe('senior');
    expect(inferLevel('Staff Engineer')).toBe('senior');
    expect(inferLevel('Backend Engineer')).toBe('pleno');
    expect(inferLevel('Desenvolvedor pleno')).toBe('pleno');
    expect(inferWorkModel('Hybrid designer', 'Brazil')).toBe('hibrido');
    expect(inferWorkModel('Dev', 'On-site Lisbon')).toBe('presencial');
    expect(inferWorkModel('Dev', 'Hibrido — BH')).toBe('hibrido');
    expect(inferWorkModel('Dev', 'Worldwide')).toBe('remoto');
    expect(isRelevantCategory('  Software Development ')).toBe(true);
    expect(isRelevantCategory('HR')).toBe(false);
    expect(mapRemotiveJob(sample({ category: 'Marketing', title: 'Writer' }))).toBeNull();
  });

  it('rejeita vaga incompleta e preenche o que a Remotive omitiu', () => {
    expect(mapRemotiveJob(sample({ title: '  ' }))).toBeNull();
    expect(mapRemotiveJob(sample({ company_name: '' }))).toBeNull();
    expect(mapRemotiveJob(sample({ id: undefined }))).toBeNull();

    const blank = mapRemotiveJob(
      sample({
        description: '   ',
        salary: '   ',
        url: '   ',
        publication_date: undefined,
        candidate_required_location: '',
        title: 'Hybrid Support Engineer',
        category: 'Customer Service',
        tags: [],
      }),
    );
    expect(blank).toMatchObject({
      salary: null,
      url: null,
      publishedAt: '1970-01-01',
      location: 'Remoto',
      workModel: 'hibrido',
      summary: 'A Remotive não enviou uma descrição para esta vaga.',
    });
    expect(blank?.tags).toContain('Suporte');
  });

  it('mapeia uma vaga da Remotive e sanitiza a descrição no resumo', () => {
    const job = mapRemotiveJob(sample());
    expect(job).toMatchObject({
      id: 'remotive-42',
      company: 'Northwind',
      workModel: 'remoto',
      level: 'senior',
      source: 'remotive',
      url: 'https://remotive.com/remote-jobs/software-dev/react-42',
    });
    expect(job?.tags).toEqual(['React', 'TypeScript', 'JavaScript']);
    expect(job?.summary).toBe('Build UI.');
    expect(job?.summary).not.toContain('alert');

    const payload = mapRemotivePayload({
      jobs: [sample(), sample({ id: 7, category: 'Sales', title: 'Account Executive' })],
    });
    expect(payload).toHaveLength(1);
    expect(mapRemotivePayload({})).toEqual([]);
  });

  it('limita o payload a 40 vagas e junta com o exemplo sem duplicar', () => {
    const jobs = Array.from({ length: 41 }, (_, index) => sample({ id: index + 1, title: `Engineer ${index + 1}` }));
    const mapped = mapRemotivePayload({ jobs });
    expect(mapped).toHaveLength(40);
    expect(mapped.some((job) => job.id === 'remotive-41')).toBe(false);

    const remote = mapRemotiveJob(sample({ publication_date: '2026-12-01T00:00:00' }));
    if (!remote) throw new Error('mapeamento');
    const merged = mergeJobs([remote, remote], EXAMPLE_JOBS);
    expect(merged.filter((job) => job.id === remote.id)).toHaveLength(1);
    expect(merged[0]?.id).toBe(remote.id);
    expect(merged).toHaveLength(EXAMPLE_JOBS.length + 1);
    expect(mergeJobs([], EXAMPLE_JOBS)).toEqual(sortJobs(EXAMPLE_JOBS));
  });

  it('ordena por data e, no empate, pelo título em português', () => {
    const base = example('ex-node-pleno');
    const ordered = sortJobs([
      { ...base, id: 'a', title: 'Zebra', publishedAt: '2026-01-01' },
      { ...base, id: 'b', title: 'Águia', publishedAt: '2026-01-01' },
      { ...base, id: 'c', title: 'Meio', publishedAt: '2026-02-01' },
    ]);
    expect(ordered.map((job) => job.id)).toEqual(['c', 'b', 'a']);
  });

  it('junta tags do título, limita a quatro e lista as que existem nas vagas', () => {
    expect(collectTags('React Vue Angular TypeScript Node.js Java', [], '')).toEqual([
      'React',
      'Vue',
      'Angular',
      'TypeScript',
    ]);
    expect(collectTags('Generalist', [], 'Customer Service')).toEqual(['Suporte']);

    const tags = tagsInJobs(EXAMPLE_JOBS);
    expect(tags[0]).toBe('Angular');
    expect(tags).toContain('Suporte');
    expect(tagsInJobs([])).toEqual([]);
    expect(
      tagsInJobs([{ ...example('ex-node-pleno'), tags: ['React', 'Zig', 'Angular'] }]),
    ).toEqual(['Angular', 'React', 'Zig']);
  });
});

describe('candidaturas', () => {
  it('salva, avança, edita e conta por status', () => {
    let applications = rememberJob([], 'ex-vue-junior', now);
    applications = advanceApplication(applications, 'ex-vue-junior', now);
    expect(applications).toEqual([
      expect.objectContaining({ status: 'aplicada', appliedAt: '2026-11-30' }),
    ]);

    applications = replaceApplication(
      applications,
      'ex-vue-junior',
      { status: 'entrevista', notes: '  Levar portfólio  ', appliedAt: '2026-11-30', interviewAt: '2026-12-02' },
      now,
    );
    expect(applications).toEqual([
      expect.objectContaining({
        status: 'entrevista',
        notes: 'Levar portfólio',
        interviewAt: '2026-12-02',
      }),
    ]);
    expect(countByStatus(applications).entrevista).toBe(1);
    expect(findApplication(applications, 'ex-vue-junior')?.status).toBe('entrevista');
    expect(findApplication(applications, 'nao-existe')).toBeUndefined();
  });

  it('não duplica uma vaga já salva e rejeita JSON inválido', () => {
    const once = rememberJob([], 'ex-java-pleno', now);
    expect(rememberJob(once, 'ex-java-pleno', now)).toBe(once);
    expect(parseApplications('não é json')).toEqual([]);
    expect(parseApplications(null)).toEqual([]);
    expect(parseApplications('{"jobId":"x"}')).toEqual([]);
    expect(parseApplications(JSON.stringify([{ jobId: 1 }]))).toEqual([]);
  });

  it('mantém o que é válido no meio de um JSON misturado', () => {
    const valid = stored();
    expect(parseApplications(JSON.stringify([valid, { jobId: 1 }, null, 'x']))).toEqual([valid]);
  });

  it('valida ordem das datas e o tamanho das anotações', () => {
    expect(
      applicationErrors({ notes: 'ok', appliedAt: '2026-12-02', interviewAt: '2026-12-01' }),
    ).toContain('A data da entrevista não pode ser anterior à data da candidatura.');
    expect(applicationErrors({ notes: 'a'.repeat(2001), appliedAt: '', interviewAt: '' })).toEqual([
      'Anotações podem ter no máximo 2000 caracteres.',
    ]);
    expect(applicationErrors({ notes: 'a'.repeat(2000), appliedAt: '', interviewAt: '' })).toEqual([]);
    expect(applicationErrors({ notes: 'ok', appliedAt: '', interviewAt: '' })).toEqual([]);
    expect(applicationErrors({ notes: '', appliedAt: '', interviewAt: '2026-12-01' })).toEqual([]);
    expect(applicationErrors({ notes: '', appliedAt: '2026-12-01', interviewAt: '2026-12-01' })).toEqual([]);
  });

  it('avança até a oferta, não passa disso e não troca a data em que aplicou', () => {
    expect(nextStatus('salva')).toBe('aplicada');
    expect(nextStatus('aplicada')).toBe('entrevista');
    expect(nextStatus('entrevista')).toBe('oferta');
    expect(nextStatus('oferta')).toBeNull();
    expect(nextStatus('recusada')).toBeNull();

    let applications = rememberJob([], 'ex-node-pleno', now);
    applications = advanceApplication(applications, 'ex-node-pleno', now);
    applications = replaceApplication(
      applications,
      'ex-node-pleno',
      { status: 'aplicada', notes: '', appliedAt: '2026-11-01', interviewAt: '' },
      now,
    );
    const later = new Date('2026-12-05T12:00:00.000Z');
    applications = advanceApplication(applications, 'ex-node-pleno', later);
    expect(applications).toEqual([
      expect.objectContaining({ status: 'entrevista', appliedAt: '2026-11-01' }),
    ]);

    const oferta = replaceApplication(
      applications,
      'ex-node-pleno',
      { status: 'oferta', notes: 'ok', appliedAt: '2026-11-01', interviewAt: '2026-11-02' },
      now,
    );
    expect(advanceApplication(oferta, 'ex-node-pleno', later)).toEqual(oferta);
    expect(advanceApplication(oferta, 'nao-existe', later)).toEqual(oferta);
  });

  it('edita só a candidatura pedida e remove pelo id', () => {
    const applications = rememberJob(rememberJob([], 'a', now), 'b', now);
    const edited = replaceApplication(
      applications,
      'b',
      { status: 'recusada', notes: '  tchau  ', appliedAt: '', interviewAt: '' },
      now,
    );
    expect(findApplication(edited, 'b')).toMatchObject({
      status: 'recusada',
      notes: 'tchau',
      appliedAt: null,
      interviewAt: null,
    });
    expect(findApplication(edited, 'a')?.status).toBe('salva');
    expect(replaceApplication(applications, 'nao-existe', { status: 'oferta', notes: '', appliedAt: '', interviewAt: '' }, now)).toEqual(
      applications,
    );

    expect(removeApplication(applications, 'a').map((item) => item.jobId)).toEqual(['b']);
    expect(removeApplication(applications, 'nao-existe')).toEqual(applications);
  });

  it('conta, agrupa e compara com o maior status', () => {
    const empty = countByStatus([]);
    expect(empty).toEqual({ salva: 0, aplicada: 0, entrevista: 0, oferta: 0, recusada: 0 });
    expect(totalApplications(empty)).toBe(0);
    expect(shareOfMax(0, empty)).toBe(0);

    const counts = countByStatus([
      stored({ jobId: '1', status: 'salva' }),
      stored({ jobId: '2', status: 'salva' }),
      stored({ jobId: '3', status: 'oferta' }),
    ]);
    expect(totalApplications(counts)).toBe(3);
    expect(shareOfMax(2, counts)).toBe(100);
    expect(shareOfMax(1, counts)).toBe(50);

    const groups = applicationsByStatus([
      stored({ jobId: 'old', updatedAt: '2026-11-01T00:00:00.000Z' }),
      stored({ jobId: 'new', updatedAt: '2026-11-20T00:00:00.000Z' }),
      stored({ jobId: 'oferta', status: 'oferta' }),
    ]);
    expect(groups.salva.map((item) => item.jobId)).toEqual(['new', 'old']);
    expect(groups.oferta.map((item) => item.jobId)).toEqual(['oferta']);
    expect(groups.entrevista).toEqual([]);
  });
});

describe('texto seguro e datas', () => {
  it('remove script e bloqueia javascript: em links', () => {
    const clean = sanitizeHtml(
      '<p>Olá <strong>mundo</strong></p><script>alert(1)</script><a href="javascript:alert(1)">x</a><a href="https://remotive.com">Remotive</a>',
    );
    expect(clean).toContain('<p>Olá <strong>mundo</strong></p>');
    expect(clean).not.toContain('script');
    expect(clean).not.toContain('javascript:');
    expect(clean).toContain('href="https://remotive.com"');
  });

  it('descarta o que não é conteúdo e escapa o endereço', () => {
    expect(sanitizeHtml('')).toBe('');
    expect(sanitizeHtml('   ')).toBe('');
    expect(sanitizeHtml('<div>oi</div><iframe src="https://evil.test"></iframe>')).toBe('oi');
    expect(sanitizeHtml('linha<br>nova')).toBe('linha<br>nova');
    expect(sanitizeHtml('<p onclick="alert(1)">ok</p>')).toBe('<p>ok</p>');
    expect(sanitizeHtml('<a href="https://remotive.com?a=1&b=2">link</a>')).toContain(
      'href="https://remotive.com?a=1&amp;b=2"',
    );
  });

  it('resume texto longo e deixa o curto inteiro', () => {
    expect(toSummary('<p>Curto &amp; claro</p>')).toBe('Curto & claro');
    const summary = toSummary(`<p>${'palavra '.repeat(80)}</p>`, 220);
    expect(summary.endsWith('…')).toBe(true);
    expect(summary.length).toBeLessThanOrEqual(221);
    expect(summary).not.toContain('<');
  });

  it('formata data de calendário sem voltar um dia', () => {
    expect(formatDate('2026-11-18')).toContain('18');
    expect(formatDate('2026-11-18')).toContain('2026');
    const late = formatDate('2026-11-18T23:30:00.000Z');
    expect(late).toContain('18');
    expect(late).not.toContain('17');
    expect(formatDate('sem-data')).toBe('sem-data');
  });

  it('usa o dia local no input de data', () => {
    expect(todayDateInput(new Date(2026, 10, 30, 15, 0, 0))).toBe('2026-11-30');
  });

  it('normaliza texto, monograma e o plural de salvas', () => {
    expect(normalize('São Paulo')).toBe('sao paulo');
    expect(monogram('  ')).toBe('?');
    expect(monogram('ácme')).toBe('Á');
    expect(savedLabel(0)).toBe('0 salvas');
    expect(savedLabel(1)).toBe('1 salva');
    expect(savedLabel(4)).toBe('4 salvas');
  });
});

describe('tipo da candidatura', () => {
  it('aceita o formato persistido', () => {
    const item = stored();
    expect(parseApplications(JSON.stringify([item]))).toEqual([item]);
  });
});

describe('persistência local', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    localStorage.clear();
    document.documentElement.classList.remove('dark');
  });

  it('grava e relê candidaturas', () => {
    const applications = rememberJob([], 'ex-node-pleno', now);
    saveApplications(applications);
    expect(localStorage.getItem(APPLICATIONS_KEY)).toBe(JSON.stringify(applications));
    expect(loadApplications()).toEqual(applications);
  });

  it('ignora falha de leitura e de escrita', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('negado');
    });
    expect(loadApplications()).toEqual([]);
    expect(readStorage(THEME_KEY)).toBeNull();
    vi.restoreAllMocks();

    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('quota');
    });
    expect(() => saveApplications(rememberJob([], 'ex-node-pleno', now))).not.toThrow();
    expect(() => applyTheme('dark')).not.toThrow();
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('escolhe o tema salvo, a classe do documento ou a preferência do sistema', () => {
    localStorage.setItem(THEME_KEY, 'dark');
    expect(loadTheme()).toBe('dark');

    localStorage.setItem(THEME_KEY, 'azul');
    document.documentElement.classList.add('dark');
    expect(loadTheme()).toBe('dark');

    document.documentElement.classList.remove('dark');
    localStorage.removeItem(THEME_KEY);
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: true }));
    expect(loadTheme()).toBe('dark');

    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({ matches: false }));
    expect(loadTheme()).toBe('light');

    applyTheme('light');
    expect(localStorage.getItem(THEME_KEY)).toBe('light');
    expect(document.documentElement.classList.contains('dark')).toBe(false);
  });
});
