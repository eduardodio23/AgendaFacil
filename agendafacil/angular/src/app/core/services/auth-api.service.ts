import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  ApiMessage,
  ForgotPasswordRequest,
  LoginRequest,
  LoginResponse,
  RegistrationRequest,
  RegistrationResponse,
  ResetPasswordRequest,
  ResetTokenValidationResponse,
} from '../models/api.model';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class AuthApiService {
  private readonly http = inject(HttpClient);
  private readonly apiBaseUrl = environment.apiBaseUrl.replace(/\/+$/, '');

  login(request: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiBaseUrl}/login`, request);
  }

  register(request: RegistrationRequest): Observable<RegistrationResponse> {
    return this.http.post<RegistrationResponse>(`${this.apiBaseUrl}/cadastro`, request);
  }

  requestPasswordReset(request: ForgotPasswordRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiBaseUrl}/esqueci-senha`, request);
  }

  validateResetToken(token: string): Observable<ResetTokenValidationResponse> {
    return this.http.get<ResetTokenValidationResponse>(
      `${this.apiBaseUrl}/validar-reset-token/${encodeURIComponent(token)}`,
    );
  }

  resetPassword(request: ResetPasswordRequest): Observable<ApiMessage> {
    return this.http.post<ApiMessage>(`${this.apiBaseUrl}/resetar-senha`, request);
  }
}
