import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthApiService } from '../../../core/services/auth-api.service';
import { RegistrationRequest } from '../../../core/models/api.model';
import { getApiErrorMessage } from '../../../core/utils/api-error';
import { formatCpf, formatPhone, isAllowedEmail, isValidBirthMonth } from '../../../core/utils/form-rules';

const birthMonthValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  isValidBirthMonth(String(control.value)) ? null : { invalidBirthMonth: true };

const passwordMatchValidator: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const password = control.get('senha')?.value;
  const confirmation = control.get('confirmarSenha')?.value;
  return password === confirmation ? null : { passwordsDoNotMatch: true };
};

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './register.component.html',
  styleUrl: '../../../../../../src/Pages/Cadastro/style.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RegisterComponent {
  private readonly authApi = inject(AuthApiService);
  private readonly router = inject(Router);

  readonly error = signal('');
  readonly submitting = signal(false);
  readonly showModal = signal(false);
  readonly form = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cpf: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    dataNascimento: new FormControl('', { nonNullable: true, validators: [birthMonthValidator] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    confirmarSenha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  }, { validators: passwordMatchValidator });

  formatPhoneInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.telefone.setValue(formatPhone(input.value));
  }

  formatCpfInput(event: Event): void {
    const input = event.target as HTMLInputElement;
    this.form.controls.cpf.setValue(formatCpf(input.value));
  }

  submit(): void {
    this.error.set('');
    this.form.markAllAsTouched();
    const values = this.form.getRawValue();

    if (!values.nome || !values.email || !values.telefone || !values.cpf || !values.senha || !values.confirmarSenha) {
      this.error.set('Por favor, preencha todos os campos.');
      return;
    }
    if (values.senha !== values.confirmarSenha) {
      this.error.set('As senhas não coincidem.');
      return;
    }
    if (values.senha.length < 6) {
      this.error.set('Senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (!isAllowedEmail(values.email)) {
      this.error.set('Por favor, use um email de uma empresa conhecida (Gmail, Hotmail, Outlook, iCloud, Yahoo, etc.)');
      return;
    }
    if (!isValidBirthMonth(values.dataNascimento)) {
      this.error.set('Data de nascimento inválida.');
      return;
    }
    if (this.form.invalid) {
      return;
    }

    const request: RegistrationRequest = {
      nome: values.nome,
      email: values.email,
      telefone: values.telefone,
      cpf: values.cpf,
      data_nascimento: values.dataNascimento,
      senha: values.senha,
    };
    this.submitting.set(true);
    this.authApi.register(request).subscribe({
      next: () => this.showModal.set(true),
      error: (error: unknown) => {
        this.error.set(getApiErrorMessage(error, 'Erro ao cadastrar usuário.'));
        this.submitting.set(false);
      },
      complete: () => this.submitting.set(false),
    });
  }

  goToLogin(): void {
    void this.router.navigateByUrl('/login');
  }
}
