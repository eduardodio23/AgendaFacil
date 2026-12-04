import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { AuthService } from '../../../core/services/auth.service';
import { getApiErrorMessage } from '../../../core/utils/api-error';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: '../../../../../../src/Pages/Login/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly authApi = inject(AuthApiService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly error = signal('');
  readonly submitting = signal(false);
  readonly form = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    password: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    const user = this.auth.user();
    if (user) {
      void this.router.navigateByUrl(user.role === 'barbeiro' ? '/barbeiro' : '/paginaprincipal');
    }
  }

  submit(): void {
    this.error.set('');
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      this.error.set('Por favor, preencha todos os campos.');
      return;
    }

    this.submitting.set(true);
    const values = this.form.getRawValue();
    this.authApi.login({ email: values.email, senha: values.password }).subscribe({
      next: (response) => {
        this.auth.login(response.usuario);
        void this.router.navigateByUrl(response.usuario.role === 'barbeiro' ? '/barbeiro' : '/paginaprincipal');
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Falha ao autenticar.'));
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }
}
