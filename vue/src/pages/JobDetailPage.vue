<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute } from 'vue-router'
import { formatDate } from '@/domain/format'
import { LEVEL_LABEL, WORK_LABEL } from '@/domain/labels'
import { sanitizeHtml } from '@/domain/sanitize'
import { monogram } from '@/domain/text'
import { useTrackerStore } from '@/stores/tracker'

const route = useRoute()
const store = useTrackerStore()

const jobId = computed(() => (typeof route.params.id === 'string' ? route.params.id : ''))
const job = computed(() => store.jobs.find((item) => item.id === jobId.value))
const saved = computed(() => store.applications.some((item) => item.jobId === jobId.value))
const description = computed(() => (job.value ? sanitizeHtml(job.value.descriptionHtml) : ''))
</script>

<template>
  <p v-if="!job && store.source === 'carregando'" class="mx-auto max-w-6xl px-4 py-16 text-muted">Carregando vaga…</p>
  <div v-else-if="!job" class="mx-auto max-w-6xl px-4 py-16">
    <h1 class="font-display text-4xl">Vaga não encontrada</h1>
    <p class="mt-3 text-muted">Ela pode ter saído da lista ou o endereço está incompleto.</p>
    <RouterLink to="/" class="btn mt-6">Voltar às vagas</RouterLink>
  </div>
  <div v-else class="mx-auto max-w-6xl px-4 py-8">
    <RouterLink to="/" class="text-sm text-muted no-underline hover:underline">← Voltar às vagas</RouterLink>
    <div class="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <article class="card p-6 sm:p-8">
        <div class="flex items-start gap-4">
          <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink font-display text-2xl text-paper" aria-hidden="true">
            {{ monogram(job.company) }}
          </div>
          <div>
            <div class="flex flex-wrap items-center gap-2">
              <p class="text-sm text-muted">{{ job.company }} · {{ job.location }}</p>
              <span v-if="job.source === 'exemplo'" class="badge-exemplo">Exemplo</span>
            </div>
            <h1 class="mt-1 font-display text-4xl leading-tight">{{ job.title }}</h1>
          </div>
        </div>
        <ul class="mt-5 flex flex-wrap gap-2">
          <li class="pill pill-accent">{{ WORK_LABEL[job.workModel] }}</li>
          <li class="pill">{{ LEVEL_LABEL[job.level] }}</li>
          <li v-for="tag in job.tags" :key="tag" class="pill">{{ tag }}</li>
        </ul>
        <div class="prose mt-6 text-[0.98rem] leading-relaxed" v-html="description" />
      </article>
      <aside class="card space-y-4 p-6 lg:sticky lg:top-24">
        <dl class="space-y-3 text-sm">
          <div>
            <dt class="text-muted">Publicada em</dt>
            <dd class="font-medium">{{ formatDate(job.publishedAt) }}</dd>
          </div>
          <div>
            <dt class="text-muted">Faixa</dt>
            <dd class="font-medium">{{ job.salary ?? 'Não informada' }}</dd>
          </div>
          <div>
            <dt class="text-muted">Fonte</dt>
            <dd class="font-medium">{{ job.source === 'exemplo' ? 'Conjunto de exemplo' : 'Remotive' }}</dd>
          </div>
        </dl>
        <RouterLink v-if="saved" :to="`/candidaturas?vaga=${job.id}`" class="btn w-full">Ver candidatura</RouterLink>
        <button v-else type="button" class="btn btn-primary w-full" @click="store.saveJob(job.id)">Salvar vaga</button>
        <a v-if="job.url" class="btn w-full" :href="job.url" target="_blank" rel="noopener noreferrer">Ver vaga na Remotive</a>
        <p v-else class="text-sm leading-relaxed text-muted">Vaga de exemplo — não há candidatura externa.</p>
      </aside>
    </div>
  </div>
</template>
