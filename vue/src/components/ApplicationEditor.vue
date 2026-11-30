<script setup lang="ts">
import { computed, onMounted, onUnmounted, reactive, ref, watch } from 'vue'
import { applicationErrors } from '@/domain/applications'
import { STATUS_LABEL, STATUS_ORDER } from '@/domain/labels'
import type { Application, ApplicationDraft, Job } from '@/domain/types'

const props = defineProps<{ application: Application; job?: Job }>()
const emit = defineEmits<{ close: []; save: [draft: ApplicationDraft]; remove: [] }>()

const draft = reactive<ApplicationDraft>({
  status: props.application.status,
  notes: props.application.notes,
  appliedAt: props.application.appliedAt ?? '',
  interviewAt: props.application.interviewAt ?? '',
})
const submitted = ref(false)
const confirming = ref(false)
const errors = computed(() => applicationErrors(draft))

watch(
  () => props.application,
  (application) => {
    draft.status = application.status
    draft.notes = application.notes
    draft.appliedAt = application.appliedAt ?? ''
    draft.interviewAt = application.interviewAt ?? ''
    submitted.value = false
    confirming.value = false
  },
)

function onKey(event: KeyboardEvent) {
  if (event.key === 'Escape') emit('close')
}

onMounted(() => {
  document.addEventListener('keydown', onKey)
  document.body.style.overflow = 'hidden'
})

onUnmounted(() => {
  document.removeEventListener('keydown', onKey)
  document.body.style.overflow = ''
})

function submit() {
  submitted.value = true
  if (errors.value.length > 0) return
  emit('save', { status: draft.status, notes: draft.notes, appliedAt: draft.appliedAt, interviewAt: draft.interviewAt })
}
</script>

<template>
  <div class="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4" @click="emit('close')">
    <form
      role="dialog"
      aria-modal="true"
      aria-labelledby="editor-title"
      class="max-h-[92vh] w-full overflow-auto rounded-t-3xl border border-line bg-card p-5 sm:max-w-lg sm:rounded-3xl"
      @click.stop
      @submit.prevent="submit"
    >
      <p class="text-xs uppercase tracking-[0.14em] text-muted">{{ job?.company ?? 'Candidatura' }}</p>
      <h2 id="editor-title" class="mt-1 font-display text-3xl leading-tight">{{ job?.title ?? 'Vaga indisponível' }}</h2>

      <label class="mt-5 mb-1.5 block text-sm font-medium" for="status">Status</label>
      <select id="status" v-model="draft.status" class="field" autofocus>
        <option v-for="status in STATUS_ORDER" :key="status" :value="status">{{ STATUS_LABEL[status] }}</option>
      </select>

      <div class="mt-4 grid gap-4 sm:grid-cols-2">
        <div>
          <label class="mb-1.5 block text-sm font-medium" for="aplicada-em">Data da candidatura</label>
          <input id="aplicada-em" v-model="draft.appliedAt" class="field" type="date" />
        </div>
        <div>
          <label class="mb-1.5 block text-sm font-medium" for="entrevista-em">Data da entrevista</label>
          <input id="entrevista-em" v-model="draft.interviewAt" class="field" type="date" />
        </div>
      </div>

      <label class="mt-4 mb-1.5 block text-sm font-medium" for="notas">Anotações</label>
      <textarea
        id="notas"
        v-model="draft.notes"
        class="field min-h-32 resize-y"
        maxlength="2000"
        placeholder="O que combinaram, com quem falou, o que revisar antes da próxima etapa."
      />
      <p class="mt-1 text-xs text-muted">{{ draft.notes.length }}/2000</p>

      <ul v-if="submitted && errors.length" class="mt-3 list-disc space-y-1 pl-5 text-sm text-accent">
        <li v-for="error in errors" :key="error">{{ error }}</li>
      </ul>

      <div class="mt-5 flex flex-wrap items-center gap-2">
        <button type="submit" class="btn btn-primary">Salvar alterações</button>
        <button type="button" class="btn" @click="emit('close')">Cancelar</button>
        <button v-if="confirming" type="button" class="btn ml-auto" @click="emit('remove')">Confirmar remoção</button>
        <button v-else type="button" class="btn ml-auto" @click="confirming = true">Remover</button>
      </div>
    </form>
  </div>
</template>
