import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { forkJoin } from 'rxjs';
import type { Agendamento } from '../../core/models/agendamento.model';
import type { StatusAgendamento } from '../../core/models/agendamento.model';
import { AgendamentoService } from '../../core/services/agendamento.service';
import { AuthService } from '../../core/services/auth.service';
import { obterMensagemErro } from '../../core/utils/mensagem-erro';

const FORMAS_PAGAMENTO: readonly string[] = ['Dinheiro', 'Cartão', 'Pix', 'Transferência'];

type AbaBarbeiro = 'agenda' | 'faturamento';

interface DadosFaturamento {
  valor: string;
  formaPagamento: string;
}

interface ResumoFaturamento {
  total: number;
  quantidade: number;
}

@Component({
  selector: 'app-barbeiro',
  standalone: true,
  imports: [CurrencyPipe],
  templateUrl: './barbeiro.component.html',
  styleUrl: './barbeiro.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BarbeiroComponent implements OnInit {
  readonly autenticacao = inject(AuthService);
  private readonly agendamentoService = inject(AgendamentoService);
  private readonly barbeiro = this.autenticacao.usuarioLogado();

  readonly formasPagamento = FORMAS_PAGAMENTO;
  readonly agendamentos = signal<Agendamento[]>([]);
  readonly carregandoAgenda = signal(true);
  readonly carregandoFaturamento = signal(false);
  readonly erro = signal('');
  readonly mensagemAcao = signal('');
  readonly dadosFaturamento = signal<Record<number, DadosFaturamento>>({});
  readonly abaSelecionada = signal<AbaBarbeiro>('agenda');
  readonly faturamentoSemanal = signal<ResumoFaturamento | null>(null);
  readonly faturamentoMensal = signal<ResumoFaturamento | null>(null);
  readonly quantidadeCancelados = computed(() => this.agendamentos().filter((agendamento) => agendamento.status === 'CANCELADO').length);
  readonly quantidadeConcluidos = computed(() => this.agendamentos().filter((agendamento) => agendamento.status === 'CONCLUIDO').length);

  ngOnInit(): void {
    if (!this.barbeiro || !this.autenticacao.ehBarbeiro()) {
      this.erro.set('Não foi possível identificar o barbeiro autenticado.');
      this.carregandoAgenda.set(false);
      return;
    }
    this.carregarAgenda();
  }

  formatarData(dataHora: string): string {
    return new Date(dataHora).toLocaleDateString('pt-BR');
  }

  formatarHorario(dataHora: string): string {
    return new Date(dataHora).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }

  rotuloStatus(status: StatusAgendamento): string {
    const rotulos: Record<StatusAgendamento, string> = {
      AGENDADO: 'Agendado',
      CONFIRMADO: 'Confirmado',
      CONCLUIDO: 'Concluído',
      CANCELADO: 'Cancelado',
    };
    return rotulos[status];
  }

  setAba(aba: AbaBarbeiro): void {
    this.abaSelecionada.set(aba);
    if (aba === 'faturamento' && this.faturamentoMensal() === null) {
      this.carregarFaturamentoMensal();
    }
  }

  setarValorFaturamento(id: number, evento: Event): void {
    const campo = evento.target as HTMLInputElement;
    this.atualizarDadosFaturamento(id, { valor: campo.value });
  }

  setarFormaPagamento(id: number, evento: Event): void {
    const campo = evento.target as HTMLSelectElement;
    this.atualizarDadosFaturamento(id, { formaPagamento: campo.value });
  }

  cancelarAgendamento(id: number): void {
    this.agendamentoService.cancelar(id).subscribe({
      next: () => {
        this.mensagemAcao.set('Agendamento cancelado com sucesso.');
        this.carregarAgenda();
        this.faturamentoMensal.set(null);
        if (this.abaSelecionada() === 'faturamento') {
          this.carregarFaturamentoMensal();
        }
      },
      error: (erro: unknown) => this.mensagemAcao.set(obterMensagemErro(erro, 'Erro ao cancelar o agendamento.')),
    });
  }

  concluirAgendamento(id: number): void {
    const dados = this.dadosFaturamento()[id];
    if (!dados?.valor || !dados.formaPagamento) {
      this.mensagemAcao.set('Informe valor e forma de pagamento antes de concluir.');
      return;
    }

    this.agendamentoService.alterarStatus(id, 'CONCLUIDO').subscribe({
      next: () => {
        this.mensagemAcao.set('Atendimento concluído. O contrato da API não armazena valor nem forma de pagamento.');
        this.carregarAgenda();
        this.faturamentoMensal.set(null);
        if (this.abaSelecionada() === 'faturamento') {
          this.carregarFaturamentoMensal();
        }
      },
      error: (erro: unknown) => this.mensagemAcao.set(obterMensagemErro(erro, 'Erro ao concluir o atendimento.')),
    });
  }

  private carregarAgenda(): void {
    if (!this.barbeiro) {
      return;
    }

    this.carregandoAgenda.set(true);
    this.erro.set('');
    const barbeiroId = this.barbeiro.id;
    const datas = this.obterDatasDaSemana();
    forkJoin(datas.map((data) => this.agendamentoService.listarPorBarbeiro(barbeiroId, data))).subscribe({
      next: (respostas) => {
        const agendamentos = respostas.flat().sort((a, b) => a.dataHora.localeCompare(b.dataHora));
        this.agendamentos.set(agendamentos);
        this.atualizarResumoFaturamento(agendamentos);
        this.inicializarDadosFaturamento(agendamentos);
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar os agendamentos.'));
        this.carregandoAgenda.set(false);
      },
      complete: () => this.carregandoAgenda.set(false),
    });
  }

  private carregarFaturamentoMensal(): void {
    if (!this.barbeiro) {
      return;
    }

    this.carregandoFaturamento.set(true);
    const barbeiroId = this.barbeiro.id;
    const datas = this.obterDatasDoMes();
    forkJoin(datas.map((data) => this.agendamentoService.listarPorBarbeiro(barbeiroId, data))).subscribe({
      next: (respostas) => {
        const agendamentos = respostas.flat();
        this.faturamentoMensal.set(this.resumirFaturamento(agendamentos));
        this.faturamentoSemanal.set(this.resumirFaturamento(agendamentos.filter((agendamento) => this.estaNaSemanaAtual(agendamento.dataHora))));
      },
      error: (erro: unknown) => {
        this.erro.set(obterMensagemErro(erro, 'Não foi possível carregar o faturamento.'));
        this.faturamentoMensal.set(null);
        this.carregandoFaturamento.set(false);
      },
      complete: () => this.carregandoFaturamento.set(false),
    });
  }

  private atualizarResumoFaturamento(agendamentos: Agendamento[]): void {
    this.faturamentoSemanal.set(this.resumirFaturamento(agendamentos));
  }

  private resumirFaturamento(agendamentos: Agendamento[]): ResumoFaturamento {
    const concluidos = agendamentos.filter((agendamento) => agendamento.status === 'CONCLUIDO');
    return {
      total: concluidos.reduce((total, agendamento) => total + agendamento.servico.preco, 0),
      quantidade: concluidos.length,
    };
  }

  private inicializarDadosFaturamento(agendamentos: Agendamento[]): void {
    const dados: Record<number, DadosFaturamento> = {};
    for (const agendamento of agendamentos) {
      dados[agendamento.id] = {
        valor: agendamento.servico.preco.toFixed(2),
        formaPagamento: '',
      };
    }
    this.dadosFaturamento.set(dados);
  }

  private atualizarDadosFaturamento(id: number, alteracao: Partial<DadosFaturamento>): void {
    const atuais = this.dadosFaturamento();
    const existente = atuais[id] ?? { valor: '0.00', formaPagamento: '' };
    this.dadosFaturamento.set({ ...atuais, [id]: { ...existente, ...alteracao } });
  }

  private obterDatasDaSemana(): string[] {
    const hoje = new Date();
    const inicio = new Date(hoje);
    const dia = inicio.getDay();
    inicio.setDate(inicio.getDate() - (dia === 0 ? 6 : dia - 1));
    return Array.from({ length: 7 }, (_, indice) => this.formatarDataApi(this.adicionarDias(inicio, indice)));
  }

  private obterDatasDoMes(): string[] {
    const hoje = new Date();
    const ano = hoje.getFullYear();
    const mes = hoje.getMonth();
    const quantidadeDias = new Date(ano, mes + 1, 0).getDate();
    return Array.from({ length: quantidadeDias }, (_, indice) => this.formatarDataApi(new Date(ano, mes, indice + 1)));
  }

  private estaNaSemanaAtual(dataHora: string): boolean {
    return this.obterDatasDaSemana().includes(dataHora.slice(0, 10));
  }

  private adicionarDias(data: Date, quantidade: number): Date {
    const resultado = new Date(data);
    resultado.setDate(resultado.getDate() + quantidade);
    return resultado;
  }

  private formatarDataApi(data: Date): string {
    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');
    return `${ano}-${mes}-${dia}`;
  }
}
