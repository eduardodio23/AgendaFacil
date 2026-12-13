package com.barbeariaramon.agendafacil.controller;

import com.barbeariaramon.agendafacil.dto.AgendamentoDtos.*;
import com.barbeariaramon.agendafacil.service.AgendamentoService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.*;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/agendamentos")
public class AgendamentoController {
    private final AgendamentoService agendamentos;

    public AgendamentoController(AgendamentoService agendamentos) { this.agendamentos = agendamentos; }

    @GetMapping("/horarios-disponiveis")
    public DisponibilidadeResposta consultarDisponibilidade(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate data,
            @RequestParam Long servicoId) {
        return agendamentos.consultarDisponibilidade(data, servicoId);
    }

    @GetMapping("/meus")
    public List<AgendamentoResposta> meus(Authentication autenticacao) {
        return agendamentos.listarAgendamentosDoCliente(autenticacao.getName());
    }

    @PostMapping
    public ResponseEntity<AgendamentoResposta> criar(Authentication autenticacao,
                                                       @Valid @RequestBody CriarAgendamentoRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(agendamentos.agendar(autenticacao.getName(), requisicao));
    }

    @PatchMapping("/{id}/cancelar")
    public ResponseEntity<Void> cancelar(Authentication autenticacao, @PathVariable Long id) {
        agendamentos.cancelar(autenticacao.getName(), id);
        return ResponseEntity.noContent().build();
    }
}
