package com.barbeariaramon.agendafacil.repository;

import com.barbeariaramon.agendafacil.entity.Agendamento;
import com.barbeariaramon.agendafacil.entity.StatusAgendamento;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface AgendamentoRepository extends JpaRepository<Agendamento, Long> {
    List<Agendamento> findAllByOrderByDataHoraAsc();

    @Query("select a from Agendamento a where a.cliente.id = :clienteId order by a.dataHora desc")
    List<Agendamento> listarPorCliente(@Param("clienteId") Long clienteId);

    @Query("select a from Agendamento a where a.dataHora < :fim and a.dataHoraFim > :inicio and a.status = :status")
    List<Agendamento> buscarSobrepostos(@Param("fim") LocalDateTime fim, @Param("inicio") LocalDateTime inicio,
                                        @Param("status") StatusAgendamento status);

    @Query("select count(a) > 0 from Agendamento a where a.dataHora < :fim and a.dataHoraFim > :inicio and a.status = :status")
    boolean existeSobreposicao(@Param("fim") LocalDateTime fim, @Param("inicio") LocalDateTime inicio,
                               @Param("status") StatusAgendamento status);

    @Query("select a from Agendamento a where a.id = :id and a.cliente.id = :clienteId")
    Optional<Agendamento> buscarPorIdECliente(@Param("id") Long id, @Param("clienteId") Long clienteId);

    @Query("select a from Agendamento a where a.dataHora >= :inicio and a.dataHora < :fim and a.status = :status")
    List<Agendamento> listarPorPeriodoEStatus(@Param("inicio") LocalDateTime inicio,
                                              @Param("fim") LocalDateTime fim,
                                              @Param("status") StatusAgendamento status);
}
