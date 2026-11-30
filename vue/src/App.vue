<script setup lang="ts">
import { RouterView } from 'vue-router'
import AppFooter from '@/components/AppFooter.vue'
import AppHeader from '@/components/AppHeader.vue'
</script>

<template>
  <div class="min-h-screen bg-paper text-ink">
    <a
      class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-ink focus:px-3 focus:py-2 focus:text-paper"
      href="#conteudo"
    >
      Ir para o conteúdo
    </a>
    <AppHeader />
    <main id="conteudo">
      <RouterView />
    </main>
    <AppFooter />
  </div>
</template>
