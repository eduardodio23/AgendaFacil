package com.barbeariaramon.agendafacil.security;

import io.jsonwebtoken.JwtException;
import com.barbeariaramon.agendafacil.entity.Perfil;
import jakarta.servlet.*;
import jakarta.servlet.http.*;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;
import java.io.IOException;
import java.util.List;

@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {
    private final JwtService servicoJwt;
    public JwtAuthenticationFilter(JwtService servicoJwt) { this.servicoJwt = servicoJwt; }
    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String cabecalho = request.getHeader("Authorization");
        if (cabecalho != null && cabecalho.startsWith("Bearer ")) {
            try {
                var identidade = servicoJwt.validar(cabecalho.substring(7));
                Perfil perfil = Perfil.valueOf(identidade.perfil());
                var autenticacao = new UsernamePasswordAuthenticationToken(identidade.email(), null,
                        List.of(new SimpleGrantedAuthority("ROLE_" + perfil.name())));
                SecurityContextHolder.getContext().setAuthentication(autenticacao);
            } catch (JwtException | IllegalArgumentException ignored) {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
