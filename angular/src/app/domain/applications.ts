import { STATUS_ORDER, nextStatus } from './labels';
import { todayDateInput } from './format';
import type { AppStatus, Application, ApplicationDraft } from './types';

const STATUSES = new Set<AppStatus>(STATUS_ORDER);

export function isStatus(value: unknown): value is AppStatus {
  return typeof value === 'string' && STATUSES.has(value as AppStatus);
}

export function isApplication(value: unknown): value is Application {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item['jobId'] === 'string' &&
    isStatus(item['status']) &&
    typeof item['notes'] === 'string' &&
    typeof item['savedAt'] === 'string' &&
    typeof item['updatedAt'] === 'string' &&
    (item['appliedAt'] === null || typeof item['appliedAt'] === 'string') &&
    (item['interviewAt'] === null || typeof item['interviewAt'] === 'string')
  );
}

export function parseApplications(raw: string | null): Application[] {
  if (!raw) return [];
  try {
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    return data.filter(isApplication);
  } catch {
    return [];
  }
}

export function rememberJob(applications: Application[], jobId: string, now: Date): Application[] {
  if (applications.some((item) => item.jobId === jobId)) return applications;
  const iso = now.toISOString();
  const created: Application = {
    jobId,
    status: 'salva',
    notes: '',
    savedAt: iso,
    updatedAt: iso,
    appliedAt: null,
    interviewAt: null,
  };
  return [created, ...applications];
}

export function advanceApplication(applications: Application[], jobId: string, now: Date): Application[] {
  const today = todayDateInput(now);
  const iso = now.toISOString();
  return applications.map((item) => {
    if (item.jobId !== jobId) return item;
    const status = nextStatus(item.status);
    if (!status) return item;
    return {
      ...item,
      status,
      updatedAt: iso,
      appliedAt: status === 'aplicada' && !item.appliedAt ? today : item.appliedAt,
    };
  });
}

export function replaceApplication(applications: Application[], jobId: string, draft: ApplicationDraft, now: Date): Application[] {
  return applications.map((item) => {
    if (item.jobId !== jobId) return item;
    return {
      ...item,
      status: draft.status,
      notes: draft.notes.trim(),
      appliedAt: draft.appliedAt || null,
      interviewAt: draft.interviewAt || null,
      updatedAt: now.toISOString(),
    };
  });
}

export function removeApplication(applications: Application[], jobId: string): Application[] {
  return applications.filter((item) => item.jobId !== jobId);
}

export function countByStatus(applications: Application[]): Record<AppStatus, number> {
  const counts: Record<AppStatus, number> = {
    salva: 0,
    aplicada: 0,
    entrevista: 0,
    oferta: 0,
    recusada: 0,
  };
  for (const item of applications) counts[item.status] += 1;
  return counts;
}

export function totalApplications(counts: Record<AppStatus, number>): number {
  return STATUS_ORDER.reduce((sum, status) => sum + counts[status], 0);
}

export function shareOfMax(count: number, counts: Record<AppStatus, number>): number {
  let max = 0;
  for (const status of STATUS_ORDER) {
    if (counts[status] > max) max = counts[status];
  }
  if (max === 0) return 0;
  return Math.round((count / max) * 100);
}

export function applicationsByStatus(applications: Application[]): Record<AppStatus, Application[]> {
  const groups: Record<AppStatus, Application[]> = {
    salva: [],
    aplicada: [],
    entrevista: [],
    oferta: [],
    recusada: [],
  };
  for (const item of applications) groups[item.status].push(item);
  for (const status of STATUS_ORDER) {
    groups[status].sort((left, right) => right.updatedAt.localeCompare(left.updatedAt));
  }
  return groups;
}

export function applicationErrors(draft: Pick<ApplicationDraft, 'notes' | 'appliedAt' | 'interviewAt'>): string[] {
  const errors: string[] = [];
  if (draft.notes.length > 2000) errors.push('Anotações podem ter no máximo 2000 caracteres.');
  if (draft.appliedAt && draft.interviewAt && draft.interviewAt < draft.appliedAt) {
    errors.push('A data da entrevista não pode ser anterior à data da candidatura.');
  }
  return errors;
}

export function findApplication(applications: Application[], jobId: string): Application | undefined {
  return applications.find((item) => item.jobId === jobId);
}
