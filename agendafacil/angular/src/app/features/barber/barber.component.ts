import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { forkJoin } from 'rxjs';
import type { Appointment } from '../../core/models/appointment.model';
import type { BillingSummary } from '../../core/models/api.model';
import type { BillingFormValue } from '../../core/models/booking.model';
import { AppointmentsApiService } from '../../core/services/appointments-api.service';
import { AuthService } from '../../core/services/auth.service';
import { getApiErrorMessage } from '../../core/utils/api-error';

const PAYMENT_METHODS: readonly string[] = ['Dinheiro', 'Cartão', 'Pix', 'Transferência'];

type BarberTab = 'agenda' | 'faturamento';

@Component({
  selector: 'app-barber',
  standalone: true,
  templateUrl: './barber.component.html',
  styleUrl: '../../../../../src/Pages/Barbeiro/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarberComponent implements OnInit {
  readonly auth = inject(AuthService);
  private readonly appointmentsApi = inject(AppointmentsApiService);
  private readonly barberUser = this.auth.user();

  readonly paymentMethods = PAYMENT_METHODS;
  readonly appointments = signal<Appointment[]>([]);
  readonly loadingAgenda = signal(true);
  readonly loadingFinance = signal(true);
  readonly error = signal('');
  readonly actionMessage = signal('');
  readonly billingData = signal<Record<number, BillingFormValue>>({});
  readonly selectedTab = signal<BarberTab>('agenda');
  readonly weeklyRevenue = signal<BillingSummary | null>(null);
  readonly monthlyRevenue = signal<BillingSummary | null>(null);
  readonly canceledCount = computed(() => this.appointments().filter((appointment) => appointment.canceled).length);
  readonly billedCount = computed(() => this.appointments().filter((appointment) => appointment.faturado).length);

  ngOnInit(): void {
    if (this.barberUser?.role !== 'barbeiro') {
      return;
    }
    this.loadAppointments();
    this.loadFinance();
  }

  formatDate(date: string): string {
    return new Date(date).toLocaleDateString('pt-BR');
  }

  formatMoney(value: number | string): string {
    return Number(value || 0).toFixed(2);
  }

  setTab(tab: BarberTab): void {
    this.selectedTab.set(tab);
  }

  setBillingAmount(id: number, event: Event): void {
    const input = event.target as HTMLInputElement;
    this.updateBilling(id, { valor: input.value });
  }

  setPaymentMethod(id: number, event: Event): void {
    const select = event.target as HTMLSelectElement;
    this.updateBilling(id, { forma_pagamento: select.value });
  }

  cancelAppointment(id: number): void {
    this.appointmentsApi.cancel(id).subscribe({
      next: () => {
        this.actionMessage.set('Agendamento cancelado com sucesso.');
        this.loadAppointments();
        this.loadFinance();
      },
      error: (error: unknown) => this.actionMessage.set(getApiErrorMessage(error, 'Erro ao cancelar agendamento')),
    });
  }

  billAppointment(id: number): void {
    const billing = this.billingData()[id];
    if (!billing?.valor || !billing.forma_pagamento) {
      this.actionMessage.set('Informe valor e forma de pagamento para faturar.');
      return;
    }

    this.appointmentsApi.bill(id, {
      valor: Number.parseFloat(billing.valor),
      forma_pagamento: billing.forma_pagamento,
    }).subscribe({
      next: () => {
        this.actionMessage.set('Agendamento faturado com sucesso.');
        this.loadAppointments();
        this.loadFinance();
      },
      error: (error: unknown) => this.actionMessage.set(getApiErrorMessage(error, 'Erro ao faturar agendamento')),
    });
  }

  private loadAppointments(): void {
    this.loadingAgenda.set(true);
    this.appointmentsApi.getWeek().subscribe({
      next: (appointments) => {
        this.appointments.set(appointments);
        const initialBilling: Record<number, BillingFormValue> = {};
        for (const appointment of appointments) {
          initialBilling[appointment.id] = {
            valor: appointment.valor ? Number(appointment.valor).toFixed(2) : '0.00',
            forma_pagamento: appointment.forma_pagamento || 'Dinheiro',
          };
        }
        this.billingData.set(initialBilling);
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Não foi possível carregar os agendamentos'));
        this.loadingAgenda.set(false);
      },
      complete: () => this.loadingAgenda.set(false),
    });
  }

  private loadFinance(): void {
    this.loadingFinance.set(true);
    forkJoin({
      week: this.appointmentsApi.getWeeklyRevenue(),
      month: this.appointmentsApi.getMonthlyRevenue(),
    }).subscribe({
      next: ({ week, month }) => {
        this.weeklyRevenue.set(week);
        this.monthlyRevenue.set(month);
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Não foi possível carregar o faturamento'));
        this.loadingFinance.set(false);
      },
      complete: () => this.loadingFinance.set(false),
    });
  }

  private updateBilling(id: number, change: Partial<BillingFormValue>): void {
    const current = this.billingData();
    const existing = current[id] ?? { valor: '0.00', forma_pagamento: 'Dinheiro' };
    this.billingData.set({ ...current, [id]: { ...existing, ...change } });
  }
}
