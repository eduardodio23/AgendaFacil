package com.barbeariaramon.agendafacil.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "user_accounts", indexes = @Index(name = "idx_users_email", columnList = "email", unique = true))
public class Usuario {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name", nullable = false, length = 120)
    private String nome;
    @Column(nullable = false, unique = true, length = 254)
    private String email;
    @Column(name = "password_hash", nullable = false)
    private String senhaHash;
    @Enumerated(EnumType.STRING) @Column(name = "role", nullable = false, length = 20)
    private Perfil perfil = Perfil.CLIENTE;
    @Column(name = "created_at", nullable = false)
    private Instant criadoEm = Instant.now();

    protected Usuario() {}
    public Usuario(String nome, String email, String senhaHash, Perfil perfil) {
        this.nome = nome;
        this.email = email.toLowerCase(java.util.Locale.ROOT);
        this.senhaHash = senhaHash;
        this.perfil = perfil;
    }
    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getEmail() { return email; }
    public String getSenhaHash() { return senhaHash; }
    public Perfil getPerfil() { return perfil; }
    public void setPerfil(Perfil perfil) { this.perfil = perfil; }
    public void setSenhaHash(String senhaHash) { this.senhaHash = senhaHash; }
}
