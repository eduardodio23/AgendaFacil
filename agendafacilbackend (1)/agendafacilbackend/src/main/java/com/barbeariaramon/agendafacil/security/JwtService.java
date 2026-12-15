package com.barbeariaramon.agendafacil.security;

import com.barbeariaramon.agendafacil.entity.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Date;

@Service
public class JwtService {
    private final SecretKey chave;
    private final long validadeSegundos;

    public JwtService(@Value("${app.security.jwt-secret}") String segredo,
                      @Value("${app.security.jwt-expiration-seconds:3600}") long validadeSegundos) {
        if (segredo.getBytes(StandardCharsets.UTF_8).length < 32)
            throw new IllegalArgumentException("app.security.jwt-secret must be at least 32 bytes");
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.validadeSegundos = validadeSegundos;
    }
    public String emitir(Usuario usuario) {
        Instant agora = Instant.now();
        return Jwts.builder().subject(usuario.getEmail()).claim("role", usuario.getPerfil().name())
                .issuedAt(Date.from(agora)).expiration(Date.from(agora.plusSeconds(validadeSegundos)))
                .signWith(chave).compact();
    }
    public IdentidadeToken validar(String token) {
        var claims = Jwts.parser().verifyWith(chave).build().parseSignedClaims(token).getPayload();
        Object perfil = claims.get("role");
        if (!(perfil instanceof String nomePerfil)) {
            throw new IllegalArgumentException("Token sem perfil de usuário.");
        }
        return new IdentidadeToken(claims.getSubject(), nomePerfil);
    }
    public long validadeSegundos() { return validadeSegundos; }

    public record IdentidadeToken(String email, String perfil) {}
}
