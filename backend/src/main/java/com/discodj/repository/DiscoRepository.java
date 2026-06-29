package com.discodj.repository;

import com.discodj.model.Disco;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DiscoRepository extends JpaRepository<Disco, Long> {

    List<Disco> findByActivoTrue();

    @Query("SELECT d FROM Disco d " +
           "LEFT JOIN FETCH d.artista " +
           "LEFT JOIN FETCH d.genero " +
           "WHERE d.activo = true " +
           "AND (:generoId IS NULL OR d.genero.id = :generoId) " +
           "AND (:artistaId IS NULL OR d.artista.id = :artistaId) " +
           "AND (:search IS NULL OR LOWER(d.titulo) LIKE LOWER(CONCAT('%', CAST(:search AS text), '%')))")
    List<Disco> buscarDiscosActivos(@Param("generoId") Long generoId,
                                    @Param("artistaId") Long artistaId,
                                    @Param("search") String search);
}
