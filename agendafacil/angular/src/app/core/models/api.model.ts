import type { Appointment, AppointmentUpdate } from './appointment.model';
import type { User } from './user.model';

export interface ApiMessage {
  message: string;
}

export interface ApiError extends ApiMessage {
  conflict?: boolean;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface LoginResponse extends ApiMessage {
  usuario: User;
}

export interface RegistrationRequest {
  nome: string;
  email: string;
  telefone: string;
  cpf: string;
  data_nascimento: string;
  senha: string;
}

export interface RegistrationResponse extends ApiMessage {
  usuario: User;
}

export interface ForgotPasswordRequest {
  email: string;
}

export interface ResetPasswordRequest {
  token: string;
  novaSenha: string;
  confirmarSenha: string;
}

export interface ResetTokenValidationResponse extends ApiMessage {
  email: string;
}

export interface AppointmentCreateRequest {
  usuarioId: number;
  servico: string;
  profissional: string;
  data: string;
  horario: string;
  telefone: string;
  valor: number;
  observacoes: string;
  extra: boolean;
}

export interface AppointmentMutationResponse extends ApiMessage {
  agendamento: Appointment;
}

export interface AppointmentUpdateRequest extends AppointmentUpdate {}

export interface AppointmentAvailability {
  date: string;
  professional: string;
  availableSlots: string[];
  bookedSlots: string[];
  extraSlots: string[];
}

export interface BillingRequest {
  valor: number;
  forma_pagamento: string;
}

export interface BillingSummary {
  total: string;
  count: number;
}
