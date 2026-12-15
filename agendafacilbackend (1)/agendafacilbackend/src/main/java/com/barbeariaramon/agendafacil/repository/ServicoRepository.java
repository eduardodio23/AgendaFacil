package com.barbeariaramon.agendafacil.repository;

import com.barbeariaramon.agendafacil.entity.Servico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import jakarta.persistence.LockModeType;
import java.util.List;

public interface ServicoRepository extends JpaRepository<Servico, Long> {
    List<Servico> findAllByOrderByNomeAsc();

    @Query("select s from Servico s where s.ativo = true order by s.nome")
    List<Servico> listarAtivosPorNome();

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select s from Servico s order by s.id")
    List<Servico> bloquearTodosParaAgendar();
}
