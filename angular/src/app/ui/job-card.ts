import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatDate } from '../domain/format';
import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { monogram } from '../domain/text';
import type { Job } from '../domain/types';

@Component({
  selector: 'app-job-card',
  imports: [RouterLink],
  template: `
    <article class="card flex flex-col gap-4 p-5 sm:flex-row" [attr.aria-label]="job().title + ' na ' + job().company">
      <div class="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink font-display text-xl text-paper" aria-hidden="true">
        {{ monogram(job().company) }}
      </div>
      <div class="min-w-0 flex-1">
        <div class="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span class="font-medium">{{ job().company }}</span>
          <span aria-hidden="true" class="text-muted">·</span>
          <span class="text-muted">{{ job().location }}</span>
          @if (job().source === 'exemplo') {
            <span class="badge-exemplo">Exemplo</span>
          }
        </div>
        <h2 class="mt-1 font-display text-2xl leading-tight sm:text-[1.7rem]">
          <a [routerLink]="['/vagas', job().id]" class="text-ink no-underline hover:text-accent">{{ job().title }}</a>
        </h2>
        <ul class="mt-3 flex flex-wrap gap-2">
          <li class="pill pill-accent">{{ workLabel[job().workModel] }}</li>
          <li class="pill">{{ levelLabel[job().level] }}</li>
          @for (tag of job().tags; track tag) {
            <li class="pill">{{ tag }}</li>
          }
        </ul>
        <p class="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{{ job().summary }}</p>
      </div>
      <div class="flex items-center justify-between gap-3 sm:w-44 sm:flex-col sm:items-end">
        <time class="text-xs text-muted" [attr.datetime]="job().publishedAt">{{ formatDate(job().publishedAt) }}</time>
        <div class="flex flex-wrap justify-end gap-2">
          <a [routerLink]="['/vagas', job().id]" class="btn">Detalhes</a>
          @if (saved()) {
            <a [routerLink]="['/candidaturas']" [queryParams]="{ vaga: job().id }" class="btn">Ver candidatura</a>
          } @else {
            <button type="button" class="btn btn-primary" (click)="save.emit(job().id)">Salvar</button>
          }
        </div>
      </div>
    </article>
  `,
})
export class JobCard {
  readonly job = input.required<Job>();
  readonly saved = input(false);
  readonly save = output<string>();
  readonly formatDate = formatDate;
  readonly monogram = monogram;
  readonly workLabel = WORK_LABEL;
  readonly levelLabel = LEVEL_LABEL;
}
