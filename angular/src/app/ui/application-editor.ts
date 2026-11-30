import { Component, DestroyRef, HostListener, effect, inject, input, output, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { applicationErrors } from '../domain/applications';
import { STATUS_LABEL, STATUS_ORDER } from '../domain/labels';
import type { AppStatus, Application, ApplicationDraft, Job } from '../domain/types';

@Component({
  selector: 'app-application-editor',
  imports: [ReactiveFormsModule],
  template: `
    <div class="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4" (click)="closed.emit()">
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-title"
        class="max-h-[92vh] w-full overflow-auto rounded-t-3xl border border-line bg-card p-5 sm:max-w-lg sm:rounded-3xl"
        [formGroup]="form"
        (click)="$event.stopPropagation()"
        (ngSubmit)="submit()"
      >
        <p class="text-xs uppercase tracking-[0.14em] text-muted">{{ job()?.company ?? 'Candidatura' }}</p>
        <h2 id="editor-title" class="mt-1 font-display text-3xl leading-tight">{{ job()?.title ?? 'Vaga indisponível' }}</h2>

        <label class="mt-5 mb-1.5 block text-sm font-medium" for="status">Status</label>
        <select id="status" class="field" formControlName="status" autofocus>
          @for (status of statuses; track status) {
            <option [value]="status">{{ statusLabel[status] }}</option>
          }
        </select>

        <div class="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="aplicada-em">Data da candidatura</label>
            <input id="aplicada-em" class="field" type="date" formControlName="appliedAt" />
          </div>
          <div>
            <label class="mb-1.5 block text-sm font-medium" for="entrevista-em">Data da entrevista</label>
            <input id="entrevista-em" class="field" type="date" formControlName="interviewAt" />
          </div>
        </div>

        <label class="mt-4 mb-1.5 block text-sm font-medium" for="notas">Anotações</label>
        <textarea
          id="notas"
          class="field min-h-32 resize-y"
          maxlength="2000"
          formControlName="notes"
          placeholder="O que combinaram, com quem falou, o que revisar antes da próxima etapa."
        ></textarea>
        <p class="mt-1 text-xs text-muted">{{ form.controls.notes.value.length }}/2000</p>

        @if (submitted() && errorMessages().length) {
          <ul class="mt-3 list-disc space-y-1 pl-5 text-sm text-accent">
            @for (error of errorMessages(); track error) {
              <li>{{ error }}</li>
            }
          </ul>
        }

        <div class="mt-5 flex flex-wrap items-center gap-2">
          <button type="submit" class="btn btn-primary">Salvar alterações</button>
          <button type="button" class="btn" (click)="closed.emit()">Cancelar</button>
          @if (confirming()) {
            <button type="button" class="btn ml-auto" (click)="removed.emit()">Confirmar remoção</button>
          } @else {
            <button type="button" class="btn ml-auto" (click)="confirming.set(true)">Remover</button>
          }
        </div>
      </form>
    </div>
  `,
})
export class ApplicationEditor {
  readonly application = input.required<Application>();
  readonly job = input<Job>();
  readonly closed = output<void>();
  readonly saved = output<ApplicationDraft>();
  readonly removed = output<void>();

  readonly submitted = signal(false);
  readonly confirming = signal(false);
  readonly statuses = STATUS_ORDER;
  readonly statusLabel = STATUS_LABEL;

  private readonly formBuilder = inject(FormBuilder);
  readonly form = this.formBuilder.nonNullable.group({
    status: this.formBuilder.nonNullable.control<AppStatus>('salva', Validators.required),
    appliedAt: '',
    interviewAt: '',
    notes: ['', Validators.maxLength(2000)],
  });

  constructor() {
    const destroyRef = inject(DestroyRef);
    document.body.style.overflow = 'hidden';
    destroyRef.onDestroy(() => {
      document.body.style.overflow = '';
    });

    effect(() => {
      const application = this.application();
      this.form.reset({
        status: application.status,
        appliedAt: application.appliedAt ?? '',
        interviewAt: application.interviewAt ?? '',
        notes: application.notes,
      });
      this.submitted.set(false);
      this.confirming.set(false);
    });
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closed.emit();
  }

  errorMessages(): string[] {
    return applicationErrors(this.form.getRawValue());
  }

  submit(): void {
    this.submitted.set(true);
    this.form.markAllAsTouched();
    if (this.errorMessages().length > 0 || this.form.invalid) return;
    const value = this.form.getRawValue();
    this.saved.emit({
      status: value.status,
      notes: value.notes,
      appliedAt: value.appliedAt,
      interviewAt: value.interviewAt,
    });
  }
}
