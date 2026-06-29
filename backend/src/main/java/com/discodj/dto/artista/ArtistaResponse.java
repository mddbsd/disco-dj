package com.discodj.dto.artista;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArtistaResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private Boolean activo;
}
