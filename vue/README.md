# Trilho — Vue

Versão Vue do [Trilho](../README.md), o quadro de vagas de TI e o rastreador de candidaturas.

Vite, Vue 3, TypeScript, Vue Router e Pinia. Tailwind CSS. Testes com Vitest e Vue Test Utils.

```bash
npm install
npm test
npm run dev
```

O servidor sobe em <http://localhost:5174>. `npm run build` gera `dist`.

Na Vercel, use esta pasta como Root Directory. O `vercel.json` cobre o fallback da SPA e o `package.json` pede Node 22.
