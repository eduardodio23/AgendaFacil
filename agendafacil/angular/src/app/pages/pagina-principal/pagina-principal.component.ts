import { ChangeDetectionStrategy, Component, OnInit, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import type { Agendamento } from '../../core/models/agendamento.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { AuthService } from '../../core/services/auth.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-pagina-principal',
  standalone: true,
  imports: [RouterLink],
  templateUrl: './pagina-principal.component.html',
  styleUrl: './pagina-principal.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginaPrincipalComponent implements OnInit {
  readonly autenticacao = inject(AuthService);
  private readonly agendamentoService = inject(AgendamentoService);
  readonly ehBarbeiro = computed(() => this.autenticacao.ehBarbeiro());
  readonly agendamentos = signal<Agendamento[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal('');

  ngOnInit(): void {
    const usuario = this.autenticacao.usuarioLogado();
    if (!usuario || this.ehBarbeiro()) {
      this.carregando.set(false);
      return;
    }

    this.agendamentoService.listarMeus().subscribe({
      next: (agendamentos) => this.agendamentos.set(agendamentos),
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Erro ao carregar seus agendamentos.'));
        this.carregando.set(false);
      },
      complete: () => this.carregando.set(false),
    });
  }

  formatarData(data: string): string {
    return new Date(data).toLocaleDateString('pt-BR');
  }

  formatarHorario(dataHora: string): string {
    return new Date(dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
