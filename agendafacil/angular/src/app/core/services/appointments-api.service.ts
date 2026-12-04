import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  AppointmentAvailability,
  AppointmentCreateRequest,
  AppointmentMutationResponse,
  AppointmentUpdateRequest,
  BillingRequest,
  BillingSummary,
} from '../models/api.model';
import type { Appointment } from '../models/appointment.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AppointmentsApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl.replace(/\/+$/, '');
  private readonly appointmentsUrl = `${this.apiBaseUrl}/agendamentos`;

  getForUser(userId: number): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(
      `${this.appointmentsUrl}/usuario/${encodeURIComponent(String(userId))}`,
    );
  }

  getWeek(): Observable<Appointment[]> {
    return this.http.get<Appointment[]>(`${this.appointmentsUrl}/semana`);
  }

  getAvailability(professional: string, date: string): Observable<AppointmentAvailability> {
    const params = new HttpParams()
      .set('profissional', professional)
      .set('data', date);

    return this.http.get<AppointmentAvailability>(`${this.appointmentsUrl}/disponibilidade`, { params });
  }

  create(request: AppointmentCreateRequest): Observable<AppointmentMutationResponse> {
    return this.http.post<AppointmentMutationResponse>(this.appointmentsUrl, request);
  }

  update(id: number, request: AppointmentUpdateRequest): Observable<AppointmentMutationResponse> {
    return this.http.put<AppointmentMutationResponse>(
      `${this.appointmentsUrl}/${encodeURIComponent(String(id))}`,
      request,
    );
  }

  cancel(id: number): Observable<AppointmentMutationResponse> {
    return this.http.put<AppointmentMutationResponse>(
      `${this.appointmentsUrl}/${encodeURIComponent(String(id))}/cancel`,
      {},
    );
  }

  bill(id: number, request: BillingRequest): Observable<AppointmentMutationResponse> {
    return this.http.put<AppointmentMutationResponse>(
      `${this.appointmentsUrl}/${encodeURIComponent(String(id))}/faturar`,
      request,
    );
  }

  getWeeklyRevenue(): Observable<BillingSummary> {
    return this.http.get<BillingSummary>(`${this.apiBaseUrl}/faturamento/semana`);
  }

  getMonthlyRevenue(): Observable<BillingSummary> {
    return this.http.get<BillingSummary>(`${this.apiBaseUrl}/faturamento/mes`);
  }
}
