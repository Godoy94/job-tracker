<script setup lang="ts">
import { RouterLink } from 'vue-router'
import { savedLabel } from '@/domain/text'
import { useTrackerStore } from '@/stores/tracker'

const store = useTrackerStore()
</script>

<template>
  <header class="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
    <div class="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
      <RouterLink v-slot="{ href, navigate }" to="/" custom>
        <a :href="href" class="flex items-center gap-2 text-ink no-underline" @click="navigate">
          <span class="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-lg text-paper" aria-hidden="true">T</span>
          <span class="font-display text-2xl leading-none">Trilho</span>
        </a>
      </RouterLink>
      <nav class="flex items-center gap-1" aria-label="Seções">
        <RouterLink v-slot="{ href, navigate, isExactActive }" to="/" custom>
          <a :href="href" :class="['nav-link', isExactActive && 'nav-link-active']" @click="navigate">Vagas</a>
        </RouterLink>
        <RouterLink v-slot="{ href, navigate, isActive }" to="/candidaturas" custom>
          <a :href="href" :class="['nav-link', isActive && 'nav-link-active']" @click="navigate">Candidaturas</a>
        </RouterLink>
      </nav>
      <div class="ml-auto flex items-center gap-2">
        <RouterLink v-slot="{ href, navigate }" to="/candidaturas" custom>
          <a :href="href" class="rounded-full border border-line px-3 py-1 text-sm text-ink no-underline" @click="navigate">
            {{ savedLabel(store.applications.length) }}
          </a>
        </RouterLink>
        <button
          type="button"
          class="btn btn-icon"
          :aria-pressed="store.theme === 'dark'"
          :aria-label="store.theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'"
          @click="store.toggleTheme()"
        >
          <svg v-if="store.theme === 'dark'" width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="3.5" stroke="currentColor" stroke-width="1.7" />
            <path
              d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6"
              stroke="currentColor"
              stroke-width="1.7"
              stroke-linecap="round"
            />
          </svg>
          <svg v-else width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M15.5 3.5a8.5 8.5 0 1 0 5 14.2A8.8 8.8 0 0 1 15.5 3.5Z" stroke="currentColor" stroke-width="1.7" />
          </svg>
        </button>
      </div>
    </div>
  </header>
</template>
