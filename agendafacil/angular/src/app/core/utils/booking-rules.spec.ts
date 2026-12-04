import { describe, expect, it } from 'vitest';
import { AVAILABLE_PROFESSIONALS, AVAILABLE_SERVICES, getAvailableTimeSlots } from './booking-rules';

describe('booking rules', () => {
  it('exposes the same services and professional as the React interface', () => {
    expect(AVAILABLE_SERVICES).toHaveLength(5);
    expect(AVAILABLE_SERVICES[0]).toMatchObject({ nome: 'Corte Masculino', duracao: 30, preco: 25 });
    expect(AVAILABLE_PROFESSIONALS).toEqual([{ id: 1, nome: 'Ramon (Proprietário)' }]);
  });

  it('returns weekday, Saturday, and Sunday slots', () => {
    expect(getAvailableTimeSlots('2026-12-01')).toHaveLength(30);
    expect(getAvailableTimeSlots('2026-12-05')).toHaveLength(21);
    expect(getAvailableTimeSlots('2026-12-06')).toHaveLength(11);
    expect(getAvailableTimeSlots('')).toEqual(getAvailableTimeSlots('2026-12-01'));
  });
});
