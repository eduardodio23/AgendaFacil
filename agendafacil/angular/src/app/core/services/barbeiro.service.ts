import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import type { Barbeiro } from '../models/barbeiro.model';

@Injectable({ providedIn: 'root' })
export class BarbeiroService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl.replace(/\/+$/, '')}/barbeiros`;

  listar(): Observable<Barbeiro[]> {
    return this.http.get<Barbeiro[]>(this.apiUrl);
  }

  buscarPorId(id: number): Observable<Barbeiro> {
    return this.http.get<Barbeiro>(`${this.apiUrl}/${encodeURIComponent(String(id))}`);
  }
}
