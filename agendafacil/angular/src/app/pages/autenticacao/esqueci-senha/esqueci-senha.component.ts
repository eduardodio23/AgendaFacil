import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { obterMensagemErro } from '../../../core/utils/mensagem-erro';

@Component({
  selector: 'app-esqueci-senha',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './esqueci-senha.component.html',
  styleUrl: './esqueci-senha.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EsqueciSenhaComponent {
  private readonly autenticacao = inject(AuthService);

  readonly carregando = signal(false);
  readonly sucesso = signal(false);
  readonly tokenReset = signal('');
  readonly erro = signal('');
  readonly formulario = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
  });

  enviar(): void {
    this.erro.set('');
    this.sucesso.set(false);
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.erro.set('Por favor, insira seu email.');
      return;
    }

    this.carregando.set(true);
    this.autenticacao.esqueciSenha(this.formulario.controls.email.value).subscribe({
      next: (resposta) => {
        this.sucesso.set(true);
        this.tokenReset.set(resposta.tokenReset ?? '');
        this.formulario.controls.email.setValue('');
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Erro ao processar a solicitação.'));
        this.carregando.set(false);
      },
      complete: () => this.carregando.set(false),
    });
  }
}
