package com.barbeariaramon.agendafacil.config;

import com.barbeariaramon.agendafacil.entity.*;
import com.barbeariaramon.agendafacil.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;
import java.math.BigDecimal;

@Configuration
public class SeedData {
    @Bean
    CommandLineRunner seedAgenda(ServicoRepository services, UsuarioRepository users,
                                 PasswordEncoder encoder,
                                 @Value("${app.seed.admin-email:}") String adminEmail,
                                 @Value("${app.seed.admin-password:}") String adminPassword) {
        return args -> {
            if (services.count() == 0) {
                services.save(new Servico("Corte", "Corte tradicional", 30, new BigDecimal("35.00")));
                services.save(new Servico("Barba", "Aparar e modelar a barba", 30, new BigDecimal("25.00")));
                services.save(new Servico("Corte + Barba", "Combo completo", 60, new BigDecimal("55.00")));
            }
            if (!adminEmail.isBlank() && !adminPassword.isBlank()
                    && !users.existePorEmail(adminEmail.trim())) {
                users.save(new Usuario("Administrador", adminEmail.trim(),
                        encoder.encode(adminPassword), Perfil.ADMIN));
            }
        };
    }
}
