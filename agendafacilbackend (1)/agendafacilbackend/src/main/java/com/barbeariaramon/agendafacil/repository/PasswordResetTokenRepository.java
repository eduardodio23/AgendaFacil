package com.barbeariaramon.agendafacil.repository;

import com.barbeariaramon.agendafacil.entity.PasswordResetToken;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import java.util.Optional;

public interface PasswordResetTokenRepository extends JpaRepository<PasswordResetToken, Long> {
    @Query("select t from PasswordResetToken t where t.tokenHash = :hash")
    Optional<PasswordResetToken> buscarPorHash(@Param("hash") String hash);

    @Modifying
    @Query("delete from PasswordResetToken t where t.user.id = :usuarioId")
    void excluirTodosDoUsuario(@Param("usuarioId") Long usuarioId);
}
