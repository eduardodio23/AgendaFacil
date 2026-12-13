import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import type { RespostaLogin } from '../models/resposta-login.model';
import type { Usuario } from '../models/usuario.model';
import { AuthService } from './auth.service';

const usuarioExemplo: Usuario = {
  id: 7,
  nome: 'Cliente de Teste',
  email: 'cliente@gmail.com',
  telefone: '(11) 98765-4321',
  perfil: 'CLIENTE',
};

describe('AuthService', () => {
  let requisicoes: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    requisicoes = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    requisicoes.verify();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('inicia sem autenticação quando não há sessão armazenada', () => {
    const autenticacao = TestBed.inject(AuthService);
    expect(autenticacao.usuarioLogado()).toBeNull();
    expect(autenticacao.estaLogado()).toBe(false);
  });

  it('armazena a resposta de login e remove a sessão ao sair', () => {
    const autenticacao = TestBed.inject(AuthService);
    const resposta: RespostaLogin = { token: 'token-teste', tipo: 'Bearer', usuario: usuarioExemplo };

    autenticacao.login({ email: usuarioExemplo.email, senha: 'senha-segura' }).subscribe();
    requisicoes.expectOne('http://localhost:8080/api/auth/login').flush(resposta);

    expect(autenticacao.usuarioLogado()).toEqual(usuarioExemplo);
    expect(autenticacao.estaLogado()).toBe(true);
    expect(localStorage.getItem('agendafacil_token')).toBe('token-teste');
    expect(localStorage.getItem('agendafacil_usuario')).toBe(JSON.stringify(usuarioExemplo));

    autenticacao.logout();
    expect(autenticacao.usuarioLogado()).toBeNull();
    expect(localStorage.getItem('agendafacil_token')).toBeNull();
    expect(localStorage.getItem('agendafacil_usuario')).toBeNull();
  });

  it('restaura sessão válida e descarta usuário salvo com JSON inválido', () => {
    localStorage.setItem('agendafacil_token', 'token-salvo');
    localStorage.setItem('agendafacil_usuario', JSON.stringify(usuarioExemplo));
    expect(TestBed.inject(AuthService).usuarioLogado()).toEqual(usuarioExemplo);

    TestBed.resetTestingModule();
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    requisicoes = TestBed.inject(HttpTestingController);
    localStorage.setItem('agendafacil_usuario', '{json inválido');

    const autenticacao = TestBed.inject(AuthService);
    expect(autenticacao.usuarioLogado()).toBeNull();
    expect(localStorage.getItem('agendafacil_usuario')).toBeNull();
    expect(autenticacao.estaLogado()).toBe(false);
  });
});
