import { useEffect, useSyncExternalStore } from 'react';
import {
  advanceApplication,
  countByStatus,
  rememberJob,
  removeApplication,
  replaceApplication,
  totalApplications,
} from '../domain/applications';
import { EXAMPLE_JOBS } from '../domain/example-jobs';
import { mergeJobs, mapRemotivePayload, sortJobs, type RemotivePayload } from '../domain/jobs';
import { REMOTIVE_URL, applyTheme, loadApplications, loadTheme, saveApplications } from '../domain/storage';
import type { ApplicationDraft, Job, SourceState, Theme } from '../domain/types';

export interface TrackerSnapshot {
  jobs: Job[];
  source: SourceState;
  applications: ReturnType<typeof loadApplications>;
  theme: Theme;
}

const listeners = new Set<() => void>();
let remotePromise: Promise<void> | null = null;

function createInitial(): TrackerSnapshot {
  return {
    jobs: sortJobs(EXAMPLE_JOBS),
    source: 'carregando',
    applications: loadApplications(),
    theme: loadTheme(),
  };
}

let snapshot: TrackerSnapshot = createInitial();
applyTheme(snapshot.theme);

function emit(next: TrackerSnapshot): void {
  snapshot = next;
  saveApplications(snapshot.applications);
  applyTheme(snapshot.theme);
  for (const listener of listeners) listener();
}

function patch(partial: Partial<TrackerSnapshot>): void {
  emit({ ...snapshot, ...partial });
}

export function getSnapshot(): TrackerSnapshot {
  return snapshot;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function ensureRemoteJobs(): Promise<void> {
  if (!remotePromise) remotePromise = fetchRemoteJobs();
  return remotePromise;
}

async function fetchRemoteJobs(): Promise<void> {
  try {
    const response = await fetch(REMOTIVE_URL);
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const payload = (await response.json()) as RemotivePayload;
    const remote = mapRemotivePayload(payload);
    if (remote.length === 0) throw new Error('sem vagas de TI');
    patch({ jobs: mergeJobs(remote, EXAMPLE_JOBS), source: 'remotive' });
  } catch {
    patch({ jobs: sortJobs(EXAMPLE_JOBS), source: 'exemplo' });
  }
}

export function saveJob(jobId: string, now = new Date()): void {
  patch({ applications: rememberJob(snapshot.applications, jobId, now) });
}

export function advanceJob(jobId: string, now = new Date()): void {
  patch({ applications: advanceApplication(snapshot.applications, jobId, now) });
}

export function editApplication(jobId: string, draft: ApplicationDraft, now = new Date()): void {
  patch({ applications: replaceApplication(snapshot.applications, jobId, draft, now) });
}

export function discardApplication(jobId: string): void {
  patch({ applications: removeApplication(snapshot.applications, jobId) });
}

export function toggleTheme(): void {
  patch({ theme: snapshot.theme === 'dark' ? 'light' : 'dark' });
}

export function useTracker(): TrackerSnapshot {
  const state = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  useEffect(() => {
    void ensureRemoteJobs();
  }, []);
  return state;
}

export function useStats() {
  const state = useTracker();
  const counts = countByStatus(state.applications);
  return { counts, total: totalApplications(counts), applications: state.applications, jobs: state.jobs, theme: state.theme, source: state.source };
}

export function resetTrackerForTests(): void {
  remotePromise = null;
  snapshot = createInitial();
  applyTheme(snapshot.theme);
  for (const listener of listeners) listener();
}
