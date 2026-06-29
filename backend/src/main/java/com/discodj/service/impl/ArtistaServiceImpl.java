package com.discodj.service.impl;

import com.discodj.dto.artista.ArtistaResponse;
import com.discodj.repository.ArtistaRepository;
import com.discodj.service.ArtistaService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ArtistaServiceImpl implements ArtistaService {

    private final ArtistaRepository artistaRepository;

    @Override
    @Transactional(readOnly = true)
    public List<ArtistaResponse> findAllActivos() {
        return artistaRepository.findByActivoTrue().stream()
                .map(a -> ArtistaResponse.builder()
                        .id(a.getId())
                        .nombre(a.getNombre())
                        .descripcion(a.getDescripcion())
                        .activo(a.getActivo())
                        .build())
                .collect(Collectors.toList());
    }
}
