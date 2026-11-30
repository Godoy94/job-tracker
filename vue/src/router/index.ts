import { createRouter, createWebHistory } from 'vue-router'
import ApplicationsPage from '@/pages/ApplicationsPage.vue'
import JobDetailPage from '@/pages/JobDetailPage.vue'
import JobsPage from '@/pages/JobsPage.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', name: 'vagas', component: JobsPage },
    { path: '/vagas/:id', name: 'vaga', component: JobDetailPage },
    { path: '/candidaturas', name: 'candidaturas', component: ApplicationsPage },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
