import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ApplicationEditor } from '../components/ApplicationEditor';
import { applicationsByStatus, shareOfMax } from '../domain/applications';
import { formatDate } from '../domain/format';
import { STATUS_HINT, STATUS_LABEL, STATUS_ORDER, nextStatus } from '../domain/labels';
import type { ApplicationDraft } from '../domain/types';
import { advanceJob, discardApplication, editApplication, useStats } from '../store/tracker';

export function ApplicationsPage() {
  const { counts, total, applications, jobs } = useStats();
  const groups = useMemo(() => applicationsByStatus(applications), [applications]);
  const [params, setParams] = useSearchParams();
  const [closed, setClosed] = useState<string | null>(null);
  const requested = params.get('vaga');
  const editingId = requested && requested !== closed ? requested : null;
  const editing = applications.find((item) => item.jobId === editingId);
  const editingJob = jobs.find((job) => job.id === editingId);

  function open(jobId: string) {
    setClosed(null);
    setParams({ vaga: jobId });
  }

  function close() {
    if (requested) setClosed(requested);
    setParams({});
  }

  function save(draft: ApplicationDraft) {
    if (!editingId) return;
    editApplication(editingId, draft);
    close();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Seu trilho</p>
      <h1 className="mt-2 font-display text-4xl sm:text-5xl">Candidaturas</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Mova cada vaga pelo quadro. Anote datas e o que ficou combinado em cada etapa. Tudo fica neste navegador.
      </p>

      <section className="mt-6" aria-label="Resumo por status">
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {STATUS_ORDER.map((status) => (
            <li key={status} className="card p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted">{STATUS_LABEL[status]}</p>
              <p className="mt-2 font-display text-4xl">{counts[status]}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line" aria-hidden="true">
                <div className={`h-full rounded-full status-${status}`} style={{ width: `${shareOfMax(counts[status], counts)}%` }} />
              </div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm text-muted">
          {total === 1 ? '1 candidatura no total.' : `${total} candidaturas no total.`}
        </p>
      </section>

      {total === 0 ? (
        <div className="card mt-6 px-5 py-10 text-center">
          <p className="font-display text-2xl">Nenhuma vaga salva ainda.</p>
          <p className="mt-2 text-muted">Explore o quadro e salve a primeira.</p>
          <Link to="/" className="btn btn-primary mt-5">
            Ver vagas
          </Link>
        </div>
      ) : (
        <div className="mt-6 flex gap-3 overflow-x-auto pb-4" aria-label="Quadro de candidaturas">
          {STATUS_ORDER.map((status) => (
            <section key={status} className="column rounded-3xl border border-line bg-paper p-3" aria-label={STATUS_LABEL[status]}>
              <header className="mb-3 px-1">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-2xl">{STATUS_LABEL[status]}</h2>
                  <span className="text-sm text-muted">{groups[status].length}</span>
                </div>
                <p className="text-xs text-muted">{STATUS_HINT[status]}</p>
              </header>
              <div className="grid gap-2">
                {groups[status].length === 0 ? <p className="px-1 py-6 text-center text-sm text-muted">Nenhuma</p> : null}
                {groups[status].map((item) => {
                  const job = jobs.find((entry) => entry.id === item.jobId);
                  return (
                    <article key={item.jobId} className="card space-y-2 p-3">
                      <p className="text-xs uppercase tracking-[0.12em] text-muted">{job?.company ?? 'Vaga indisponível'}</p>
                      <h3 className="font-display text-xl leading-tight">
                        <Link to={`/vagas/${item.jobId}`} className="text-ink no-underline hover:text-accent">
                          {job?.title ?? 'Abrir detalhes'}
                        </Link>
                      </h3>
                      <p className="text-xs text-muted">Atualizada em {formatDate(item.updatedAt)}</p>
                      {item.appliedAt ? <p className="text-xs text-muted">Aplicou em {formatDate(item.appliedAt)}</p> : null}
                      {item.interviewAt ? <p className="text-xs text-muted">Entrevista em {formatDate(item.interviewAt)}</p> : null}
                      {item.notes ? <p className="line-clamp-2 text-sm text-muted">{item.notes}</p> : null}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button type="button" className="btn" onClick={() => open(item.jobId)}>
                          Editar
                        </button>
                        {nextStatus(item.status) ? (
                          <button type="button" className="btn btn-primary" onClick={() => advanceJob(item.jobId)}>
                            Avançar
                          </button>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {editing ? (
        <ApplicationEditor
          key={editing.jobId}
          application={editing}
          job={editingJob}
          onClose={close}
          onSave={save}
          onRemove={() => {
            discardApplication(editing.jobId);
            close();
          }}
        />
      ) : null}
    </div>
  );
}
