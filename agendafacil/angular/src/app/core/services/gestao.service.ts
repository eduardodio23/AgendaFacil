import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { FormaPagamento, StatusAgendamento } from '../models/agendamento.model';
import type {
  AgendamentoGestao,
  FiltrosGestao,
  RequisicaoServicoGestao,
  ResumoGestao,
  ServicoGestao,
} from '../models/gestao.model';

@Injectable({ providedIn: 'root' })
export class GestaoService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl.replace(/\/+$/, '')}/gestao`;

  listarAgendamentos(filtros: FiltrosGestao): Observable<AgendamentoGestao[]> {
    let parametros = new HttpParams()
      .set('inicio', filtros.inicio)
      .set('fim', filtros.fim);
    if (filtros.status) {
      parametros = parametros.set('status', filtros.status);
    }

    return this.http.get<AgendamentoGestao[]>(`${this.apiUrl}/agendamentos`, { params: parametros });
  }

  atualizarStatus(id: number, status: StatusAgendamento): Observable<AgendamentoGestao> {
    return this.http.patch<AgendamentoGestao>(`${this.apiUrl}/agendamentos/${id}/status`, { status });
  }

  atualizarPagamento(id: number, formaPagamento: FormaPagamento | null): Observable<AgendamentoGestao> {
    return this.http.patch<AgendamentoGestao>(`${this.apiUrl}/agendamentos/${id}/pagamento`, { formaPagamento });
  }

  listarServicos(): Observable<ServicoGestao[]> {
    return this.http.get<ServicoGestao[]>(`${this.apiUrl}/servicos`);
  }

  salvarServico(servico: RequisicaoServicoGestao, id?: number): Observable<ServicoGestao> {
    return id
      ? this.http.put<ServicoGestao>(`${this.apiUrl}/servicos/${id}`, servico)
      : this.http.post<ServicoGestao>(`${this.apiUrl}/servicos`, servico);
  }

  relatorio(inicio: string, fim: string): Observable<ResumoGestao> {
    const parametros = new HttpParams().set('inicio', inicio).set('fim', fim);
    return this.http.get<ResumoGestao>(`${this.apiUrl}/relatorios`, { params: parametros });
  }
}
