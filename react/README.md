# Trilho — React

Versão React do [Trilho](../README.md), o quadro de vagas de TI e o rastreador de candidaturas.

Vite, React 19, TypeScript e React Router. Tailwind CSS. Testes com Vitest e Testing Library.

```bash
npm install
npm test
npm run dev
```

O servidor sobe em <http://localhost:5173>. `npm run build` gera `dist`.

Na Vercel, use esta pasta como Root Directory. O `vercel.json` cobre o fallback da SPA e o `package.json` pede Node 22.
