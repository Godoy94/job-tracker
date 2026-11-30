import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { startWith } from 'rxjs';
import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { EMPTY_QUERY, filterJobs, hasActiveFilters, tagsInJobs } from '../domain/jobs';
import type { JobQuery, Level, WorkModel } from '../domain/types';
import { Tracker } from '../tracker';
import { JobCard } from '../ui/job-card';

@Component({
  selector: 'app-jobs-page',
  imports: [ReactiveFormsModule, JobCard],
  template: `
    <div class="mx-auto max-w-6xl px-4 pb-8">
      <section class="pb-6 pt-8 sm:pt-12">
        <p class="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Quadro de vagas de TI</p>
        <h1 class="mt-3 max-w-3xl font-display text-4xl leading-[1.08] sm:text-6xl">
          Ache a vaga. Não perca o fio da candidatura.
        </h1>
        <p class="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Busque por tecnologia, modelo de trabalho e senioridade. Salve o que interessa e acompanhe cada etapa, da vaga
          salva à oferta.
        </p>
      </section>

      <form class="card grid gap-4 p-4 sm:p-5" role="search" [formGroup]="filters" (ngSubmit)="$event.preventDefault()">
        <div>
          <label class="mb-1.5 block text-sm font-medium" for="busca">Buscar</label>
          <input id="busca" class="field" type="search" placeholder="Cargo, empresa, tecnologia…" formControlName="query" />
        </div>
        <div class="grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="modelo">Modelo de trabalho</label>
            <select id="modelo" class="field" formControlName="workModel">
              @for (model of models; track model) {
                <option [value]="model">{{ model === 'todos' ? 'Todos' : workLabel[model] }}</option>
              }
            </select>
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="nivel">Senioridade</label>
            <select id="nivel" class="field" formControlName="level">
              @for (level of levels; track level) {
                <option [value]="level">{{ level === 'todos' ? 'Todas' : levelLabel[level] }}</option>
              }
            </select>
          </div>
        </div>
        <fieldset>
          <legend class="mb-2 text-sm font-medium">Tecnologia</legend>
          <div class="flex flex-wrap gap-2">
            <button type="button" [class]="filters.controls.tag.value === 'todas' ? 'chip chip-active' : 'chip'" (click)="setTag('todas')">
              Todas
            </button>
            @for (tag of tags(); track tag) {
              <button
                type="button"
                [class]="filters.controls.tag.value === tag ? 'chip chip-active' : 'chip'"
                [attr.aria-pressed]="filters.controls.tag.value === tag"
                (click)="setTag(tag)"
              >
                {{ tag }}
              </button>
            }
          </div>
        </fieldset>
        @if (active()) {
          <div>
            <button type="button" class="btn" (click)="clear()">Limpar filtros</button>
          </div>
        }
      </form>

      <div class="mt-5 flex flex-wrap items-end justify-between gap-3">
        @switch (tracker.source()) {
          @case ('carregando') {
            <p class="text-sm text-muted">Carregando vagas remotas da Remotive…</p>
          }
          @case ('remotive') {
            <p class="max-w-3xl text-sm leading-relaxed text-muted">
              Vagas remotas da
              <a class="text-ink underline" href="https://remotive.com" target="_blank" rel="noopener noreferrer">Remotive</a>,
              junto com o conjunto de exemplo. As vagas marcadas como Exemplo são demonstração local. A Remotive pede que a
              oportunidade original seja aberta no site deles.
            </p>
          }
          @default {
            <p class="max-w-3xl text-sm leading-relaxed text-muted" role="status">
              Não foi possível consultar a Remotive agora. Mostrando apenas o conjunto de exemplo, marcado em cada card.
            </p>
          }
        }
        <p class="text-sm text-muted">
          <span class="font-medium text-ink">{{ results().length }}</span>
          {{ results().length === 1 ? 'vaga' : 'vagas' }}
        </p>
      </div>

      @if (results().length === 0) {
        <p class="card mt-4 px-5 py-10 text-center text-muted">Nenhuma vaga encontrada com esses filtros.</p>
      } @else {
        <div class="mt-4 grid gap-3">
          @for (job of results(); track job.id) {
            <app-job-card [job]="job" [saved]="saved().has(job.id)" (save)="tracker.save($event)" />
          }
        </div>
      }
    </div>
  `,
})
export class JobsPage {
  readonly tracker = inject(Tracker);
  private readonly formBuilder = inject(FormBuilder);
  readonly workLabel = WORK_LABEL;
  readonly levelLabel = LEVEL_LABEL;
  readonly models: Array<WorkModel | 'todos'> = ['todos', 'remoto', 'hibrido', 'presencial'];
  readonly levels: Array<Level | 'todos'> = ['todos', 'junior', 'pleno', 'senior'];

  readonly filters = this.formBuilder.nonNullable.group({
    query: '',
    workModel: this.formBuilder.nonNullable.control<WorkModel | 'todos'>('todos'),
    level: this.formBuilder.nonNullable.control<Level | 'todos'>('todos'),
    tag: 'todas',
  });

  private readonly criteria = toSignal(this.filters.valueChanges.pipe(startWith(this.filters.getRawValue())), {
    initialValue: this.filters.getRawValue(),
  });

  readonly results = computed(() => filterJobs(this.tracker.jobs(), this.query()));
  readonly tags = computed(() => tagsInJobs(this.tracker.jobs()));
  readonly saved = computed(() => new Set(this.tracker.applications().map((item) => item.jobId)));
  readonly active = computed(() => hasActiveFilters(this.query()));

  private query(): JobQuery {
    const value = this.criteria();
    return {
      query: value.query ?? '',
      workModel: value.workModel ?? 'todos',
      level: value.level ?? 'todos',
      tag: value.tag ?? 'todas',
    };
  }

  setTag(tag: string): void {
    this.filters.controls.tag.setValue(tag);
  }

  clear(): void {
    this.filters.setValue({ ...EMPTY_QUERY });
  }
}
