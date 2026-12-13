package com.barbeariaramon.agendafacil.dto;

import com.barbeariaramon.agendafacil.entity.Perfil;
import com.barbeariaramon.agendafacil.entity.Usuario;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public final class AuthDtos {
    private AuthDtos() {}

    public record RegistroRequest(
            @NotBlank(message = "O nome é obrigatório.")
            @Size(max = 120, message = "O nome deve ter no máximo 120 caracteres.")
            String nome,
            @NotBlank(message = "O e-mail é obrigatório.")
            @Email(message = "O e-mail deve ser válido.")
            @Size(max = 254, message = "O e-mail deve ter no máximo 254 caracteres.")
            String email,
            @NotBlank(message = "A senha é obrigatória.")
            @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
            String senha) {}

    public record LoginRequest(
            @NotBlank(message = "O e-mail é obrigatório.") @Email(message = "O e-mail deve ser válido.") String email,
            @NotBlank(message = "A senha é obrigatória.") String senha) {}

    public record UsuarioResposta(Long id, String nome, String email, Perfil perfil) {
        public static UsuarioResposta de(Usuario usuario) {
            return new UsuarioResposta(usuario.getId(), usuario.getNome(), usuario.getEmail(), usuario.getPerfil());
        }
    }

    public record AuthResposta(String token, String tipo, UsuarioResposta usuario) {}

    public record EsqueciSenhaRequest(
            @NotBlank(message = "O e-mail é obrigatório.") @Email(message = "O e-mail deve ser válido.") String email) {}

    public record RedefinirSenhaRequest(
            @NotBlank(message = "O token é obrigatório.") String token,
            @NotBlank(message = "A nova senha é obrigatória.")
            @Size(min = 8, max = 72, message = "A senha deve ter entre 8 e 72 caracteres.")
            String novaSenha) {}

    public record MensagemResposta(String mensagem, String tokenReset) {}
}
