package com.discodj.service;

import com.discodj.dto.genero.GeneroResponse;
import java.util.List;

public interface GeneroService {
    List<GeneroResponse> findAllActivos();
}
