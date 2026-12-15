import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { obterMensagemErro } from '../../../core/utils/mensagem-erro';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './login.component.html',
  styleUrl: './login.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class LoginComponent {
  private readonly autenticacao = inject(AuthService);
  private readonly roteador = inject(Router);

  readonly erro = signal('');
  readonly enviando = signal(false);
  readonly formulario = new FormGroup({
    email: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.email] }),
    senha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  constructor() {
    if (this.autenticacao.estaLogado()) {
      this.redirecionarPorPerfil();
    }
  }

  enviar(): void {
    this.erro.set('');
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.erro.set('Por favor, preencha todos os campos.');
      return;
    }

    this.enviando.set(true);
    this.autenticacao.login(this.formulario.getRawValue()).subscribe({
      next: () => {
        this.redirecionarPorPerfil();
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Falha ao autenticar.'));
        this.enviando.set(false);
      },
      complete: () => this.enviando.set(false),
    });
  }

  private redirecionarPorPerfil(): void {
    void this.roteador.navigateByUrl(
      this.autenticacao.ehBarbeiro() ? '/painel-barbeiro' : '/paginaprincipal',
    );
  }
}
