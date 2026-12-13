import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { environment } from '../../../environments/environment';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (requisicao, proximo) => {
  const token = inject(AuthService).tokenAtual();
  const apiUrl = environment.apiUrl.replace(/\/+$/, '');

  const ehRequisicaoApi = requisicao.url === apiUrl
    || requisicao.url.startsWith(`${apiUrl}/`)
    || requisicao.url.startsWith(`${apiUrl}?`);

  if (!token || !ehRequisicaoApi) {
    return proximo(requisicao);
  }

  return proximo(requisicao.clone({
    setHeaders: { Authorization: `Bearer ${token}` },
  }));
};
