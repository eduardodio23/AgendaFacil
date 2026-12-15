import type { Servico } from './servico.model';

export type StatusAgendamento = 'AGENDADO' | 'CONFIRMADO' | 'CONCLUIDO' | 'CANCELADO';
export type FormaPagamento = 'PIX' | 'DINHEIRO' | 'CARTAO_DEBITO' | 'CARTAO_CREDITO';

export interface Agendamento {
  id: number;
  clienteId: number;
  nomeCliente: string;
  servico: Servico;
  dataHora: string;
  dataHoraFim: string;
  status: StatusAgendamento;
  valorCobrado: number;
  formaPagamento: FormaPagamento | null;
}
