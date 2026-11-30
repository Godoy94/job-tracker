import type { SourceState } from '../domain/types';

export function SourceNote({ source }: { source: SourceState }) {
  if (source === 'carregando') {
    return <p className="text-sm text-muted">Carregando vagas remotas da Remotive…</p>;
  }

  if (source === 'remotive') {
    return (
      <p className="max-w-3xl text-sm leading-relaxed text-muted">
        Vagas remotas da{' '}
        <a className="text-ink underline" href="https://remotive.com" target="_blank" rel="noopener noreferrer">
          Remotive
        </a>
        , junto com o conjunto de exemplo. As vagas marcadas como Exemplo são demonstração local. A Remotive pede que a
        oportunidade original seja aberta no site deles.
      </p>
    );
  }

  return (
    <p className="max-w-3xl text-sm leading-relaxed text-muted" role="status">
      Não foi possível consultar a Remotive agora. Mostrando apenas o conjunto de exemplo, marcado em cada card.
    </p>
  );
}
