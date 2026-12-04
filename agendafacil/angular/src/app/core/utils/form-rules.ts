const ALLOWED_EMAIL_DOMAINS: readonly string[] = [
  'gmail.com', 'hotmail.com', 'outlook.com', 'icloud.com', 'yahoo.com',
  'mail.com', 'protonmail.com', 'aol.com', 'terra.com.br', 'uol.com.br',
  'ig.com.br', 'globo.com', 'live.com', 'msn.com', 'ymail.com',
];

export function formatPhone(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/^(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d)/, '$1-$2');
}

export function formatCpf(value: string): string {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/^(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

export function isAllowedEmail(email: string): boolean {
  const domain = email.split('@')[1]?.toLowerCase();
  return domain !== undefined && ALLOWED_EMAIL_DOMAINS.includes(domain);
}

/** Mantém a regra atualmente aplicada pelo frontend e backend React. */
export function isValidBirthMonth(dateString: string): boolean {
  if (!dateString) {
    return true;
  }

  const month = new Date(dateString).getMonth() + 1;
  return month <= 12;
}
