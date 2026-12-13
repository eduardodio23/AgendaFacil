const DOMINIOS_EMAIL_PERMITIDOS: readonly string[] = [
  'gmail.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.com',
  'mail.com', 'protonmail.com', 'aol.com', 'terra.com.br', 'uol.com.br',
  'ig.com.br', 'globo.com', 'live.com', 'msn.com', 'ymail.com',
];

export function formatarTelefone(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  return digitos
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export function formatarCpf(valor: string): string {
  const digitos = valor.replace(/\D/g, '').slice(0, 11);
  return digitos
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function emailEhPermitido(email: string): boolean {
  const dominio = email.split('@')[1]?.toLowerCase();
  return dominio !== undefined && DOMINIOS_EMAIL_PERMITIDOS.includes(dominio);
}

export function mesNascimentoValido(data: string): boolean {
  if (!data) {
    return true;
  }

  const mes = new Date(data).getMonth() + 1;
  return mes <= 12;
}
