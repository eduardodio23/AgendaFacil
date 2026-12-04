import { computed, Injectable, signal } from '@angular/core';
import type { User } from '../models/user.model';

const STORAGE_KEY = 'agendafacil_user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly currentUser = signal<User | null>(this.readStoredUser());

  readonly user = this.currentUser.asReadonly();
  readonly isAuthenticated = computed(() => this.user() !== null);
  readonly isBarber = computed(() => this.user()?.role === 'barbeiro');

  login(user: User): void {
    this.currentUser.set(user);
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, JSON.stringify(user));
    } catch {
      // A sessão permanece ativa durante a página mesmo se o armazenamento estiver indisponível.
    }
  }

  logout(): void {
    this.currentUser.set(null);
    try {
      globalThis.localStorage?.removeItem(STORAGE_KEY);
    } catch {
      // Ignora armazenamento indisponível; o estado reativo já foi limpo.
    }
  }

  private readStoredUser(): User | null {
    try {
      const serializedUser = globalThis.localStorage?.getItem(STORAGE_KEY);
      if (!serializedUser) {
        return null;
      }

      const parsedUser: unknown = JSON.parse(serializedUser);
      if (this.isUser(parsedUser)) {
        return parsedUser;
      }

      globalThis.localStorage?.removeItem(STORAGE_KEY);
      return null;
    } catch {
      return null;
    }
  }

  private isUser(value: unknown): value is User {
    if (typeof value !== 'object' || value === null) {
      return false;
    }

    const candidate = value as Record<string, unknown>;
    return typeof candidate['id'] === 'number'
      && typeof candidate['nome'] === 'string'
      && typeof candidate['email'] === 'string'
      && typeof candidate['telefone'] === 'string'
      && typeof candidate['role'] === 'string';
  }
}
