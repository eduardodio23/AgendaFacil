import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import type { RequisicaoCadastro } from '../../../core/models/requisicoes-api.model';
import { obterMensagemErro } from '../../../core/utils/mensagem-erro';
import { emailEhPermitido, formatarCpf, formatarTelefone, mesNascimentoValido } from '../../../core/utils/regras-formulario';

const validarMesNascimento: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  mesNascimentoValido(String(control.value)) ? null : { mesNascimentoInvalido: true };

const validarSenhasIguais: ValidatorFn = (control: AbstractControl): ValidationErrors | null => {
  const senha = control.get('senha')?.value;
  const confirmacao = control.get('confirmarSenha')?.value;
  return senha === confirmacao ? null : { senhasDiferentes: true };
};

@Component({
  selector: 'app-cadastro',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './cadastro.component.html',
  styleUrl: './cadastro.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CadastroComponent {
  private readonly autenticacao = inject(AuthService);
  private readonly roteador = inject(Router);

  readonly erro = signal('');
  readonly enviando = signal(false);
  readonly exibirModal = signal(false);
  readonly formulario = new FormGroup({
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    telefone: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    cpf: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    dataNascimento: new FormControl('', { nonNullable: true, validators: [validarMesNascimento] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    confirmarSenha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  }, { validators: validarSenhasIguais });

  formatarTelefoneInput(event: Event): void {
    const campo = event.target as HTMLInputElement;
    this.formulario.controls.telefone.setValue(formatarTelefone(campo.value));
  }

  formatarCpfInput(event: Event): void {
    const campo = event.target as HTMLInputElement;
    this.formulario.controls.cpf.setValue(formatarCpf(campo.value));
  }

  enviar(): void {
    this.erro.set('');
    this.formulario.markAllAsTouched();
    const valores = this.formulario.getRawValue();

    if (!valores.nome || !valores.email || !valores.telefone || !valores.cpf || !valores.senha || !valores.confirmarSenha) {
      this.erro.set('Por favor, preencha todos os campos.');
      return;
    }
    if (valores.senha !== valores.confirmarSenha) {
      this.erro.set('As senhas não coincidem.');
      return;
    }
    if (valores.senha.length < 6) {
      this.erro.set('Senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (!emailEhPermitido(valores.email)) {
      this.erro.set('Por favor, use um email de um provedor conhecido (Gmail, Hotmail, Outlook, iCloud, Yahoo etc.).');
      return;
    }
    if (!mesNascimentoValido(valores.dataNascimento)) {
      this.erro.set('Data de nascimento inválida.');
      return;
    }
    if (this.formulario.invalid) {
      return;
    }

    const requisicao: RequisicaoCadastro = {
      nome: valores.nome,
      email: valores.email,
      telefone: valores.telefone,
      cpf: valores.cpf,
      dataNascimento: valores.dataNascimento,
      senha: valores.senha,
    };
    this.enviando.set(true);
    this.autenticacao.cadastrar(requisicao).subscribe({
      next: () => this.exibirModal.set(true),
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Erro ao cadastrar usuário.'));
        this.enviando.set(false);
      },
      complete: () => this.enviando.set(false),
    });
  }

  irParaLogin(): void {
    void this.roteador.navigateByUrl('/login');
  }
}
