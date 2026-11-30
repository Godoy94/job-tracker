import { NavLink } from 'react-router-dom';
import { savedLabel } from '../domain/text';
import { toggleTheme, useTracker } from '../store/tracker';

function linkClass(isActive: boolean): string {
  return isActive ? 'nav-link nav-link-active' : 'nav-link';
}

export function Header() {
  const { applications, theme } = useTracker();
  const dark = theme === 'dark';

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <NavLink to="/" className="flex items-center gap-2 text-ink no-underline" end>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-ink font-display text-lg text-paper" aria-hidden="true">
            T
          </span>
          <span className="font-display text-2xl leading-none">Trilho</span>
        </NavLink>
        <nav className="flex items-center gap-1" aria-label="Seções">
          <NavLink to="/" end className={({ isActive }) => linkClass(isActive)}>
            Vagas
          </NavLink>
          <NavLink to="/candidaturas" className={({ isActive }) => linkClass(isActive)}>
            Candidaturas
          </NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <NavLink to="/candidaturas" className="rounded-full border border-line px-3 py-1 text-sm text-ink no-underline">
            {savedLabel(applications.length)}
          </NavLink>
          <button
            type="button"
            className="btn btn-icon"
            aria-pressed={dark}
            aria-label={dark ? 'Ativar tema claro' : 'Ativar tema escuro'}
            onClick={() => toggleTheme()}
          >
            {dark ? <SunIcon /> : <MoonIcon />}
          </button>
        </div>
      </div>
    </header>
  );
}

function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M15.5 3.5a8.5 8.5 0 1 0 5 14.2A8.8 8.8 0 0 1 15.5 3.5Z" stroke="currentColor" strokeWidth="1.7" />
    </svg>
  );
}

function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="1.7" />
      <path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.4 5.4l1.6 1.6M17 17l1.6 1.6M18.6 5.4 17 7M7 17l-1.6 1.6" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}
