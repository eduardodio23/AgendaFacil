package com.barbeariaramon.agendafacil.service;

import com.barbeariaramon.agendafacil.dto.AuthDtos.*;
import com.barbeariaramon.agendafacil.entity.*;
import com.barbeariaramon.agendafacil.exception.ApiException;
import com.barbeariaramon.agendafacil.repository.PasswordResetTokenRepository;
import com.barbeariaramon.agendafacil.repository.UsuarioRepository;
import com.barbeariaramon.agendafacil.security.JwtService;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.time.Instant;
import java.util.Base64;

@Service
public class AuthService {
    private static final String MENSAGEM_RESET = "Se existir uma conta para este e-mail, as instruções serão enviadas.";
    private final UsuarioRepository usuarios;
    private final PasswordResetTokenRepository tokensReset;
    private final PasswordEncoder codificadorSenha;
    private final JwtService servicoJwt;
    private final ObjectProvider<JavaMailSender> remetenteEmail;
    private final boolean emailConfigurado;
    private final boolean exporToken;
    private final String urlReset;
    private final String enderecoRemetente;

    public AuthService(UsuarioRepository usuarios, PasswordResetTokenRepository tokensReset,
                       PasswordEncoder codificadorSenha, JwtService servicoJwt,
                       ObjectProvider<JavaMailSender> remetenteEmail,
                       @Value("${spring.mail.host:}") String servidorEmail,
                       @Value("${app.security.password-reset.expose-token:false}") boolean exporToken,
                       @Value("${app.security.password-reset.url:http://localhost:3000/reset-password?token=}") String urlReset,
                       @Value("${app.security.password-reset.from:no-reply@agendafacil.local}") String enderecoRemetente) {
        this.usuarios = usuarios;
        this.tokensReset = tokensReset;
        this.codificadorSenha = codificadorSenha;
        this.servicoJwt = servicoJwt;
        this.remetenteEmail = remetenteEmail;
        this.emailConfigurado = !servidorEmail.isBlank();
        this.exporToken = exporToken;
        this.urlReset = urlReset;
        this.enderecoRemetente = enderecoRemetente;
    }

    @Transactional
    public AuthResposta registrar(RegistroRequest requisicao) {
        String email = requisicao.email().trim().toLowerCase(java.util.Locale.ROOT);
        if (usuarios.existePorEmail(email))
            throw ApiException.conflito("Já existe uma conta com este e-mail.");
        Usuario usuario = usuarios.save(new Usuario(requisicao.nome().trim(), email,
                codificadorSenha.encode(requisicao.senha()), Perfil.CLIENTE));
        return criarResposta(usuario);
    }

    @Transactional(readOnly = true)
    public AuthResposta autenticar(LoginRequest requisicao) {
        Usuario usuario = usuarios.buscarPorEmail(requisicao.email().trim())
                .filter(conta -> codificadorSenha.matches(requisicao.senha(), conta.getSenhaHash()))
                .orElseThrow(() -> ApiException.naoAutorizado("E-mail ou senha inválidos."));
        return criarResposta(usuario);
    }

    @Transactional
    public MensagemResposta solicitarRedefinicao(String email) {
        Usuario usuario = usuarios.buscarPorEmail(email.trim()).orElse(null);
        if (usuario == null) return new MensagemResposta(MENSAGEM_RESET, null);
        tokensReset.excluirTodosDoUsuario(usuario.getId());
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(gerarBytesAleatorios(32));
        tokensReset.save(new PasswordResetToken(usuario, calcularHash(token), Instant.now().plusSeconds(1800)));
        if (emailConfigurado) {
            SimpleMailMessage mensagem = new SimpleMailMessage();
            mensagem.setFrom(enderecoRemetente);
            mensagem.setTo(usuario.getEmail());
            mensagem.setSubject("AgendaFácil — redefinição de senha");
            mensagem.setText("Use este link para redefinir sua senha (válido por 30 minutos):\n"
                    + urlReset + java.net.URLEncoder.encode(token, StandardCharsets.UTF_8));
            remetenteEmail.getObject().send(mensagem);
        }
        return new MensagemResposta(MENSAGEM_RESET, exporToken ? token : null);
    }

    @Transactional
    public void redefinirSenha(RedefinirSenhaRequest requisicao) {
        var token = tokensReset.buscarPorHash(calcularHash(requisicao.token()))
                .filter(valor -> valor.isUsable(Instant.now()))
                .orElseThrow(() -> ApiException.requisicaoInvalida("O token de redefinição é inválido ou expirou."));
        token.getUser().setSenhaHash(codificadorSenha.encode(requisicao.novaSenha()));
        token.markUsed(Instant.now());
        tokensReset.excluirTodosDoUsuario(token.getUser().getId());
    }

    private AuthResposta criarResposta(Usuario usuario) {
        return new AuthResposta(servicoJwt.emitir(usuario), "Bearer", UsuarioResposta.de(usuario));
    }

    private byte[] gerarBytesAleatorios(int tamanho) {
        byte[] bytes = new byte[tamanho];
        new SecureRandom().nextBytes(bytes);
        return bytes;
    }

    private String calcularHash(String valor) {
        try {
            return java.util.HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256")
                    .digest(valor.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException impossivel) {
            throw new IllegalStateException(impossivel);
        }
    }
}
