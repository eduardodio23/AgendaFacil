import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = () => {
  const autenticacao = inject(AuthService);
  const roteador = inject(Router);
  return autenticacao.estaLogado() ? true : roteador.createUrlTree(['/login']);
};

export const barberGuard: CanActivateFn = () => {
  const autenticacao = inject(AuthService);
  const roteador = inject(Router);
  const usuario = autenticacao.usuarioLogado();

  if (!usuario) {
    return roteador.createUrlTree(['/login']);
  }

  return autenticacao.ehBarbeiro()
    ? true
    : roteador.createUrlTree(['/paginaprincipal']);
};
