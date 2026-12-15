import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import type { Agendamento } from '../../core/models/agendamento.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-meus-agendamentos',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './meus-agendamentos.component.html',
  styleUrl: './meus-agendamentos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeusAgendamentosComponent implements OnInit {
  private readonly agendamentoService = inject(AgendamentoService);

  readonly agendamentos = signal<Agendamento[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal('');
  readonly salvando = signal(false);
  ngOnInit(): void {
    this.carregarAgendamentos();
  }

  formatarData(dataHora: string): string {
    return new Date(dataHora).toLocaleDateString('pt-BR');
  }

  formatarHorario(dataHora: string): string {
    return new Date(dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  rotuloStatus(status: Agendamento['status']): string {
    const rotulos: Record<Agendamento['status'], string> = {
      AGENDADO: 'Agendado',
      CONFIRMADO: 'Confirmado',
      CONCLUIDO: 'Concluído',
      CANCELADO: 'Cancelado',
    };
    return rotulos[status];
  }

  cancelarAgendamento(id: number): void {
    this.salvando.set(true);
    this.agendamentoService.cancelar(id).subscribe({
      next: () => this.carregarAgendamentos(),
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível cancelar o agendamento.'));
        this.salvando.set(false);
      },
      complete: () => this.salvando.set(false),
    });
  }

  private carregarAgendamentos(): void {
    this.carregando.set(true);
    this.erro.set('');
    this.agendamentoService.listarMeus().subscribe({
      next: (agendamentos) => this.agendamentos.set(agendamentos),
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar seus agendamentos.'));
        this.carregando.set(false);
        this.salvando.set(false);
      },
      complete: () => {
        this.carregando.set(false);
        this.salvando.set(false);
      },
    });
  }
}
