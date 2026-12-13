import { HttpErrorResponse } from '@angular/common/http';

export function obterMensagemErro(erro: unknown, alternativa: string): string {
  if (erro instanceof HttpErrorResponse) {
    const corpo: unknown = erro.error;
    if (ehObjeto(corpo) && typeof corpo['mensagem'] === 'string') {
      return corpo['mensagem'];
    }
    return alternativa;
  }

  if (erro instanceof Error) {
    return erro.message;
  }

  return alternativa;
}

function ehObjeto(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === 'object' && valor !== null;
}
