import { describe, expect, it } from 'vitest';
import {
  advanceApplication,
  applicationErrors,
  countByStatus,
  parseApplications,
  rememberJob,
  replaceApplication,
} from './applications';
import { EXAMPLE_JOBS } from './example-jobs';
import { formatDate } from './format';
import { filterJobs, inferLevel, mapRemotiveJob, mapRemotivePayload, tagsInJobs, type RemotiveJob } from './jobs';
import { sanitizeHtml } from './sanitize';
import type { Application } from './types';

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

  it('ignora acentos na busca', () => {
    const results = filterJobs(EXAMPLE_JOBS, {
      query: 'florianopolis',
      workModel: 'todos',
      level: 'todos',
      tag: 'todas',
    });
    expect(results.map((job) => job.company)).toEqual(['Casa do Commit']);
  });

  it('infere senioridade e descarta categoria fora de TI', () => {
    expect(inferLevel('Junior Vue Developer')).toBe('junior');
    expect(inferLevel('Tech Lead')).toBe('senior');
    expect(inferLevel('Backend Engineer')).toBe('pleno');
    expect(mapRemotiveJob(sample({ category: 'Marketing', title: 'Writer' }))).toBeNull();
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
  });

  it('oferece as tags que existem nas vagas, com Angular antes de extras', () => {
    const tags = tagsInJobs(EXAMPLE_JOBS);
    expect(tags[0]).toBe('Angular');
    expect(tags).toContain('Suporte');
  });
});

describe('candidaturas', () => {
  it('salva, avança, edita e conta por status', () => {
    let applications = rememberJob([], 'ex-vue-junior', now);
    applications = advanceApplication(applications, 'ex-vue-junior', now);
    expect(applications[0]).toMatchObject({ status: 'aplicada', appliedAt: '2026-11-30' });

    applications = replaceApplication(
      applications,
      'ex-vue-junior',
      { status: 'entrevista', notes: '  Levar portfólio  ', appliedAt: '2026-11-30', interviewAt: '2026-12-02' },
      now,
    );
    expect(applications[0]).toMatchObject({
      status: 'entrevista',
      notes: 'Levar portfólio',
      interviewAt: '2026-12-02',
    });
    expect(countByStatus(applications).entrevista).toBe(1);
  });

  it('não duplica uma vaga já salva e rejeita JSON inválido', () => {
    const once = rememberJob([], 'ex-java-pleno', now);
    expect(rememberJob(once, 'ex-java-pleno', now)).toHaveLength(1);
    expect(parseApplications('não é json')).toEqual([]);
    expect(parseApplications(JSON.stringify([{ jobId: 1 }]))).toEqual([]);
  });

  it('valida ordem das datas e o tamanho das anotações', () => {
    expect(
      applicationErrors({ notes: 'ok', appliedAt: '2026-12-02', interviewAt: '2026-12-01' }),
    ).toContain('A data da entrevista não pode ser anterior à data da candidatura.');
    expect(applicationErrors({ notes: 'a'.repeat(2001), appliedAt: '', interviewAt: '' })).toHaveLength(1);
    expect(applicationErrors({ notes: 'ok', appliedAt: '', interviewAt: '' })).toEqual([]);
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

  it('formata data de calendário sem voltar um dia', () => {
    expect(formatDate('2026-11-18')).toContain('18');
    expect(formatDate('2026-11-18')).toContain('2026');
  });
});

describe('tipo da candidatura', () => {
  it('aceita o formato persistido', () => {
    const stored: Application = {
      jobId: 'ex-node-pleno',
      status: 'salva',
      notes: '',
      savedAt: now.toISOString(),
      updatedAt: now.toISOString(),
      appliedAt: null,
      interviewAt: null,
    };
    expect(parseApplications(JSON.stringify([stored]))).toEqual([stored]);
  });
});
