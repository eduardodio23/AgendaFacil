import { CurrencyPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, DestroyRef, inject, OnInit, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import type {
  AgendamentoGestao,
  FiltrosGestao,
  RequisicaoServicoGestao,
  ResumoGestao,
  ServicoGestao,
} from '../../core/models/gestao.model';
import type { FormaPagamento, StatusAgendamento } from '../../core/models/agendamento.model';
import { GestaoService } from '../../core/services/gestao.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';
import { converterDataBrasileiraParaIso, formatarDataBrasileira } from '../../core/utils/calendario';

const STATUS: readonly { valor: StatusAgendamento; rotulo: string }[] = [
  { valor: 'AGENDADO', rotulo: 'Agendado' },
  { valor: 'CONFIRMADO', rotulo: 'Confirmado' },
  { valor: 'CONCLUIDO', rotulo: 'Concluído' },
  { valor: 'CANCELADO', rotulo: 'Cancelado' },
];

const FORMAS_PAGAMENTO: readonly { valor: FormaPagamento; rotulo: string }[] = [
  { valor: 'PIX', rotulo: 'PIX' },
  { valor: 'DINHEIRO', rotulo: 'Dinheiro' },
  { valor: 'CARTAO_DEBITO', rotulo: 'Cartão de débito' },
  { valor: 'CARTAO_CREDITO', rotulo: 'Cartão de crédito' },
];

function dataLocalIso(data: Date): string {
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${data.getFullYear()}-${mes}-${dia}`;
}

@Component({
  selector: 'app-painel-barbeiro',
  standalone: true,
  imports: [CurrencyPipe, ReactiveFormsModule],
  templateUrl: './painel-barbeiro.component.html',
  styleUrl: './painel-barbeiro.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PainelBarbeiroComponent implements OnInit {
  private readonly gestaoService = inject(GestaoService);
  private readonly referenciaDestruicao = inject(DestroyRef);

  readonly abas = ['agendamentos', 'servicos', 'relatorios'] as const;
  readonly abaAtiva = signal<(typeof this.abas)[number]>('agendamentos');
  readonly status = STATUS;
  readonly formasPagamento = FORMAS_PAGAMENTO;
  readonly agendamentos = signal<AgendamentoGestao[]>([]);
  readonly servicos = signal<ServicoGestao[]>([]);
  readonly relatorio = signal<ResumoGestao | null>(null);
  readonly filtroStatus = signal('');
  readonly erro = signal('');
  readonly carregandoAgenda = signal(false);
  readonly carregandoServicos = signal(false);
  readonly carregandoRelatorio = signal(false);
  readonly salvandoServico = signal(false);
  readonly agendamentoEmAtualizacao = signal<number | null>(null);
  readonly hojeIso = dataLocalIso(new Date());
  readonly filtroInicio = signal(formatarDataBrasileira(`${this.hojeIso.slice(0, 7)}-01`));
  readonly filtroFim = signal(formatarDataBrasileira(this.hojeIso));

  readonly formularioServico = new FormGroup({
    id: new FormControl<number | null>(null),
    nome: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.maxLength(100)] }),
    descricao: new FormControl('', { nonNullable: true, validators: [Validators.maxLength(500)] }),
    duracaoMinutos: new FormControl(30, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(5), Validators.max(720)],
    }),
    preco: new FormControl(0, {
      nonNullable: true,
      validators: [Validators.required, Validators.min(0.01)],
    }),
    ativo: new FormControl(true, { nonNullable: true }),
  });

  ngOnInit(): void {
    this.carregarAgendamentos();
    this.carregarServicos();
    this.carregarRelatorio();
  }

  selecionarAba(aba: (typeof this.abas)[number]): void {
    this.abaAtiva.set(aba);
    this.erro.set('');
  }

  alterarFiltroInicio(evento: Event): void {
    const campo = this.obterCampoTexto(evento);
    if (campo) {
      this.filtroInicio.set(campo.value);
    }
  }

  alterarFiltroFim(evento: Event): void {
    const campo = this.obterCampoTexto(evento);
    if (campo) {
      this.filtroFim.set(campo.value);
    }
  }

  aplicarFiltros(): void {
    this.erro.set('');
    this.carregarAgendamentos();
    this.carregarRelatorio();
  }

  atualizarFiltroStatus(evento: Event): void {
    const campo = this.obterCampoSelect(evento);
    if (campo) {
      this.filtroStatus.set(campo.value);
      this.aplicarFiltros();
    }
  }

  formatarData(dataHora: string): string {
    return formatarDataBrasileira(dataHora.slice(0, 10));
  }

  formatarHorario(dataHora: string): string {
    return dataHora.slice(11, 16);
  }

  rotuloStatus(valor: StatusAgendamento): string {
    return STATUS.find((item) => item.valor === valor)?.rotulo ?? valor;
  }

  rotuloPagamento(valor: FormaPagamento | null): string {
    return FORMAS_PAGAMENTO.find((item) => item.valor === valor)?.rotulo ?? 'Não informado';
  }

  atualizarStatus(agendamento: AgendamentoGestao, novoStatus: StatusAgendamento): void {
    this.erro.set('');
    this.agendamentoEmAtualizacao.set(agendamento.id);
    this.gestaoService.atualizarStatus(agendamento.id, novoStatus)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: () => {
          this.carregarAgendamentos();
          this.carregarRelatorio();
        },
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível atualizar o agendamento.'));
          this.agendamentoEmAtualizacao.set(null);
        },
        complete: () => this.agendamentoEmAtualizacao.set(null),
      });
  }

  atualizarPagamento(agendamento: AgendamentoGestao, evento: Event): void {
    const campo = this.obterCampoSelect(evento);
    if (!campo) {
      return;
    }

    const formaPagamento = FORMAS_PAGAMENTO.find((item) => item.valor === campo.value)?.valor ?? null;
    this.erro.set('');
    this.agendamentoEmAtualizacao.set(agendamento.id);
    this.gestaoService.atualizarPagamento(agendamento.id, formaPagamento)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: (atualizado) => this.substituirAgendamento(atualizado),
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível salvar a forma de pagamento.'));
          this.agendamentoEmAtualizacao.set(null);
        },
        complete: () => this.agendamentoEmAtualizacao.set(null),
      });
  }

  editarServico(servico: ServicoGestao): void {
    this.formularioServico.patchValue({
      id: servico.id,
      nome: servico.nome,
      descricao: servico.descricao ?? '',
      duracaoMinutos: servico.duracaoMinutos,
      preco: servico.preco,
      ativo: servico.ativo,
    });
    this.erro.set('');
  }

  limparFormularioServico(): void {
    this.formularioServico.reset({
      id: null,
      nome: '',
      descricao: '',
      duracaoMinutos: 30,
      preco: 0,
      ativo: true,
    });
  }

  salvarServico(): void {
    this.erro.set('');
    this.formularioServico.markAllAsTouched();
    if (this.formularioServico.invalid) {
      this.erro.set('Confira os dados do serviço e tente novamente.');
      return;
    }

    const valores = this.formularioServico.getRawValue();
    const requisicao: RequisicaoServicoGestao = {
      nome: valores.nome.trim(),
      descricao: valores.descricao.trim(),
      duracaoMinutos: valores.duracaoMinutos,
      preco: valores.preco,
      ativo: valores.ativo,
    };

    this.salvandoServico.set(true);
    this.gestaoService.salvarServico(requisicao, valores.id ?? undefined)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: () => {
          this.limparFormularioServico();
          this.carregarServicos();
        },
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível salvar o serviço.'));
          this.salvandoServico.set(false);
        },
        complete: () => this.salvandoServico.set(false),
      });
  }

  alternarAtivo(servico: ServicoGestao): void {
    const requisicao: RequisicaoServicoGestao = {
      nome: servico.nome,
      descricao: servico.descricao ?? '',
      duracaoMinutos: servico.duracaoMinutos,
      preco: servico.preco,
      ativo: !servico.ativo,
    };
    this.erro.set('');
    this.gestaoService.salvarServico(requisicao, servico.id)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: () => this.carregarServicos(),
        error: (erro: unknown) => this.erro.set(obterMensagemErro(erro, 'Não foi possível atualizar o serviço.')),
      });
  }

  private carregarAgendamentos(): void {
    const filtros = this.obterFiltros();
    if (!filtros) {
      return;
    }

    this.carregandoAgenda.set(true);
    this.gestaoService.listarAgendamentos(filtros)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: (agendamentos) => this.agendamentos.set(agendamentos),
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os agendamentos.'));
          this.carregandoAgenda.set(false);
        },
        complete: () => this.carregandoAgenda.set(false),
      });
  }

  private carregarServicos(): void {
    this.carregandoServicos.set(true);
    this.gestaoService.listarServicos()
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: (servicos) => this.servicos.set(servicos),
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os serviços.'));
          this.carregandoServicos.set(false);
        },
        complete: () => this.carregandoServicos.set(false),
      });
  }

  carregarRelatorio(): void {
    this.erro.set('');
    const filtros = this.obterFiltros();
    if (!filtros) {
      return;
    }

    this.carregandoRelatorio.set(true);
    this.gestaoService.relatorio(filtros.inicio, filtros.fim)
      .pipe(takeUntilDestroyed(this.referenciaDestruicao))
      .subscribe({
        next: (relatorio) => this.relatorio.set(relatorio),
        error: (erro: unknown) => {
          this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar o relatório.'));
          this.carregandoRelatorio.set(false);
        },
        complete: () => this.carregandoRelatorio.set(false),
      });
  }

  private obterFiltros(): FiltrosGestao | null {
    const inicio = converterDataBrasileiraParaIso(this.filtroInicio());
    const fim = converterDataBrasileiraParaIso(this.filtroFim());
    if (!inicio || !fim) {
      this.erro.set('Informe as datas no formato DD/MM/AAAA.');
      return null;
    }
    if (inicio > fim) {
      this.erro.set('A data inicial deve ser anterior ou igual à data final.');
      return null;
    }

    const status = STATUS.find((item) => item.valor === this.filtroStatus())?.valor;
    return { inicio, fim, status };
  }

  private substituirAgendamento(atualizado: AgendamentoGestao): void {
    this.agendamentos.update((lista) => lista.map((item) =>
      item.id === atualizado.id ? atualizado : item));
  }

  private obterCampoTexto(evento: Event): HTMLInputElement | null {
    return evento.target instanceof HTMLInputElement ? evento.target : null;
  }

  private obterCampoSelect(evento: Event): HTMLSelectElement | null {
    return evento.target instanceof HTMLSelectElement ? evento.target : null;
  }
}
