package com.barbeariaramon.agendafacil.controller;

import com.barbeariaramon.agendafacil.dto.ServicoDtos.ServicoResposta;
import com.barbeariaramon.agendafacil.service.AgendamentoService;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/servicos")
public class ServicoController {
    private final AgendamentoService agendamentos;

    public ServicoController(AgendamentoService agendamentos) { this.agendamentos = agendamentos; }

    @GetMapping
    public List<ServicoResposta> listar() { return agendamentos.listarServicos(); }
}
