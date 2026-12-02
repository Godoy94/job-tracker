# Trilho — Angular

Versão Angular do [Trilho](../README.md), o quadro de vagas de TI e o rastreador de candidaturas.

Angular 22, componentes standalone, Signals e Reactive Forms. Tailwind CSS. Testes com Vitest (`ng test`).

```bash
npm install
npm test
npm start
```

O servidor sobe em <http://localhost:4200>. `npm run build` gera `dist/angular/browser`. `npm test` roda o Vitest pelo `ng test`, uma vez só: domínio, lista, detalhe, quadro e tema. A Remotive fica mockada.

Na Vercel, use esta pasta como Root Directory. O `vercel.json` cobre o fallback da SPA e o `package.json` pede Node 22.
