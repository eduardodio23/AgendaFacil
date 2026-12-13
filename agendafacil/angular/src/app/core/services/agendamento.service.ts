import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { Agendamento, StatusAgendamento } from '../models/agendamento.model';
import type {
  RequisicaoAlterarStatus,
  RequisicaoAtualizarAgendamento,
  RequisicaoCriarAgendamento,
} from '../models/requisicoes-api.model';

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

  buscarPorId(id: number): Observable<Agendamento> {
    return this.http.get<Agendamento>(`${this.apiUrl}/${encodeURIComponent(String(id))}`);
  }

  remarcar(id: number, dados: RequisicaoAtualizarAgendamento): Observable<Agendamento> {
    return this.http.put<Agendamento>(`${this.apiUrl}/${encodeURIComponent(String(id))}`, dados);
  }

  cancelar(id: number): Observable<Agendamento> {
    return this.http.patch<Agendamento>(`${this.apiUrl}/${encodeURIComponent(String(id))}/cancelar`, {});
  }

  alterarStatus(id: number, status: StatusAgendamento): Observable<Agendamento> {
    const dados: RequisicaoAlterarStatus = { status };
    return this.http.patch<Agendamento>(`${this.apiUrl}/${encodeURIComponent(String(id))}/status`, dados);
  }

  listarPorBarbeiro(barbeiroId: number, data: string): Observable<Agendamento[]> {
    const parametros = new HttpParams().set('data', data);
    return this.http.get<Agendamento[]>(
      `${this.apiUrl}/barbeiro/${encodeURIComponent(String(barbeiroId))}`,
      { params: parametros },
    );
  }

  horariosDisponiveis(barbeiroId: number, data: string, servicoId: number): Observable<string[]> {
    const parametros = new HttpParams()
      .set('barbeiroId', String(barbeiroId))
      .set('data', data)
      .set('servicoId', String(servicoId));
    return this.http.get<string[]>(`${this.apiUrl}/horarios-disponiveis`, { params: parametros });
  }
}
