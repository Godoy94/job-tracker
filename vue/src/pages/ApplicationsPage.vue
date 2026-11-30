<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, useRoute, useRouter } from 'vue-router'
import ApplicationEditor from '@/components/ApplicationEditor.vue'
import { applicationsByStatus, shareOfMax } from '@/domain/applications'
import { formatDate } from '@/domain/format'
import { STATUS_HINT, STATUS_LABEL, STATUS_ORDER, nextStatus } from '@/domain/labels'
import type { ApplicationDraft } from '@/domain/types'
import { useTrackerStore } from '@/stores/tracker'

const store = useTrackerStore()
const route = useRoute()
const router = useRouter()
const groups = computed(() => applicationsByStatus(store.applications))
const editingId = computed(() => (typeof route.query.vaga === 'string' ? route.query.vaga : ''))
const editing = computed(() => store.applications.find((item) => item.jobId === editingId.value))
const editingJob = computed(() => store.jobs.find((job) => job.id === editingId.value))

function open(jobId: string) {
  void router.replace({ query: { vaga: jobId } })
}

function close() {
  void router.replace({ query: {} })
}

function save(draft: ApplicationDraft) {
  if (!editingId.value) return
  store.editApplication(editingId.value, draft)
  close()
}

function remove() {
  if (!editing.value) return
  store.discardApplication(editing.value.jobId)
  close()
}
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 py-8">
    <p class="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Seu trilho</p>
    <h1 class="mt-2 font-display text-4xl sm:text-5xl">Candidaturas</h1>
    <p class="mt-3 max-w-2xl text-muted">
      Mova cada vaga pelo quadro. Anote datas e o que ficou combinado em cada etapa. Tudo fica neste navegador.
    </p>

    <section class="mt-6" aria-label="Resumo por status">
      <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        <li v-for="status in STATUS_ORDER" :key="status" class="card p-4">
          <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ STATUS_LABEL[status] }}</p>
          <p class="mt-2 font-display text-4xl">{{ store.counts[status] }}</p>
          <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
            <div class="h-full rounded-full" :class="`status-${status}`" :style="{ width: `${shareOfMax(store.counts[status], store.counts)}%` }" />
          </div>
        </li>
      </ul>
      <p class="mt-3 text-sm text-muted">
        {{ store.total === 1 ? '1 candidatura no total.' : `${store.total} candidaturas no total.` }}
      </p>
    </section>

    <div v-if="store.total === 0" class="card mt-6 px-5 py-10 text-center">
      <p class="font-display text-2xl">Nenhuma vaga salva ainda.</p>
      <p class="mt-2 text-muted">Explore o quadro e salve a primeira.</p>
      <RouterLink to="/" class="btn btn-primary mt-5">Ver vagas</RouterLink>
    </div>
    <div v-else class="mt-6 flex gap-3 overflow-x-auto pb-4" aria-label="Quadro de candidaturas">
      <section
        v-for="status in STATUS_ORDER"
        :key="status"
        class="column rounded-3xl border border-line bg-paper p-3"
        :aria-label="STATUS_LABEL[status]"
      >
        <header class="mb-3 px-1">
          <div class="flex items-center justify-between gap-2">
            <h2 class="font-display text-2xl">{{ STATUS_LABEL[status] }}</h2>
            <span class="text-sm text-muted">{{ groups[status].length }}</span>
          </div>
          <p class="text-xs text-muted">{{ STATUS_HINT[status] }}</p>
        </header>
        <div class="grid gap-2">
          <p v-if="groups[status].length === 0" class="px-1 py-6 text-center text-sm text-muted">Nenhuma</p>
          <article v-for="item in groups[status]" :key="item.jobId" class="card space-y-2 p-3">
            <p class="text-xs uppercase tracking-[0.12em] text-muted">
              {{ store.jobs.find((job) => job.id === item.jobId)?.company ?? 'Vaga indisponível' }}
            </p>
            <h3 class="font-display text-xl leading-tight">
              <RouterLink :to="`/vagas/${item.jobId}`" class="text-ink no-underline hover:text-accent">
                {{ store.jobs.find((job) => job.id === item.jobId)?.title ?? 'Abrir detalhes' }}
              </RouterLink>
            </h3>
            <p class="text-xs text-muted">Atualizada em {{ formatDate(item.updatedAt) }}</p>
            <p v-if="item.appliedAt" class="text-xs text-muted">Aplicou em {{ formatDate(item.appliedAt) }}</p>
            <p v-if="item.interviewAt" class="text-xs text-muted">Entrevista em {{ formatDate(item.interviewAt) }}</p>
            <p v-if="item.notes" class="line-clamp-2 text-sm text-muted">{{ item.notes }}</p>
            <div class="flex flex-wrap gap-2 pt-1">
              <button type="button" class="btn" @click="open(item.jobId)">Editar</button>
              <button v-if="nextStatus(item.status)" type="button" class="btn btn-primary" @click="store.advanceJob(item.jobId)">
                Avançar
              </button>
            </div>
          </article>
        </div>
      </section>
    </div>

    <ApplicationEditor
      v-if="editing"
      :application="editing"
      :job="editingJob"
      @close="close"
      @save="save"
      @remove="remove"
    />
  </div>
</template>
