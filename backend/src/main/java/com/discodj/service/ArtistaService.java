package com.discodj.service;

import com.discodj.dto.artista.ArtistaResponse;
import java.util.List;

public interface ArtistaService {
    List<ArtistaResponse> findAllActivos();
}
