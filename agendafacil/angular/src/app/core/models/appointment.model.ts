import type { UserSummary } from './user.model';

export type AppointmentStatus =
  | 'agendado'
  | 'extra'
  | 'cancelado'
  | (string & {});

export type MonetaryValue = number | string;

export interface Appointment {
  id: number;
  usuarioId: number;
  servico: string;
  profissional: string;
  data: string;
  horario: string;
  telefone: string;
  valor: MonetaryValue;
  forma_pagamento: string | null;
  faturado: boolean;
  observacoes: string | null;
  canceled: boolean;
  extra: boolean;
  status: AppointmentStatus;
  Usuario?: UserSummary;
  createdAt?: string;
  updatedAt?: string;
}

export interface AppointmentDraft {
  servico: string;
  profissional: string;
  data: string;
  horario: string;
  telefone: string;
  observacoes: string;
}

export interface AppointmentUpdate {
  servico?: string;
  profissional?: string;
  data?: string;
  horario?: string;
  telefone?: string;
  valor?: MonetaryValue;
  observacoes?: string;
}
