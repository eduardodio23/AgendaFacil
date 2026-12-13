import { HttpClient, HttpParams } from '@angular/common/http';
import { computed, Injectable, inject, signal } from '@angular/core';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { CredenciaisLogin, RequisicaoCadastro, RespostaMensagem } from '../models/requisicoes-api.model';
import type { RespostaLogin } from '../models/resposta-login.model';
import type { PerfilUsuario, Usuario } from '../models/usuario.model';

const TOKEN_STORAGE_KEY = 'agendafacil_token';
const USUARIO_STORAGE_KEY = 'agendafacil_usuario';
const PERFIS_VALIDOS: readonly PerfilUsuario[] = ['CLIENTE', 'BARBEIRO', 'ADMIN'];

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = environment.apiUrl.replace(/\/+$/, '');
  private readonly token = signal(this.lerToken());
  private readonly usuario = signal<Usuario | null>(this.lerUsuario());

  readonly usuarioAtual = this.usuario.asReadonly();
  readonly autenticado = computed(() => this.estaLogado());

  login(credenciais: CredenciaisLogin): Observable<RespostaLogin> {
    return this.http.post<RespostaLogin>(`${this.apiUrl}/auth/login`, credenciais).pipe(
      tap((resposta) => this.salvarSessao(resposta)),
    );
  }

  cadastrar(dados: RequisicaoCadastro): Observable<RespostaLogin> {
    return this.http.post<RespostaLogin>(`${this.apiUrl}/auth/register`, dados);
  }

  esqueciSenha(email: string): Observable<RespostaMensagem> {
    return this.http.post<RespostaMensagem>(`${this.apiUrl}/auth/esqueci-senha`, { email });
  }

  validarTokenReset(token: string): Observable<RespostaMensagem> {
    const parametros = new HttpParams().set('token', token);
    return this.http.get<RespostaMensagem>(`${this.apiUrl}/auth/reset-senha/validar`, { params: parametros });
  }

  resetarSenha(token: string, novaSenha: string, confirmarSenha: string): Observable<RespostaMensagem> {
    return this.http.post<RespostaMensagem>(`${this.apiUrl}/auth/reset-senha`, {
      token,
      novaSenha,
      confirmarSenha,
    });
  }

  logout(): void {
    this.token.set(null);
    this.usuario.set(null);
    globalThis.localStorage.removeItem(TOKEN_STORAGE_KEY);
    globalThis.localStorage.removeItem(USUARIO_STORAGE_KEY);
  }

  usuarioLogado(): Usuario | null {
    return this.usuario();
  }

  estaLogado(): boolean {
    return this.token() !== null && this.usuario() !== null;
  }

  ehBarbeiro(): boolean {
    const perfil = this.usuario()?.perfil;
    return perfil === 'BARBEIRO' || perfil === 'ADMIN';
  }

  tokenAtual(): string | null {
    return this.token();
  }

  private salvarSessao(resposta: RespostaLogin): void {
    this.token.set(resposta.token);
    this.usuario.set(resposta.usuario);
    globalThis.localStorage.setItem(TOKEN_STORAGE_KEY, resposta.token);
    globalThis.localStorage.setItem(USUARIO_STORAGE_KEY, JSON.stringify(resposta.usuario));
  }

  private lerToken(): string | null {
    return globalThis.localStorage.getItem(TOKEN_STORAGE_KEY);
  }

  private lerUsuario(): Usuario | null {
    const valor = globalThis.localStorage.getItem(USUARIO_STORAGE_KEY);
    if (!valor) {
      return null;
    }

    try {
      const usuario: unknown = JSON.parse(valor);
      if (this.ehUsuario(usuario)) {
        return usuario;
      }
    } catch {
      globalThis.localStorage.removeItem(USUARIO_STORAGE_KEY);
    }

    return null;
  }

  private ehUsuario(valor: unknown): valor is Usuario {
    if (typeof valor !== 'object' || valor === null) {
      return false;
    }

    const candidato = valor as Record<string, unknown>;
    return typeof candidato['id'] === 'number'
      && typeof candidato['nome'] === 'string'
      && typeof candidato['email'] === 'string'
      && PERFIS_VALIDOS.includes(candidato['perfil'] as PerfilUsuario);
  }
}
