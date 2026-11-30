export type WorkModel = 'remoto' | 'hibrido' | 'presencial';

export type Level = 'junior' | 'pleno' | 'senior';

export type AppStatus = 'salva' | 'aplicada' | 'entrevista' | 'oferta' | 'recusada';

export type JobSource = 'remotive' | 'exemplo';

export type SourceState = 'carregando' | 'remotive' | 'exemplo';

export type Theme = 'light' | 'dark';

export interface Job {
  id: string;
  title: string;
  company: string;
  location: string;
  workModel: WorkModel;
  level: Level;
  tags: string[];
  salary: string | null;
  descriptionHtml: string;
  summary: string;
  url: string | null;
  publishedAt: string;
  source: JobSource;
}

export interface Application {
  jobId: string;
  status: AppStatus;
  notes: string;
  savedAt: string;
  updatedAt: string;
  appliedAt: string | null;
  interviewAt: string | null;
}

export interface JobQuery {
  query: string;
  workModel: WorkModel | 'todos';
  level: Level | 'todos';
  tag: string;
}

export interface ApplicationDraft {
  status: AppStatus;
  notes: string;
  appliedAt: string;
  interviewAt: string;
}
