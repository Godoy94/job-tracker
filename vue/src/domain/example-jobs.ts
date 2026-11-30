import type { Job, Level, WorkModel } from './types';

interface ExampleInput {
  id: string;
  title: string;
  company: string;
  location: string;
  workModel: WorkModel;
  level: Level;
  tags: string[];
  salary: string;
  publishedAt: string;
  summary: string;
  paragraphs: string[];
}

function exampleJob(input: ExampleInput): Job {
  const note =
    '<p><strong>Exemplo.</strong> Esta vaga faz parte do conjunto de demonstração do Trilho e não é uma oportunidade real.</p>';
  const body = input.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join('');
  return {
    id: input.id,
    title: input.title,
    company: input.company,
    location: input.location,
    workModel: input.workModel,
    level: input.level,
    tags: input.tags,
    salary: input.salary,
    descriptionHtml: note + body,
    summary: input.summary,
    url: null,
    publishedAt: input.publishedAt,
    source: 'exemplo',
  };
}

export const EXAMPLE_JOBS: Job[] = [
  exampleJob({
    id: 'ex-node-pleno',
    title: 'Desenvolvedor(a) Node.js',
    company: 'Manhã Studio',
    location: 'Remoto — Brasil',
    workModel: 'remoto',
    level: 'pleno',
    tags: ['Node.js', 'TypeScript'],
    salary: 'R$ 10.000 a R$ 13.000',
    publishedAt: '2026-11-27',
    summary: 'API e integrações em Node.js e TypeScript para um estúdio de produto digital.',
    paragraphs: [
      'A Manhã Studio procura alguém para cuidar de serviços HTTP, filas e integrações com o front-end.',
      'O dia a dia inclui revisão de pull requests, testes e conversa direta com design. Experiência com TypeScript é esperada.',
    ],
  }),
  exampleJob({
    id: 'ex-suporte-pleno',
    title: 'Analista de Suporte N2',
    company: 'Nuvem Caipira',
    location: 'Remoto — Brasil',
    workModel: 'remoto',
    level: 'pleno',
    tags: ['Suporte'],
    salary: 'R$ 5.000 a R$ 7.000',
    publishedAt: '2026-11-25',
    summary: 'Suporte técnico N2 para um produto SaaS usado por times de operação.',
    paragraphs: [
      'Você investiga incidentes, reproduz bugs e escreve para o time de engenharia o que falta para corrigir.',
      'O horário é comercial, com plantão leve uma vez por mês. Boa escrita e calma com cliente irritado pesam mais do que um diploma.',
    ],
  }),
  exampleJob({
    id: 'ex-react-pleno',
    title: 'Desenvolvedor(a) React',
    company: 'Farol Digital',
    location: 'Híbrido — São Paulo, SP',
    workModel: 'hibrido',
    level: 'pleno',
    tags: ['React', 'TypeScript'],
    salary: 'R$ 9.000 a R$ 12.000',
    publishedAt: '2026-11-22',
    summary: 'Produto interno em React e TypeScript, com dois dias presenciais em São Paulo.',
    paragraphs: [
      'O time entrega um painel usado pelo comercial. Há componentes antigos em classes e um plano de migrar o que dói.',
      'Presença na Paulista às terças e quintas. O resto do trabalho é remoto.',
    ],
  }),
  exampleJob({
    id: 'ex-front-senior',
    title: 'Especialista Front-end',
    company: 'Margem',
    location: 'Híbrido — São Paulo, SP',
    workModel: 'hibrido',
    level: 'senior',
    tags: ['React', 'Angular', 'TypeScript'],
    salary: 'R$ 16.000 a R$ 20.000',
    publishedAt: '2026-11-21',
    summary: 'Referência técnica de front-end entre um app React e um legado Angular.',
    paragraphs: [
      'A Margem mantém dois produtos: um painel novo em React e um módulo financeiro ainda em Angular.',
      'A pessoa especialista define padrões, revisa arquitetura e ajuda o time a escolher o que migrar primeiro.',
    ],
  }),
  exampleJob({
    id: 'ex-python-junior',
    title: 'Desenvolvedor(a) Python',
    company: 'Laje Tech',
    location: 'Remoto — Brasil',
    workModel: 'remoto',
    level: 'junior',
    tags: ['Python'],
    salary: 'R$ 5.000 a R$ 7.000',
    publishedAt: '2026-11-19',
    summary: 'Primeira vaga júnior em Python para automações internas e scripts de dados.',
    paragraphs: [
      'Você vai mexer em scripts que hoje vivem na máquina de alguém, com revisão e testes a partir de agora.',
      'A Laje aceita portfólio de estudo. O que importa é conseguir explicar um bug com calma.',
    ],
  }),
  exampleJob({
    id: 'ex-angular-senior',
    title: 'Desenvolvedor(a) Front-end Angular',
    company: 'Oficina Norte',
    location: 'Remoto — Brasil',
    workModel: 'remoto',
    level: 'senior',
    tags: ['Angular', 'TypeScript'],
    salary: 'R$ 14.000 a R$ 18.000',
    publishedAt: '2026-11-18',
    summary: 'Liderança técnica de um produto Angular usado por operações em todo o Brasil.',
    paragraphs: [
      'A Oficina Norte quer alguém que já tenha carregado um app Angular grande: rotas preguiçosas, formulários reativos e estado previsível.',
      'Há liberdade para propor a migração de módulos antigos, desde que o suporte ao cliente não pare.',
    ],
  }),
  exampleJob({
    id: 'ex-angular-pleno',
    title: 'Desenvolvedor(a) Angular',
    company: 'Serra & Código',
    location: 'Híbrido — Belo Horizonte, MG',
    workModel: 'hibrido',
    level: 'pleno',
    tags: ['Angular', 'TypeScript'],
    salary: 'R$ 8.000 a R$ 11.000',
    publishedAt: '2026-11-15',
    summary: 'Time pequeno de Angular em Belo Horizonte, com um dia presencial por semana.',
    paragraphs: [
      'O produto é um sistema de ordens de serviço. A stack é Angular, TypeScript e uma API que o próprio time mantém.',
      'Procuram alguém pleno que goste de formulário grande e de deixar a tela compreensível para quem usa no galpão.',
    ],
  }),
  exampleJob({
    id: 'ex-vue-junior',
    title: 'Desenvolvedor(a) Vue.js',
    company: 'Estúdio Leme',
    location: 'Presencial — Recife, PE',
    workModel: 'presencial',
    level: 'junior',
    tags: ['Vue'],
    salary: 'R$ 4.500 a R$ 6.000',
    publishedAt: '2026-11-12',
    summary: 'Vaga júnior presencial em Recife para um estúdio que constrói sites em Vue.',
    paragraphs: [
      'O Estúdio Leme faz sites institucionais e um painel simples de conteúdo. A maior parte do código novo é Vue 3.',
      'A vaga é presencial no Recife Antigo. Mentoria existe, e o primeiro mês é de pair programming.',
    ],
  }),
  exampleJob({
    id: 'ex-react-senior',
    title: 'Desenvolvedor(a) Front-end Sênior',
    company: 'Ateliê Pixel',
    location: 'Remoto — Brasil',
    workModel: 'remoto',
    level: 'senior',
    tags: ['React', 'TypeScript'],
    salary: 'R$ 15.000 a R$ 19.000',
    publishedAt: '2026-11-08',
    summary: 'Front-end sênior para um produto de design em React, com autonomia de ponta a ponta.',
    paragraphs: [
      'O Ateliê Pixel cuida de uma ferramenta de aprovação de layout. Performance e acessibilidade estão no contrato com o cliente.',
      'Esperam alguém que já tenha medido um bundle e que saiba dizer não para uma dependência nova.',
    ],
  }),
  exampleJob({
    id: 'ex-java-pleno',
    title: 'Desenvolvedor(a) Java',
    company: 'Trilha Livre',
    location: 'Presencial — Porto Alegre, RS',
    workModel: 'presencial',
    level: 'pleno',
    tags: ['Java'],
    salary: 'R$ 9.500 a R$ 12.500',
    publishedAt: '2026-11-05',
    summary: 'Backend Java presencial em Porto Alegre, com integração a um front-end já existente.',
    paragraphs: [
      'A Trilha Livre mantém serviços de pagamento interno. A base é Java e o time senta junto todos os dias.',
      'Não é vaga de front-end, mas a pessoa conversa com quem faz a interface e precisa saber ler um contrato de API.',
    ],
  }),
  exampleJob({
    id: 'ex-suporte-junior',
    title: 'Suporte ao cliente de produto',
    company: 'Porto Dois',
    location: 'Presencial — Curitiba, PR',
    workModel: 'presencial',
    level: 'junior',
    tags: ['Suporte'],
    salary: 'R$ 3.200 a R$ 4.200',
    publishedAt: '2026-11-03',
    summary: 'Primeiro atendimento presencial em Curitiba para um software de estoque.',
    paragraphs: [
      'A Porto Dois atende lojas que usam o sistema todo dia. Muita ligação, algum e-mail e um canal interno com engenharia.',
      'Serve para quem está começando em suporte e gosta de explicar a mesma tela de jeitos diferentes.',
    ],
  }),
  exampleJob({
    id: 'ex-vue-senior',
    title: 'Especialista Vue.js',
    company: 'Casa do Commit',
    location: 'Híbrido — Florianópolis, SC',
    workModel: 'hibrido',
    level: 'senior',
    tags: ['Vue', 'TypeScript'],
    salary: 'R$ 13.000 a R$ 16.000',
    publishedAt: '2026-10-28',
    summary: 'Especialista Vue para organizar um design system e o app principal da Casa do Commit.',
    paragraphs: [
      'O app cresceu sem um dono claro de componentes. A vaga existe para isso: padrões, Pinia onde faz sentido e revisão cuidadosa.',
      'Dois dias no escritório em Florianópolis. O restante é remoto.',
    ],
  }),
];
