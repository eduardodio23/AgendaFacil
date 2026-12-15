import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { map, Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { Agendamento } from '../models/agendamento.model';
import type { RequisicaoCriarAgendamento } from '../models/requisicoes-api.model';

interface RespostaDisponibilidade {
  data: string;
  servicoId: number;
  horarios: string[];
}

@Injectable({ providedIn: 'root' })
export class AgendamentoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl.replace(/\/+$/, '')}/agendamentos`;

  criar(dados: RequisicaoCriarAgendamento): Observable<Agendamento> {
    return this.http.post<Agendamento>(this.apiUrl, dados);
  }

  listarMeus(): Observable<Agendamento[]> {
    return this.http.get<Agendamento[]>(`${this.apiUrl}/meus`);
  }

  cancelar(id: number): Observable<void> {
    return this.http.patch<void>(`${this.apiUrl}/${encodeURIComponent(String(id))}/cancelar`, null);
  }

  horariosDisponiveis(data: string, servicoId: number): Observable<string[]> {
    const parametros = new HttpParams()
      .set('data', data)
      .set('servicoId', String(servicoId));
    return this.http.get<RespostaDisponibilidade>(`${this.apiUrl}/horarios-disponiveis`, { params: parametros })
      .pipe(map((resposta) => resposta.horarios.map((horario) => horario.slice(11, 16))));
  }
}
