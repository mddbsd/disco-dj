package com.discodj.service.impl;

import com.discodj.dto.genero.GeneroResponse;
import com.discodj.repository.GeneroRepository;
import com.discodj.service.GeneroService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class GeneroServiceImpl implements GeneroService {

    private final GeneroRepository generoRepository;

    @Override
    @Transactional(readOnly = true)
    public List<GeneroResponse> findAllActivos() {
        return generoRepository.findByActivoTrue().stream()
                .map(g -> GeneroResponse.builder()
                        .id(g.getId())
                        .nombre(g.getNombre())
                        .descripcion(g.getDescripcion())
                        .activo(g.getActivo())
                        .build())
                .collect(Collectors.toList());
    }
}
