import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer class="mt-16 border-t border-line">
      <div class="mx-auto flex max-w-6xl flex-col gap-2 px-4 py-8 text-sm text-muted sm:flex-row sm:items-center sm:justify-between">
        <p>Trilho · quadro de vagas de TI e candidaturas.</p>
        <p>
          Feito por
          <a class="text-ink underline" href="https://www.linkedin.com/in/gustavogodoy1994/" target="_blank" rel="noopener noreferrer">Gustavo Godoy</a>,
          desenvolvedor front-end.
        </p>
      </div>
    </footer>
  `,
})
export class Footer {}
