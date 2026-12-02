# Trilho

Quadro de vagas de TI e rastreador de candidaturas. A mesma aplicação está implementada três vezes, com o mesmo visual e as mesmas funções:

- [`angular/`](angular/) — Angular 22, componentes standalone, Signals e Reactive Forms
- [`react/`](react/) — Vite, React 19, TypeScript e React Router
- [`vue/`](vue/) — Vite, Vue 3, TypeScript, Vue Router e Pinia

As três usam Tailwind CSS. A interface está em português do Brasil.

## O que dá para fazer

- Buscar vagas e filtrar por modelo de trabalho (remoto, híbrido, presencial), senioridade (júnior, pleno, sênior) e tecnologia (Angular, React, Vue, Suporte e as tags que aparecerem nas vagas).
- Abrir o detalhe de uma vaga.
- Salvar a vaga e acompanhar a candidatura pelos status **salva**, **aplicada**, **entrevista**, **oferta** e **recusada**, num quadro.
- Anotar cada candidatura e registrar a data em que aplicou e a data da entrevista.
- Ver quantas candidaturas existem em cada status.
- Manter tudo neste navegador (`localStorage`) e alternar o tema claro/escuro. O layout é responsivo.

As vagas remotas vêm da [Remotive](https://remotive.com/api/remote-jobs), uma API pública que responde com CORS liberado e não pede chave. Se a consulta falhar, o app continua com um conjunto local. Essas vagas levam o selo **Exemplo** e o texto deixa claro que não são oportunidades reais. Quando a Remotive responde, as vagas de exemplo continuam na lista, marcadas, para os filtros de híbrido, presencial e suporte não ficarem vazios. Cada vaga da Remotive aponta de volta para a página original.

## Capturas

Lista no desktop. Angular, React e Vue:

![Lista de vagas no Angular, desktop](docs/screenshots/angular-desktop-vagas.png)

![Lista de vagas no React, desktop](docs/screenshots/react-desktop-vagas.png)

![Lista de vagas no Vue, desktop](docs/screenshots/vue-desktop-vagas.png)

A mesma lista no celular:

![Lista de vagas no Angular, celular](docs/screenshots/angular-mobile-vagas.png)

![Lista de vagas no React, celular](docs/screenshots/react-mobile-vagas.png)

![Lista de vagas no Vue, celular](docs/screenshots/vue-mobile-vagas.png)

Candidaturas, com o resumo por status e o quadro:

![Quadro de candidaturas no Angular](docs/screenshots/angular-desktop-candidaturas.png)

![Quadro de candidaturas no React](docs/screenshots/react-desktop-candidaturas.png)

![Quadro de candidaturas no Vue](docs/screenshots/vue-desktop-candidaturas.png)

Tema escuro, na versão Angular:

![Candidaturas no tema escuro](docs/screenshots/angular-desktop-escuro.png)

## Como rodar

É preciso Node.js 22. Em cada pasta, `npm install`, `npm test` e o servidor de desenvolvimento. Os três podem ficar no ar ao mesmo tempo.

### Angular

```bash
cd angular
npm install
npm test
npm start
```

Abre em <http://localhost:4200>.

### React

```bash
cd react
npm install
npm test
npm run dev
```

Abre em <http://localhost:5173>.

### Vue

```bash
cd vue
npm install
npm test
npm run dev
```

Abre em <http://localhost:5174>.

`npm run build` em cada pasta gera o pacote de produção.

## Testes

`npm test` em cada pasta roda a suíte uma vez e termina.

Os testes de domínio exercitam o filtro (texto, acento, modelo, senioridade e tecnologia), a leitura da Remotive, o texto seguro, as datas e a candidatura: salvar, avançar, editar, validar, contar e persistir. Os testes de componente percorrem o que a pessoa faz na tela. A lista mostra o conjunto de exemplo, filtra, esvazia quando nada combina e salva uma vaga. O detalhe abre uma vaga de exemplo, uma vaga que não existe e uma vaga vinda da API. O quadro começa vazio, avança o status até a oferta, recusa data e anotação inválidas, remove a candidatura e ainda mostra um registro cuja vaga saiu da lista. O botão de tema e o contador de salvas entram nessa leva.

A consulta à Remotive entra com uma resposta fixa, ou com uma falha de propósito, para o resultado não depender da rede. Os três estados aparecem: carregando, resposta e erro.

No GitHub Actions, o workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) faz o mesmo nas três pastas: instala com `npm ci`, roda o lint quando a pasta tem esse script, gera o build e executa os testes. O lint automatizado está na versão React (`npm run lint`). O build do Vue também checa os tipos.

## Deploy na Vercel

Cada pasta é um projeto. Na Vercel, o **Root Directory** é a pasta daquela versão. O `vercel.json` de cada uma reescreve as rotas da SPA para `index.html`, e o `package.json` pede Node `22.x` em `engines`.

| App | Root Directory | Saída do build |
| --- | --- | --- |
| Angular | `angular` | `dist/angular/browser` |
| React | `react` | `dist` |
| Vue | `vue` | `dist` |

## Como cada framework resolve a mesma coisa

A regra de negócio é a mesma nos três: filtro, leitura da Remotive, texto seguro, candidatura e estatística ficam em funções puras na pasta `domain/` de cada app. O que muda é o encaixe com o framework.

| | Angular | React | Vue |
| --- | --- | --- | --- |
| Estado | Serviço `Tracker` com `signal`, `computed` e `effect`. O `effect` grava as candidaturas e aplica o tema. | Store externa lida com `useSyncExternalStore`. O snapshot é imutável e cada ação persiste no `localStorage`. | Pinia em setup store: `ref`, `computed` e `watch` para persistir e trocar o tema. |
| Rotas | `provideRouter`, `routerLink`, `routerLinkActive` e `ActivatedRoute`, com o parâmetro convertido em signal por `toSignal`. | React Router: `BrowserRouter`, `Routes`, `NavLink`, `useParams` e `useSearchParams`. | Vue Router: `createRouter`, `RouterLink`, `useRoute` e `useRouter`. |
| Formulários | Reactive Forms. A busca e o editor da candidatura usam `FormBuilder`, `formControlName` e `Validators`. O `valueChanges` da busca vira signal. | Inputs controlados, com o valor no estado do componente. | `v-model` na busca, nos filtros e no editor da candidatura. |
| Testes | Vitest via `ng test`, com TestBed nas telas e testes diretos das funções de domínio. | Vitest e Testing Library, nas telas e nas funções de domínio. | Vitest e Testing Library, nas telas e nas funções de domínio. |

## Autor

Feito por [Gustavo Godoy](https://www.linkedin.com/in/gustavogodoy1994/), desenvolvedor front-end.
