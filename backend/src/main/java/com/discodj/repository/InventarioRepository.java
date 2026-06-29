package com.discodj.repository;

import com.discodj.model.Inventario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface InventarioRepository extends JpaRepository<Inventario, Long> {

    Optional<Inventario> findByDiscoIdAndSucursalId(Long discoId, Long sucursalId);

    List<Inventario> findByDiscoId(Long discoId);

    List<Inventario> findBySucursalId(Long sucursalId);

    boolean existsByDiscoIdAndSucursalId(Long discoId, Long sucursalId);
}
