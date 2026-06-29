package com.discodj.service;

import com.discodj.dto.disco.DiscoRequest;
import com.discodj.dto.disco.DiscoResponse;

import java.util.List;

public interface DiscoService {
    List<DiscoResponse> findAll(Boolean incluirInactivos);
    DiscoResponse findById(Long id);
    DiscoResponse create(DiscoRequest request);
    DiscoResponse update(Long id, DiscoRequest request);
    void delete(Long id);
    List<DiscoResponse> buscarActivos(Long generoId, Long artistaId, String search);
}
