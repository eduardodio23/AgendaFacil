import { TestBed } from '@angular/core/testing';
import { afterEach, describe, expect, it } from 'vitest';
import type { User } from '../models/user.model';
import { AuthService } from './auth.service';

const sampleUser: User = {
  id: 7,
  nome: 'Cliente de Teste',
  email: 'cliente@gmail.com',
  telefone: '(11) 98765-4321',
  role: 'cliente',
};

describe('AuthService', () => {
  afterEach(() => {
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('starts unauthenticated when there is no stored user', () => {
    localStorage.removeItem('agendafacil_user');
    const service = TestBed.inject(AuthService);
    expect(service.user()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
  });

  it('persists login state using the existing React storage key and clears it on logout', () => {
    const service = TestBed.inject(AuthService);
    service.login(sampleUser);

    expect(service.user()).toEqual(sampleUser);
    expect(service.isAuthenticated()).toBe(true);
    expect(localStorage.getItem('agendafacil_user')).toBe(JSON.stringify(sampleUser));

    service.logout();
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('agendafacil_user')).toBeNull();
  });

  it('restores a valid stored session and rejects malformed JSON', () => {
    localStorage.setItem('agendafacil_user', JSON.stringify(sampleUser));
    expect(TestBed.inject(AuthService).user()).toEqual(sampleUser);

    TestBed.resetTestingModule();
    localStorage.setItem('agendafacil_user', '{bad json');
    expect(TestBed.inject(AuthService).user()).toBeNull();
  });
});
