import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { AbstractControl, FormControl, FormGroup, ReactiveFormsModule, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { obterMensagemErro } from '../../../core/utils/mensagem-erro';

const validarSenhasIguais: ValidatorFn = (control: AbstractControl): ValidationErrors | null =>
  control.get('novaSenha')?.value === control.get('confirmarSenha')?.value
    ? null
    : { senhasDiferentes: true };

@Component({
  selector: 'app-reset-senha',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  templateUrl: './reset-senha.component.html',
  styleUrl: './reset-senha.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ResetSenhaComponent implements OnInit {
  private readonly autenticacao = inject(AuthService);
  private readonly rota = inject(ActivatedRoute);
  private readonly roteador = inject(Router);
  private readonly referenciaDestruicao = inject(DestroyRef);
  private tokenRedefinicao = '';

  readonly carregando = signal(false);
  readonly validando = signal(true);
  readonly erro = signal('');
  readonly tokenValido = signal(false);
  readonly formulario = new FormGroup({
    novaSenha: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(6)] }),
    confirmarSenha: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  }, { validators: validarSenhasIguais });

  ngOnInit(): void {
    this.rota.paramMap.pipe(takeUntilDestroyed(this.referenciaDestruicao)).subscribe((parametros) => {
      this.tokenRedefinicao = parametros.get('token') ?? '';
      this.validarToken();
    });
  }

  private validarToken(): void {
    this.erro.set('');
    this.tokenValido.set(false);
    this.validando.set(true);
    if (!this.tokenRedefinicao) {
      this.erro.set('Link inválido ou expirado. Por favor, solicite uma nova redefinição de senha.');
      this.validando.set(false);
      return;
    }

    this.autenticacao.validarTokenReset(this.tokenRedefinicao).subscribe({
      next: () => this.tokenValido.set(true),
      error: () => {
        this.erro.set('Link inválido ou expirado. Por favor, solicite uma nova redefinição de senha.');
        this.validando.set(false);
      },
      complete: () => this.validando.set(false),
    });
  }

  enviar(): void {
    this.erro.set('');
    this.formulario.markAllAsTouched();
    const valores = this.formulario.getRawValue();
    if (!valores.novaSenha || !valores.confirmarSenha) {
      this.erro.set('Por favor, preencha todos os campos.');
      return;
    }
    if (valores.novaSenha.length < 6) {
      this.erro.set('Senha deve ter no mínimo 6 caracteres.');
      return;
    }
    if (valores.novaSenha !== valores.confirmarSenha) {
      this.erro.set('As senhas não coincidem.');
      return;
    }

    this.carregando.set(true);
    this.autenticacao.resetarSenha(this.tokenRedefinicao, valores.novaSenha, valores.confirmarSenha).subscribe({
      next: () => {
        globalThis.alert('Senha alterada com sucesso! Você já pode fazer login.');
        void this.roteador.navigateByUrl('/login');
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Erro ao redefinir a senha.'));
        this.carregando.set(false);
      },
      complete: () => this.carregando.set(false),
    });
  }
}
