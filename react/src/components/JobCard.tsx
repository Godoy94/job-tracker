import { Link } from 'react-router-dom';
import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { formatDate } from '../domain/format';
import { monogram } from '../domain/text';
import type { Job } from '../domain/types';

interface JobCardProps {
  job: Job;
  saved: boolean;
  onSave: (jobId: string) => void;
}

export function JobCard({ job, saved, onSave }: JobCardProps) {
  return (
    <article className="card flex flex-col gap-4 p-5 sm:flex-row" aria-label={`${job.title} na ${job.company}`}>
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-ink font-display text-xl text-paper" aria-hidden="true">
        {monogram(job.company)}
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-sm">
          <span className="font-medium">{job.company}</span>
          <span aria-hidden="true" className="text-muted">·</span>
          <span className="text-muted">{job.location}</span>
          {job.source === 'exemplo' ? <span className="badge-exemplo">Exemplo</span> : null}
        </div>
        <h2 className="mt-1 font-display text-2xl leading-tight sm:text-[1.7rem]">
          <Link to={`/vagas/${job.id}`} className="text-ink no-underline hover:text-accent">
            {job.title}
          </Link>
        </h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          <li className="pill pill-accent">{WORK_LABEL[job.workModel]}</li>
          <li className="pill">{LEVEL_LABEL[job.level]}</li>
          {job.tags.map((tag) => (
            <li key={tag} className="pill">
              {tag}
            </li>
          ))}
        </ul>
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{job.summary}</p>
      </div>
      <div className="flex items-center justify-between gap-3 sm:w-44 sm:flex-col sm:items-end">
        <time className="text-xs text-muted" dateTime={job.publishedAt}>
          {formatDate(job.publishedAt)}
        </time>
        <div className="flex flex-wrap justify-end gap-2">
          <Link to={`/vagas/${job.id}`} className="btn">
            Detalhes
          </Link>
          {saved ? (
            <Link to={`/candidaturas?vaga=${job.id}`} className="btn">
              Ver candidatura
            </Link>
          ) : (
            <button type="button" className="btn btn-primary" onClick={() => onSave(job.id)}>
              Salvar
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
