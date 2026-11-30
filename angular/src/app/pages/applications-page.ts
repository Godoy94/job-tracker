import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { applicationsByStatus, shareOfMax } from '../domain/applications';
import { formatDate } from '../domain/format';
import { STATUS_HINT, STATUS_LABEL, STATUS_ORDER, nextStatus } from '../domain/labels';
import type { AppStatus, ApplicationDraft } from '../domain/types';
import { Tracker } from '../tracker';
import { ApplicationEditor } from '../ui/application-editor';

@Component({
  selector: 'app-applications-page',
  imports: [RouterLink, ApplicationEditor],
  template: `
    <div class="mx-auto max-w-6xl px-4 py-8">
      <p class="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Seu trilho</p>
      <h1 class="mt-2 font-display text-4xl sm:text-5xl">Candidaturas</h1>
      <p class="mt-3 max-w-2xl text-muted">
        Mova cada vaga pelo quadro. Anote datas e o que ficou combinado em cada etapa. Tudo fica neste navegador.
      </p>

      <section class="mt-6" aria-label="Resumo por status">
        <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          @for (status of statuses; track status) {
            <li class="card p-4">
              <p class="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{{ statusLabel[status] }}</p>
              <p class="mt-2 font-display text-4xl">{{ tracker.counts()[status] }}</p>
              <div class="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div class="h-full rounded-full" [class]="'status-' + status" [style.width.%]="share(status)"></div>
              </div>
            </li>
          }
        </ul>
        <p class="mt-3 text-sm text-muted">
          {{ tracker.total() === 1 ? '1 candidatura no total.' : tracker.total() + ' candidaturas no total.' }}
        </p>
      </section>

      @if (tracker.total() === 0) {
        <div class="card mt-6 px-5 py-10 text-center">
          <p class="font-display text-2xl">Nenhuma vaga salva ainda.</p>
          <p class="mt-2 text-muted">Explore o quadro e salve a primeira.</p>
          <a routerLink="/" class="btn btn-primary mt-5">Ver vagas</a>
        </div>
      } @else {
        <div class="mt-6 flex gap-3 overflow-x-auto pb-4" aria-label="Quadro de candidaturas">
          @for (status of statuses; track status) {
            <section class="column rounded-3xl border border-line bg-paper p-3" [attr.aria-label]="statusLabel[status]">
              <header class="mb-3 px-1">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="font-display text-2xl">{{ statusLabel[status] }}</h2>
                  <span class="text-sm text-muted">{{ groups()[status].length }}</span>
                </div>
                <p class="text-xs text-muted">{{ statusHint[status] }}</p>
              </header>
              <div class="grid gap-2">
                @if (groups()[status].length === 0) {
                  <p class="px-1 py-6 text-center text-sm text-muted">Nenhuma</p>
                }
                @for (item of groups()[status]; track item.jobId) {
                  <article class="card space-y-2 p-3">
                    <p class="text-xs uppercase tracking-[0.12em] text-muted">{{ companyFor(item.jobId) }}</p>
                    <h3 class="font-display text-xl leading-tight">
                      <a [routerLink]="['/vagas', item.jobId]" class="text-ink no-underline hover:text-accent">{{ titleFor(item.jobId) }}</a>
                    </h3>
                    <p class="text-xs text-muted">Atualizada em {{ formatDate(item.updatedAt) }}</p>
                    @if (item.appliedAt) {
                      <p class="text-xs text-muted">Aplicou em {{ formatDate(item.appliedAt) }}</p>
                    }
                    @if (item.interviewAt) {
                      <p class="text-xs text-muted">Entrevista em {{ formatDate(item.interviewAt) }}</p>
                    }
                    @if (item.notes) {
                      <p class="line-clamp-2 text-sm text-muted">{{ item.notes }}</p>
                    }
                    <div class="flex flex-wrap gap-2 pt-1">
                      <button type="button" class="btn" (click)="open(item.jobId)">Editar</button>
                      @if (nextStatus(item.status)) {
                        <button type="button" class="btn btn-primary" (click)="tracker.advance(item.jobId)">Avançar</button>
                      }
                    </div>
                  </article>
                }
              </div>
            </section>
          }
        </div>
      }

      @if (editing(); as application) {
        <app-application-editor
          [application]="application"
          [job]="editingJob()"
          (closed)="close()"
          (saved)="save(application.jobId, $event)"
          (removed)="remove(application.jobId)"
        />
      }
    </div>
  `,
})
export class ApplicationsPage {
  readonly tracker = inject(Tracker);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly statuses = STATUS_ORDER;
  readonly statusLabel = STATUS_LABEL;
  readonly statusHint = STATUS_HINT;
  readonly formatDate = formatDate;
  readonly nextStatus = nextStatus;

  readonly requestedId = toSignal(this.route.queryParamMap.pipe(map((params) => params.get('vaga'))), {
    initialValue: null as string | null,
  });
  readonly groups = computed(() => applicationsByStatus(this.tracker.applications()));
  readonly editing = computed(() => {
    const id = this.requestedId();
    if (!id) return undefined;
    return this.tracker.applications().find((item) => item.jobId === id);
  });
  readonly editingJob = computed(() => {
    const id = this.requestedId();
    return id ? this.tracker.jobById(id) : undefined;
  });

  share(status: AppStatus): number {
    return shareOfMax(this.tracker.counts()[status], this.tracker.counts());
  }

  companyFor(jobId: string): string {
    return this.tracker.jobById(jobId)?.company ?? 'Vaga indisponível';
  }

  titleFor(jobId: string): string {
    return this.tracker.jobById(jobId)?.title ?? 'Abrir detalhes';
  }

  open(jobId: string): void {
    void this.router.navigate([], { queryParams: { vaga: jobId } });
  }

  close(): void {
    void this.router.navigate([], { queryParams: {} });
  }

  save(jobId: string, draft: ApplicationDraft): void {
    this.tracker.edit(jobId, draft);
    this.close();
  }

  remove(jobId: string): void {
    this.tracker.discard(jobId);
    this.close();
  }
}
