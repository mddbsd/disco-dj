package com.discodj.service;

import com.discodj.dto.usuario.UsuarioRequest;
import com.discodj.dto.usuario.UsuarioResponse;

import java.util.List;

public interface UsuarioService {
    List<UsuarioResponse> findAll(Long sucursalId);
    UsuarioResponse findById(Long id);
    UsuarioResponse create(UsuarioRequest request);
    UsuarioResponse update(Long id, UsuarioRequest request);
    void delete(Long id);
}
