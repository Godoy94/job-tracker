import { Routes } from '@angular/router';
import { ApplicationsPage } from './pages/applications-page';
import { JobDetailPage } from './pages/job-detail-page';
import { JobsPage } from './pages/jobs-page';

export const routes: Routes = [
  { path: '', component: JobsPage, title: 'Vagas · Trilho' },
  { path: 'vagas/:id', component: JobDetailPage, title: 'Vaga · Trilho' },
  { path: 'candidaturas', component: ApplicationsPage, title: 'Candidaturas · Trilho' },
  { path: '**', redirectTo: '' },
];
