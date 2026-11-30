export function Footer() {
  return (
    <footer className="mt-16 border-t border-line">
      <div className="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Trilho · quadro de vagas de TI e candidaturas.</p>
        <p>
          Feito por{' '}
          <a className="text-ink underline" href="https://www.linkedin.com/in/gustavogodoy1994/" target="_blank" rel="noopener noreferrer">
            Gustavo Godoy
          </a>
          , desenvolvedor front-end.
        </p>
      </div>
    </footer>
  );
}
