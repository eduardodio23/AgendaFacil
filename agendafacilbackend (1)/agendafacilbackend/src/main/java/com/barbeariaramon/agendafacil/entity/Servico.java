package com.barbeariaramon.agendafacil.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "service_offerings")
public class Servico {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name", nullable = false, length = 100)
    private String nome;
    @Column(name = "description", length = 500)
    private String descricao;
    @Column(name = "duration_minutes", nullable = false)
    private int duracaoMinutos;
    @Column(name = "price", nullable = false, precision = 10, scale = 2)
    private BigDecimal preco;
    @Column(name = "active", nullable = false)
    private boolean ativo = true;

    protected Servico() {}
    public Servico(String nome, String descricao, int duracaoMinutos, BigDecimal preco) {
        this.nome = nome;
        this.descricao = descricao;
        this.duracaoMinutos = duracaoMinutos;
        this.preco = preco;
    }
    public Long getId() { return id; }
    public String getNome() { return nome; }
    public String getDescricao() { return descricao; }
    public int getDuracaoMinutos() { return duracaoMinutos; }
    public BigDecimal getPreco() { return preco; }
    public boolean isAtivo() { return ativo; }
    public void atualizar(String nome, String descricao, int duracaoMinutos, BigDecimal preco, boolean ativo) {
        this.nome = nome;
        this.descricao = descricao;
        this.duracaoMinutos = duracaoMinutos;
        this.preco = preco;
        this.ativo = ativo;
    }
}
