import type { Agendamento, StatusAgendamento } from './agendamento.model';
import type { Servico } from './servico.model';

export interface FiltrosGestao {
  inicio: string;
  fim: string;
  status?: StatusAgendamento;
}

export interface ServicoGestao extends Servico {
  ativo: boolean;
}

export interface RequisicaoServicoGestao {
  nome: string;
  descricao: string;
  duracaoMinutos: number;
  preco: number;
  ativo: boolean;
}

export interface ResumoGestao {
  totalAgendamentos: number;
  agendados: number;
  confirmados: number;
  concluidos: number;
  cancelados: number;
  faturamento: number;
}

export type AgendamentoGestao = Agendamento;
