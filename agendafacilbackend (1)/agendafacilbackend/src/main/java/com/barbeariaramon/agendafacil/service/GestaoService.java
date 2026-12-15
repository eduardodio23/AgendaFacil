package com.barbeariaramon.agendafacil.service;

import com.barbeariaramon.agendafacil.dto.AgendamentoDtos.AgendamentoResposta;
import com.barbeariaramon.agendafacil.dto.GestaoDtos.*;
import com.barbeariaramon.agendafacil.entity.Agendamento;
import com.barbeariaramon.agendafacil.entity.FormaPagamento;
import com.barbeariaramon.agendafacil.entity.Servico;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import com.barbeariaramon.agendafacil.exception.ApiException;
import com.barbeariaramon.agendafacil.repository.AgendamentoRepository;
import com.barbeariaramon.agendafacil.repository.ServicoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Service
public class GestaoService {
    private final AgendamentoRepository agendamentos;
    private final ServicoRepository servicos;

    public GestaoService(AgendamentoRepository agendamentos, ServicoRepository servicos) {
        this.agendamentos = agendamentos;
        this.servicos = servicos;
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResposta> listarAgendamentos(
            LocalDate inicio, LocalDate fim, StatusAgendamento status) {
        return buscarAgendamentos(inicio, fim, status).stream()
                .map(AgendamentoResposta::de)
                .toList();
    }

    @Transactional
    public AgendamentoResposta atualizarStatus(Long id, StatusAgendamento novoStatus) {
        Agendamento agendamento = buscarAgendamento(id);
        StatusAgendamento statusAtual = agendamento.getStatus();
        boolean transicaoPermitida = statusAtual == StatusAgendamento.AGENDADO
                && (novoStatus == StatusAgendamento.CONFIRMADO || novoStatus == StatusAgendamento.CANCELADO)
                || statusAtual == StatusAgendamento.CONFIRMADO
                && (novoStatus == StatusAgendamento.CONCLUIDO || novoStatus == StatusAgendamento.CANCELADO);
        if (!transicaoPermitida) {
            throw ApiException.conflito("Não é possível alterar o status deste agendamento.");
        }

        agendamento.atualizarStatus(novoStatus);
        return AgendamentoResposta.de(agendamento);
    }

    @Transactional
    public AgendamentoResposta atualizarPagamento(Long id, FormaPagamento formaPagamento) {
        Agendamento agendamento = buscarAgendamento(id);
        if (agendamento.getStatus() == StatusAgendamento.CANCELADO) {
            throw ApiException.conflito("Não é possível registrar pagamento em um agendamento cancelado.");
        }

        agendamento.atualizarFormaPagamento(formaPagamento);
        return AgendamentoResposta.de(agendamento);
    }

    @Transactional(readOnly = true)
    public List<ServicoGestaoResposta> listarServicos() {
        return servicos.findAllByOrderByNomeAsc().stream()
                .map(GestaoService::respostaServico)
                .toList();
    }

    @Transactional
    public ServicoGestaoResposta criarServico(ServicoRequest requisicao) {
        Servico servico = new Servico(requisicao.nome().trim(), requisicao.descricao(),
                requisicao.duracaoMinutos(), requisicao.preco());
        servico.atualizar(requisicao.nome().trim(), requisicao.descricao(), requisicao.duracaoMinutos(),
                requisicao.preco(), requisicao.ativo());
        return respostaServico(servicos.save(servico));
    }

    @Transactional
    public ServicoGestaoResposta atualizarServico(Long id, ServicoRequest requisicao) {
        Servico servico = servicos.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Serviço não encontrado."));
        servico.atualizar(requisicao.nome().trim(), requisicao.descricao(), requisicao.duracaoMinutos(),
                requisicao.preco(), requisicao.ativo());
        return respostaServico(servicos.save(servico));
    }

    @Transactional(readOnly = true)
    public RelatorioResposta gerarRelatorio(LocalDate inicio, LocalDate fim) {
        List<Agendamento> filtrados = buscarAgendamentos(inicio, fim, null);
        long agendadosCount = contar(filtrados, StatusAgendamento.AGENDADO);
        long confirmadosCount = contar(filtrados, StatusAgendamento.CONFIRMADO);
        long concluidosCount = contar(filtrados, StatusAgendamento.CONCLUIDO);
        long canceladosCount = contar(filtrados, StatusAgendamento.CANCELADO);
        BigDecimal faturamento = filtrados.stream()
                .filter(agendamento -> agendamento.getStatus() == StatusAgendamento.CONCLUIDO)
                .map(GestaoService::valorCobrado)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        return new RelatorioResposta(filtrados.size(), agendadosCount, confirmadosCount,
                concluidosCount, canceladosCount, faturamento);
    }

    private List<Agendamento> buscarAgendamentos(LocalDate inicio, LocalDate fim, StatusAgendamento status) {
        validarPeriodo(inicio, fim);
        return agendamentos.findAllByOrderByDataHoraAsc().stream()
                .filter(agendamento -> inicio == null || !agendamento.getDataHora().toLocalDate().isBefore(inicio))
                .filter(agendamento -> fim == null || !agendamento.getDataHora().toLocalDate().isAfter(fim))
                .filter(agendamento -> status == null || agendamento.getStatus() == status)
                .toList();
    }

    private void validarPeriodo(LocalDate inicio, LocalDate fim) {
        if (inicio != null && fim != null && inicio.isAfter(fim)) {
            throw ApiException.requisicaoInvalida("A data inicial deve ser anterior ou igual à data final.");
        }
    }

    private Agendamento buscarAgendamento(Long id) {
        return agendamentos.findById(id)
                .orElseThrow(() -> ApiException.naoEncontrado("Agendamento não encontrado."));
    }

    private long contar(List<Agendamento> lista, StatusAgendamento status) {
        return lista.stream().filter(agendamento -> agendamento.getStatus() == status).count();
    }

    private static BigDecimal valorCobrado(Agendamento agendamento) {
        return agendamento.getValorCobrado() == null
                ? agendamento.getServico().getPreco() : agendamento.getValorCobrado();
    }

    private static ServicoGestaoResposta respostaServico(Servico servico) {
        return new ServicoGestaoResposta(servico.getId(), servico.getNome(), servico.getDescricao(),
                servico.getDuracaoMinutos(), servico.getPreco(), servico.isAtivo());
    }
}
