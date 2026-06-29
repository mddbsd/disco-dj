package com.discodj.service;

import com.discodj.dto.inventario.InventarioRequest;
import com.discodj.dto.inventario.InventarioResponse;

import java.util.List;

public interface InventarioService {
    List<InventarioResponse> findByDiscoAndSucursal(Long discoId, Long sucursalId);
    InventarioResponse createOrUpdate(InventarioRequest request);
    InventarioResponse update(Long id, InventarioRequest request);
    void delete(Long id);
}
