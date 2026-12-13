import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import type { Barbeiro } from '../../core/models/barbeiro.model';
import type { RequisicaoCriarAgendamento } from '../../core/models/requisicoes-api.model';
import type { Servico } from '../../core/models/servico.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { AuthService } from '../../core/services/auth.service';
import { BarbeiroService } from '../../core/services/barbeiro.service';
import { ServicoService } from '../../core/services/servico.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';
import { formatarTelefone } from '../../core/utils/regras-formulario';

@Component({
  selector: 'app-agendamentos',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './agendamentos.component.html',
  styleUrl: './agendamentos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgendamentosComponent implements OnInit {
  readonly autenticacao = inject(AuthService);
  private readonly agendamentoService = inject(AgendamentoService);
  private readonly barbeiroService = inject(BarbeiroService);
  private readonly servicoService = inject(ServicoService);
  private readonly referenciaDestruicao = inject(DestroyRef);

  readonly barbeiros = signal<Barbeiro[]>([]);
  readonly servicos = signal<Servico[]>([]);
  readonly horariosDisponiveis = signal<string[]>([]);
  readonly hoje = new Date().toISOString().split('T')[0];
  readonly erro = signal('');
  readonly carregando = signal(false);
  readonly carregandoCatalogo = signal(true);
  readonly carregandoHorarios = signal(false);
  readonly exibirModal = signal(false);
  readonly atendimentoExtra = signal(false);
  private requisicaoHorarios = 0;

  readonly formulario = new FormGroup({
    servicoId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    barbeiroId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    horario: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    telefone: new FormControl(this.autenticacao.usuarioLogado()?.telefone ?? '', { nonNullable: true, validators: [Validators.required] }),
    observacao: new FormControl('', { nonNullable: true }),
  });

  get servicoSelecionado(): Servico | null {
    const id = Number(this.formulario.controls.servicoId.value);
    return this.servicos().find((servico) => servico.id === id) ?? null;
  }

  ngOnInit(): void {
    forkJoin({
      barbeiros: this.barbeiroService.listar(),
      servicos: this.servicoService.listar(),
    }).pipe(takeUntilDestroyed(this.referenciaDestruicao)).subscribe({
      next: ({ barbeiros, servicos }) => {
        this.barbeiros.set(barbeiros.filter((barbeiro) => barbeiro.ativo));
        this.servicos.set(servicos);
        this.carregandoCatalogo.set(false);
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar serviços e barbeiros.'));
        this.carregandoCatalogo.set(false);
      },
    });

    this.formulario.controls.barbeiroId.valueChanges
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe(() => this.carregarHorarios());
    this.formulario.controls.servicoId.valueChanges
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe(() => this.carregarHorarios());
    this.formulario.controls.data.valueChanges
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe(() => {
        this.formulario.controls.horario.setValue('');
        this.carregarHorarios();
      });
  }

  formatarTelefoneInput(evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.formulario.controls.telefone.setValue(formatarTelefone(campo.value));
  }

  alternarAtendimentoExtra(evento: Event): void {
    const caixa = evento.target as HTMLInputElement;
    this.atendimentoExtra.set(caixa.checked);
  }

  enviar(): void {
    this.erro.set('');
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) {
      this.erro.set('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const valores = this.formulario.getRawValue();
    const observacao = this.atendimentoExtra()
      ? ['Atendimento extra', valores.observacao].filter(Boolean).join(' — ')
      : valores.observacao;
    const requisicao: RequisicaoCriarAgendamento = {
      barbeiroId: Number(valores.barbeiroId),
      servicoId: Number(valores.servicoId),
      dataHora: `${valores.data}T${valores.horario}:00`,
      observacao,
    };

    this.carregando.set(true);
    this.agendamentoService.criar(requisicao).pipe(takeUntilDestroyed(this.referenciaDestruicao)).subscribe({
      next: () => {
        this.exibirModal.set(true);
        this.formulario.patchValue({ servicoId: '', barbeiroId: '', data: '', horario: '', observacao: '' });
        this.atendimentoExtra.set(false);
        this.horariosDisponiveis.set([]);
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Erro ao enviar o agendamento.'));
        this.carregando.set(false);
      },
      complete: () => this.carregando.set(false),
    });
  }

  private carregarHorarios(): void {
    const numeroRequisicao = ++this.requisicaoHorarios;
    const barbeiroId = Number(this.formulario.controls.barbeiroId.value);
    const servicoId = Number(this.formulario.controls.servicoId.value);
    const data = this.formulario.controls.data.value;

    this.formulario.controls.horario.setValue('');
    this.horariosDisponiveis.set([]);
    if (!barbeiroId || !servicoId || !data) {
      this.carregandoHorarios.set(false);
      return;
    }

    this.carregandoHorarios.set(true);
    this.agendamentoService.horariosDisponiveis(barbeiroId, data, servicoId)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: (horarios) => {
          if (numeroRequisicao === this.requisicaoHorarios) {
            this.horariosDisponiveis.set(horarios);
            this.erro.set('');
          }
        },
        error: (erro: unknown) => {
          if (numeroRequisicao === this.requisicaoHorarios) {
            this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os horários disponíveis.'));
            this.carregandoHorarios.set(false);
          }
        },
        complete: () => {
          if (numeroRequisicao === this.requisicaoHorarios) {
            this.carregandoHorarios.set(false);
          }
        },
      });
  }
}
