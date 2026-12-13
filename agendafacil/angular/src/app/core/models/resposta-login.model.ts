import type { Usuario } from './usuario.model';

export interface RespostaLogin {
  token: string;
  tipo: string;
  usuario: Usuario;
}
