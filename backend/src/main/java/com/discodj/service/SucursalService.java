package com.discodj.service;

import com.discodj.dto.sucursal.SucursalRequest;
import com.discodj.dto.sucursal.SucursalResponse;

import java.util.List;

public interface SucursalService {
    List<SucursalResponse> findAll();
    SucursalResponse findById(Long id);
    SucursalResponse create(SucursalRequest request);
    SucursalResponse update(Long id, SucursalRequest request);
    void delete(Long id);
    List<SucursalResponse> findAllActivas();
}
