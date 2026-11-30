<script setup lang="ts">
import { computed } from 'vue'
import { LEVEL_LABEL, WORK_LABEL } from '@/domain/labels'
import { EMPTY_QUERY, hasActiveFilters } from '@/domain/jobs'
import type { JobQuery, Level, WorkModel } from '@/domain/types'

const filters = defineModel<JobQuery>({ required: true })
defineProps<{ tags: string[] }>()

const models: Array<WorkModel | 'todos'> = ['todos', 'remoto', 'hibrido', 'presencial']
const levels: Array<Level | 'todos'> = ['todos', 'junior', 'pleno', 'senior']
const active = computed(() => hasActiveFilters(filters.value))

function clearFilters() {
  filters.value = { ...EMPTY_QUERY }
}
</script>

<template>
  <form class="card grid gap-4 p-4 sm:p-5" role="search" @submit.prevent>
    <div>
      <label class="mb-1.5 block text-sm font-medium" for="busca">Buscar</label>
      <input id="busca" v-model="filters.query" class="field" type="search" placeholder="Cargo, empresa, tecnologia…" />
    </div>
    <div class="grid gap-4 sm:grid-cols-2">
      <div>
        <label class="mb-1.5 block text-sm font-medium" for="modelo">Modelo de trabalho</label>
        <select id="modelo" v-model="filters.workModel" class="field">
          <option v-for="model in models" :key="model" :value="model">
            {{ model === 'todos' ? 'Todos' : WORK_LABEL[model] }}
          </option>
        </select>
      </div>
      <div>
        <label class="mb-1.5 block text-sm font-medium" for="nivel">Senioridade</label>
        <select id="nivel" v-model="filters.level" class="field">
          <option v-for="level in levels" :key="level" :value="level">
            {{ level === 'todos' ? 'Todas' : LEVEL_LABEL[level] }}
          </option>
        </select>
      </div>
    </div>
    <fieldset>
      <legend class="mb-2 text-sm font-medium">Tecnologia</legend>
      <div class="flex flex-wrap gap-2">
        <button type="button" :class="filters.tag === 'todas' ? 'chip chip-active' : 'chip'" @click="filters.tag = 'todas'">
          Todas
        </button>
        <button
          v-for="tag in tags"
          :key="tag"
          type="button"
          :class="filters.tag === tag ? 'chip chip-active' : 'chip'"
          :aria-pressed="filters.tag === tag"
          @click="filters.tag = tag"
        >
          {{ tag }}
        </button>
      </div>
    </fieldset>
    <div v-if="active">
      <button type="button" class="btn" @click="clearFilters">Limpar filtros</button>
    </div>
  </form>
</template>
