<script setup lang="ts">
import type { SourceState } from '@/domain/types'

defineProps<{ source: SourceState }>()
</script>

<template>
  <p v-if="source === 'carregando'" class="text-sm text-muted">Carregando vagas remotas da Remotive…</p>
  <p v-else-if="source === 'remotive'" class="max-w-3xl text-sm leading-relaxed text-muted">
    Vagas remotas da
    <a class="text-ink underline" href="https://remotive.com" target="_blank" rel="noopener noreferrer">Remotive</a>,
    junto com o conjunto de exemplo. As vagas marcadas como Exemplo são demonstração local. A Remotive pede que a
    oportunidade original seja aberta no site deles.
  </p>
  <p v-else class="max-w-3xl text-sm leading-relaxed text-muted" role="status">
    Não foi possível consultar a Remotive agora. Mostrando apenas o conjunto de exemplo, marcado em cada card.
  </p>
</template>
