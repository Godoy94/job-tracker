import { LEVEL_LABEL, WORK_LABEL } from '../domain/labels';
import { EMPTY_QUERY, hasActiveFilters } from '../domain/jobs';
import type { JobQuery, Level, WorkModel } from '../domain/types';

interface JobFiltersProps {
  value: JobQuery;
  tags: string[];
  onChange: (value: JobQuery) => void;
}

const MODELS: Array<WorkModel | 'todos'> = ['todos', 'remoto', 'hibrido', 'presencial'];
const LEVELS: Array<Level | 'todos'> = ['todos', 'junior', 'pleno', 'senior'];

export function JobFilters({ value, tags, onChange }: JobFiltersProps) {
  return (
    <form className="card grid gap-4 p-4 sm:p-5" role="search" onSubmit={(event) => event.preventDefault()}>
      <div>
        <label className="mb-1.5 block text-sm font-medium" htmlFor="busca">
          Buscar
        </label>
        <input
          id="busca"
          className="field"
          type="search"
          placeholder="Cargo, empresa, tecnologia…"
          value={value.query}
          onChange={(event) => onChange({ ...value, query: event.target.value })}
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="modelo">
            Modelo de trabalho
          </label>
          <select
            id="modelo"
            className="field"
            value={value.workModel}
            onChange={(event) => onChange({ ...value, workModel: event.target.value as WorkModel | 'todos' })}
          >
            {MODELS.map((model) => (
              <option key={model} value={model}>
                {model === 'todos' ? 'Todos' : WORK_LABEL[model]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="mb-1.5 block text-sm font-medium" htmlFor="nivel">
            Senioridade
          </label>
          <select
            id="nivel"
            className="field"
            value={value.level}
            onChange={(event) => onChange({ ...value, level: event.target.value as Level | 'todos' })}
          >
            {LEVELS.map((level) => (
              <option key={level} value={level}>
                {level === 'todos' ? 'Todas' : LEVEL_LABEL[level]}
              </option>
            ))}
          </select>
        </div>
      </div>
      <fieldset>
        <legend className="mb-2 text-sm font-medium">Tecnologia</legend>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={value.tag === 'todas' ? 'chip chip-active' : 'chip'} onClick={() => onChange({ ...value, tag: 'todas' })}>
            Todas
          </button>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              className={value.tag === tag ? 'chip chip-active' : 'chip'}
              aria-pressed={value.tag === tag}
              onClick={() => onChange({ ...value, tag })}
            >
              {tag}
            </button>
          ))}
        </div>
      </fieldset>
      {hasActiveFilters(value) ? (
        <div>
          <button type="button" className="btn" onClick={() => onChange(EMPTY_QUERY)}>
            Limpar filtros
          </button>
        </div>
      ) : null}
    </form>
  );
}
