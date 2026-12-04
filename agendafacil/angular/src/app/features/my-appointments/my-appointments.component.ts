import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule } from '@angular/forms';
import type { Appointment } from '../../core/models/appointment.model';
import type { AppointmentUpdateRequest } from '../../core/models/api.model';
import { AppointmentsApiService } from '../../core/services/appointments-api.service';
import { AuthService } from '../../core/services/auth.service';
import { AVAILABLE_SERVICES } from '../../core/utils/booking-rules';
import { getApiErrorMessage } from '../../core/utils/api-error';

@Component({
  selector: 'app-my-appointments',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './my-appointments.component.html',
  styleUrl: '../../../../../src/Pages/MeusAgendamentos/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MyAppointmentsComponent implements OnInit {
  private readonly auth = inject(AuthService);
  private readonly appointmentsApi = inject(AppointmentsApiService);

  readonly services = AVAILABLE_SERVICES;
  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');
  readonly saving = signal(false);
  readonly editingId = signal<number | null>(null);
  readonly draft = new FormGroup({
    servico: new FormControl('', { nonNullable: true }),
    observacoes: new FormControl('', { nonNullable: true }),
  });
  private loadVersion = 0;

  ngOnInit(): void {
    this.loadAppointments();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }

  formatMoney(value: number | string): string {
    return Number(value).toFixed(2);
  }

  startEditing(appointment: Appointment): void {
    this.editingId.set(appointment.id);
    this.draft.setValue({ servico: appointment.servico, observacoes: appointment.observacoes ?? '' });
  }

  cancelEditing(): void {
    this.editingId.set(null);
    this.draft.reset({ servico: '', observacoes: '' });
  }

  saveEdit(id: number): void {
    const request: AppointmentUpdateRequest = this.draft.getRawValue();
    this.saving.set(true);
    this.appointmentsApi.update(id, request).subscribe({
      next: () => {
        this.loadAppointments();
        this.cancelEditing();
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Não foi possível atualizar o agendamento'));
        this.saving.set(false);
      },
      complete: () => this.saving.set(false),
    });
  }

  cancelAppointment(id: number): void {
    this.saving.set(true);
    this.appointmentsApi.cancel(id).subscribe({
      next: () => this.loadAppointments(),
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Não foi possível cancelar o agendamento'));
        this.saving.set(false);
      },
      complete: () => this.saving.set(false),
    });
  }

  private loadAppointments(): void {
    const user = this.auth.user();
    const requestVersion = ++this.loadVersion;
    this.loading.set(true);
    this.error.set('');
    if (!user) {
      this.loading.set(false);
      return;
    }

    this.appointmentsApi.getForUser(user.id).subscribe({
      next: (appointments) => this.appointments.set(appointments),
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Não foi possível carregar seus agendamentos'));
        if (requestVersion === this.loadVersion) {
          this.loading.set(false);
          this.saving.set(false);
        }
      },
      complete: () => {
        if (requestVersion === this.loadVersion) {
          this.loading.set(false);
          this.saving.set(false);
        }
      },
    });
  }
}
