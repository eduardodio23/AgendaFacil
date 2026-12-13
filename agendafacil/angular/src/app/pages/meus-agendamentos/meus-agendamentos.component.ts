import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type { Agendamento } from '../../core/models/agendamento.model';
import type { RequisicaoAtualizarAgendamento } from '../../core/models/requisicoes-api.model';
import type { Servico } from '../../core/models/servico.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { ServicoService } from '../../core/services/servico.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-meus-agendamentos',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './meus-agendamentos.component.html',
  styleUrl: './meus-agendamentos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MeusAgendamentosComponent implements OnInit {
  private readonly agendamentoService = inject(AgendamentoService);
  private readonly servicoService = inject(ServicoService);

  readonly servicos = signal<Servico[]>([]);
  readonly agendamentos = signal<Agendamento[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal('');
  readonly salvando = signal(false);
  readonly idEmEdicao = signal<number | null>(null);
  readonly formularioEdicao = new FormGroup({
    servicoId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    observacao: new FormControl('', { nonNullable: true }),
  });

  ngOnInit(): void {
    this.carregarServicos();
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

  iniciarEdicao(agendamento: Agendamento): void {
    this.idEmEdicao.set(agendamento.id);
    this.formularioEdicao.setValue({
      servicoId: String(agendamento.servico.id),
      observacao: agendamento.observacao ?? '',
    });
  }

  cancelarEdicao(): void {
    this.idEmEdicao.set(null);
    this.formularioEdicao.reset({ servicoId: '', observacao: '' });
  }

  salvarEdicao(agendamento: Agendamento): void {
    this.formularioEdicao.markAllAsTouched();
    if (this.formularioEdicao.invalid) {
      this.erro.set('Selecione um serviço para continuar.');
      return;
    }

    const valores = this.formularioEdicao.getRawValue();
    const requisicao: RequisicaoAtualizarAgendamento = {
      barbeiroId: agendamento.barbeiro.id,
      servicoId: Number(valores.servicoId),
      dataHora: agendamento.dataHora,
      observacao: valores.observacao,
    };
    this.salvando.set(true);
    this.agendamentoService.remarcar(agendamento.id, requisicao).subscribe({
      next: () => {
        this.carregarAgendamentos();
        this.cancelarEdicao();
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível atualizar o agendamento.'));
        this.salvando.set(false);
      },
      complete: () => this.salvando.set(false),
    });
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

  private carregarServicos(): void {
    this.servicoService.listar().subscribe({
      next: (servicos) => this.servicos.set(servicos),
      error: (erro: unknown) => this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os serviços.')),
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
