package com.discodj.service.impl;

import com.discodj.dto.sucursal.SucursalRequest;
import com.discodj.dto.sucursal.SucursalResponse;
import com.discodj.exception.ResourceNotFoundException;
import com.discodj.model.Sucursal;
import com.discodj.repository.SucursalRepository;
import com.discodj.service.SucursalService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class SucursalServiceImpl implements SucursalService {

    private final SucursalRepository sucursalRepository;

    @Override
    @Transactional(readOnly = true)
    public List<SucursalResponse> findAll() {
        return sucursalRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public SucursalResponse findById(Long id) {
        Sucursal sucursal = sucursalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal", id));
        return toResponse(sucursal);
    }

    @Override
    @Transactional
    public SucursalResponse create(SucursalRequest request) {
        Sucursal sucursal = new Sucursal();
        sucursal.setNombre(request.getNombre());
        sucursal.setDireccion(request.getDireccion());
        sucursal.setTelefono(request.getTelefono());
        sucursal.setEmail(request.getEmail());
        sucursal.setActivo(true);

        sucursal = sucursalRepository.save(sucursal);
        return toResponse(sucursal);
    }

    @Override
    @Transactional
    public SucursalResponse update(Long id, SucursalRequest request) {
        Sucursal sucursal = sucursalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal", id));

        sucursal.setNombre(request.getNombre());
        sucursal.setDireccion(request.getDireccion());
        sucursal.setTelefono(request.getTelefono());
        sucursal.setEmail(request.getEmail());

        sucursal = sucursalRepository.save(sucursal);
        return toResponse(sucursal);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Sucursal sucursal = sucursalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal", id));
        sucursal.setActivo(false);
        sucursalRepository.save(sucursal);
    }

    @Override
    @Transactional(readOnly = true)
    public List<SucursalResponse> findAllActivas() {
        return sucursalRepository.findByActivoTrue().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private SucursalResponse toResponse(Sucursal sucursal) {
        return SucursalResponse.builder()
                .id(sucursal.getId())
                .nombre(sucursal.getNombre())
                .direccion(sucursal.getDireccion())
                .telefono(sucursal.getTelefono())
                .email(sucursal.getEmail())
                .activo(sucursal.getActivo())
                .build();
    }
}
