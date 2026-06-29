package com.discodj.dto.genero;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class GeneroResponse {
    private Long id;
    private String nombre;
    private String descripcion;
    private Boolean activo;
}
