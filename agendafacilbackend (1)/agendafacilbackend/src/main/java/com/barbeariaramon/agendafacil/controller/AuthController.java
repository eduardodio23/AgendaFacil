package com.barbeariaramon.agendafacil.controller;

import com.barbeariaramon.agendafacil.dto.AuthDtos.*;
import com.barbeariaramon.agendafacil.service.AuthService;
import jakarta.validation.Valid;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService autenticacao;

    public AuthController(AuthService autenticacao) { this.autenticacao = autenticacao; }

    @PostMapping("/register")
    public ResponseEntity<AuthResposta> registrar(@Valid @RequestBody RegistroRequest requisicao) {
        return ResponseEntity.status(HttpStatus.CREATED).body(autenticacao.registrar(requisicao));
    }

    @PostMapping("/login")
    public AuthResposta login(@Valid @RequestBody LoginRequest requisicao) {
        return autenticacao.autenticar(requisicao);
    }

    @PostMapping("/esqueci-senha")
    public MensagemResposta esqueciSenha(@Valid @RequestBody EsqueciSenhaRequest requisicao) {
        return autenticacao.solicitarRedefinicao(requisicao.email());
    }

    @PostMapping("/reset-senha")
    public MensagemResposta redefinirSenha(@Valid @RequestBody RedefinirSenhaRequest requisicao) {
        autenticacao.redefinirSenha(requisicao);
        return new MensagemResposta("A senha foi redefinida.", null);
    }
}
