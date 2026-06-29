package com.discodj.dto.disco;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DiscoResponse {

    private Long id;
    private String titulo;
    private ArtistaInfo artista;
    private GeneroInfo genero;
    private Integer anioLanzamiento;
    private BigDecimal precioVenta;
    private String caratulaUrl;
    private Boolean activo;

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class ArtistaInfo {
        private Long id;
        private String nombre;
    }

    @Data
    @Builder
    @NoArgsConstructor
    @AllArgsConstructor
    public static class GeneroInfo {
        private Long id;
        private String nombre;
    }
}
