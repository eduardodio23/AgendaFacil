import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { ResetPasswordRequest } from '../../../core/models/api.model';
import { getApiErrorMessage } from '../../../core/utils/api-error';

const matchingPasswords: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.get('novaSenha')?.value === control.get('confirmarSenha')?.value
    ? null
    : { passwordsDoNotMatch: true };

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-password.component.html',
  styleUrl: '../../../../../../src/Pages/ResetSenha/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetPasswordComponent implements OnInit {
  private readonly authApi = inject(AuthApiService);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly destroyRef = inject(DestroyRef);
  private token = '';

  readonly loading = signal(false);
  readonly validating = signal(true);
  readonly error = signal('');
  readonly tokenValid = signal(false);
  readonly form = new FormGroup({
    novaSenha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    confirmarSenha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  }, { validators: matchingPasswords });

  ngOnInit(): void {
    this.route.paramMap.pipe(takeUntilDestroyed(this.destroyRef)).subscribe((params) => {
      this.token = params.get('token') ?? '';
      this.validateToken();
    });
  }

  private validateToken(): void {
    this.error.set('');
    this.tokenValid.set(false);
    this.validating.set(true);
    if (!this.token) {
      this.error.set('Link inválido ou expirado. Por favor, solicite um novo reset de senha.');
      this.validating.set(false);
      return;
    }

    this.authApi.validateResetToken(this.token).subscribe({
      next: () => this.tokenValid.set(true),
      error: () => {
        this.error.set('Link inválido ou expirado. Por favor, solicite um novo reset de senha.');
        this.validating.set(false);
      },
      complete: () => this.validating.set(false),
    });
  }

  submit(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    const values = this.form.getRawValue();
    if (!values.novaSenha || !values.confirmarSenha) {
      this.error.set('Por favor, preencha todos os campos.');
      return;
    }
    if (values.novaSenha.length < 6) {
      this.error.set('Senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (values.novaSenha !== values.confirmarSenha) {
      this.error.set('As senhas não coincidem.');
      return;
    }

    const request: ResetPasswordRequest = { token: this.token, ...values };
    this.loading.set(true);
    this.authApi.resetPassword(request).subscribe({
      next: () => {
        globalThis.alert('Senha alterada com sucesso! Você pode fazer login agora.');
        void this.router.navigateByUrl('/login');
      },
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Erro ao resetar senha.'));
        this.loading.set(false);
      },
      complete: () => this.loading.set(false),
    });
  }
}
