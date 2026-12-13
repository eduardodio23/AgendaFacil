package com.barbeariaramon.agendafacil.service;

import com.barbeariaramon.agendafacil.dto.AgendamentoDtos.*;
import com.barbeariaramon.agendafacil.dto.ServicoDtos.ServicoResposta;
import com.barbeariaramon.agendafacil.entity.*;
import com.barbeariaramon.agendafacil.exception.ApiException;
import com.barbeariaramon.agendafacil.repository.AgendamentoRepository;
import com.barbeariaramon.agendafacil.repository.ServicoRepository;
import com.barbeariaramon.agendafacil.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.*;
import java.util.*;

@Service
public class AgendamentoService {
    private static final int INTERVALO_HORARIOS_MINUTOS = 30;
    private final AgendamentoRepository agendamentos;
    private final ServicoRepository servicos;
    private final UsuarioRepository usuarios;
    private final LocalTime horarioAbertura;
    private final LocalTime horarioFechamento;

    public AgendamentoService(AgendamentoRepository agendamentos, ServicoRepository servicos,
                              UsuarioRepository usuarios, @Value("${app.business.open:09:00}") String abertura,
                              @Value("${app.business.close:18:00}") String fechamento) {
        this.agendamentos = agendamentos;
        this.servicos = servicos;
        this.usuarios = usuarios;
        this.horarioAbertura = LocalTime.parse(abertura);
        this.horarioFechamento = LocalTime.parse(fechamento);
        if (!horarioAbertura.isBefore(horarioFechamento))
            throw new IllegalArgumentException("O horário de abertura deve ser anterior ao fechamento.");
    }

    @Transactional(readOnly = true)
    public List<ServicoResposta> listarServicos() {
        return servicos.listarAtivosPorNome().stream().map(ServicoResposta::de).toList();
    }

    @Transactional(readOnly = true)
    public DisponibilidadeResposta consultarDisponibilidade(LocalDate data, Long servicoId) {
        Servico servico = buscarServicoAtivo(servicoId);
        List<LocalDateTime> horarios = calcularHorarios(data, servico,
                agendamentos.buscarSobrepostos(data.plusDays(1).atStartOfDay(), data.atStartOfDay(),
                        StatusAgendamento.AGENDADO));
        return new DisponibilidadeResposta(data, servicoId, horarios);
    }

    @Transactional
    public AgendamentoResposta agendar(String email, CriarAgendamentoRequest requisicao) {
        LocalDate data = requisicao.dataHora().toLocalDate();
        List<Servico> servicosBloqueados = servicos.bloquearTodosParaAgendar();
        if (servicosBloqueados.isEmpty()) throw ApiException.conflito("Não há serviços disponíveis.");
        Usuario cliente = usuarios.buscarPorEmail(email)
                .orElseThrow(() -> ApiException.naoEncontrado("Conta não encontrada."));
        Servico servico = buscarServicoAtivo(requisicao.servicoId());
        LocalDateTime fim = requisicao.dataHora().plusMinutes(servico.getDuracaoMinutos());
        if (!calcularHorarios(data, servico, agendamentos.buscarSobrepostos(
                data.plusDays(1).atStartOfDay(), data.atStartOfDay(), StatusAgendamento.AGENDADO))
                .contains(requisicao.dataHora())) {
            throw ApiException.conflito("O horário está fora do expediente, no passado ou indisponível.");
        }
        if (agendamentos.existeSobreposicao(fim, requisicao.dataHora(), StatusAgendamento.AGENDADO))
            throw ApiException.conflito("O horário acabou de ser reservado.");
        return AgendamentoResposta.de(agendamentos.save(
                new Agendamento(cliente, servico, requisicao.dataHora(), fim)));
    }

    @Transactional(readOnly = true)
    public List<AgendamentoResposta> listarAgendamentosDoCliente(String email) {
        Usuario cliente = usuarios.buscarPorEmail(email)
                .orElseThrow(() -> ApiException.naoEncontrado("Conta não encontrada."));
        return agendamentos.listarPorCliente(cliente.getId()).stream().map(AgendamentoResposta::de).toList();
    }

    @Transactional
    public void cancelar(String email, Long agendamentoId) {
        Usuario cliente = usuarios.buscarPorEmail(email)
                .orElseThrow(() -> ApiException.naoEncontrado("Conta não encontrada."));
        Agendamento agendamento = agendamentos.buscarPorIdECliente(agendamentoId, cliente.getId())
                .orElseThrow(() -> ApiException.naoEncontrado("Agendamento não encontrado."));
        if (agendamento.getStatus() != StatusAgendamento.AGENDADO)
            throw ApiException.conflito("Somente agendamentos marcados podem ser cancelados.");
        if (!agendamento.getDataHora().isAfter(LocalDateTime.now()))
            throw ApiException.conflito("Agendamentos passados não podem ser cancelados.");
        agendamento.cancelar();
    }

    private Servico buscarServicoAtivo(Long id) {
        return servicos.findById(id).filter(Servico::isAtivo)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Serviço não encontrado."));
    }

    private List<LocalDateTime> calcularHorarios(LocalDate data, Servico servico, List<Agendamento> existentes) {
        if (data.getDayOfWeek() == DayOfWeek.SUNDAY || data.isBefore(LocalDate.now())) return List.of();
        List<LocalDateTime> horarios = new ArrayList<>();
        LocalDateTime fechamento = data.atTime(horarioFechamento);
        for (LocalDateTime horario = data.atTime(horarioAbertura);
             !horario.plusMinutes(servico.getDuracaoMinutos()).isAfter(fechamento);
             horario = horario.plusMinutes(INTERVALO_HORARIOS_MINUTOS)) {
            if (!horario.isAfter(LocalDateTime.now())) continue;
            LocalDateTime inicio = horario;
            LocalDateTime fim = horario.plusMinutes(servico.getDuracaoMinutos());
            boolean sobreposto = existentes.stream().anyMatch(agendamento ->
                    inicio.isBefore(agendamento.getDataHoraFim()) && fim.isAfter(agendamento.getDataHora()));
            if (!sobreposto) horarios.add(inicio);
        }
        return horarios;
    }
}
