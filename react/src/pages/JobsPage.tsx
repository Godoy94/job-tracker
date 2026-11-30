import { useMemo, useState } from 'react';
import { JobCard } from '../components/JobCard';
import { JobFilters } from '../components/JobFilters';
import { SourceNote } from '../components/SourceNote';
import { EMPTY_QUERY, filterJobs, tagsInJobs } from '../domain/jobs';
import type { JobQuery } from '../domain/types';
import { saveJob, useTracker } from '../store/tracker';

export function JobsPage() {
  const { jobs, source, applications } = useTracker();
  const [query, setQuery] = useState<JobQuery>(EMPTY_QUERY);
  const saved = useMemo(() => new Set(applications.map((item) => item.jobId)), [applications]);
  const results = useMemo(() => filterJobs(jobs, query), [jobs, query]);
  const tags = useMemo(() => tagsInJobs(jobs), [jobs]);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-8">
      <section className="pb-6 pt-8 sm:pt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">Quadro de vagas de TI</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl leading-[1.08] sm:text-6xl">
          Ache a vaga. Não perca o fio da candidatura.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Busque por tecnologia, modelo de trabalho e senioridade. Salve o que interessa e acompanhe cada etapa, da vaga
          salva à oferta.
        </p>
      </section>

      <JobFilters value={query} tags={tags} onChange={setQuery} />

      <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
        <SourceNote source={source} />
        <p className="text-sm text-muted">
          <span className="font-medium text-ink">{results.length}</span> {results.length === 1 ? 'vaga' : 'vagas'}
        </p>
      </div>

      {results.length === 0 ? (
        <p className="card mt-4 px-5 py-10 text-center text-muted">Nenhuma vaga encontrada com esses filtros.</p>
      ) : (
        <div className="mt-4 grid gap-3">
          {results.map((job) => (
            <JobCard key={job.id} job={job} saved={saved.has(job.id)} onSave={saveJob} />
          ))}
        </div>
      )}
    </div>
  );
}
