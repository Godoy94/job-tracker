import { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { formatDate } from '../domain/format';
import { sanitizeHtml } from '../domain/sanitize';
import { monogram } from '../domain/text';
import { saveJob, useTracker } from '../store/tracker';

export function JobDetailPage() {
  const { id = '' } = useParams();
  const { jobs, applications, source } = useTracker();
  const job = jobs.find((item) => item.id === id);
  const saved = applications.some((item) => item.jobId === id);
  const description = useMemo(() => (job ? sanitizeHtml(job.descriptionHtml) : ''), [job]);

  if (!job && source === 'carregando') {
    return <p className="mx-auto max-w-6xl px-4 py-16 text-muted">Carregando vaga…</p>;
  }

  if (!job) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-16">
        <h1 className="font-display text-4xl">Vaga não encontrada</h1>
        <p className="mt-3 text-muted">Ela pode ter saído da lista ou o endereço está incompleto.</p>
        <Link to="/" className="btn mt-6">
          Voltar às vagas
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <Link to="/" className="text-sm text-muted no-underline hover:underline">
        ← Voltar às vagas
      </Link>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]">
        <article className="card p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-ink font-display text-2xl text-paper" aria-hidden="true">
              {monogram(job.company)}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-sm text-muted">
                  {job.company} · {job.location}
                </p>
                {job.source === 'exemplo' ? <span className="badge-exemplo">Exemplo</span> : null}
              </div>
              <h1 className="mt-1 font-display text-4xl leading-tight">{job.title}</h1>
            </div>
          </div>
          <ul className="mt-5 flex flex-wrap gap-2">
            <li className="pill pill-accent">{WORK_LABEL[job.workModel]}</li>
            <li className="pill">{LEVEL_LABEL[job.level]}</li>
            {job.tags.map((tag) => (
              <li key={tag} className="pill">
                {tag}
              </li>
            ))}
          </ul>
          <div className="prose mt-6 text-[0.98rem] leading-relaxed" dangerouslySetInnerHTML={{ __html: description }} />
        </article>

        <aside className="card space-y-4 p-6 lg:sticky lg:top-24">
          <dl className="space-y-3 text-sm">
            <div>
              <dt className="text-muted">Publicada em</dt>
              <dd className="font-medium">{formatDate(job.publishedAt)}</dd>
            </div>
            <div>
              <dt className="text-muted">Faixa</dt>
              <dd className="font-medium">{job.salary ?? 'Não informada'}</dd>
            </div>
            <div>
              <dt className="text-muted">Fonte</dt>
              <dd className="font-medium">{job.source === 'exemplo' ? 'Conjunto de exemplo' : 'Remotive'}</dd>
            </div>
          </dl>
          {saved ? (
            <Link to={`/candidaturas?vaga=${job.id}`} className="btn w-full">
              Ver candidatura
            </Link>
          ) : (
            <button type="button" className="btn btn-primary w-full" onClick={() => saveJob(job.id)}>
              Salvar vaga
            </button>
          )}
          {job.url ? (
            <a className="btn w-full" href={job.url} target="_blank" rel="noopener noreferrer">
              Ver vaga na Remotive
            </a>
          ) : (
            <p className="text-sm leading-relaxed text-muted">Vaga de exemplo — não há candidatura externa.</p>
          )}
        </aside>
      </div>
    </div>
  );
}
