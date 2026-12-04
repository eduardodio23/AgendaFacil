import { describe, expect, it } from 'vitest';
import { formatCpf, formatPhone, isAllowedEmail, isValidBirthMonth } from './form-rules';

describe('form rules', () => {
  it('formats Brazilian phone numbers and limits them to 11 digits', () => {
    expect(formatPhone('11987654321')).toBe('(11) 98765-4321');
    expect(formatPhone('1198765432199')).toBe('(11) 98765-4321');
  });

  it('formats CPF and limits it to 11 digits', () => {
    expect(formatCpf('12345678901')).toBe('123.456.789-01');
    expect(formatCpf('123456789012')).toBe('123.456.789-01');
  });

  it('accepts only configured email domains', () => {
    expect(isAllowedEmail('pessoa@gmail.com')).toBe(true);
    expect(isAllowedEmail('pessoa@dominio-inexistente.test')).toBe(false);
  });

  it('keeps the existing empty-date behavior and validates month range', () => {
    expect(isValidBirthMonth('')).toBe(true);
    expect(isValidBirthMonth('2000-12-01')).toBe(true);
  });
});
