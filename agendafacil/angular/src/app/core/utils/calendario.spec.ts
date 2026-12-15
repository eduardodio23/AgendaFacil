import { describe, expect, it } from 'vitest';
import {
  converterDataBrasileiraParaIso,
  formatarDataBrasileira,
  formatarMesBrasileiro,
  obterDiasCalendario,
} from './calendario';

describe('calendário em português brasileiro', () => {
  it('formata datas no padrão dia/mês/ano', () => {
    expect(formatarDataBrasileira('2026-12-14')).toBe('14/12/2026');
    expect(formatarDataBrasileira('')).toBe('');
  });

  it('converte datas brasileiras válidas para ISO e rejeita datas impossíveis', () => {
    expect(converterDataBrasileiraParaIso('14/12/2026')).toBe('2026-12-14');
    expect(converterDataBrasileiraParaIso('31/02/2026')).toBeNull();
  });

  it('exibe o mês e o ano em português', () => {
    expect(formatarMesBrasileiro(2026, 12)).toBe('dezembro de 2026');
  });

  it('alinha os dias ao primeiro dia da semana e respeita a duração do mês', () => {
    const dias = obterDiasCalendario(2026, 12);

    expect(dias.slice(0, 2)).toEqual([null, null]);
    expect(dias.filter((dia) => dia !== null)).toHaveLength(31);
    expect(dias.at(-1)).toEqual({ data: '2026-12-31', numero: 31 });
  });
});
