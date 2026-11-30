import { useEffect, useId, useState } from 'react';
import { STATUS_LABEL, STATUS_ORDER } from '../domain/labels';
import { applicationErrors } from '../domain/applications';
import type { Application, ApplicationDraft, Job } from '../domain/types';

interface ApplicationEditorProps {
  application: Application;
  job: Job | undefined;
  onClose: () => void;
  onSave: (draft: ApplicationDraft) => void;
  onRemove: () => void;
}

export function ApplicationEditor({ application, job, onClose, onSave, onRemove }: ApplicationEditorProps) {
  const titleId = useId();
  const [draft, setDraft] = useState<ApplicationDraft>({
    status: application.status,
    notes: application.notes,
    appliedAt: application.appliedAt ?? '',
    interviewAt: application.interviewAt ?? '',
  });
  const [submitted, setSubmitted] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const errors = applicationErrors(draft);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previous;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-50 grid place-items-end bg-ink/40 p-0 sm:place-items-center sm:p-4" onClick={onClose}>
      <form
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="max-h-[92vh] w-full overflow-auto rounded-t-3xl border border-line bg-card p-5 sm:max-w-lg sm:rounded-3xl"
        onClick={(event) => event.stopPropagation()}
        onSubmit={(event) => {
          event.preventDefault();
          setSubmitted(true);
          if (errors.length > 0) return;
          onSave(draft);
        }}
      >
        <p className="text-xs uppercase tracking-[0.14em] text-muted">{job?.company ?? 'Candidatura'}</p>
        <h2 id={titleId} className="mt-1 font-display text-3xl leading-tight">
          {job?.title ?? 'Vaga indisponível'}
        </h2>

        <label className="mt-5 mb-1.5 block text-sm font-medium" htmlFor="status">
          Status
        </label>
        <select
          id="status"
          className="field"
          autoFocus
          value={draft.status}
          onChange={(event) => setDraft({ ...draft, status: event.target.value as ApplicationDraft['status'] })}
        >
          {STATUS_ORDER.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABEL[status]}
            </option>
          ))}
        </select>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="aplicada-em">
              Data da candidatura
            </label>
            <input
              id="aplicada-em"
              className="field"
              type="date"
              value={draft.appliedAt}
              onChange={(event) => setDraft({ ...draft, appliedAt: event.target.value })}
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm font-medium" htmlFor="entrevista-em">
              Data da entrevista
            </label>
            <input
              id="entrevista-em"
              className="field"
              type="date"
              value={draft.interviewAt}
              onChange={(event) => setDraft({ ...draft, interviewAt: event.target.value })}
            />
          </div>
        </div>

        <label className="mt-4 mb-1.5 block text-sm font-medium" htmlFor="notas">
          Anotações
        </label>
        <textarea
          id="notas"
          className="field min-h-32 resize-y"
          maxLength={2000}
          value={draft.notes}
          onChange={(event) => setDraft({ ...draft, notes: event.target.value })}
          placeholder="O que combinaram, com quem falou, o que revisar antes da próxima etapa."
        />
        <p className="mt-1 text-xs text-muted">{draft.notes.length}/2000</p>

        {submitted && errors.length > 0 ? (
          <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-accent">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        ) : null}

        <div className="mt-5 flex flex-wrap items-center gap-2">
          <button type="submit" className="btn btn-primary">
            Salvar alterações
          </button>
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          {confirming ? (
            <button type="button" className="btn ml-auto" onClick={onRemove}>
              Confirmar remoção
            </button>
          ) : (
            <button type="button" className="btn ml-auto" onClick={() => setConfirming(true)}>
              Remover
            </button>
          )}
        </div>
      </form>
    </div>
  );
}
