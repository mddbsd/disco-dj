package com.discodj.service.impl;

import com.discodj.dto.inventario.InventarioRequest;
import com.discodj.dto.inventario.InventarioResponse;
import com.discodj.exception.ResourceNotFoundException;
import com.discodj.model.Disco;
import com.discodj.model.Inventario;
import com.discodj.model.Sucursal;
import com.discodj.repository.DiscoRepository;
import com.discodj.repository.InventarioRepository;
import com.discodj.repository.SucursalRepository;
import com.discodj.service.InventarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class InventarioServiceImpl implements InventarioService {

    private final InventarioRepository inventarioRepository;
    private final DiscoRepository discoRepository;
    private final SucursalRepository sucursalRepository;

    @Override
    @Transactional(readOnly = true)
    public List<InventarioResponse> findByDiscoAndSucursal(Long discoId, Long sucursalId) {
        if (discoId != null && sucursalId != null) {
            return inventarioRepository.findByDiscoIdAndSucursalId(discoId, sucursalId)
                    .map(inv -> List.of(toResponse(inv)))
                    .orElse(List.of());
        } else if (discoId != null) {
            return inventarioRepository.findByDiscoId(discoId).stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        } else if (sucursalId != null) {
            return inventarioRepository.findBySucursalId(sucursalId).stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        } else {
            return inventarioRepository.findAll().stream()
                    .map(this::toResponse)
                    .collect(Collectors.toList());
        }
    }

    @Override
    @Transactional
    public InventarioResponse createOrUpdate(InventarioRequest request) {
        // Buscar si ya existe un registro para ese disco y sucursal
        var existing = inventarioRepository.findByDiscoIdAndSucursalId(
                request.getDiscoId(), request.getSucursalId());

        if (existing.isPresent()) {
            Inventario inventario = existing.get();
            inventario.setCantidad(request.getCantidad());
            inventario = inventarioRepository.save(inventario);
            return toResponse(inventario);
        }

        Disco disco = discoRepository.findById(request.getDiscoId())
                .orElseThrow(() -> new ResourceNotFoundException("Disco", request.getDiscoId()));

        Sucursal sucursal = sucursalRepository.findById(request.getSucursalId())
                .orElseThrow(() -> new ResourceNotFoundException("Sucursal", request.getSucursalId()));

        Inventario inventario = new Inventario();
        inventario.setDisco(disco);
        inventario.setSucursal(sucursal);
        inventario.setCantidad(request.getCantidad());

        inventario = inventarioRepository.save(inventario);
        return toResponse(inventario);
    }

    @Override
    @Transactional
    public InventarioResponse update(Long id, InventarioRequest request) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventario", id));

        inventario.setCantidad(request.getCantidad());

        if (request.getDiscoId() != null) {
            Disco disco = discoRepository.findById(request.getDiscoId())
                    .orElseThrow(() -> new ResourceNotFoundException("Disco", request.getDiscoId()));
            inventario.setDisco(disco);
        }

        if (request.getSucursalId() != null) {
            Sucursal sucursal = sucursalRepository.findById(request.getSucursalId())
                    .orElseThrow(() -> new ResourceNotFoundException("Sucursal", request.getSucursalId()));
            inventario.setSucursal(sucursal);
        }

        inventario = inventarioRepository.save(inventario);
        return toResponse(inventario);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Inventario inventario = inventarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Inventario", id));
        inventarioRepository.delete(inventario);
    }

    private InventarioResponse toResponse(Inventario inventario) {
        return InventarioResponse.builder()
                .id(inventario.getId())
                .discoId(inventario.getDisco().getId())
                .discoTitulo(inventario.getDisco().getTitulo())
                .sucursalId(inventario.getSucursal().getId())
                .sucursalNombre(inventario.getSucursal().getNombre())
                .cantidad(inventario.getCantidad())
                .build();
    }
}
