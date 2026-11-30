<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { formatDate } from '@/domain/format'
import { LEVEL_LABEL, WORK_LABEL } from '@/domain/labels'
import { monogram } from '@/domain/text'
import type { Job } from '@/domain/types'

defineProps<{ job: Job; saved: boolean }>()
const emit = defineEmits<{ save: [jobId: string] }>()
</script>

<template>
  <article class="card flex flex-col gap-4 p-5 sm:flex-row" :aria-label="`${job.title} na ${job.company}`">
    <div class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink font-display text-xl text-paper" aria-hidden="true">
      {{ monogram(job.company) }}
    </div>
    <div class="min-w-0 flex-1">
      <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
        <span class="font-medium">{{ job.company }}</span>
        <span aria-hidden="true" class="text-muted">·</span>
        <span class="text-muted">{{ job.location }}</span>
        <span v-if="job.source === 'exemplo'" class="badge-exemplo">Exemplo</span>
      </div>
      <h2 class="mt-1 font-display text-2xl leading-tight sm:text-[1.7rem]">
        <RouterLink :to="`/vagas/${job.id}`" class="text-ink no-underline hover:text-accent">{{ job.title }}</RouterLink>
      </h2>
      <ul class="mt-3 flex flex-wrap gap-2">
        <li class="pill pill-accent">{{ WORK_LABEL[job.workModel] }}</li>
        <li class="pill">{{ LEVEL_LABEL[job.level] }}</li>
        <li v-for="tag in job.tags" :key="tag" class="pill">{{ tag }}</li>
      </ul>
      <p class="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{{ job.summary }}</p>
    </div>
    <div class="flex items-center justify-between gap-3 sm:w-44 sm:flex-col sm:items-end">
      <time class="text-xs text-muted" :datetime="job.publishedAt">{{ formatDate(job.publishedAt) }}</time>
      <div class="flex flex-wrap justify-end gap-2">
        <RouterLink :to="`/vagas/${job.id}`" class="btn">Detalhes</RouterLink>
        <RouterLink v-if="saved" :to="`/candidaturas?vaga=${job.id}`" class="btn">Ver candidatura</RouterLink>
        <button v-else type="button" class="btn btn-primary" @click="emit('save', job.id)">Salvar</button>
      </div>
    </div>
  </article>
</template>
