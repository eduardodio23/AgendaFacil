export interface DiaCalendario {
  data: string;
  numero: number;
}

export function formatarDataBrasileira(dataIso: string): string {
  const partes = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dataIso);
  if (!partes) {
    return '';
  }

  return `${partes[3]}/${partes[2]}/${partes[1]}`;
}

export function converterDataBrasileiraParaIso(dataBrasileira: string): string | null {
  const partes = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(dataBrasileira);
  if (!partes) {
    return null;
  }

  const dia = Number(partes[1]);
  const mes = Number(partes[2]);
  const ano = Number(partes[3]);
  const data = new Date(ano, mes - 1, dia);
  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) {
    return null;
  }

  return `${partes[3]}-${partes[2]}-${partes[1]}`;
}

export function formatarMesBrasileiro(ano: number, mes: number): string {
  return new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' })
    .format(new Date(ano, mes - 1, 1));
}

export function obterDiasCalendario(ano: number, mes: number): (DiaCalendario | null)[] {
  const primeiroDiaDaSemana = new Date(ano, mes - 1, 1).getDay();
  const quantidadeDeDias = new Date(ano, mes, 0).getDate();
  const espacosVazios = Array.from({ length: primeiroDiaDaSemana }, () => null);
  const dias = Array.from({ length: quantidadeDeDias }, (_, indice) => ({
    data: `${ano}-${String(mes).padStart(2, '0')}-${String(indice + 1).padStart(2, '0')}`,
    numero: indice + 1,
  }));

  return [...espacosVazios, ...dias];
}
