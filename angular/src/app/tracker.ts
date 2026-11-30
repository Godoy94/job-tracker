import { Injectable, computed, effect, signal } from '@angular/core';
import {
  advanceApplication,
  countByStatus,
  rememberJob,
  removeApplication,
  replaceApplication,
  totalApplications,
} from './domain/applications';
import { EXAMPLE_JOBS } from './domain/example-jobs';
import { mapRemotivePayload, mergeJobs, sortJobs, type RemotivePayload } from './domain/jobs';
import { REMOTIVE_URL, applyTheme, loadApplications, loadTheme, saveApplications } from './domain/storage';
import type { ApplicationDraft, Job, SourceState, Theme } from './domain/types';

@Injectable({ providedIn: 'root' })
export class Tracker {
  readonly jobs = signal<Job[]>(sortJobs(EXAMPLE_JOBS));
  readonly source = signal<SourceState>('carregando');
  readonly applications = signal(loadApplications());
  readonly theme = signal<Theme>(loadTheme());
  readonly counts = computed(() => countByStatus(this.applications()));
  readonly total = computed(() => totalApplications(this.counts()));

  private remotePromise: Promise<void> | null = null;

  constructor() {
    effect(() => {
      saveApplications(this.applications());
    });
    effect(() => {
      applyTheme(this.theme());
    });
    void this.ensureRemoteJobs();
  }

  ensureRemoteJobs(): Promise<void> {
    this.remotePromise ??= this.fetchRemoteJobs();
    return this.remotePromise;
  }

  private async fetchRemoteJobs(): Promise<void> {
    try {
      const response = await fetch(REMOTIVE_URL);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const payload = (await response.json()) as RemotivePayload;
      const remote = mapRemotivePayload(payload);
      if (remote.length === 0) throw new Error('sem vagas de TI');
      this.jobs.set(mergeJobs(remote, EXAMPLE_JOBS));
      this.source.set('remotive');
    } catch {
      this.jobs.set(sortJobs(EXAMPLE_JOBS));
      this.source.set('exemplo');
    }
  }

  save(jobId: string, now = new Date()): void {
    this.applications.update((current) => rememberJob(current, jobId, now));
  }

  advance(jobId: string, now = new Date()): void {
    this.applications.update((current) => advanceApplication(current, jobId, now));
  }

  edit(jobId: string, draft: ApplicationDraft, now = new Date()): void {
    this.applications.update((current) => replaceApplication(current, jobId, draft, now));
  }

  discard(jobId: string): void {
    this.applications.update((current) => removeApplication(current, jobId));
  }

  toggleTheme(): void {
    this.theme.update((theme) => (theme === 'dark' ? 'light' : 'dark'));
  }

  jobById(jobId: string): Job | undefined {
    return this.jobs().find((job) => job.id === jobId);
  }
}
