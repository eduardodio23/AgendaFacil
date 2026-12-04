export type UserRole = 'cliente' | 'barbeiro' | (string & {});

export interface User {
  id: number;
  nome: string;
  email: string;
  telefone: string;
  role: UserRole;
}

export interface UserSummary {
  id: number;
  nome: string;
  email: string;
  telefone: string;
}
