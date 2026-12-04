export interface ServiceOption {
  id: number;
  nome: string;
  duracao: number;
  preco: number;
}

export interface ProfessionalOption {
  id: number;
  nome: string;
}

export interface BillingFormValue {
  valor: string;
  forma_pagamento: string;
}
