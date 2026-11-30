import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { formatDate } from '../domain/format';
import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { sanitizeHtml } from '../domain/sanitize';
import { monogram } from '../domain/text';
import { Tracker } from '../tracker';

@Component({
  selector: 'app-job-detail-page',
  imports: [RouterLink],
  template: `
    @if (!job() && tracker.source() === 'carregando') {
      <p class="mx-auto max-w-6xl px-4 py-16 text-muted">Carregando vaga…</p>
    } @else if (!job()) {
      <div class="mx-auto max-w-6xl px-4 py-16">
        <h1 class="font-display text-4xl">Vaga não encontrada</h1>
        <p class="mt-3 text-muted">Ela pode ter saído da lista ou o endereço está incompleto.</p>
        <a routerLink="/" class="btn mt-6">Voltar às vagas</a>
      </div>
    } @else if (job(); as current) {
      <div class="mx-auto max-w-6xl px-4 py-8">
        <a routerLink="/" class="text-sm text-muted no-underline hover:underline">← Voltar às vagas</a>
        <div class="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <article class="card p-6 sm:p-8">
            <div class="flex items-start gap-4">
              <div class="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink font-display text-2xl text-paper" aria-hidden="true">
                {{ monogram(current.company) }}
              </div>
              <div>
                <div class="flex flex-wrap items-center gap-2">
                  <p class="text-sm text-muted">{{ current.company }} · {{ current.location }}</p>
                  @if (current.source === 'exemplo') {
                    <span class="badge-exemplo">Exemplo</span>
                  }
                </div>
                <h1 class="mt-1 font-display text-4xl leading-tight">{{ current.title }}</h1>
              </div>
            </div>
            <ul class="mt-5 flex flex-wrap gap-2">
              <li class="pill pill-accent">{{ workLabel[current.workModel] }}</li>
              <li class="pill">{{ levelLabel[current.level] }}</li>
              @for (tag of current.tags; track tag) {
                <li class="pill">{{ tag }}</li>
              }
            </ul>
            <div class="prose mt-6 text-[0.98rem] leading-relaxed" [innerHTML]="description()"></div>
          </article>
          <aside class="card space-y-4 p-6 lg:sticky lg:top-24">
            <dl class="space-y-3 text-sm">
              <div>
                <dt class="text-muted">Publicada em</dt>
                <dd class="font-medium">{{ formatDate(current.publishedAt) }}</dd>
              </div>
              <div>
                <dt class="text-muted">Faixa</dt>
                <dd class="font-medium">{{ current.salary ?? 'Não informada' }}</dd>
              </div>
              <div>
                <dt class="text-muted">Fonte</dt>
                <dd class="font-medium">{{ current.source === 'exemplo' ? 'Conjunto de exemplo' : 'Remotive' }}</dd>
              </div>
            </dl>
            @if (saved()) {
              <a routerLink="/candidaturas" [queryParams]="{ vaga: current.id }" class="btn w-full">Ver candidatura</a>
            } @else {
              <button type="button" class="btn btn-primary w-full" (click)="tracker.save(current.id)">Salvar vaga</button>
            }
            @if (current.url) {
              <a class="btn w-full" [href]="current.url" target="_blank" rel="noopener noreferrer">Ver vaga na Remotive</a>
            } @else {
              <p class="text-sm leading-relaxed text-muted">Vaga de exemplo — não há candidatura externa.</p>
            }
          </aside>
        </div>
      </div>
    }
  `,
})
export class JobDetailPage {
  readonly tracker = inject(Tracker);
  private readonly route = inject(ActivatedRoute);
  readonly formatDate = formatDate;
  readonly monogram = monogram;
  readonly workLabel = WORK_LABEL;
  readonly levelLabel = LEVEL_LABEL;

  readonly jobId = toSignal(this.route.paramMap.pipe(map((params) => params.get('id') ?? '')), { initialValue: '' });
  readonly job = computed(() => this.tracker.jobById(this.jobId()));
  readonly saved = computed(() => this.tracker.applications().some((item) => item.jobId === this.jobId()));
  readonly description = computed(() => {
    const job = this.job();
    return job ? sanitizeHtml(job.descriptionHtml) : '';
  });
}
