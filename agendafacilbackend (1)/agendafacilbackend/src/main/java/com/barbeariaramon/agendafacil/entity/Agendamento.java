package com.barbeariaramon.agendafacil.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

@Entity
@Table(name = "appointments", indexes = {
        @Index(name = "idx_appointment_start_status", columnList = "starts_at,status"),
        @Index(name = "idx_appointment_user", columnList = "user_id")
})
public class Agendamento {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private Usuario cliente;
    @ManyToOne(optional = false, fetch = FetchType.EAGER)
    @JoinColumn(name = "service_id", nullable = false)
    private Servico servico;
    @Column(name = "starts_at", nullable = false)
    private LocalDateTime dataHora;
    @Column(name = "ends_at", nullable = false)
    private LocalDateTime dataHoraFim;
    @Enumerated(EnumType.STRING) @Column(nullable = false, length = 20)
    private StatusAgendamento status = StatusAgendamento.AGENDADO;
    @Column(name = "charged_amount", precision = 10, scale = 2)
    private BigDecimal valorCobrado;
    @Enumerated(EnumType.STRING) @Column(name = "payment_method", length = 30)
    private FormaPagamento formaPagamento;
    @Column(name = "created_at", nullable = false)
    private Instant criadoEm = Instant.now();

    protected Agendamento() {}
    public Agendamento(Usuario cliente, Servico servico, LocalDateTime dataHora, LocalDateTime dataHoraFim) {
        this.cliente = cliente;
        this.servico = servico;
        this.dataHora = dataHora;
        this.dataHoraFim = dataHoraFim;
        this.valorCobrado = servico.getPreco();
    }
    public Long getId() { return id; }
    public Usuario getCliente() { return cliente; }
    public Servico getServico() { return servico; }
    public LocalDateTime getDataHora() { return dataHora; }
    public LocalDateTime getDataHoraFim() { return dataHoraFim; }
    public StatusAgendamento getStatus() { return status; }
    public BigDecimal getValorCobrado() { return valorCobrado; }
    public FormaPagamento getFormaPagamento() { return formaPagamento; }
    public void atualizarStatus(StatusAgendamento status) { this.status = status; }
    public void atualizarFormaPagamento(FormaPagamento formaPagamento) { this.formaPagamento = formaPagamento; }
    public void cancelar() { this.status = StatusAgendamento.CANCELADO; }
}
