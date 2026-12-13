import type { Barbeiro } from './barbeiro.model';
import type { Servico } from './servico.model';
import type { Usuario } from './usuario.model';

export type StatusAgendamento = 'AGENDADO' | 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';

export interface Agendamento {
  id: number;
  cliente: Usuario;
  barbeiro: Barbeiro;
  servico: Servico;
  dataHora: string;
  status: StatusAgendamento;
  observacao: string | null;
}
