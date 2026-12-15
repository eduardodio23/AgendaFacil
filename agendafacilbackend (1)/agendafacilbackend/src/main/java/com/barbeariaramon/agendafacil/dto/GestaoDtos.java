package com.barbeariaramon.agendafacil.dto;

import com.barbeariaramon.agendafacil.entity.FormaPagamento;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;

public final class GestaoDtos {
    private GestaoDtos() {}

    public record AtualizarStatusRequest(@NotNull StatusAgendamento status) {}

    public record AtualizarPagamentoRequest(FormaPagamento formaPagamento) {}

    public record ServicoRequest(
            @NotBlank @Size(max = 100) String nome,
            @Size(max = 500) String descricao,
            @Min(5) @Max(720) int duracaoMinutos,
            @NotNull @DecimalMin("0.01") @Digits(integer = 8, fraction = 2) BigDecimal preco,
            @NotNull Boolean ativo) {}

    public record ServicoGestaoResposta(
            Long id, String nome, String descricao, int duracaoMinutos, BigDecimal preco, boolean ativo) {}

    public record RelatorioResposta(
            long totalAgendamentos,
            long agendados,
            long confirmados,
            long concluidos,
            long cancelados,
            BigDecimal faturamento) {}
}
