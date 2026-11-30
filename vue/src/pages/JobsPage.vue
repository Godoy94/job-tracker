<script setup lang="ts">
import { computed, ref } from 'vue'
import JobCard from '@/components/JobCard.vue'
import JobFilters from '@/components/JobFilters.vue'
import SourceNote from '@/components/SourceNote.vue'
import { EMPTY_QUERY, filterJobs, tagsInJobs } from '@/domain/jobs'
import type { JobQuery } from '@/domain/types'
import { useTrackerStore } from '@/stores/tracker'

const store = useTrackerStore()
const filters = ref<JobQuery>({ ...EMPTY_QUERY })
const savedIds = computed(() => new Set(store.applications.map((item) => item.jobId)))
const results = computed(() => filterJobs(store.jobs, filters.value))
const tags = computed(() => tagsInJobs(store.jobs))
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 pb-8">
    <section class="pb-6 pt-8 sm:pt-12">
      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Quadro de vagas de TI</p>
      <h1 class="mt-3 max-w-3xl font-display text-4xl leading-[1.08] sm:text-6xl">
        Ache a vaga. Não perca o fio da candidatura.
      </h1>
      <p class="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
        Busque por tecnologia, modelo de trabalho e senioridade. Salve o que interessa e acompanhe cada etapa, da vaga
        salva à oferta.
      </p>
    </section>

    <JobFilters v-model="filters" :tags="tags" />

    <div class="mt-5 flex flex-wrap items-end justify-between gap-3">
      <SourceNote :source="store.source" />
      <p class="text-sm text-muted">
        <span class="font-medium text-ink">{{ results.length }}</span>
        {{ results.length === 1 ? 'vaga' : 'vagas' }}
      </p>
    </div>

    <p v-if="results.length === 0" class="card mt-4 px-5 py-10 text-center text-muted">
      Nenhuma vaga encontrada com esses filtros.
    </p>
    <div v-else class="mt-4 grid gap-3">
      <JobCard
        v-for="job in results"
        :key="job.id"
        :job="job"
        :saved="savedIds.has(job.id)"
        @save="store.saveJob"
      />
    </div>
  </div>
</template>
