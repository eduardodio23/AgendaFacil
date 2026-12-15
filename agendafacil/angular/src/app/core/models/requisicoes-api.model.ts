export interface CredenciaisLogin {
  email: string;
  senha: string;
}

export interface RequisicaoCadastro {
  nome: string;
  email: string;
  senha: string;
}

export interface RequisicaoCriarAgendamento {
  servicoId: number;
  dataHora: string;
}

export interface RespostaMensagem {
  mensagem?: string;
  tokenReset?: string | null;
}
