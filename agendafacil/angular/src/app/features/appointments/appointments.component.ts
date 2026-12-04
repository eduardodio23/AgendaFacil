import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import type { AppointmentAvailability, AppointmentCreateRequest } from '../../core/models/api.model';
import type { ServiceOption } from '../../core/models/booking.model';
import { AppointmentsApiService } from '../../core/services/appointments-api.service';
import { AuthService } from '../../core/services/auth.service';
import { AVAILABLE_PROFESSIONALS, AVAILABLE_SERVICES, getAvailableTimeSlots } from '../../core/utils/booking-rules';
import { formatPhone } from '../../core/utils/form-rules';
import { getApiErrorMessage } from '../../core/utils/api-error';

@Component({
  selector: 'app-appointments',
  standalone: true,
  imports: [ReactiveFormsModule],
  templateUrl: './appointments.component.html',
  styleUrl: '../../../../../src/Pages/Agendamentos/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppointmentsComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly appointmentsApi = inject(AppointmentsApiService);
  private readonly destroyRef = inject(DestroyRef);

  readonly services = AVAILABLE_SERVICES;
  readonly professionals = AVAILABLE_PROFESSIONALS;
  readonly today = new Date().toISOString().split('T')[0];
  readonly error = signal('');
  readonly loading = signal(false);
  readonly loadingAvailability = signal(false);
  readonly showModal = signal(false);
  readonly extra = signal(false);
  readonly availability = signal<AppointmentAvailability | null>(null);
  get selectedService(): ServiceOption | null {
    const selectedId = Number(this.form.controls.servico.value);
    return this.services.find((service) => service.id === selectedId) ?? null;
  }

  get availableSlots(): readonly string[] {
    return this.availability()?.availableSlots ?? getAvailableTimeSlots(this.form.controls.data.value);
  }

  readonly form = new FormGroup({
    servico: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    profissional: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    horario: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    telefone: new FormControl(this.auth.user()?.telefone ?? '', { nonNullable: true, validators: [Validators.required] }),
    observacoes: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.form.controls.profissional.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.loadAvailability());
    this.form.controls.data.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((date) => {
      const availableForDate = getAvailableTimeSlots(date);
      if (!availableForDate.includes(this.form.controls.horario.value)) {
        this.form.controls.horario.setValue('');
      }
      this.loadAvailability();
    });
    this.form.controls.servico.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.error.set(''));
    this.form.controls.profissional.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.error.set(''));
    this.form.controls.data.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.error.set(''));
    this.form.controls.horario.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.error.set(''));
    this.form.controls.telefone.valueChanges.pipe(takeUntilDestroyed(this.destroyRef)).subscribe(() => this.error.set(''));
  }

  formatPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.telefone.setValue(formatPhone(input.value));
  }

  toggleExtra(event: Event): void {
    const checkbox = event.target as HTMLInputElement;
    this.extra.set(checkbox.checked);
  }

  submit(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const user = this.auth.user();
    const formValue = this.form.getRawValue();
    const service = this.selectedService;
    const professional = this.professionals.find((item) => item.id === Number(formValue.profissional));
    if (!user || !service || !professional) {
      this.error.set('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const request: AppointmentCreateRequest = {
      usuarioId: user.id,
      servico: service.nome,
      profissional: professional.nome,
      data: formValue.data,
      horario: formValue.horario,
      telefone: formValue.telefone,
      valor: service.preco,
      observacoes: formValue.observacoes,
      extra: this.extra(),
    };
    this.loading.set(true);
    this.appointmentsApi.create(request).subscribe({
      next: () => {
        this.showModal.set(true);
        this.form.patchValue({ servico: '', profissional: '', data: '', horario: '', observacoes: '' });
        this.extra.set(false);
        this.availability.set(null);
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Erro ao enviar agendamento.'));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }

  private loadAvailability(): void {
    const professionalId = Number(this.form.controls.profissional.value);
    const date = this.form.controls.data.value;
    const professional = this.professionals.find((item) => item.id === professionalId);
    if (!professional || !date) {
      this.availability.set(null);
      this.loadingAvailability.set(false);
      return;
    }

    this.loadingAvailability.set(true);
    this.appointmentsApi.getAvailability(professional.nome, date).pipe(takeUntilDestroyed(this.destroyRef)).subscribe({
      next: (availability) => this.availability.set(availability),
      error: () => {
        this.availability.set(null);
        this.loadingAvailability.set(false);
      },
      complete: () => this.loadingAvailability.set(false),
    });
  }
}
