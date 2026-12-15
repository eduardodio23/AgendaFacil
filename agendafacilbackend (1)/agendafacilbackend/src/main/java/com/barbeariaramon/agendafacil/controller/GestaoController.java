package com.barbeariaramon.agendafacil.controller;

import com.barbeariaramon.agendafacil.dto.AgendamentoDtos.AgendamentoResposta;
import com.barbeariaramon.agendafacil.dto.GestaoDtos.*;
import com.barbeariaramon.agendafacil.entity.FormaPagamento;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import com.barbeariaramon.agendafacil.service.GestaoService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDate;
import java.util.List;

@RestController
@RequestMapping("/api/gestao")
public class GestaoController {
    private final GestaoService gestao;

    public GestaoController(GestaoService gestao) {
        this.gestao = gestao;
    }

    @GetMapping("/agendamentos")
    public List<AgendamentoResposta> listarAgendamentos(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim,
            @RequestParam(required = false) StatusAgendamento status) {
        return gestao.listarAgendamentos(inicio, fim, status);
    }

    @PatchMapping("/agendamentos/{id}/status")
    public AgendamentoResposta atualizarStatus(
            @PathVariable Long id, @Valid @RequestBody AtualizarStatusRequest requisicao) {
        return gestao.atualizarStatus(id, requisicao.status());
    }

    @PatchMapping("/agendamentos/{id}/pagamento")
    public AgendamentoResposta atualizarPagamento(
            @PathVariable Long id, @RequestBody AtualizarPagamentoRequest requisicao) {
        FormaPagamento formaPagamento = requisicao == null ? null : requisicao.formaPagamento();
        return gestao.atualizarPagamento(id, formaPagamento);
    }

    @GetMapping("/servicos")
    public List<ServicoGestaoResposta> listarServicos() {
        return gestao.listarServicos();
    }

    @PostMapping("/servicos")
    @ResponseStatus(HttpStatus.CREATED)
    public ServicoGestaoResposta criarServico(@Valid @RequestBody ServicoRequest requisicao) {
        return gestao.criarServico(requisicao);
    }

    @PutMapping("/servicos/{id}")
    public ServicoGestaoResposta atualizarServico(
            @PathVariable Long id, @Valid @RequestBody ServicoRequest requisicao) {
        return gestao.atualizarServico(id, requisicao);
    }

    @GetMapping("/relatorios")
    public RelatorioResposta gerarRelatorio(
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate inicio,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fim) {
        return gestao.gerarRelatorio(inicio, fim);
    }
}
