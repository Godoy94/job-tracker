import { computed, onScopeDispose, ref, watch } from 'vue'
import { defineStore } from 'pinia'
import {
  advanceApplication,
  countByStatus,
  rememberJob,
  removeApplication,
  replaceApplication,
  totalApplications,
} from '@/domain/applications'
import { EXAMPLE_JOBS } from '@/domain/example-jobs'
import { mapRemotivePayload, mergeJobs, sortJobs, type RemotivePayload } from '@/domain/jobs'
import { REMOTIVE_URL, applyTheme, loadApplications, loadTheme, saveApplications } from '@/domain/storage'
import type { ApplicationDraft, Job, SourceState, Theme } from '@/domain/types'

export const useTrackerStore = defineStore('tracker', () => {
  const jobs = ref<Job[]>(sortJobs(EXAMPLE_JOBS))
  const source = ref<SourceState>('carregando')
  const applications = ref(loadApplications())
  const theme = ref<Theme>(loadTheme())
  let remotePromise: Promise<void> | null = null
  let alive = true

  onScopeDispose(() => {
    alive = false
  })

  const counts = computed(() => countByStatus(applications.value))
  const total = computed(() => totalApplications(counts.value))

  watch(applications, (value) => saveApplications(value), { deep: true })
  watch(theme, (value) => applyTheme(value), { immediate: true })

  async function fetchRemoteJobs(): Promise<void> {
    try {
      const response = await fetch(REMOTIVE_URL)
      if (!response.ok) throw new Error(`HTTP ${response.status}`)
      const payload = (await response.json()) as RemotivePayload
      const remote = mapRemotivePayload(payload)
      if (remote.length === 0) throw new Error('sem vagas de TI')
      if (!alive) return
      jobs.value = mergeJobs(remote, EXAMPLE_JOBS)
      source.value = 'remotive'
    } catch {
      if (!alive) return
      jobs.value = sortJobs(EXAMPLE_JOBS)
      source.value = 'exemplo'
    }
  }

  function ensureRemoteJobs(): Promise<void> {
    remotePromise ??= fetchRemoteJobs()
    return remotePromise
  }

  function saveJob(jobId: string, now = new Date()): void {
    applications.value = rememberJob(applications.value, jobId, now)
  }

  function advanceJob(jobId: string, now = new Date()): void {
    applications.value = advanceApplication(applications.value, jobId, now)
  }

  function editApplication(jobId: string, draft: ApplicationDraft, now = new Date()): void {
    applications.value = replaceApplication(applications.value, jobId, draft, now)
  }

  function discardApplication(jobId: string): void {
    applications.value = removeApplication(applications.value, jobId)
  }

  function toggleTheme(): void {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }

  void ensureRemoteJobs()

  return {
    jobs,
    source,
    applications,
    theme,
    counts,
    total,
    saveJob,
    advanceJob,
    editApplication,
    discardApplication,
    toggleTheme,
  }
})
