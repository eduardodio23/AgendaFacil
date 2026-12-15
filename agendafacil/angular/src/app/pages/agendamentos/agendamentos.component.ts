import { ChangeDetectionStrategy, Component, computed, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { CurrencyPipe } from '@angular/common';
import type { RequisicaoCriarAgendamento } from '../../core/models/requisicoes-api.model';
import type { Servico } from '../../core/models/servico.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { ServicoService } from '../../core/services/servico.service';
import { formatarDataBrasileira, formatarMesBrasileiro, obterDiasCalendario } from '../../core/utils/calendario';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';

@Component({
  selector: 'app-agendamentos',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './agendamentos.component.html',
  styleUrl: './agendamentos.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AgendamentosComponent implements OnInit {
  private readonly agendamentoService = inject(AgendamentoService);
  private readonly servicoService = inject(ServicoService);
  private readonly referenciaDestruicao = inject(DestroyRef);

  readonly servicos = signal<Servico[]>([]);
  readonly horariosDisponiveis = signal<string[]>([]);
  readonly hoje = (() => {
    const data = new Date();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${data.getFullYear()}-${mes}-${dia}`;
  })();
  readonly diasDaSemana = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  readonly calendarioAberto = signal(false);
  private readonly mesInicial = {
    ano: Number(this.hoje.slice(0, 4)),
    mes: Number(this.hoje.slice(5, 7)),
  };
  readonly mesVisivel = signal(this.mesInicial);
  readonly diasCalendario = computed(() => {
    const { ano, mes } = this.mesVisivel();
    return obterDiasCalendario(ano, mes);
  });
  readonly erro = signal('');
  readonly carregando = signal(false);
  readonly carregandoCatalogo = signal(true);
  readonly carregandoHorarios = signal(false);
  readonly exibirModal = signal(false);
  private requisicaoHorarios = 0;

  readonly formulario = new FormGroup({
    servicoId: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    data: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
    horario: new FormControl('', { nonNullable: true, validators: [Validators.required] }),
  });

  get servicoSelecionado(): Servico | null {
    const id = Number(this.formulario.controls.servicoId.value);
    return this.servicos().find((servico) => servico.id === id) ?? null;
  }

  get dataBrasileira(): string {
    return formatarDataBrasileira(this.formulario.controls.data.value);
  }

  get tituloMes(): string {
    const { ano, mes } = this.mesVisivel();
    return formatarMesBrasileiro(ano, mes);
  }

  get mesAnteriorDesabilitado(): boolean {
    const { ano, mes } = this.mesVisivel();
    const anoAtual = this.mesInicial.ano;
    const mesAtual = this.mesInicial.mes;
    return ano < anoAtual || (ano === anoAtual && mes <= mesAtual);
  }

  alternarCalendario(): void {
    if (this.calendarioAberto()) {
      this.calendarioAberto.set(false);
      return;
    }

    const dataSelecionada = this.formulario.controls.data.value || this.hoje;
    this.mesVisivel.set({
      ano: Number(dataSelecionada.slice(0, 4)),
      mes: Number(dataSelecionada.slice(5, 7)),
    });
    this.calendarioAberto.set(true);
  }

  fecharCalendario(): void {
    this.calendarioAberto.set(false);
  }

  mudarMes(deslocamento: number): void {
    const { ano, mes } = this.mesVisivel();
    const novoMes = new Date(ano, mes - 1 + deslocamento, 1);
    this.mesVisivel.set({ ano: novoMes.getFullYear(), mes: novoMes.getMonth() + 1 });
  }

  selecionarData(data: string): void {
    if (data < this.hoje) {
      return;
    }

    this.formulario.controls.data.setValue(data);
    this.calendarioAberto.set(false);
  }

  formatarDataAcessivel(data: string): string {
    const [ano, mes, dia] = data.split('-').map(Number);
    return new Date(ano, mes - 1, dia).toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  }

  ngOnInit(): void {
    this.servicoService.listar().pipe(takeUntilDestroyed(this.referenciaDestruicao)).subscribe({
      next: (servicos) => {
        this.servicos.set(servicos);
        this.carregandoCatalogo.set(false);
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os serviços.'));
        this.carregandoCatalogo.set(false);
      },
    });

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

  enviar(): void {
    this.erro.set('');
    this.formulario.markAllAsTouched();
    if (this.formulario.invalid) {
      this.erro.set('Por favor, preencha todos os campos obrigatórios.');
      return;
    }

    const valores = this.formulario.getRawValue();
    const requisicao: RequisicaoCriarAgendamento = {
      servicoId: Number(valores.servicoId),
      dataHora: `${valores.data}T${valores.horario}:00`,
    };

    this.carregando.set(true);
    this.agendamentoService.criar(requisicao).pipe(takeUntilDestroyed(this.referenciaDestruicao)).subscribe({
      next: () => {
        this.exibirModal.set(true);
        this.formulario.patchValue({ servicoId: '', data: '', horario: '' });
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
    const servicoId = Number(this.formulario.controls.servicoId.value);
    const data = this.formulario.controls.data.value;

    this.formulario.controls.horario.setValue('');
    this.horariosDisponiveis.set([]);
    if (!servicoId || !data) {
      this.carregandoHorarios.set(false);
      return;
    }

    this.carregandoHorarios.set(true);
    this.agendamentoService.horariosDisponiveis(data, servicoId)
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
