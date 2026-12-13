export type PerfilUsuario = 'CLIENTE' | 'BARBEIRO' | 'ADMIN';

export interface Usuario {
  id: number;
  nome: string;
  email: string;
  telefone?: string;
  perfil: PerfilUsuario;
}
