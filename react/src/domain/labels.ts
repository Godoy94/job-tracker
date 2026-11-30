import type { AppStatus, Level, WorkModel } from './types';

export const WORK_LABEL: Record<WorkModel, string> = {
  remoto: 'Remoto',
  hibrido: 'Híbrido',
  presencial: 'Presencial',
};

export const LEVEL_LABEL: Record<Level, string> = {
  junior: 'Júnior',
  pleno: 'Pleno',
  senior: 'Sênior',
};

export const STATUS_ORDER: AppStatus[] = ['salva', 'aplicada', 'entrevista', 'oferta', 'recusada'];

export const STATUS_LABEL: Record<AppStatus, string> = {
  salva: 'Salva',
  aplicada: 'Aplicada',
  entrevista: 'Entrevista',
  oferta: 'Oferta',
  recusada: 'Recusada',
};

export const STATUS_HINT: Record<AppStatus, string> = {
  salva: 'Guardada para decidir',
  aplicada: 'Candidatura enviada',
  entrevista: 'Conversa marcada',
  oferta: 'Proposta recebida',
  recusada: 'Não seguiu',
};

export const FILTER_TAGS = [
  'Angular',
  'React',
  'Vue',
  'TypeScript',
  'Node.js',
  'Suporte',
  'Java',
  'Python',
  '.NET',
] as const;

export function nextStatus(status: AppStatus): AppStatus | null {
  if (status === 'salva') return 'aplicada';
  if (status === 'aplicada') return 'entrevista';
  if (status === 'entrevista') return 'oferta';
  return null;
}
