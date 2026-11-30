import { FILTER_TAGS, LEVEL_LABEL, WORK_LABEL } from './labels';
import { toSummary } from './sanitize';
import { normalize } from './text';
import type { Job, JobQuery, Level, WorkModel } from './types';

export interface RemotiveJob {
  id: number;
  url?: string;
  title?: string;
  company_name?: string;
  category?: string;
  tags?: string[];
  job_type?: string;
  publication_date?: string;
  candidate_required_location?: string;
  salary?: string;
  description?: string;
}

export interface RemotivePayload {
  jobs?: RemotiveJob[];
}

const IT_CATEGORIES = new Set([
  'software development',
  'information technology',
  'data and analytics',
  'devops / sysadmin',
  'quality assurance',
  'product',
  'customer service',
]);

const TAG_RULES: { pattern: RegExp; tag: string }[] = [
  { pattern: /^angular(?:js)?$/, tag: 'Angular' },
  { pattern: /^react(?:js|\.js)?$/, tag: 'React' },
  { pattern: /^vue(?:\.?js)?$/, tag: 'Vue' },
  { pattern: /^typescript$/, tag: 'TypeScript' },
  { pattern: /^node(?:\.?js)?$/, tag: 'Node.js' },
  { pattern: /^(?:suporte|support|helpdesk|customer support|customer service|it support)$/, tag: 'Suporte' },
  { pattern: /^python$/, tag: 'Python' },
  { pattern: /^java$/, tag: 'Java' },
  { pattern: /^(?:\.net|dotnet|csharp|c#)$/, tag: '.NET' },
  { pattern: /^(?:golang|go)$/, tag: 'Go' },
  { pattern: /^php$/, tag: 'PHP' },
  { pattern: /^ruby$/, tag: 'Ruby' },
  { pattern: /^rails$/, tag: 'Rails' },
  { pattern: /^(?:aws|azure|gcp)$/, tag: 'Cloud' },
  { pattern: /^docker$/, tag: 'Docker' },
  { pattern: /^(?:kubernetes|k8s)$/, tag: 'Kubernetes' },
  { pattern: /^sql$/, tag: 'SQL' },
  { pattern: /^(?:javascript|js)$/, tag: 'JavaScript' },
];

export const EMPTY_QUERY: JobQuery = {
  query: '',
  workModel: 'todos',
  level: 'todos',
  tag: 'todas',
};

export function isRelevantCategory(category: string): boolean {
  return IT_CATEGORIES.has(category.trim().toLowerCase());
}

export function inferLevel(title: string): Level {
  const text = normalize(title);
  if (/\b(junior|jr|estagio|estagiario|intern|trainee)\b/.test(text)) return 'junior';
  if (/\b(senior|sr|staff|principal|lead|especialista)\b/.test(text)) return 'senior';
  if (/\b(pleno|mid|middle)\b/.test(text)) return 'pleno';
  return 'pleno';
}

export function inferWorkModel(title: string, location: string): WorkModel {
  const text = normalize(`${title} ${location}`);
  if (/\b(hybrid|hibrido)\b/.test(text)) return 'hibrido';
  if (/\b(on-site|onsite|presencial)\b/.test(text)) return 'presencial';
  return 'remoto';
}

function addTag(tags: string[], tag: string): void {
  if (!tags.includes(tag)) tags.push(tag);
}

export function collectTags(title: string, rawTags: string[], category: string): string[] {
  const tags: string[] = [];
  const tokens = [...rawTags, ...title.split(/[^A-Za-z0-9#+.]+/)];

  for (const token of tokens) {
    const key = token.trim().toLowerCase();
    if (!key) continue;
    for (const rule of TAG_RULES) {
      if (rule.pattern.test(key)) addTag(tags, rule.tag);
    }
  }

  const titleKey = normalize(title);
  if (titleKey.includes('angular')) addTag(tags, 'Angular');
  if (/\breact\b/.test(titleKey)) addTag(tags, 'React');
  if (/\bvue\b/.test(titleKey)) addTag(tags, 'Vue');
  if (titleKey.includes('typescript')) addTag(tags, 'TypeScript');
  if (/\bnode(?:\.?js)?\b/.test(titleKey)) addTag(tags, 'Node.js');
  if (/\bjava\b/.test(titleKey)) addTag(tags, 'Java');
  if (titleKey.includes('python')) addTag(tags, 'Python');
  if (normalize(category) === 'customer service') addTag(tags, 'Suporte');

  return tags.slice(0, 4);
}

export function mapRemotiveJob(item: RemotiveJob): Job | null {
  const category = item.category ?? '';
  if (!isRelevantCategory(category)) return null;

  const title = item.title?.trim() ?? '';
  const company = item.company_name?.trim() ?? '';
  if (!title || !company || typeof item.id !== 'number') return null;

  const descriptionHtml = item.description?.trim()
    ? item.description
    : '<p>A Remotive não enviou uma descrição para esta vaga.</p>';
  const location = item.candidate_required_location?.trim() || 'Remoto';

  return {
    id: `remotive-${item.id}`,
    title,
    company,
    location,
    workModel: inferWorkModel(title, location),
    level: inferLevel(title),
    tags: collectTags(title, item.tags ?? [], category),
    salary: item.salary?.trim() ? item.salary.trim() : null,
    descriptionHtml,
    summary: toSummary(descriptionHtml),
    url: item.url?.trim() || null,
    publishedAt: item.publication_date?.trim() || '1970-01-01',
    source: 'remotive',
  };
}

export function mapRemotivePayload(payload: RemotivePayload): Job[] {
  const mapped: Job[] = [];
  for (const item of payload.jobs ?? []) {
    const job = mapRemotiveJob(item);
    if (job) mapped.push(job);
  }
  return mapped.slice(0, 40);
}

export function sortJobs(jobs: Job[]): Job[] {
  return [...jobs].sort((a, b) => {
    const byDate = b.publishedAt.localeCompare(a.publishedAt);
    if (byDate !== 0) return byDate;
    return a.title.localeCompare(b.title, 'pt-BR');
  });
}

export function mergeJobs(remote: Job[], examples: Job[]): Job[] {
  const seen = new Set<string>();
  const merged: Job[] = [];
  for (const job of [...remote, ...examples]) {
    if (seen.has(job.id)) continue;
    seen.add(job.id);
    merged.push(job);
  }
  return sortJobs(merged);
}

export function filterJobs(jobs: Job[], query: JobQuery): Job[] {
  const needle = normalize(query.query.trim());

  return jobs.filter((job) => {
    if (query.workModel !== 'todos' && job.workModel !== query.workModel) return false;
    if (query.level !== 'todos' && job.level !== query.level) return false;
    if (query.tag !== 'todas' && !job.tags.includes(query.tag)) return false;
    if (!needle) return true;

    const haystack = normalize(
      [job.title, job.company, job.location, job.summary, job.tags.join(' '), WORK_LABEL[job.workModel], LEVEL_LABEL[job.level]].join(
        ' ',
      ),
    );
    return haystack.includes(needle);
  });
}

export function tagsInJobs(jobs: Job[]): string[] {
  const present = new Set<string>();
  for (const job of jobs) {
    for (const tag of job.tags) present.add(tag);
  }

  const known = FILTER_TAGS.filter((tag) => present.has(tag));
  const knownSet = new Set<string>(FILTER_TAGS);
  const extras: string[] = [];
  for (const tag of present) {
    if (!knownSet.has(tag)) extras.push(tag);
  }
  extras.sort((a, b) => a.localeCompare(b, 'pt-BR'));
  return [...known, ...extras];
}

export function hasActiveFilters(query: JobQuery): boolean {
  return Boolean(query.query.trim()) || query.workModel !== 'todos' || query.level !== 'todos' || query.tag !== 'todas';
}
