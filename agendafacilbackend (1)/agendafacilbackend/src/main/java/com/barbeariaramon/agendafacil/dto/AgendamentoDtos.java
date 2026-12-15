package com.barbeariaramon.agendafacil.dto;

import com.barbeariaramon.agendafacil.entity.Agendamento;
import com.barbeariaramon.agendafacil.entity.FormaPagamento;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public final class AgendamentoDtos {
    private AgendamentoDtos() {}

    public record CriarAgendamentoRequest(
            @NotNull(message = "O serviço é obrigatório.") Long servicoId,
            @NotNull(message = "A data e hora são obrigatórias.") LocalDateTime dataHora) {}

    public record AgendamentoResposta(Long id, Long clienteId, String nomeCliente, ServicoDtos.ServicoResposta servico,
                                      LocalDateTime dataHora, LocalDateTime dataHoraFim, StatusAgendamento status,
                                      BigDecimal valorCobrado, FormaPagamento formaPagamento) {
        public static AgendamentoResposta de(Agendamento agendamento) {
            return new AgendamentoResposta(agendamento.getId(), agendamento.getCliente().getId(),
                    agendamento.getCliente().getNome(), ServicoDtos.ServicoResposta.de(agendamento.getServico()),
                    agendamento.getDataHora(), agendamento.getDataHoraFim(), agendamento.getStatus(),
                    agendamento.getValorCobrado() == null
                            ? agendamento.getServico().getPreco() : agendamento.getValorCobrado(),
                    agendamento.getFormaPagamento());
        }
    }

    public record DisponibilidadeResposta(LocalDate data, Long servicoId, List<LocalDateTime> horarios) {}
}
