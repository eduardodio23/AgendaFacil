import type { ProfessionalOption, ServiceOption } from '../models/booking.model';

export const AVAILABLE_SERVICES: readonly ServiceOption[] = [
  { id: 1, nome: 'Corte Masculino', duracao: 30, preco: 25 },
  { id: 2, nome: 'Corte + Barba', duracao: 60, preco: 30 },
  { id: 3, nome: 'Barba Modelada', duracao: 30, preco: 20 },
  { id: 4, nome: 'Sobrancelha', duracao: 15, preco: 15 },
  { id: 5, nome: 'Luzes / Coloração', duracao: 90, preco: 80 },
];

export const AVAILABLE_PROFESSIONALS: readonly ProfessionalOption[] = [
  { id: 1, nome: 'Ramon (Proprietário)' },
];

const WEEKDAY_SLOTS: readonly string[] = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00', '18:30', '19:00', '19:30',
  '20:00', '20:30', '21:00', '21:30', '22:00', '22:30',
];

const SATURDAY_SLOTS: readonly string[] = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00', '13:30',
  '14:00', '14:30', '15:00', '15:30', '16:00', '16:30',
  '17:00', '17:30', '18:00',
];

const SUNDAY_SLOTS: readonly string[] = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '12:00', '12:30', '13:00',
];

export function getAvailableTimeSlots(date: string | null | undefined): readonly string[] {
  if (!date) {
    return WEEKDAY_SLOTS;
  }

  const dayOfWeek = new Date(`${date}T12:00:00`).getDay();
  if (dayOfWeek === 6) {
    return SATURDAY_SLOTS;
  }
  if (dayOfWeek === 0) {
    return SUNDAY_SLOTS;
  }

  return WEEKDAY_SLOTS;
}
