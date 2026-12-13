import type { StatusAgendamento } from './agendamento.model';

export interface CredenciaisLogin {
  email: string;
  senha: string;
}

export interface RequisicaoCadastro {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  dataNascimento: string;
  senha: string;
}

export interface RequisicaoCriarAgendamento {
  barbeiroId: number;
  servicoId: number;
  dataHora: string;
  observacao: string;
}

export interface RequisicaoAtualizarAgendamento {
  barbeiroId?: number;
  servicoId?: number;
  dataHora?: string;
  observacao?: string;
}

export interface RequisicaoAlterarStatus {
  status: StatusAgendamento;
}

export interface RespostaMensagem {
  mensagem?: string;
}
