package com.barbeariaramon.agendafacil.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.*;
import java.util.Arrays;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain cadeiaSeguranca(HttpSecurity http, JwtAuthenticationFilter filtroJwt,
                                        CorsConfigurationSource configuracaoCors) throws Exception {
        return http.csrf(csrf -> csrf.disable())
                .cors(cors -> cors.configurationSource(configuracaoCors))
                .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .authorizeHttpRequests(auth -> auth
                        .requestMatchers("/api/auth/**", "/api/servicos/**",
                                "/api/agendamentos/horarios-disponiveis/**",
                                "/actuator/health", "/error").permitAll()
                        .requestMatchers("/api/gestao/**").hasAnyRole("BARBEIRO", "ADMIN")
                        .anyRequest().authenticated())
                .addFilterBefore(filtroJwt, UsernamePasswordAuthenticationFilter.class)
                .build();
    }
    @Bean
    PasswordEncoder codificadorSenha() { return new BCryptPasswordEncoder(); }
    @Bean
    CorsConfigurationSource configuracaoCors(
            @Value("${app.cors.allowed-origins:http://localhost:8080}") String origens) {
        CorsConfiguration configuracao = new CorsConfiguration();
        configuracao.setAllowedOrigins(Arrays.stream(origens.split(",")).map(String::trim)
                .filter(origem -> !origem.isEmpty()).toList());
        configuracao.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuracao.setAllowedHeaders(Arrays.asList("Authorization", "Content-Type", "Accept"));
        configuracao.setExposedHeaders(Arrays.asList("Location"));
        configuracao.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource origemCors = new UrlBasedCorsConfigurationSource();
        origemCors.registerCorsConfiguration("/**", configuracao);
        return origemCors;
    }
}
