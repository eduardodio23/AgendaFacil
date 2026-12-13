import { describe, expect, it } from 'vitest';
import { emailEhPermitido, formatarCpf, formatarTelefone, mesNascimentoValido } from './regras-formulario';

describe('regras de formulário', () => {
  it('formats Brazilian phone numbers and limits them to 11 digits', () => {
    expect(formatarTelefone('11987654321')).toBe('(11) 98765-4321');
    expect(formatarTelefone('1198765432199')).toBe('(11) 98765-4321');
  });

  it('formats CPF and limits it to 11 digits', () => {
    expect(formatarCpf('12345678901')).toBe('123.456.789-01');
    expect(formatarCpf('123456789012')).toBe('123.456.789-01');
  });

  it('accepts only configured email domains', () => {
    expect(emailEhPermitido('pessoa@gmail.com')).toBe(true);
    expect(emailEhPermitido('pessoa@dominio-inexistente.test')).toBe(false);
  });

  it('keeps the existing empty-date behavior and validates month range', () => {
    expect(mesNascimentoValido('')).toBe(true);
    expect(mesNascimentoValido('2000-12-01')).toBe(true);
  });
});
