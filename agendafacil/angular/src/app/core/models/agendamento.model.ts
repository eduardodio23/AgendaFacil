import type { Servico } from './servico.model';

export type StatusAgendamento = 'AGENDADO' | 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';

export interface Agendamento {
  id: number;
  clienteId: number;
  nomeCliente: string;
  servico: Servico;
  dataHora: string;
  dataHoraFim: string;
  status: StatusAgendamento;
}
