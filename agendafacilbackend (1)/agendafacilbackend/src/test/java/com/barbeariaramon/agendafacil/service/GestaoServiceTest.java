package com.barbeariaramon.agendafacil.service;

import com.barbeariaramon.agendafacil.entity.Agendamento;
import com.barbeariaramon.agendafacil.entity.Perfil;
import com.barbeariaramon.agendafacil.entity.Servico;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import com.barbeariaramon.agendafacil.entity.Usuario;
import com.barbeariaramon.agendafacil.exception.ApiException;
import com.barbeariaramon.agendafacil.repository.AgendamentoRepository;
import com.barbeariaramon.agendafacil.repository.ServicoRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class GestaoServiceTest {
    @Mock
    private AgendamentoRepository agendamentos;

    @Mock
    private ServicoRepository servicos;

    @InjectMocks
    private GestaoService gestao;

    @Test
    void relatorioSomaSomenteAgendamentosConcluidos() {
        Agendamento concluido = agendamento(StatusAgendamento.CONCLUIDO, "42.50");
        Agendamento confirmado = mock(Agendamento.class);
        when(confirmado.getDataHora()).thenReturn(LocalDateTime.of(2026, 1, 15, 11, 0));
        when(confirmado.getStatus()).thenReturn(StatusAgendamento.CONFIRMADO);
        when(agendamentos.findAllByOrderByDataHoraAsc()).thenReturn(List.of(concluido, confirmado));

        var relatorio = gestao.gerarRelatorio(LocalDate.of(2026, 1, 1), LocalDate.of(2026, 1, 31));

        assertEquals(2, relatorio.totalAgendamentos());
        assertEquals(1, relatorio.concluidos());
        assertEquals(new BigDecimal("42.50"), relatorio.faturamento());
    }

    @Test
    void naoPermiteConcluirAgendamentoAindaNaoConfirmado() {
        Agendamento agendamento = mock(Agendamento.class);
        when(agendamentos.findById(7L)).thenReturn(Optional.of(agendamento));
        when(agendamento.getStatus()).thenReturn(StatusAgendamento.AGENDADO);

        assertThrows(ApiException.class,
                () -> gestao.atualizarStatus(7L, StatusAgendamento.CONCLUIDO));
    }

    @Test
    void permiteConfirmarAgendamentoAgendado() {
        Usuario cliente = new Usuario("Ana", "ana@example.com", "hash", Perfil.CLIENTE);
        Servico servico = new Servico("Corte", null, 30, new BigDecimal("42.50"));
        Agendamento agendamento = new Agendamento(cliente, servico,
                LocalDateTime.of(2026, 1, 15, 10, 0), LocalDateTime.of(2026, 1, 15, 10, 30));
        when(agendamentos.findById(7L)).thenReturn(Optional.of(agendamento));

        gestao.atualizarStatus(7L, StatusAgendamento.CONFIRMADO);

        assertEquals(StatusAgendamento.CONFIRMADO, agendamento.getStatus());
    }

    private Agendamento agendamento(StatusAgendamento status, String valor) {
        Agendamento agendamento = mock(Agendamento.class);
        when(agendamento.getDataHora()).thenReturn(LocalDateTime.of(2026, 1, 15, 10, 0));
        when(agendamento.getStatus()).thenReturn(status);
        when(agendamento.getValorCobrado()).thenReturn(new BigDecimal(valor));
        return agendamento;
    }
}
