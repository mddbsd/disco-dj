package com.discodj.service.impl;

import com.discodj.dto.disco.DiscoRequest;
import com.discodj.dto.disco.DiscoResponse;
import com.discodj.exception.ResourceNotFoundException;
import com.discodj.model.Artista;
import com.discodj.model.Disco;
import com.discodj.model.Genero;
import com.discodj.repository.ArtistaRepository;
import com.discodj.repository.DiscoRepository;
import com.discodj.repository.GeneroRepository;
import com.discodj.service.DiscoService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DiscoServiceImpl implements DiscoService {

    private final DiscoRepository discoRepository;
    private final ArtistaRepository artistaRepository;
    private final GeneroRepository generoRepository;

    @Override
    @Transactional(readOnly = true)
    public List<DiscoResponse> findAll(Boolean incluirInactivos) {
        List<Disco> discos;
        if (Boolean.TRUE.equals(incluirInactivos)) {
            discos = discoRepository.findAll();
        } else {
            discos = discoRepository.findByActivoTrue();
        }
        return discos.stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public DiscoResponse findById(Long id) {
        Disco disco = discoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disco", id));
        return toResponse(disco);
    }

    @Override
    @Transactional
    public DiscoResponse create(DiscoRequest request) {
        Disco disco = new Disco();
        disco.setTitulo(request.getTitulo());

        Artista artista = artistaRepository.findById(request.getArtistaId())
                .orElseThrow(() -> new ResourceNotFoundException("Artista", request.getArtistaId()));
        disco.setArtista(artista);

        Genero genero = generoRepository.findById(request.getGeneroId())
                .orElseThrow(() -> new ResourceNotFoundException("Genero", request.getGeneroId()));
        disco.setGenero(genero);

        disco.setAnioLanzamiento(request.getAnioLanzamiento());
        disco.setPrecioVenta(request.getPrecioVenta());
        disco.setCaratulaUrl(request.getCaratulaUrl());
        disco.setActivo(true);

        disco = discoRepository.save(disco);
        return toResponse(disco);
    }

    @Override
    @Transactional
    public DiscoResponse update(Long id, DiscoRequest request) {
        Disco disco = discoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disco", id));

        disco.setTitulo(request.getTitulo());

        Artista artista = artistaRepository.findById(request.getArtistaId())
                .orElseThrow(() -> new ResourceNotFoundException("Artista", request.getArtistaId()));
        disco.setArtista(artista);

        Genero genero = generoRepository.findById(request.getGeneroId())
                .orElseThrow(() -> new ResourceNotFoundException("Genero", request.getGeneroId()));
        disco.setGenero(genero);

        disco.setAnioLanzamiento(request.getAnioLanzamiento());
        disco.setPrecioVenta(request.getPrecioVenta());
        disco.setCaratulaUrl(request.getCaratulaUrl());

        disco = discoRepository.save(disco);
        return toResponse(disco);
    }

    @Override
    @Transactional
    public void delete(Long id) {
        Disco disco = discoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Disco", id));
        disco.setActivo(false);
        discoRepository.save(disco);
    }

    @Override
    @Transactional(readOnly = true)
    public List<DiscoResponse> buscarActivos(Long generoId, Long artistaId, String search) {
        return discoRepository.buscarDiscosActivos(generoId, artistaId, search).stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    private DiscoResponse toResponse(Disco disco) {
        DiscoResponse.ArtistaInfo artistaInfo = null;
        if (disco.getArtista() != null) {
            artistaInfo = DiscoResponse.ArtistaInfo.builder()
                    .id(disco.getArtista().getId())
                    .nombre(disco.getArtista().getNombre())
                    .build();
        }

        DiscoResponse.GeneroInfo generoInfo = null;
        if (disco.getGenero() != null) {
            generoInfo = DiscoResponse.GeneroInfo.builder()
                    .id(disco.getGenero().getId())
                    .nombre(disco.getGenero().getNombre())
                    .build();
        }

        return DiscoResponse.builder()
                .id(disco.getId())
                .titulo(disco.getTitulo())
                .artista(artistaInfo)
                .genero(generoInfo)
                .anioLanzamiento(disco.getAnioLanzamiento())
                .precioVenta(disco.getPrecioVenta())
                .caratulaUrl(disco.getCaratulaUrl())
                .activo(disco.getActivo())
                .build();
    }
}
