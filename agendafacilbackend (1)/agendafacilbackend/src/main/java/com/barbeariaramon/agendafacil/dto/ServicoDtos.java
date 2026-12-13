package com.barbeariaramon.agendafacil.dto;

import com.barbeariaramon.agendafacil.entity.Servico;
import java.math.BigDecimal;

public final class ServicoDtos {
    private ServicoDtos() {}

    public record ServicoResposta(Long id, String nome, String descricao, int duracaoMinutos, BigDecimal preco) {
        public static ServicoResposta de(Servico servico) {
            return new ServicoResposta(servico.getId(), servico.getNome(), servico.getDescricao(),
                    servico.getDuracaoMinutos(), servico.getPreco());
        }
    }
}
