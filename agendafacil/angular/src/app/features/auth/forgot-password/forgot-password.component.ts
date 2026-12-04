import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { getApiErrorMessage } from '../../../core/utils/api-error';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './forgot-password.component.html',
  styleUrl: '../../../../../../src/Pages/EsqueciSenha/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ForgotPasswordComponent {
  private readonly authApi = inject(AuthApiService);

  readonly loading = signal(false);
  readonly success = signal(false);
  readonly error = signal('');
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

  submit(): void {
    this.error.set('');
    this.success.set(false);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Por favor, insira seu email.');
      return;
    }

    this.loading.set(true);
    this.authApi.requestPasswordReset(this.form.getRawValue()).subscribe({
      next: () => {
        this.success.set(true);
        this.form.controls.email.setValue('');
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Erro ao processar solicitação.'));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
