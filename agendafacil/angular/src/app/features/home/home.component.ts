import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Appointment } from '../../core/models/appointment.model';
import { AppointmentsApiService } from '../../core/services/appointments-api.service';
import { AuthService } from '../../core/services/auth.service';
import { getApiErrorMessage } from '../../core/utils/api-error';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: '../../../../../src/Pages/PaginaPrincipal/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly appointmentsApi = inject(AppointmentsApiService);
  readonly isBarber = computed(() => this.auth.user()?.role === 'barbeiro');
  readonly appointments = signal<Appointment[]>([]);
  readonly loading = signal(true);
  readonly error = signal('');

  ngOnInit(): void {
    const user = this.auth.user();
    if (!user || this.isBarber()) {
      this.loading.set(false);
      return;
    }

    this.appointmentsApi.getForUser(user.id).subscribe({
      next: (appointments) => this.appointments.set(appointments),
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Erro ao carregar seus agendamentos'));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }
}
